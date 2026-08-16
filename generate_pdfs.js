const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const { execSync } = require('child_process');

const CHROME = '"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"';
const OUTPUT_DIR = 'E:\\CareerHelper\\outputs';

const FILES = [
  {
    md: 'google_pm_ai_garage_resume.md',
    pdf: 'Sai_Sri_Charan_Kotamraju_CV_Google_PM_AI_Garage.pdf',
  },
  {
    md: 'google_pm_payments_platform_resume.md',
    pdf: 'Sai_Sri_Charan_Kotamraju_CV_Google_PM_Payments_Platform.pdf',
  },
  {
    md: 'google_pm_enterprise_data_platform_resume.md',
    pdf: 'Sai_Sri_Charan_Kotamraju_CV_Google_PM_Enterprise_Data_Platform.pdf',
  },
];

const CSS = `
@page {
  size: letter;
  margin: 0.45in 0.55in;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: Calibri, 'Gill Sans', Arial, sans-serif;
  font-size: 10pt;
  line-height: 1.32;
  color: #111;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

h1 {
  font-size: 21pt;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: #0d1b2a;
  margin-bottom: 3px;
}

.contact-line {
  font-size: 9pt;
  color: #444;
  margin-bottom: 4px;
  letter-spacing: 0.2px;
}

hr {
  border: none;
  border-top: 1px solid #ccc;
  margin: 5px 0;
}
.header-divider {
  border: none;
  border-top: 2px solid #0d1b2a;
  margin: 5px 0 8px;
}

h2 {
  font-size: 9pt;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1.4px;
  color: #0d1b2a;
  border-bottom: 1.5px solid #0d1b2a;
  padding-bottom: 2px;
  margin-top: 10px;
  margin-bottom: 5px;
  page-break-after: avoid;
}

.company-block {
  margin-top: 7px;
  page-break-inside: avoid;
}
.company-line {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.company-name {
  font-size: 10.5pt;
  font-weight: 700;
  color: #0d1b2a;
}
.company-meta {
  font-size: 9pt;
  color: #555;
  text-align: right;
}
.job-title {
  font-size: 9.5pt;
  font-style: italic;
  color: #333;
  margin-top: 1px;
  margin-bottom: 3px;
}

.skills-line {
  margin-bottom: 2px;
  line-height: 1.35;
}
.skills-line strong {
  font-weight: 700;
  color: #0d1b2a;
}

ul {
  padding-left: 13px;
  margin: 2px 0 3px;
}
li {
  margin-bottom: 1.5px;
  line-height: 1.3;
  page-break-inside: avoid;
}

.profile-text {
  line-height: 1.35;
  margin-bottom: 2px;
}

.footer-note { display: none; }

p { margin-bottom: 2px; }
a { color: #111; text-decoration: none; }
`;

function buildRenderer() {
  const state = { isContactLine: false, inProfile: false };
  const renderer = new marked.Renderer();

  renderer.heading = function (token) {
    const text = token.text;
    const depth = token.depth;

    if (depth === 1) {
      state.isContactLine = true;
      return `<h1>${text}</h1>\n<hr class="header-divider">\n`;
    }

    if (depth === 2) {
      state.inProfile = text.toUpperCase() === 'PROFILE';
      return `<h2>${text}</h2>\n`;
    }

    if (depth === 3) {
      const parts = text.split(' | ');
      const company = parts[0] || '';
      const location = parts.length >= 3 ? parts[1] : '';
      const dates = parts.length >= 3 ? parts[2] : (parts[1] || '');
      const meta = location ? `${location}&nbsp;&nbsp;|&nbsp;&nbsp;${dates}` : dates;
      return `<div class="company-block"><div class="company-line"><span class="company-name">${company}</span><span class="company-meta">${meta}</span></div>\n`;
    }

    return `<h${depth}>${text}</h${depth}>\n`;
  };

  renderer.paragraph = function (token) {
    const text = token.text;

    if (state.isContactLine) {
      state.isContactLine = false;
      return `<p class="contact-line">${text}</p>\n`;
    }

    if (/^\s*<strong>(Optimised for|Generated|Version):/.test(text)) {
      return '';
    }

    if (text.includes('Generated using Career Helper') || text.includes('File naming for submission')) {
      return `<p class="footer-note">${text}</p>\n`;
    }

    // Bold-only paragraph = job title
    if (/^<strong>[^<]+<\/strong>$/.test(text.trim())) {
      return `<p class="job-title">${text}</p>\n`;
    }

    // Skills line: starts with **Label:**
    if (/^<strong>[^:]+:<\/strong>/.test(text)) {
      return `<p class="skills-line">${text}</p>\n`;
    }

    if (state.inProfile) {
      return `<p class="profile-text">${text}</p>\n`;
    }

    return `<p>${text}</p>\n`;
  };

  renderer.hr = function () {
    return `<hr>\n`;
  };

  renderer.list = function (token) {
    const items = token.items.map(item => {
      const inner = item.tokens.map(t => {
        if (t.type === 'text' || t.type === 'paragraph') {
          return marked.parseInline(t.text || t.raw || '');
        }
        return '';
      }).join('');
      return `  <li>${inner}</li>`;
    }).join('\n');
    return `<ul>\n${items}\n</ul>\n`;
  };

  return renderer;
}

function stripMetadata(content) {
  return content
    .replace(/^\*\*Optimised for:\*\*.*$/m, '')
    .replace(/^\*\*Generated:\*\*.*$/m, '')
    .replace(/^\*\*Version:\*\*.*$/m, '')
    .replace(/^\*Generated using Career Helper.*$/m, '')
    .replace(/^\*File naming.*$/m, '');
}

function mdToHtml(mdContent) {
  const cleaned = stripMetadata(mdContent);
  const renderer = buildRenderer();
  const body = marked(cleaned, { renderer, breaks: false, gfm: true });

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>${CSS}</style>
</head>
<body>
${body}
</body>
</html>`;
}

for (const file of FILES) {
  const mdPath = path.join(OUTPUT_DIR, file.md);
  const htmlPath = path.join(OUTPUT_DIR, file.md.replace('.md', '_print.html'));
  const pdfPath = path.join(OUTPUT_DIR, file.pdf);

  console.log(`\nProcessing: ${file.md}`);

  const mdContent = fs.readFileSync(mdPath, 'utf8');
  const htmlContent = mdToHtml(mdContent);
  fs.writeFileSync(htmlPath, htmlContent, 'utf8');
  console.log(`  HTML: ${path.basename(htmlPath)}`);

  const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
  const cmd = `${CHROME} --headless=new --disable-gpu --print-to-pdf="${pdfPath}" --print-to-pdf-no-header --no-margins "${fileUrl}"`;

  try {
    execSync(cmd, { stdio: 'pipe', timeout: 30000 });
    const size = fs.statSync(pdfPath).size;
    console.log(`  PDF: ${file.pdf} (${Math.round(size / 1024)} KB)`);
  } catch (err) {
    console.error(`  ERROR: ${err.message}`);
    if (err.stderr) console.error(err.stderr.toString().slice(0, 300));
  }
}

console.log('\nAll done.');
