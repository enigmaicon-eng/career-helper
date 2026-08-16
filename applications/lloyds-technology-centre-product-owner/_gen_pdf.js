const path = require('path');
const fs = require('fs');
const puppeteer = require('puppeteer');

const dir = __dirname;
const htmlPath = path.join(dir, 'Sai_Sri_Charan_Kotamraju_CV_LloydsTechnologyCentre_ProductOwner.html');
const pdfPath = path.join(dir, 'Sai_Sri_Charan_Kotamraju_CV_LloydsTechnologyCentre_ProductOwner.pdf');
const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  });
  const page = await browser.newPage();
  await page.goto(fileUrl, { waitUntil: 'networkidle0' });
  await page.pdf({
    path: pdfPath,
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: false,
    margin: { top: '0mm', bottom: '0mm', left: '0mm', right: '0mm' },
  });
  await browser.close();
  const size = fs.statSync(pdfPath).size;
  console.log(`PDF: ${path.basename(pdfPath)} (${Math.round(size / 1024)} KB)`);
})();
