'use strict';

// Lampa loads one classic ES5 script. Keep the fragments in this order so
// declarations and shared state have exactly the same scope as the runtime.
var fs = require('fs');
var path = require('path');
var root = path.resolve(__dirname, '..');
var fragments = [
    '01-configuration.js', '02-shared.js', '03-detail.js', '04-smart-skip.js', '04-history.js',
    '05-styles.js', '05-playback.js', '06-shell.js', '06-performance.js', '07-home.js', '08-settings.js',
    '09-catalog.js', '10-search.js', '11-browse.js', '12-navigation.js',
    '13-integration.js'
];
var marker = '/* @cinema-styles */';
var source = fragments.map(function (file) {
    return fs.readFileSync(path.join(root, 'src', file), 'utf8');
}).join('');
var version = require(path.join(root, 'package.json')).version;
var sourceVersion = source.match(/var VERSION = '([^']+)'/);
if (!sourceVersion || sourceVersion[1] !== version) throw new Error('Plugin and package versions do not match');
var css = fs.readFileSync(path.join(root, 'src', 'styles.css'), 'utf8');
var rules = css.split(/\r?\n/).filter(function (line) { return line.length > 0; });
if (source.split(marker).length !== 2 || !rules.length) throw new Error('Invalid source or missing style marker');
var expression = "'' +\n            " + rules.map(function (rule) {
    return JSON.stringify(rule).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}).join(' +\n            ');
var output = source.replace(marker, function () { return expression; });
var target = path.join(root, 'lampa-cinema.js');
if (process.argv.indexOf('--check') !== -1) {
    if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== output) {
        console.error('lampa-cinema.js is out of date; run npm run build');
        process.exitCode = 1;
    }
} else {
    fs.writeFileSync(target, output);
}
