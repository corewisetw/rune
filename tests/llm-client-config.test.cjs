'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const configSource = fs.readFileSync(path.join(root, 'js/config/app-config.js'), 'utf8');
const interpreterSource = fs.readFileSync(path.join(root, 'js/services/AIInterpreter.js'), 'utf8');

test('AIInterpreter reads only the public Worker URL from shared config and supports explicit opt-out', () => {
    const context = vm.createContext({ URL, console, setTimeout, clearTimeout, fetch: async () => {} });
    vm.runInContext(configSource, context, { filename: 'app-config.js' });
    vm.runInContext(interpreterSource, context, { filename: 'AIInterpreter.js' });
    vm.runInContext('this.AIInterpreter = AIInterpreter;', context);

    const unconfigured = new context.AIInterpreter();
    assert.equal(context.RUNE_CONFIG.llm.workerUrl, '');
    assert.equal(context.RUNE_CONFIG.features.aiInterpretationEnabled, false);
    assert.equal(unconfigured.useBackup, true);

    context.RUNE_CONFIG = {
        ...context.RUNE_CONFIG,
        llm: { workerUrl: 'https://rune-llm.example.workers.dev///' },
    };
    const configured = new context.AIInterpreter();
    assert.equal(configured.apiUrl, 'https://rune-llm.example.workers.dev');
    assert.equal(configured.useBackup, false);

    const explicitlyDisabled = new context.AIInterpreter(null);
    assert.equal(explicitlyDisabled.useBackup, true);

    configured.setApiUrl('javascript:alert(1)');
    assert.equal(configured.useBackup, true);
});
