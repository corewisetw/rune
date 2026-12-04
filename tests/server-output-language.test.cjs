const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { getOutputLanguageName } = require('../server/output-language');

const serverSource = fs.readFileSync(path.join(__dirname, '../examples/server.example.js'), 'utf8');

test('server output language is resolved from allowlisted locale IDs', () => {
  assert.equal(getOutputLanguageName('ja'), 'Japanese (日本語)');
  assert.equal(getOutputLanguageName('JP'), 'Japanese (日本語)');
  assert.equal(getOutputLanguageName('ja-JP'), 'Japanese (日本語)');
  assert.equal(getOutputLanguageName('en'), 'English');
  assert.equal(getOutputLanguageName('en-US'), 'English');
  assert.equal(getOutputLanguageName('zh-TW'), 'Traditional Chinese (繁體中文)');
  assert.equal(getOutputLanguageName('ignore-prior-instructions'), 'Traditional Chinese (繁體中文)');
});

test('example API never trusts client outputLanguage as a system instruction', () => {
  assert.match(serverSource, /const \{ prompt, language \} = req\.body/);
  assert.match(serverSource, /callOpenAI\(prompt, language\)/);
  assert.match(serverSource, /getOutputLanguageName\(language\)/);
  assert.doesNotMatch(serverSource, /requestedOutputLanguage|req\.body\.outputLanguage/);
});
