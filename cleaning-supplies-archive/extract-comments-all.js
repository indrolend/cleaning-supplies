// ===
// Extract All Comments
// Purpose: Extract all non-code (comment) text from JS files for review and AI context.
// When to run: Before code review, documentation, or as part of the audit pipeline.
// Affects: CODE_COMMENTS_ALL.md
// ===
// cleaning-supplies/extract-comments-all.js
// Extracts all non-code (comment) text from all JS files in the repo and collects it in CODE_COMMENTS_ALL.md

const fs = require("fs");
const path = require("path");

const ROOTS = [
  path.join(__dirname, "..", "js"),
  path.join(__dirname, "..", "legacy", "js"),
  path.join(__dirname, "..", "asymptote", "src"),
  path.join(__dirname, "..", "backend"),
  // Add more roots as needed
];
const OUTPUT = path.join(__dirname, "..", "CODE_COMMENTS_ALL.md");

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
for (const root of ROOTS) {
  if (fs.existsSync(root)) {
    walkDir(root, (file) => {
      const { comments } = extractComments(file);
      if (comments.length) {
        all.push(
          `# ${path.relative(process.cwd(), file)}\n` +
            comments.join("\n") +
            "\n",
        );
      }
    });
  }
}

fs.writeFileSync(OUTPUT, all.join("\n---\n\n"));
console.log(`Extracted comments to ${OUTPUT}`);
