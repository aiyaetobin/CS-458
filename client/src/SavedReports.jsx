import React, { useEffect, useState } from 'react';
import UserMenu from './UserMenu.jsx';
import ReportTable from './ReportTable.jsx';
import { Link } from './router.jsx';

// SQLite stores CURRENT_TIMESTAMP as UTC "YYYY-MM-DD HH:MM:SS" with no zone,
// so mark it as UTC before showing it in the user's local time
function formatSavedDate(createdAt)
{
  const date = new Date(`${createdAt.replace(' ', 'T')}Z`);
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function SavedReports({ user, onSignOut })
{
  const [status, setStatus] = useState('loading'); // loading, success, or error
  const [error, setError] = useState('');
  const [reports, setReports] = useState([]);
  const [openId, setOpenId] = useState(null); // which report is expanded
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() =>
  {
    document.title = 'Saved reports · BOOK-LOOK';
    return () =>
    {
      document.title = 'CS458 - BOOK-LOOK';
    };
  }, []);

  useEffect(() =>
  {
    const controller = new AbortController();

    fetch('http://localhost:3000/api/reports', {
      credentials: 'include',
      signal: controller.signal,
    })
      .then(async (response) =>
      {
        const data = await response.json();
        if (!response.ok)
        {
          throw new Error(data.error || 'Could not load saved reports.');
        }
        setReports(data.reports);
        // open the newest report so the page isn't just a list of headers
        setOpenId(data.reports[0]?.id ?? null);
        setStatus('success');
      })
      .catch((fetchError) =>
      {
        if (fetchError.name === 'AbortError')
        {
          return;
        }
        console.error('Error loading saved reports:', fetchError);
        setError('Could not load your saved reports. Please try again.');
        setStatus('error');
      });

    return () => controller.abort();
  }, []);

  const handleDelete = async (report) =>
  {
    const confirmed = window.confirm(
      `Delete the saved report for ISBN ${report.searchedIsbn}? This can't be undone.`
    );
    if (!confirmed)
    {
      return;
    }

    setDeleteError('');
    setDeletingId(report.id);

    try
    {
      const response = await fetch(`http://localhost:3000/api/reports/${report.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await response.json();

      if (!response.ok)
      {
        throw new Error(data.error || 'Delete failed');
      }

      setReports((current) => current.filter((item) => item.id !== report.id));
    } catch (deleteFailure)
    {
      console.error('Error deleting report:', deleteFailure);
      setDeleteError(`Could not delete the report for ISBN ${report.searchedIsbn}. Please try again.`);
    } finally
    {
      setDeletingId(null);
    }
  };

  return (
    <>
      <header className="topbar">
        <Link to="/" className="topbar-brand">BOOK-LOOK</Link>
        <UserMenu user={user} onSignOut={onSignOut} />
      </header>

      <main className="dashboard-main">
        <Link to="/" className="back-link">← Back to search</Link>

        <div className="page-heading">
          <h1 className="search-title">Saved reports</h1>
          {status === 'success' && reports.length > 0 && (
            <p className="results-summary">
              {reports.length} saved {reports.length === 1 ? 'report' : 'reports'}
            </p>
          )}
        </div>

        {status === 'loading' && (
          <p className="empty-state" role="status">Loading your saved reports...</p>
        )}

        {status === 'error' && (
          <p className="search-error" role="alert">{error}</p>
        )}

        {deleteError && (
          <p className="search-error saved-delete-error" role="alert">{deleteError}</p>
        )}

        {status === 'success' && reports.length === 0 && (
          <div className="empty-state">
            <p className="saved-empty-text">You haven't saved any reports yet.</p>
            <p className="saved-empty-text">
              Generate a least-used report on the <Link to="/" className="inline-link">search page</Link> and
              click <strong>Save report</strong> to keep it here.
            </p>
          </div>
        )}

        {status === 'success' && reports.length > 0 && (
          <ul className="saved-list">
            {reports.map((report) =>
            {
              const items = report.reportData?.items ?? [];
              const isOpen = openId === report.id;
              const panelId = `saved-report-${report.id}`;

              return (
                <li className="card saved-report" key={report.id}>
                  <div className="saved-report-header">
                    <button
                      className="saved-report-toggle"
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenId(isOpen ? null : report.id)}
                    >
                      <span className="saved-report-caret" aria-hidden="true">{isOpen ? '▼' : '▶'}</span>
                      <span>
                        <span className="saved-report-isbn">ISBN {report.searchedIsbn}</span>
                        <span className="saved-report-meta">
                          Saved {formatSavedDate(report.createdAt)} · {items.length} {items.length === 1 ? 'item' : 'items'}
                        </span>
                      </span>
                    </button>

                    <button
                      className="delete-button"
                      type="button"
                      disabled={deletingId === report.id}
                      onClick={() => handleDelete(report)}
                    >
                      {deletingId === report.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>

                  {isOpen && (
                    <div className="saved-report-body" id={panelId}>
                      {items.length === 0 ? (
                        <p className="results-summary">This report had no items.</p>
                      ) : (
                        <ReportTable items={items} />
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </>
  );
}

export default SavedReports;
