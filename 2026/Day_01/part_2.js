"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

// ========================= //
// = Copyright (c) arellak = //
// ========================= //

const INPUT = String(fs.readFileSync(path.join(__dirname, "input.txt"))).trim().split("\n").map(n => Number(n));

const pStart = performance.now();
const mostCommon = new Map();

INPUT.forEach(num => {
    const currentVal = mostCommon.get(num) ?? 0;
    mostCommon.set(num, currentVal + 1);
});
const resultList = [...mostCommon.entries()].sort((a, b) => a[1] - b[1]).map(n => n[0]).slice(0, 3);
const result = resultList.reduce((prod, n) => prod * n, 1);

const pEnd = performance.now();

console.log("Least common IDs: " + result);
console.log(pEnd - pStart);
