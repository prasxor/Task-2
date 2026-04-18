const nunjucks = require('nunjucks');
const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src/templates');
const distDir = path.join(__dirname, 'dist');
const publicDir = path.join(__dirname, 'public');

// Create dist dir
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Copy public assets
function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (let entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

copyDir(publicDir, distDir);

// Configure Nunjucks
nunjucks.configure(srcDir, { autoescape: true });

// Compile files
const files = ['index.njk', 'about.njk', 'contact.njk'];

files.forEach(file => {
  console.log(`Compiling ${file}...`);
  const html = nunjucks.render(file);
  const outName = file.replace('.njk', '.html');
  fs.writeFileSync(path.join(distDir, outName), html);
});

console.log('Build complete!');
