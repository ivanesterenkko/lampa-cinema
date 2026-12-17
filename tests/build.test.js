'use strict';

var assert = require('assert');
var childProcess = require('child_process');
var fs = require('fs');
var os = require('os');
var path = require('path');
var root = path.resolve(__dirname, '..');
var fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'lampa-build-'));

try {
    fs.cpSync(path.join(root, 'src'), path.join(fixture, 'src'), { recursive: true });
    fs.mkdirSync(path.join(fixture, 'scripts'));
    fs.copyFileSync(path.join(root, 'scripts', 'build.js'), path.join(fixture, 'scripts', 'build.js'));
    fs.copyFileSync(path.join(root, 'package.json'), path.join(fixture, 'package.json'));
    fs.copyFileSync(path.join(root, 'lampa-cinema.js'), path.join(fixture, 'lampa-cinema.js'));
    var build = path.join(fixture, 'scripts', 'build.js');
    var target = path.join(fixture, 'lampa-cinema.js');
    function run(args) { return childProcess.spawnSync(process.execPath, [build].concat(args || []), { encoding: 'utf8' }); }
    assert.equal(run(['--check']).status, 0, 'checked-in build matches its sources');
    var original = fs.readFileSync(target, 'utf8');
    assert.equal(run().status, 0, 'build succeeds');
    assert.equal(fs.readFileSync(target, 'utf8'), original, 'build is deterministic');
    var css = fs.readFileSync(path.join(fixture, "src", "styles.css"), "utf8");
    function sharedStyle(selectors, property) {
        assert.ok(css.split('}').some(function (rule) {
            var parts = rule.split('{');
            var names = parts[parts.length - 2] || '';
            return selectors.every(function (name) { return names.trim().split(',').indexOf(name) >= 0; }) &&
                parts[parts.length - 1].indexOf(property) >= 0;
        }), 'shared Cinema Glass style for ' + selectors.join(', '));
    }
    sharedStyle(['.lc', '.lc-home-wait'], 'background-image:radial-gradient');
    sharedStyle(['.lc-editor-layer .lc-editor-panel', '.lc-dash .lc-dash-sheet', '.lc-home-wait .lc-home-wait__panel'], 'var(--lc-panel-fill)');
    sharedStyle(['.lc-dash .selector.focus', '.lc-guide-people .selector.focus', '.lc-episode.focus', '.lc-search-keyboard .lc-search-key.focus'], 'var(--lc-focus-fill)');

    fs.appendFileSync(path.join(fixture, 'src', 'styles.css'), '\n.lc-build-test{color:red}\n');
    assert.notEqual(run(['--check']).status, 0, 'outdated output is rejected');
    assert.equal(run().status, 0, 'changed styles can be rebuilt');
    assert.ok(fs.readFileSync(target, 'utf8').indexOf('.lc-build-test{color:red}') !== -1, 'style changes are included');
    assert.equal(run(['--check']).status, 0, 'rebuilt output matches its sources');
    var history = path.join(fixture, 'src', '04-history.js');
    fs.appendFileSync(history, '\n    /* build fixture */\n');
    assert.notEqual(run(['--check']).status, 0, 'changed JavaScript is detected');
    assert.equal(run().status, 0, 'changed JavaScript can be rebuilt');
    assert.ok(fs.readFileSync(target, 'utf8').indexOf('/* build fixture */') !== -1, 'JavaScript changes are included');
    var config = path.join(fixture, 'src', '01-configuration.js');
    fs.writeFileSync(config, fs.readFileSync(config, 'utf8').replace(/var VERSION = '[^']+'/, "var VERSION = '0.0.0'"));
    assert.notEqual(run(['--check']).status, 0, 'version mismatch is rejected');
    console.log('Build test passed: reproducibility, stale output and version checks.');
} finally {
    fs.rmSync(fixture, { recursive: true, force: true });
}
