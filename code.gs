/**
 * Google Apps Script – Sandamali & Jayanga wedding: RSVP + Wishes
 *
 * Spreadsheet:
 * https://docs.google.com/spreadsheets/d/12hl5gZ3LqWDZnEmWxd9_rXYb04kj0BwTkP-M_uU_Spw/edit
 *
 * The website (src/googleSheets.ts) POSTs form-encoded data:
 *   sheet   = "rsvp" | "wishes"
 *   payload = JSON string of the form fields
 *
 * Tabs "RSVP" and "Wishes" are created automatically with headers.
 */

const SPREADSHEET_ID = '12hl5gZ3LqWDZnEmWxd9_rXYb04kj0BwTkP-M_uU_Spw';

const SHEETS = {
  rsvp: {
    tab: 'RSVP',
    headers: ['Timestamp', 'Name', 'Status', 'Guest Count', 'Message', 'Invite Type', 'Submitted At (client)'],
    row: function (p) {
      return [new Date(), p.name, p.status, p.guestCount, p.message, p.inviteType, p.submittedAt];
    },
    required: ['name', 'status'],
  },
  wishes: {
    tab: 'Wishes',
    headers: ['Timestamp', 'Name', 'Wish', 'Submitted At (client)'],
    row: function (p) {
      return [new Date(), p.name, p.wish, p.submittedAt];
    },
    required: ['name', 'wish'],
  },
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // avoid two guests writing the same row at once
  try {
    const params = (e && e.parameter) || {};
    const config = SHEETS[String(params.sheet || '').toLowerCase()];
    if (!config) return json_({ ok: false, message: 'Unknown sheet' });

    const payload = JSON.parse(params.payload || '{}');
    for (var i = 0; i < config.required.length; i++) {
      if (!String(payload[config.required[i]] || '').trim()) {
        return json_({ ok: false, message: 'Missing ' + config.required[i] });
      }
    }

    const sheet = getSheet_(config.tab, config.headers);
    const row = config.row(payload).map(function (v) {
      return v === undefined || v === null ? '' : sanitize_(v);
    });
    sheet.appendRow(row);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, message: String(err && err.message ? err.message : err) });
  } finally {
    lock.releaseLock();
  }
}

// Visiting the web app URL in a browser shows this – handy to check the deployment.
function doGet() {
  return json_({ ok: true, message: 'Wedding RSVP/Wishes endpoint is running' });
}

function getSheet_(name, headers) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Stop guest text such as "=HYPERLINK(...)" being run as a formula in the sheet.
function sanitize_(v) {
  if (v instanceof Date) return v;
  const s = String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
