const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const resumes = [
  {
    html: 'google_pm_enterprise_data_platform_resume_print.html',
    pdf:  'Sai_Sri_Charan_Kotamraju_CV_Google_PM_Enterprise_Data_Platform.pdf',
  },
  {
    html: 'google_pm_ai_garage_resume_print.html',
    pdf:  'Sai_Sri_Charan_Kotamraju_CV_Google_PM_AI_Garage.pdf',
  },
  {
    html: 'google_pm_payments_platform_resume_print.html',
    pdf:  'Sai_Sri_Charan_Kotamraju_CV_Google_PM_Payments_Platform.pdf',
  },
];

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  for (const resume of resumes) {
    const htmlPath = path.resolve('E:/CareerHelper/outputs/' + resume.html);
    const pdfPath  = path.resolve('E:/CareerHelper/outputs/' + resume.pdf);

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
    console.log('Generated:', resume.pdf, '|', stats.size, 'bytes');
  }

  await browser.close();
})();
