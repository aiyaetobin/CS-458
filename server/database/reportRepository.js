
const db = require("./db");

function saveReport(userId, searchedIsbn, reportData) {
    const statement = db.prepare(`
        INSERT INTO reports (
            user_id,
            searched_isbn,
            report_data
        )
        VALUES(?,?,?)
        `);

        const result = statement.run(
            userId,
            searchedIsbn,
            JSON.stringify(reportData)
        );

        return Number( result.lastInsertRowid);

}

// newest first; only ever returns the given user's own reports
function getReportsForUser(userId) {
    const rows = db.prepare(`
        SELECT
            id,
            searched_isbn AS searchedIsbn,
            report_data AS reportData,
            created_at AS createdAt
        FROM reports
        WHERE user_id = ?
        ORDER BY created_at DESC, id DESC
        `).all(userId);

    return rows.map((row) => ({
        ...row,
        reportData: JSON.parse(row.reportData)
    }));
}

// the user_id check stops one user deleting another user's report
// returns true if a report was deleted
function deleteReport(userId, reportId) {
    const result = db.prepare(`
        DELETE FROM reports
        WHERE id = ? AND user_id = ?
        `).run(reportId, userId);

    return result.changes > 0;
}

module.exports = {saveReport, getReportsForUser, deleteReport};
