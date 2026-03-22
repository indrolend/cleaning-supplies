#!/usr/bin/env node
// ===
// Annotate Dependency Graph
// Purpose: Map each dependency graph node to its context from CODE_COMMENTS_ALL.md for traceability.
// When to run: After generating dependency-graph.svg and CODE_COMMENTS_ALL.md, or as part of the audit pipeline.
// Affects: dependency-graph-annotations.json
// ===
// cleaning-supplies/annotate-dep-graph.js
// Annotates dependency graph nodes with context from CODE_COMMENTS_ALL.md

const fs = require("fs");
const path = require("path");

const SVG_PATH = path.join(__dirname, "..", "dependency-graph.svg");
const COMMENTS_PATH = path.join(__dirname, "..", "CODE_COMMENTS_ALL.md");
const OUTPUT_PATH = path.join(
  __dirname,
  "..",
  "dependency-graph-annotations.json",
);

// 1. Parse SVG for node filenames
const svg = fs.readFileSync(SVG_PATH, "utf8");
const nodeRegex = /<text[^>]*>([^<]+\.js)<\/text>/g;
let match,
  nodes = [];
while ((match = nodeRegex.exec(svg))) {
  nodes.push(match[1]);
}

// 2. Parse CODE_COMMENTS_ALL.md for per-file context
const md = fs.readFileSync(COMMENTS_PATH, "utf8");
const sectionRegex = /^# ([^\n]+)\n([\s\S]*?)(?=\n---|$)/gm;
let sectionMap = {};
while ((match = sectionRegex.exec(md))) {
  const file = match[1].replace(/^\.*\//, ""); // strip leading ./
  const context = match[2].trim();
  sectionMap[file] = context;
}

// 3. Map each node to its context (header/summary comments)

// Helper: find section whose key ends with the node name
function findContext(node) {
  if (sectionMap[node]) return sectionMap[node];
  if (sectionMap[path.basename(node)]) return sectionMap[path.basename(node)];
  // Try to find by suffix match
  const matchKey = Object.keys(sectionMap).find((k) => k.endsWith(node));
  if (matchKey) return sectionMap[matchKey];
  return "(no context found)";
}

let annotations = {};
for (const node of nodes) {
  let context = findContext(node);
  annotations[node] = context;
}

fs.writeFileSync(OUTPUT_PATH, JSON.stringify(annotations, null, 2));
console.log(`Dependency graph annotated: ${OUTPUT_PATH}`);
