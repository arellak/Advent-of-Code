"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

// ========================= //
// = Copyright (c) arellak = //
// ========================= //

const INPUT = String(fs.readFileSync(path.join(__dirname, "input.txt"))).trim().split("");

const pStart = performance.now();

let steps = 0;

const MAP = "roygbv".split("");
let currentPosIndex = 0;

INPUT.forEach(instr => {
    do {
        currentPosIndex++;
        if(currentPosIndex + 1 > MAP.length){
            currentPosIndex = 0;
        }
        steps++;
    }
    while(MAP[currentPosIndex] !== instr);
});

const result = steps;

const pEnd = performance.now();

console.log("<DESCRIPTION>: " + result);
console.log(pEnd - pStart);
