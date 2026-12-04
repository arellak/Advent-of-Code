// @ts-nocheck
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

// ========================= //
// = Copyright (c) arellak = //
// ========================= //

const INPUT = String(fs.readFileSync(path.join(__dirname, "input.txt"))).trim().split("\n");

const pStart = performance.now();

let usedInstructions = 0;
INPUT.forEach(line => {
    const lineSplit = line.split("");
    for(let i = 1; i <= line.length; i++){
        const buffer = [];
        let isValid = true;

        for(let j = 0; j < lineSplit.length; j++){
            const comparableIndex = j % i;
            const ch = lineSplit[j];
            if(ch === "?") continue;

            if(!buffer[comparableIndex]) buffer[comparableIndex] = ch;
            const current = buffer[comparableIndex];
            
            isValid = current && ch === current;

            if(!isValid) break;
        }

        if(isValid){
            usedInstructions += i;
            break;
        }
    }
});

const pEnd = performance.now();

console.log("Minimum needed instructions with new lines: " + usedInstructions);
console.log(pEnd - pStart);
