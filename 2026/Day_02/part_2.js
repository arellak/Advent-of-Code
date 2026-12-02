"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

// ========================= //
// = Copyright (c) arellak = //
// ========================= //

const INPUT = String(fs.readFileSync(path.join(__dirname, "input.txt"))).trim().split("");

const pStart = performance.now();

const MAP = "roygbv".split(""); // rybryb
let steps = 0;

const counter = new Map();
let currentColorIndex = 0;

INPUT.forEach(instr => {
    const currentVal = counter.get(instr) ?? 0;
    counter.set(instr, currentVal + 1);
});

if(counter.get("r")){
    steps += counter.get("r") * 6;
    counter.delete("r");
}

// finder
for(let i = MAP.length - 1; i >= 0; i--){
    if(counter.size === 0) break;
    const letter = MAP[i];
    if(!counter.get(letter)) continue;

    if(i - currentColorIndex >= 0){
        steps += i - currentColorIndex;
    }
    else steps += MAP.length + (i - currentColorIndex);

    steps += (counter.get(letter)-1) * 6;
    counter.delete(letter);
    currentColorIndex = i;
}

const result = steps;

const pEnd = performance.now();

console.log("<DESCRIPTION>: " + result);
console.log(pEnd - pStart);
