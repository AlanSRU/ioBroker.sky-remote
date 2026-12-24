'use strict';

// Keeps the answer of the message "help" (lib/help.js) in step with the code it describes
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { COMMANDS, HELP } = require('../../lib/help');
const { COMMANDS: KEY_CODES } = require('../../lib/sky-remote');

// Windows checkouts have CRLF line endings
const mainSource = fs.readFileSync(path.join(__dirname, '../../main.js'), 'utf8').replace(/\r\n/g, '\n');

/** @returns {string[]} the commands of the switch in onMessage of main.js */
function commandsOfMain() {
    const start = mainSource.indexOf('    onMessage(obj) {');
    const end = mainSource.indexOf('\n    }\n', start);
    assert.ok(start >= 0 && end > start, 'onMessage not found in main.js');
    return [...mainSource.slice(start, end).matchAll(/case '([^']+)':/g)].map(m => m[1]);
}

/** @returns {string[]} the button names main.js creates states for */
function buttonsOfMain() {
    const start = mainSource.indexOf('this.buttons = [');
    const end = mainSource.indexOf('];', start);
    return [...mainSource.slice(start, end).matchAll(/'([^']+)'/g)].map(m => m[1]);
}

describe('help message', () => {
    it('lists exactly the commands onMessage answers', () => {
        const fromMain = commandsOfMain();
        assert.ok(fromMain.length > 0, 'no case found in onMessage');
        assert.deepEqual(COMMANDS.map(c => c.command).sort(), fromMain.sort());
    });

    it('names every command', () => {
        for (const { command } of COMMANDS) {
            assert.ok(HELP.includes(`- ${command} `), command);
        }
    });

    it('names every button state', () => {
        const buttons = buttonsOfMain();
        assert.ok(buttons.length > 0, 'no buttons found in main.js');
        const listed = HELP.slice(HELP.indexOf('buttons.<name>'), HELP.indexOf('- sendSequence'));
        for (const button of buttons.filter(b => !/^\d$/.test(b))) {
            assert.match(listed, new RegExp(`\\b${button}\\b`), button);
        }
        assert.ok(listed.includes('0 to 9'));
    });

    it('names only key names the protocol knows', () => {
        for (const alias of ['dismiss', 'sidebar', 'search']) {
            assert.ok(alias in KEY_CODES, alias);
        }
        for (const button of buttonsOfMain()) {
            assert.ok(button in KEY_CODES, button);
        }
    });

    it('keeps the lines short', () => {
        for (const line of HELP.split('\n')) {
            assert.ok(line.length <= 120, line);
        }
    });
});
