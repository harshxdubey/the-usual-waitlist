/**
 * the usual. — waitlist → Google Sheet
 *
 * Paste this into an Apps Script project (script.new or Extensions → Apps Script),
 * then Deploy → New deployment → Web app (Execute as: Me, Access: Anyone).
 * Copy the web-app URL into WAITLIST_ENDPOINT in index.html.
 */

const SPREADSHEET_ID = '1TPRGBVja-1cDSwQd9-cBHXE9mc74R_ixNEd1nS9Z8Vg'; // the usual. waitlist
const SHEET_NAME = 'Waitlist';
const HEADERS = ['Joined at', 'Name', 'Phone', 'Wants', 'Source', 'Status', 'WhatsApp', 'Fav roll', 'Fav bowl', 'Where'];
const ROLLS = ['Jeera Aloo-Chana', 'Beans Palya', 'Gobi-Matar', 'Paneer Ghee Roast'];
const BOWLS = ROLLS.concat(['Ghar Thali']);

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // bots fill the hidden "company" field; pretend it worked
    if (data.company) return reply({ status: 'ok' });

    const name = String(data.name || '').trim().slice(0, 60);
    const digits = String(data.phone || '').replace(/\D/g, '').slice(-10);
    if (name.length < 2 || !/^[6-9]\d{9}$/.test(digits)) return reply({ status: 'invalid' });
    const phone = '+91' + digits;

    const sheet = getSheet();
    const last = sheet.getLastRow();
    if (last > 1) {
      const phones = sheet.getRange(2, 3, last - 1, 1).getDisplayValues().flat();
      if (phones.includes(phone)) return reply({ status: 'exists', count: last - 1 });
    }

    const row = last + 1;
    sheet.getRange(row, 1, 1, 6).setValues([[
      new Date(),
      name,
      phone,
      String(data.item || '').slice(0, 60),
      String(data.source || 'direct').slice(0, 40),
      'new',
    ]]);
    sheet.getRange(row, 7).setFormula(
      '=HYPERLINK("https://wa.me/91' + digits + '?text=" & ENCODEURL("Hi ' + name.replace(/"/g, '') +
      ', this is Harsh from the usual. Thanks for joining the lunch waitlist!"), "Message")'
    );
    sheet.getRange(row, 8, 1, 3).setValues([[
      ROLLS.includes(data.roll) ? data.roll : '',
      BOWLS.includes(data.bowl) ? data.bowl : '',
      cleanText(data.where, 80),
    ]]);
    return reply({ status: 'ok', position: row - 1, count: row - 1 });
  } catch (err) {
    return reply({ status: 'error' });
  } finally {
    lock.releaseLock();
  }
}

// the page calls this for the live "people on the waitlist" counter
function doGet() {
  return reply({ status: 'live', count: Math.max(getSheet().getLastRow() - 1, 0) });
}

function getSheet() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.getRange('C:C').setNumberFormat('@');           // keep +91 as text
    sheet.getRange('A:A').setNumberFormat('dd mmm yyyy, h:mm am/pm');
    sheet.getRange('F2:F').setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(['new', 'contacted', 'converted', 'not interested']).build()
    );
  }
  if (sheet.getRange(1, 8).getValue() !== 'Fav roll') {
    sheet.getRange(1, 8, 1, 2).setValues([['Fav roll', 'Fav bowl']]).setFontWeight('bold');
  }
  if (sheet.getRange(1, 10).getValue() !== 'Where') {
    sheet.getRange(1, 10).setValue('Where').setFontWeight('bold');
  }
  return sheet;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// run once from the editor: asks for permission and creates the Waitlist tab
function setup() {
  getSheet();
}

// free text from the form: trim, cap length, and never let it run as a formula
function cleanText(v, max) {
  const t = String(v || '').replace(/\s+/g, ' ').trim().slice(0, max);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}
