#!/bin/sh
echo "Running ESLint..."
npx eslint ../js/spa ../external/particlecarousel-main ../external/motion-icons-main ../legacy/js ../backend

echo "Running Prettier..."
npx prettier --check ../js/spa ../external/particlecarousel-main ../external/motion-icons-main ../legacy/js ../backend

echo "Checking for duplicate code (jscpd)..."
npx jscpd ../js/spa ../external/particlecarousel-main ../external/motion-icons-main ../legacy/js ../backend

echo "Checking for unused dependencies (depcheck)..."
npx depcheck ..
