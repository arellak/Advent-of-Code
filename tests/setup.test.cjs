"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { pathToFileURL } = require("node:url");
const { test } = require("node:test");

const root = path.resolve(__dirname, "..");

function fixture(t){
    const dir = fs.mkdtempSync(path.join(root, ".aoc-test-"));
    t.after(() => {
        assert.equal(path.dirname(path.resolve(dir)), root);
        assert.ok(path.basename(dir).startsWith(".aoc-test-"));
        fs.rmSync(dir, { recursive: true, force: true });
    });
    fs.copyFileSync(path.join(root, "package.json"), path.join(dir, "package.json"));
    for (const folder of ["scripts", "config"]){
        fs.cpSync(path.join(root, folder), path.join(dir, folder), {
            recursive: true,
            filter: file => path.basename(file) !== "config.custom.js",
        });
    }
    return dir;
}

function run(dir, script, args = [], preload){
    return spawnSync(process.execPath, [
        ...(preload ? ["--import", pathToFileURL(preload).href] : []),
        path.join(dir, script), ...args,
    ], { cwd: dir, encoding: "utf8", timeout: 10000 });
}

function mockFetch(dir, pageStatus = 200, inputStatus = 200){
    const file = path.join(dir, "fetch.mjs");
    const markup = '<html><body><main><article class="day-desc"><h2>Fixture</h2><p>Keep <span title="hint">this text</span>.</p><pre><code>literal &lt;north&gt;\n</code></pre></article></main></body></html>';
    fs.writeFileSync(file, `globalThis.fetch = async url => {
        if (!String(url).startsWith("https://adventofcode.com/2099/day/1")) throw new Error("Unexpected request");
        return String(url).endsWith("/input")
            ? new Response(${JSON.stringify(inputStatus === 200 ? "fixture input\n" : "Input error")}, { status: ${inputStatus} })
            : new Response(${JSON.stringify(pageStatus === 200 ? markup : "Page error")}, { status: ${pageStatus} });
    };`);
    return file;
}

test("existing CommonJS solutions remain runnable through the new runner", t => {
    const dir = fixture(t);
    const day = path.join(dir, "2099", "Day_01");
    fs.mkdirSync(day, { recursive: true });
    fs.writeFileSync(path.join(day, "part_1.js"), 'const fs = require("node:fs"); console.log(typeof fs.readFileSync); console.log(1);');
    const result = run(dir, "scripts/start_all.js", ["2099", "1"]);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /PART 1:.*function/);
});

test("config generation imports the legacy session without changing config.json", t => {
    const dir = fixture(t);
    const legacy = '{"session":"legacy-fixture-session"}\n';
    fs.writeFileSync(path.join(dir, "config.json"), legacy);
    const result = run(dir, "scripts/generate-config.js");
    assert.equal(result.status, 0, result.stderr);
    assert.equal(fs.readFileSync(path.join(dir, "config.json"), "utf8"), legacy);
    assert.match(fs.readFileSync(path.join(dir, "config", "config.custom.js"), "utf8"), /legacy-fixture-session/);
    fs.writeFileSync(path.join(dir, "config", "config.custom.js"), 'export default { session: "keep-me" };\n');
    assert.equal(run(dir, "scripts/generate-config.js").status, 0);
    assert.match(fs.readFileSync(path.join(dir, "config", "config.custom.js"), "utf8"), /keep-me/);
});

test("a CLI session works without a local custom config", t => {
    const dir = fixture(t);
    const result = run(dir, "scripts/prepare_day.js", ["2099-1", "fixture-session"], mockFetch(dir));
    assert.equal(result.status, 0, result.stderr);
    const day = path.join(dir, "2099", "Day_01");
    assert.equal(fs.readFileSync(path.join(day, "input.txt"), "utf8"), "fixture input\n");
    assert.match(fs.readFileSync(path.join(day, "README.md"), "utf8"), /Keep this text/);
    const solution = run(dir, "2099/Day_01/part_1.js");
    assert.equal(solution.status, 0, solution.stderr);
    assert.match(solution.stdout, /<DESCRIPTION>: \.\.\./);
    fs.writeFileSync(path.join(day, "part_1.js"), "// user solution\n");
    assert.equal(run(dir, "scripts/prepare_day.js", ["2099-1", "fixture-session"], mockFetch(dir)).status, 0);
    assert.equal(fs.readFileSync(path.join(day, "part_1.js"), "utf8"), "// user solution\n");
});

for (const [label, pageStatus, inputStatus] of [["page", 404, 200], ["input", 200, 400]]){
    test(`an HTTP ${label} error preserves existing puzzle files`, t => {
        const dir = fixture(t);
        fs.writeFileSync(path.join(dir, "config", "config.custom.js"), 'export default { session: "fixture-session" };\n');
        const day = path.join(dir, "2099", "Day_01");
        fs.mkdirSync(day, { recursive: true });
        fs.writeFileSync(path.join(day, "README.md"), "original README");
        fs.writeFileSync(path.join(day, "input.txt"), "original input");
        const result = run(dir, "scripts/prepare_day.js", ["2099-1", "fixture-session"], mockFetch(dir, pageStatus, inputStatus));
        assert.notEqual(result.status, 0);
        assert.equal(fs.readFileSync(path.join(day, "README.md"), "utf8"), "original README");
        assert.equal(fs.readFileSync(path.join(day, "input.txt"), "utf8"), "original input");
    });
}
