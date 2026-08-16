const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const CHROME = '"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"';
const dir = __dirname;
const htmlPath = path.join(dir, 'Sai_Sri_Charan_Kotamraju_CV_PaloAltoNetworks_SeniorProductOwner.html');
const pdfPath = path.join(dir, 'Sai_Sri_Charan_Kotamraju_CV_PaloAltoNetworks_SeniorProductOwner.pdf');
const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');

const cmd = `${CHROME} --headless=new --disable-gpu --print-to-pdf="${pdfPath}" --print-to-pdf-no-header --no-margins "${fileUrl}"`;

execSync(cmd, { stdio: 'pipe', timeout: 30000 });
const size = fs.statSync(pdfPath).size;
console.log(`PDF: ${path.basename(pdfPath)} (${Math.round(size / 1024)} KB)`);
