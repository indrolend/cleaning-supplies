#!/bin/sh
set -e
LOGDIR="logs"
mkdir -p "$LOGDIR"

echo "Running ESLint..."
npx eslint ../ --ext .js,.jsx,.ts,.tsx --fix > "$LOGDIR/eslint.log" 2>&1 && echo "ESLint done. (see $LOGDIR/eslint.log)"

echo "Running Prettier..."
npx prettier ../**/*.{js,jsx,ts,tsx,css,html,json,md} --write > "$LOGDIR/prettier.log" 2>&1 && echo "Prettier done. (see $LOGDIR/prettier.log)"

echo "Running JSCPD (copy/paste detector)..."
npx jscpd ../ --ignore "**/node_modules/**" > "$LOGDIR/jscpd.log" 2>&1 && echo "JSCPD done. (see $LOGDIR/jscpd.log)"

if [ -f ../package.json ]; then
	echo "Running depcheck (root)..."
	npx depcheck ../ > "$LOGDIR/depcheck-root.log" 2>&1 && echo "Depcheck (root) done. (see $LOGDIR/depcheck-root.log)"
fi

if [ -f ../backend/package.json ]; then
	echo "Running depcheck (backend)..."
	npx depcheck ../backend > "$LOGDIR/depcheck-backend.log" 2>&1 && echo "Depcheck (backend) done. (see $LOGDIR/depcheck-backend.log)"
fi

echo "All cleaning steps finished. See logs in $LOGDIR/ for details."
