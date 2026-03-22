// ===
// Cleaning Supplies
// Purpose: Run ESLint, Prettier, and JSCPD (code clone detection) across the repo.
// When to run: Before commits, before/after refactors, or as part of the audit pipeline.
// Affects: code formatting, logs/
// Note: JSCPD can be run less frequently if not actively refactoring clones.
// ===
// cleaning-supplies/cleaning-supplies.mjs
import ora from "ora";
import { exec } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LOG_DIR = path.join(__dirname, "logs");
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR);

const tasks = [
  {
    name: "ESLint (autofix)",
    command:
      "npx eslint . --ext .js,.jsx,.ts,.tsx --ignore-path .gitignore --fix -f stylish > cleaning-supplies/logs/eslint.log 2>&1",
    log: "eslint.log",
    summary: (log) => {
      const errors = (log.match(/error/g) || []).length;
      return errors ? `${errors} errors` : "All clean!";
    },
  },
  {
    name: "Prettier (autofix)",
    command:
      "npx prettier --write . > cleaning-supplies/logs/prettier.log 2>&1",
    log: "prettier.log",
    summary: (log) => {
      const changed = (log.match(/changed/g) || []).length;
      return changed ? `${changed} files formatted` : "All clean!";
    },
  },
  {
    name: "JSCPD",
    command:
      "npx jscpd . --min-tokens 50 --reporters console --ignore node_modules,external,assets,tests > cleaning-supplies/logs/jscpd.log 2>&1",
    log: "jscpd.log",
    summary: (log) => {
      const clones = (log.match(/Clone found/g) || []).length;
      return clones ? `${clones} code clones` : "No clones!";
    },
  },
  // Add more tools here if needed
];

const run = async () => {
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
};

run();
