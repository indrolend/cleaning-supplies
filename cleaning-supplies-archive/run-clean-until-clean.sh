#!/bin/sh

MAX_LOOPS=10
MAX_LOOPS=10
LOOP_COUNT=0
REPO_ROOT="$(pwd)"
TARGETS="./**/*.{js,jsx,ts,tsx,css,html,json,md}"
EXCLUDES="!./node_modules/** !./.git/** !./external/** !./legacy/** !./.Trash/**"
LOGDIR="logs"
mkdir -p "$LOGDIR"
while [ $LOOP_COUNT -lt $MAX_LOOPS ]; do
  echo "Running ESLint (with --fix)..."
  node_modules/.bin/eslint --fix . --ext .js,.jsx,.ts,.tsx > "$LOGDIR/eslint.log" 2>&1 && echo "ESLint done. (see $LOGDIR/eslint.log)"
  ESLINT_STATUS=$?

  echo "Running Prettier (with --write)..."
  node_modules/.bin/prettier --write $TARGETS $EXCLUDES > "$LOGDIR/prettier.log" 2>&1 && echo "Prettier done. (see $LOGDIR/prettier.log)"
  PRETTIER_STATUS=$?

  echo "Checking for duplicate code (jscpd)..."
  node_modules/.bin/jscpd . --ignore "**/node_modules/**,**/.git/**,**/external/**,**/legacy/**,**/.Trash/**" > "$LOGDIR/jscpd.log" 2>&1 && echo "JSCPD done. (see $LOGDIR/jscpd.log)"

  if [ $ESLINT_STATUS -eq 0 ] && [ $PRETTIER_STATUS -eq 0 ]; then
    echo "No more lint or formatting errors! All clean."
    break
  else
    echo "Errors found. Running again..."
  fi
  LOOP_COUNT=$((LOOP_COUNT+1))
done

if [ $LOOP_COUNT -eq $MAX_LOOPS ]; then
  echo "Reached max loop count ($MAX_LOOPS). Some errors may remain. Check ESLint and Prettier output above."
fi
