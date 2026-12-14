// "Build" check for a plain Node app: syntax-check every source file and make sure
// every module (and its dependencies) can actually be loaded.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const files = fs.readdirSync('src').filter((f) => f.endsWith('.js')).map((f) => path.join('src', f));
for (const f of files) execFileSync(process.execPath, ['--check', f], { stdio: 'inherit' });
require('../src/app');
require('../src/store');
console.log(`build check passed: ${files.length} files`);
