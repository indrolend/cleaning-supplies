// cleaning-supplies/extract-comments.js
// Extracts all non-code (comment) text from JS files in js/spa and collects it in CODE_COMMENTS.md

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "js", "spa");
const OUTPUT = path.join(__dirname, "..", "CODE_COMMENTS.md");

function walkDir(dir, cb) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDir(full, cb);
    } else if (entry.isFile() && entry.name.endsWith(".js")) {
      cb(full);
    }
  });
}

function extractComments(file) {
  const code = fs.readFileSync(file, "utf8");
  // Match // ... and /* ... */ comments
  const lineComments = code.match(/(^|\n)\s*\/\/.*$/gm) || [];
  const blockComments = code.match(/\/\*[\s\S]*?\*\//gm) || [];
  return { file, comments: [...lineComments, ...blockComments] };
}

const all = [];
walkDir(ROOT, (file) => {
  const { comments } = extractComments(file);
  if (comments.length) {
    all.push(`# ${path.relative(ROOT, file)}\n` + comments.join("\n") + "\n");
  }
});

fs.writeFileSync(OUTPUT, all.join("\n---\n\n"));
console.log(`Extracted comments to ${OUTPUT}`);
