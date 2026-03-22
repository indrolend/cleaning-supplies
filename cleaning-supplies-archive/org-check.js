// ===
// Organization Check
// Purpose: Enforce feature-folder discipline, flag loose files and junk folders in js/spa.
// When to run: After adding/moving files, or as part of the audit pipeline.
// Affects: logs to console, guides refactoring.
// ===
// cleaning-supplies/org-check.js
// Organization check script for feature-folder discipline and fat-cutting

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "js", "spa");
const JUNK_FOLDERS = ["helpers", "utils", "misc", "external", "scripts"];

function isFeatureFolder(name) {
  // Heuristic: not a junk folder, not a file, not engines/views/typography
  return (
    !JUNK_FOLDERS.includes(name) &&
    !name.endsWith(".js") &&
    !["engines", "views", "typography"].includes(name)
  );
}

function checkOrg(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const looseFiles = [];
  const junkFolders = [];
  const featureFolders = [];

  for (const entry of entries) {
    if (entry.isFile() && entry.name.endsWith(".js")) {
      looseFiles.push(entry.name);
    } else if (entry.isDirectory()) {
      if (JUNK_FOLDERS.includes(entry.name)) {
        junkFolders.push(entry.name);
      } else if (isFeatureFolder(entry.name)) {
        featureFolders.push(entry.name);
      }
    }
  }

  console.log("--- Organization Check (js/spa) ---");
  if (looseFiles.length) {
    console.log("Loose files (not in feature folders):", looseFiles);
  } else {
    console.log("No loose files.");
  }
  if (junkFolders.length) {
    console.log("Junk folders detected:", junkFolders);
  } else {
    console.log("No junk folders.");
  }
  if (featureFolders.length) {
    console.log("Feature folders:");
    for (const folder of featureFolders) {
      const count = fs.readdirSync(path.join(dir, folder)).length;
      console.log(`  - ${folder} (${count} items)`);
    }
  } else {
    console.log("No feature folders detected.");
  }
}

checkOrg(ROOT);
