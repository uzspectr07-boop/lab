'use strict';

const ExcelJS = require('exceljs');
const { deepSet } = require('./merge');

// Parses an uploaded .xlsx dataset.
// Besides the data grid, a workbook may carry an optional "__settings__" sheet
// (key | value rows) so a saved template can ship its own column mapping and
// render options together with the data. Those settings are merged into the
// per-import options object.
async function parseWorkbook(buffer) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer); // exceljs 4.4.0

  const options = {};
  const settings = wb.getWorksheet('__settings__');
  if (settings) {
    settings.eachRow((row) => {
      const key = cellText(row.getCell(1));
      if (!key) return;
      const value = row.getCell(2).value;
      deepSet(options, key, value); // template-supplied mapping/render options
    });
  }

  const sheet = wb.worksheets.find((w) => w.name !== '__settings__') || wb.worksheets[0];
  const rows = [];
  if (sheet) {
    sheet.eachRow((row) => {
      const values = Array.isArray(row.values) ? row.values.slice(1) : [];
      rows.push(values.map((v) => (v == null ? '' : v)));
    });
  }
  return { rows: rows.slice(0, 200), options };
}

function cellText(cell) {
  const v = cell && cell.value;
  if (v == null) return '';
  if (typeof v === 'object' && v.text) return String(v.text).trim();
  return String(v).trim();
}

module.exports = { parseWorkbook };
