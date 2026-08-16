const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const htmlPath = path.resolve('E:/CareerHelper/outputs/salesforce_senior_pm_resume_print.html');
  const pdfPath  = path.resolve('E:/CareerHelper/outputs/Sai_Sri_Charan_Kotamraju_CV_Salesforce_Senior_PM.pdf');

  const page = await browser.newPage();
  const html = fs.readFileSync(htmlPath, 'utf8');
  await page.setContent(html, { waitUntil: 'networkidle0' });

  await page.pdf({
    path: pdfPath,
    format: 'Letter',
    printBackground: true,
    margin: { top: '0', right: '0', bottom: '0', left: '0' },
  });

  await page.close();
  const stats = fs.statSync(pdfPath);
  console.log('Generated:', path.basename(pdfPath), '|', stats.size, 'bytes');

  await browser.close();
})();
