#!/usr/bin/env node
// ===
// Unified Audit Pipeline
// Purpose: Run all cleaning, org-check, comment extraction, summary, dependency graph, and annotation steps in one go.
// When to run: Any time you want a full audit or before a major refactor/review.
// Affects: CODE_COMMENTS_ALL.md, dependency-graph.svg, dependency-graph-annotations.json, logs/
// ===
// cleaning-supplies/audit-pipeline.js
// Unified code audit pipeline: cleaning, comment extraction, dependency graph, cross-reference

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

function run(cmd, desc) {
  console.log(`\n=== ${desc} ===`);
  try {
    execSync(cmd, { stdio: "inherit" });
  } catch (e) {
    console.error(`Error running: ${cmd}`);
    process.exit(1);
  }
}

function main() {
  // 1. Run all cleaning scripts
  run(
    "node cleaning-supplies/cleaning-supplies.mjs",
    "Cleaning (lint, format, duplicate detection)",
  );
  run("node cleaning-supplies/org-check.js", "Organization Check");

  // 2. Extract and summarize comments
  run("node cleaning-supplies/extract-comments-all.js", "Extract All Comments");
  run("node generate-comments-summary.js", "Generate Comments Summary");

  // 3. Generate dependency graph (madge required)
  const madgeOut = "dependency-graph.svg";
  run(
    "npx madge --image " + madgeOut + " js/spa",
    "Generate Dependency Graph (SPA)",
  );

  // 4. Cross-reference: flag files with no comments and no dependencies
  // Parse CODE_COMMENTS_ALL.md summary
  const commentsMd = fs.readFileSync("CODE_COMMENTS_ALL.md", "utf8");
  const noCommentSection = commentsMd.match(
    /## 🟠 Files with NO comments\n([\s\S]*?)\n##/,
  );
  let noCommentFiles = [];
  if (noCommentSection && noCommentSection[1]) {
    noCommentFiles = noCommentSection[1]
      .split("\n")
      .map((l) => l.replace(/^- /, "").trim())
      .filter(Boolean);
  }

  // Parse madge output (SVG) for nodes with no edges (leaves)
  let svg = fs.readFileSync(madgeOut, "utf8");
  let leafFiles = [];
  let nodeRegex = /<text[^>]*>([^<]+\.js)<\/text>/g;
  let nodes = [];
  let match;
  while ((match = nodeRegex.exec(svg))) {
    nodes.push(match[1]);
  }
  // Find files that appear only once (not referenced by others)
  let edgeRegex = /<title>([^<]+)\n[^<]*\n([^<]*)<\/title>/g;
  let referenced = new Set();
  while ((match = edgeRegex.exec(svg))) {
    let [, from, to] = match;
    referenced.add(to.trim());
  }
  leafFiles = nodes.filter((n) => !referenced.has(n));

  // Cross-reference: files with no comments AND no dependents
  let deadFiles = noCommentFiles.filter((f) =>
    leafFiles.some((l) => l.includes(path.basename(f))),
  );

  // 5. Output audit summary
  let auditSummary = [
    "\n<!-- AUDIT SUMMARY START -->",
    "# 🧹 Unified Code Audit Summary",
    "",
    "## 🚩 Files with NO comments AND no dependents (likely dead code)",
    deadFiles.length ? deadFiles.map((f) => `- ${f}`).join("\n") : "- (none)",
    "",
    "## 📈 Dependency graph: see dependency-graph.svg",
    "<!-- AUDIT SUMMARY END -->",
    "",
  ].join("\n");

  // Insert/replace at top of CODE_COMMENTS_ALL.md
  let md = commentsMd.replace(
    /<!-- AUDIT SUMMARY START -->(.|\n|\r)*?<!-- AUDIT SUMMARY END -->/g,
    "",
  );
  fs.writeFileSync("CODE_COMMENTS_ALL.md", auditSummary + md, "utf8");
  console.log("\nUnified audit summary added to CODE_COMMENTS_ALL.md");

  // 6. Annotate dependency graph nodes with context
  run(
    "node cleaning-supplies/annotate-dep-graph.js",
    "Annotate dependency graph nodes with context from CODE_COMMENTS_ALL.md",
  );
}

if (require.main === module) main();
