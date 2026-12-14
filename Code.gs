// Bandung Highlands Escape: shared bill splitter backend.
// Paste this whole file into Extensions > Apps Script of a new Google Sheet,
// then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).

// Must match SPLIT_CODE in config.js. The website sends it automatically.
// If you change it here, change it in config.js too.
const GROUP_CODE = 'bandung-a916b5';
const SHEET_NAME = 'Expenses';
const HEAD = ['id', 'desc', 'amt', 'cur', 'by', 'among', 'ts'];

function sheet_() {
  const ss = SpreadsheetApp.getActive();
  let s = ss.getSheetByName(SHEET_NAME);
  if (!s) {
    s = ss.insertSheet(SHEET_NAME);
    s.appendRow(HEAD);
    s.setFrozenRows(1);
  }
  return s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
}

// Stop a description like "=IMPORTXML(...)" from running as a formula.
function safe_(t, max) {
  t = String(t == null ? '' : t).slice(0, max);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

function list_() {
  const s = sheet_();
  if (s.getLastRow() < 2) return [];
  return s.getRange(2, 1, s.getLastRow() - 1, HEAD.length).getValues()
    .filter(r => r[0] !== '')
    .map(r => ({
      id: String(r[0]),
      desc: String(r[1]).replace(/^'/, ''),
      amt: Number(r[2]),
      cur: String(r[3]),
      by: String(r[4]),
      among: String(r[5]).split(',').filter(Boolean),
      ts: Number(r[6])
    }));
}

function doGet(e) {
  if ((e.parameter.code || '') !== GROUP_CODE) return json_({ error: 'bad_code' });
  return json_({ items: list_() });
}

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return json_({ error: 'bad_request' }); }
  if (b.code !== GROUP_CODE) return json_({ error: 'bad_code' });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const s = sheet_();
    if (b.action === 'add' && b.item) {
      const x = b.item;
      const amt = Number(x.amt);
      if (!(amt > 0) || ['IDR', 'MYR'].indexOf(x.cur) < 0) return json_({ error: 'bad_item' });
      s.appendRow([
        safe_(x.id, 40), safe_(x.desc, 80), amt, x.cur, safe_(x.by, 30),
        safe_((x.among || []).join(','), 200), Number(x.ts) || Date.now()
      ]);
    } else if (b.action === 'delete' && b.id) {
      const ids = s.getRange(1, 1, s.getLastRow(), 1).getValues();
      for (let i = ids.length - 1; i >= 1; i--) {
        if (String(ids[i][0]) === String(b.id)) s.deleteRow(i + 1);
      }
    }
    return json_({ items: list_() });
  } finally {
    lock.releaseLock();
  }
}
