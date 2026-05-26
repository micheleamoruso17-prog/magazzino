const xlsx = require('xlsx');

try {
  const workbook = xlsx.readFile('anagrafica iniziale.xlsx');
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = xlsx.utils.sheet_to_json(sheet);
  
  console.log("Number of rows:", data.length);
  console.log("First 3 rows:");
  console.log(JSON.stringify(data.slice(0, 3), null, 2));
} catch (e) {
  console.error(e);
}
