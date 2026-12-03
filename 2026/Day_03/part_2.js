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
        for(let row2 = row; row2 < map.length; row2++){
            const nextRow = [...map[row2]];
            for(let j = row === row2 ? i + 1 : 0; j < nextRow.length; j++){
                const x2 = nextRow[j];

                const offsetX = x2 - x1;
                const offsetY = row2 - row;

                const x3 = x1 - offsetY;
                const x4 = x2 - offsetY;

                const y3 = row + offsetX;
                const y4 = row2 + offsetX;

                const x5 = x1 + offsetY;
                const x6 = x2 + offsetY;

                const y5 = row - offsetX;
                const y6 = row2 - offsetX;

                if(map[y3]?.has(x3) && map[y4]?.has(x4)) squares += 1;
                if(map[y5]?.has(x5) && map[y6]?.has(x6)) squares += 1;
            }
        }
    }
}

const result = squares / 4;

const pEnd = performance.now();

console.log("Rotated squares: " + result);
console.log(pEnd - pStart);
