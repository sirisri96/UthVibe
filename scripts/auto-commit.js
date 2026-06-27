#!/usr/bin/env node
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const pkgPath = path.join(root, 'package.json');
if (!fs.existsSync(pkgPath)) {
  console.error('package.json not found');
  process.exit(1);
}
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const semver = (v) => v.split('.').map((n) => parseInt(n, 10));
let [major, minor, patch] = semver(pkg.version || '0.0.0');
patch = patch + 1;
const newVersion = [major, minor, patch].join('.');
pkg.version = newVersion;
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
try {
  execSync('git add -A', { stdio: 'inherit', cwd: root });
  execSync(`git add ${pkgPath}`, { stdio: 'inherit', cwd: root });
  execSync(`git commit -m "chore(release): v${newVersion}"`, { stdio: 'inherit', cwd: root });
  execSync(`git tag v${newVersion}`, { stdio: 'inherit', cwd: root });
  console.log('Committed and tagged:', newVersion);
} catch (err) {
  console.error('Auto-commit failed:', err.message);
  process.exit(1);
}
