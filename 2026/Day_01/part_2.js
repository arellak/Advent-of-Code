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

const resultList = new Map([...mostCommon.entries()].sort((a, b) => a[1] - b[1])).keys();
const result = resultList.next().value * resultList.next().value * resultList.next().value;

const pEnd = performance.now();

console.log("<DESCRIPTION>: " + result);
console.log(pEnd - pStart);
