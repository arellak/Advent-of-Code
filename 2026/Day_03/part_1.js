// @ts-nocheck
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

// ========================= //
// = Copyright (c) arellak = //
// ========================= //

const INPUT = String(fs.readFileSync(path.join(__dirname, "input.txt"))).trim().split("\n").map(l => l.split(""));

const pStart = performance.now();
const map = [];

let squares = 0;

INPUT.forEach((n, index_outer) => {
    map.push(new Set());
    n.forEach((l, index_inner) => {
        if(l === "#") map[index_outer].add(index_inner);
    });
});

for(let row = 0; row < map.length; row++){
    const currentRow = [...map[row]];
    for(let i = 0; i < currentRow.length; i++){
        const x1 = currentRow[i];
        for(let j = i + 1; j < currentRow.length; j++){
            const x2 = currentRow[j];
            const toCheck = row + (x2 - x1);
            if(toCheck > map.length - 1) break;

            const rowToCheck = map[toCheck];
            if(rowToCheck.has(x1) && rowToCheck.has(x2)) squares += 1;
        }
    }
}

const result = squares;

const pEnd = performance.now();

console.log("Squares: " + result);
console.log(pEnd - pStart);
