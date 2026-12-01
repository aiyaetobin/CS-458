import React, { useMemo, useRef, useState } from 'react';
import UserMenu from './UserMenu.jsx';
import ReportTable from './ReportTable.jsx';
import SortHeader from './SortHeader.jsx';
import { useSortable } from './useSortable.js';
import { Link } from './router.jsx';

// eBay condition names, best first, so sorting by Condition goes
// "Brand New → … → For parts" instead of alphabetically.
// Anything not listed sorts after these; 'Unknown' always goes last.
const CONDITION_ORDER = [
  'brand new',
  'new',
  'new with tags',
  'new without tags',
  'new with box',
  'new without box',
  'new other (see details)',
  'new – open box',
  'open box',
  'certified - refurbished',
  'excellent - refurbished',
  'very good - refurbished',
  'good - refurbished',
  'seller refurbished',
  'like new',
  'very good',
  'good',
  'acceptable',
  'pre-owned',
  'used',
  'for parts or not working',
];

function conditionRank(condition)
{
  if (!condition || condition === 'Unknown')
  {
    return null; // unknown stays at the bottom
  }
  const rank = CONDITION_ORDER.indexOf(condition.toLowerCase());
  return rank === -1 ? CONDITION_ORDER.length : rank; // unlisted: after the known ones
}

// options for the "Show N cheapest" dropdown under the eBay results (first one is the default)
const RESULT_LIMITS = [10, 20, 50];

// how to read each eBay column's value when sorting (null = unknown, sorted last)
const OFFER_COLUMNS = {
  title: (offer) => offer.title,
  condition: (offer) => conditionRank(offer.condition),
  price: (offer) => offer.price,
  shipping: (offer) => offer.shipping,
  total: (offer) => offer.total,
};

// a missing cost is unknown, not $0 (same rule as toOffer() in ebay.js)
function formatPrice(value)
{
  return value === null ? 'Unknown' : `$${value.toFixed(2)}`;
}

function Dashboard({ user, onSignOut })
{ //keeping track of user done by App.jsx
  const [isbn, setIsbn] = useState('');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [condition, setCondition] = useState(''); // '' (any), 'new', or 'used'
  const [searchStatus, setSearchStatus] = useState('idle'); // idle, loading, success, or error
  const [searchError, setSearchError] = useState('');
  const [offers, setOffers] = useState([]);
  const [resultLimit, setResultLimit] = useState(10); // how many of the cheapest listings to show
  // offers arrive cheapest first, so the first N are the N cheapest;
  // clicking a column heading then re-sorts just those
  const cheapestOffers = useMemo(() => offers.slice(0, resultLimit), [offers, resultLimit]);
  const { sortedRows: sortedOffers, sort: offerSort, toggleSort: toggleOfferSort } = useSortable(cheapestOffers, OFFER_COLUMNS);
  const [searchedFor, setSearchedFor] = useState(''); // The ISBN or the title and author shown in messages
  const [ownership, setOwnership] = useState(null); // null (unknown), 'owned', or 'not-owned'
  const activeSearch = useRef(null); // lets a new search cancel one that's still running
  const [reportIsbnInput, setReportIsbnInput] = useState(''); // the report's own ISBN field
  const [reportStatus, setReportStatus] = useState('idle'); // idle, loading, success, or error
  const [reportError, setReportError] = useState('');
  const [reportItems, setReportItems] = useState([]);
  const [reportIsbn, setReportIsbn] = useState('');
  const activeReport = useRef(null); // lets a new report cancel one that's still running
  //these keep track of saving reports
  const [saveReportStatus, setSaveReportStatus] = useState('idle');
  const [saveReportError, setSaveReportError] = useState('');

  // uses ownership api endpoint to see if library already owns the ISBN (/api/owned in server.js)
  const checkOwnership = async (isbnToCheck, signal) =>
  {
    try
    {
      const response = await fetch(`http://localhost:3000/api/owned/${encodeURIComponent(isbnToCheck)}`, {
        credentials: 'include',
        signal: signal
      });
      const data = await response.json();

      if (!response.ok)
      {
        return; // invalid ISBN or catalog down (won't show badge)
      }

      if (data.owned)
      {
        setOwnership('owned');
      }
      else
      {
        setOwnership('not-owned');
      }
    }
    catch (error)
    {
      // cancelled by another search or the catalog couldn't be reached (no badge shown)
    }
  };

  const handleSubmit = async (event) =>
  {
    event.preventDefault(); // stops the browser submitting the form

    activeSearch.current?.abort();

    const criteria = {
      isbn: isbn.trim(),
      title: title.trim(),
      author: author.trim(),
      condition
    };

    // condition only filters results so an ISBN, title or author is needed
    if (criteria.isbn === '' && criteria.title === '' && criteria.author === '')
    {
      setSearchError('Enter an ISBN, title, or author to search.');
      setSearchStatus('error');
      return;
    }

    // only sending the fields the user filled in
    const params = new URLSearchParams();
    if (criteria.isbn !== '')
    {
      params.append('isbn', criteria.isbn);
    }
    if (criteria.title !== '')
    {
      params.append('title', criteria.title);
    }
    if (criteria.author !== '')
    {
      params.append('author', criteria.author);
    }
    if (criteria.condition !== '')
    {
      params.append('condition', criteria.condition);
    }

    // what to show in messages (ISBN or title and author)
    let searchLabel = criteria.isbn;
    if (searchLabel === '')
    {
      searchLabel = `${criteria.title} ${criteria.author}`.trim();
    }

    const controller = new AbortController();
    activeSearch.current = controller;

    setSearchStatus('loading');
    setSearchError('');
    setSearchedFor(searchLabel);

    // check if the library already owns the ISBN (will run alongside the price search)
    setOwnership(null);
    if (criteria.isbn !== '')
    {
      checkOwnership(criteria.isbn, controller.signal);
    }

    try
    {
      const response = await fetch(`http://localhost:3000/api/prices?${params}`, {
        credentials: 'include',
        signal: controller.signal
      });
      const data = await response.json();

      if (!response.ok)
      {
        setSearchError(data.error || 'Could not get prices. Please try again.'); // e.g. "Invalid ISBN"
        setSearchStatus('error');
        return;
      }

      setOffers(data.offers);
      setSearchStatus('success');
    } catch (error)
    {
      if (error.name === 'AbortError')
      {
        return; // a newer search replaced this one
      }

      console.error('Error during price search:', error);
      setSearchError('Could not get prices. Please try again.');
      setSearchStatus('error');
    }
  };

  // runs generateReport() on the server (see server/services/generateReport.js)
  const handleGenerateReport = async (event) =>
  {
    event.preventDefault(); // stops the browser submitting the form

    activeReport.current?.abort();

    const trimmedIsbn = reportIsbnInput.trim();
    if (trimmedIsbn === '')
    {
      setReportError('Enter an ISBN to generate a report.');
      setReportStatus('error');
      return;
    }

    const controller = new AbortController();
    activeReport.current = controller;

    setReportStatus('loading');
    setReportError('');
    setReportIsbn(trimmedIsbn);

    setSaveReportStatus("idle");
    setSaveReportError("");

    

    try
    {
      const params = new URLSearchParams({ isbn: trimmedIsbn });
      const response = await fetch(`http://localhost:3000/api/report?${params}`, {
        credentials: 'include',
        signal: controller.signal
      });
      const data = await response.json();

      if (!response.ok)
      {
        setReportError(data.error || 'Could not generate a report. Please try again.');
        setReportStatus('error');
        return;
      }

      setReportItems(data.items);
      setReportStatus('success');
    } catch (error)
    {
      if (error.name === 'AbortError')
      {
        return; // a newer report replaced this one
      }

      console.error('Error generating report:', error);
      setReportError('Could not generate a report. Please try again.');
      setReportStatus('error');
    }
  };

/*
  connects to the save report backend
*/
  const handleSaveReport = async () => {
    setSaveReportStatus("saving");
    setSaveReportError("");

    try{
      const response = await fetch(
        "http://localhost:3000/api/reports",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          searchedIsbn: reportIsbn,
          reportData: {
            items: reportItems
          }
        })
      }
    );

    const data = await response.json();

    if(!response.ok){
      setSaveReportStatus("error");
      setSaveReportError( data.error || "Could not save the report.");
      return;
    }

    setSaveReportStatus("success");

    console.log("Saved report ID:", data.reportId);

  }catch(error){
    console.error("Error saving report:", error);

    setSaveReportStatus("error");
    setSaveReportError("Could not save the report.");
  }
};

  return (
    <>
      <header className="topbar">
        <Link to="/" className="topbar-brand">BOOK-LOOK</Link>
        <UserMenu user={user} onSignOut={onSignOut} />
      </header>

      <main className="dashboard-main dashboard-main-wide">
        <div className="dashboard-toolbar">
          <Link to="/saved-reports" className="secondary-button">Saved reports</Link>
        </div>

        <div className="dashboard-columns">
          {/* left: eBay price search and its results */}
          <div className="dashboard-column">
            <section className="card search-panel">
              <h1 className="search-title">Search Book on Ebay for Lowest Price</h1>
              <p className="search-intro">Welcome, {user.name}! Search by ISBN, title, or author, and filter by condition.</p>

              <form onSubmit={handleSubmit}>
                <div className="search-fields">
                  <div className="search-field">
                    <label className="search-label" htmlFor="ISBN">ISBN</label>
                    <input
                      className="search-input"
                      type="text"
                      id="ISBN"
                      name="ISBN"
                      placeholder="e.g. 9781433502415"
                      autoComplete="off"
                      value={isbn}
                      onChange={(event) => setIsbn(event.target.value)}
                    />
                  </div>

                  <div className="search-field">
                    <label className="search-label" htmlFor="title">Title</label>
                    <input
                      className="search-input"
                      type="text"
                      id="title"
                      name="title"
                      placeholder="e.g. The Hobbit"
                      autoComplete="off"
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                    />
                  </div>

                  <div className="search-field">
                    <label className="search-label" htmlFor="author">Author</label>
                    <input
                      className="search-input"
                      type="text"
                      id="author"
                      name="author"
                      placeholder="e.g. J.R.R. Tolkien"
                      autoComplete="off"
                      value={author}
                      onChange={(event) => setAuthor(event.target.value)}
                    />
                  </div>

                  <div className="search-field">
                    <label className="search-label" htmlFor="condition">Condition</label>
                    <select
                      className="search-input"
                      id="condition"
                      name="condition"
                      value={condition}
                      onChange={(event) => setCondition(event.target.value)}
                    >
                      <option value="">Any</option>
                      <option value="new">New</option>
                      <option value="used">Used</option>
                    </select>
                  </div>
                </div>

                <p className="search-hint">Fill in an ISBN, title, or author.</p>
                <button className="search-button" type="submit">Search</button>
              </form>
            </section>

            {searchStatus === 'idle' && (
              <p className="empty-state">Results will appear here after you search.</p>
            )}

            {searchStatus === 'loading' && (
              <p className="empty-state" role="status">Searching eBay for {searchedFor}...</p>
            )}

            {searchStatus === 'error' && (
              <p className="search-error" role="alert">{searchError}</p>
            )}

            {searchStatus === 'success' && (
              <section className="card">
                <h2 className="results-title">eBay prices</h2>
                {ownership === 'owned' && (
                  <div className="status-badge status-badge-owned">Already in the library's collection</div>
                )}
                {ownership === 'not-owned' && (
                  <div className="status-badge">Not in the library's collection</div>
                )}
                {offers.length === 0 ? (
                  <p className="results-summary">No Buy It Now listings found for {searchedFor}.</p>
                ) : (
                  <>
                    <div className="results-controls">
                      <label className="results-limit">
                        <span>Show</span>
                        <select
                          className="results-limit-select"
                          value={resultLimit}
                          onChange={(event) => setResultLimit(Number(event.target.value))}
                        >
                          {RESULT_LIMITS.map((limit) => (
                            <option key={limit} value={limit}>{limit}</option>
                          ))}
                        </select>
                        <span>cheapest</span>
                      </label>
                    </div>

                    <p className="results-summary">
                      Showing the {cheapestOffers.length} cheapest of {offers.length} {offers.length === 1 ? 'listing' : 'listings'} for {searchedFor}
                      {offerSort.key === null ? ', lowest price first.' : '.'} Click a column heading to sort.
                    </p>
                    <div className="table-wrapper">
                      <table className="results-table">
                        <thead>
                          <tr>
                            <SortHeader label="Listing" columnKey="title" sort={offerSort} onSort={toggleOfferSort} />
                            <SortHeader label="Condition" columnKey="condition" sort={offerSort} onSort={toggleOfferSort} />
                            <SortHeader label="Price" columnKey="price" sort={offerSort} onSort={toggleOfferSort} className="numeric" />
                            <SortHeader label="Shipping" columnKey="shipping" sort={offerSort} onSort={toggleOfferSort} className="numeric" />
                            <SortHeader label="Total" columnKey="total" sort={offerSort} onSort={toggleOfferSort} className="numeric" />
                          </tr>
                        </thead>
                        <tbody>
                          {sortedOffers.map((offer) => (
                            <tr key={offer.link}>
                              <td className="listing-title">
                                <a href={offer.link} target="_blank" rel="noopener noreferrer">{offer.title}</a>
                              </td>
                              <td>{offer.condition}</td>
                              <td className="numeric">{formatPrice(offer.price)}</td>
                              <td className="numeric">{formatPrice(offer.shipping)}</td>
                              <td className="numeric">{formatPrice(offer.total)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </section>
            )}
          </div>

          {/* right: least-used report and its results */}
          <div className="dashboard-column">
            <section className="card search-panel">
              <h2 className="search-title">Least-used report</h2>
              <p className="search-intro">Find the 5 least-loaned items in the section an ISBN would be shelved in.</p>

              <form onSubmit={handleGenerateReport}>
                <label className="search-label" htmlFor="report-isbn">ISBN</label>
                <div className="search-row">
                  <input
                    className="search-input"
                    type="text"
                    id="report-isbn"
                    name="report-isbn"
                    placeholder="e.g. 9781433502415"
                    autoComplete="off"
                    value={reportIsbnInput}
                    onChange={(event) => setReportIsbnInput(event.target.value)}
                  />

                  <button className="search-button" type="submit">Generate report</button>
                </div>
              </form>
            </section>

            {reportStatus === 'idle' && (
              <p className="empty-state">Your report will appear here after you generate one.</p>
            )}

            {reportStatus === 'loading' && (
              <p className="empty-state" role="status">Generating report for {reportIsbn}...</p>
            )}

            {reportStatus === 'error' && (
              <p className="search-error" role="alert">{reportError}</p>
            )}

            {reportStatus === 'success' && (
              <section className="card report-card">
                <h2 className="results-title">Least-used items</h2>
                {reportItems.length === 0 ? (
                  <p className="results-summary">No items found in the same section as {reportIsbn}.</p>
                ) : (
                  <>
                    <p className="results-summary">
                      {reportItems.length} least-loaned {reportItems.length === 1 ? 'item' : 'items'} in the section {reportIsbn} would go in.
                    </p>
                    <ReportTable items={reportItems} />

                    {/* saving is only offered once per generated report, so it can't be saved twice */}
                    <div className="report-actions">
                      <button
                        className="search-button"
                        type="button"
                        onClick={handleSaveReport}
                        disabled={saveReportStatus === "saving" || saveReportStatus === "success"}
                      >
                        {saveReportStatus === "saving" && "Saving..."}
                        {saveReportStatus === "success" && "Saved ✓"}
                        {(saveReportStatus === "idle" || saveReportStatus === "error") && "Save report"}
                      </button>

                      {saveReportStatus === "success" && (
                        <p className="results-summary report-saved-note" role="status">
                          Added to your <Link to="/saved-reports" className="inline-link">saved reports</Link>.
                        </p>
                      )}

                      {saveReportStatus === "error" && (
                        <p className="search-error" role="alert">
                          {saveReportError}
                        </p>
                      )}
                    </div>
                  </>
                )}

              </section>
            )}
          </div>
        </div>
      </main>
    </>
  );
}

export default Dashboard;
