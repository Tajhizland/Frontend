const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => {
    module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
        compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true},
    }).outputText, filename);
};
const {toJalali, toJalaliDate, jalaliToGregorian} = require('../src/utils/jalali.ts');

test('UTC and explicit offsets cross midnight into the correct Tehran day', () => {
    for (const value of ['2026-12-06T22:30:00Z', '2026-12-06T17:30:00-05:00', new Date('2026-12-06T22:30:00Z')]) {
        assert.equal(toJalali(value), '1405/09/16 02:00');
        assert.equal(toJalaliDate(value), '1405/09/16');
    }
    const epoch = Date.parse('2026-12-06T22:30:00Z');
    assert.equal(toJalali(epoch), '1405/09/16 02:00');
    assert.equal(toJalali(epoch / 1000), '1405/09/16 02:00');
});

test('already formatted Tehran dates are not shifted twice', () => {
    for (const value of ['1405/09/16 02:00:00', '۱۴۰۵/۰۹/۱۶ ۰۲:۰۰:۰۰', '2026-12-07 02:00:00', '2026-12-07T02:00:00.000']) {
        assert.equal(toJalali(value), '1405/09/16 02:00');
    }
    assert.equal(toJalali('2026-12-07'), '1405/09/16');
    assert.equal(jalaliToGregorian('1405/09/16'), '2026-12-07');
});

test('empty or invalid dates do not become the current date', () => {
    assert.equal(toJalali(null), '');
    assert.equal(toJalali('0000-00-00'), '');
    assert.equal(toJalali('invalid-date'), 'invalid-date');
});
