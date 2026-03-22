#!/usr/bin/env node
// cleaning-supplies/cleaning-supplies.js
// Unified cleaning script with spinner/progress bar and summary output

const { exec } = require("child_process");
const ora = require("ora");
const fs = require("fs");
const path = require("path");

const LOG_DIR = path.join(__dirname, "logs");
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR);

const tasks = [
  {
    name: "ESLint",
    command:
      "npx eslint . --ext .js,.jsx,.ts,.tsx --ignore-path .gitignore -f stylish > cleaning-supplies/logs/eslint.log 2>&1",
    log: "eslint.log",
    summary: (log) => {
      const errors = (log.match(/error/g) || []).length;
      return errors ? `${errors} errors` : "All clean!";
    },
  },
  {
    name: "Prettier",
    command:
      "npx prettier --check . > cleaning-supplies/logs/prettier.log 2>&1",
    log: "prettier.log",
    summary: (log) => {
      const changed = (log.match(/changed/g) || []).length;
      return changed ? `${changed} files need formatting` : "All clean!";
    },
  },
  {
    name: "JSCPD",
    command:
      "npx jscpd . --min-tokens 50 --reporters console > cleaning-supplies/logs/jscpd.log 2>&1",
    log: "jscpd.log",
    summary: (log) => {
      const clones = (log.match(/Clone found/g) || []).length;
      return clones ? `${clones} code clones` : "No clones!";
    },
  },
  // Add more tools here if needed
];

(async () => {
  console.log("Cleaning Supplies: Running all checks...");
  for (const task of tasks) {
    const spinner = ora(`Running ${task.name}...`).start();
    await new Promise((resolve) => {
      exec(task.command, { cwd: path.resolve(__dirname, "..") }, (err) => {
        spinner.succeed(`${task.name} done.`);
        resolve();
      });
    });
  }

  // Print summary
  console.log("\n---- Cleaning Summary ----");
  for (const task of tasks) {
    const logPath = path.join(LOG_DIR, task.log);
    let log = "";
    if (fs.existsSync(logPath)) {
      log = fs.readFileSync(logPath, "utf8");
    }
    console.log(`${task.name}: ${task.summary(log)}`);
  }
  console.log("See cleaning-supplies/logs/ for details.");
})();
