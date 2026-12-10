// @ts-nocheck
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

// ========================= //
// = Copyright (c) arellak = //
// ========================= //

const INPUT = String(fs.readFileSync(path.join(__dirname, "input.txt")))
    .trim()
    .split("\n")
    .map(l => l.split(""));

const pStart = performance.now();

const SHAPES = {
    "|": ["UD", 2],
    "-": ["LR", 3],
    F: ["DR", 5],
    7: ["DL", 7],
    L: ["UR", 11],
    J: ["UL", 13],
};

const DIRECTIONS = {
    U: {x: 0, y: -1, opposite: "D"},
    D: {x: 0, y: 1, opposite: "U"},
    L: {x: -1, y: 0, opposite: "R"},
    R: {x: 1, y: 0, opposite: "L"},
};

const savedCoordinates = {};
let changed = false;
do {
    changed = false;
    for(let y = 0; y < INPUT.length; y++){
        const row = INPUT[y];
        for(let x = 0; x < row.length; x++){
            const column = row[x];
            if(column === "#" || savedCoordinates[`${x},${y}`]) continue;
            if(column !== "."){
                const factor = 1 + y + (1000 * x);
                const printTime = SHAPES[column][1] * factor;
                savedCoordinates[`${x},${y}`] = [column, printTime];
                continue;
            }

            const possibleShapes = [];
            for(const [shape, [direction, cost]] of Object.entries(SHAPES)){
                let isValid = true;
                for(const [dir, offset] of Object.entries(DIRECTIONS)){
                    const nx = x + offset.x;
                    const ny = y + offset.y;

                    const neighbor = savedCoordinates[`${nx},${ny}`]?.[0] ?? INPUT[ny]?.[nx];
                    const connects = direction.includes(dir);

                    if(neighbor === undefined || neighbor === "#"){
                        if(connects){
                            isValid = false;
                            break;
                        }
                        continue;
                    }
                    if(neighbor === ".") continue;

                    const bb = SHAPES[neighbor][0].includes(offset.opposite);
                    if(bb !== connects){
                        isValid = false;
                        break;
                    }
                }
                if(isValid) possibleShapes.push(shape);
            }
            if(possibleShapes.length === 1){
                const shape = possibleShapes[0];
                const cost = SHAPES[shape][1];
                const factor = 1 + y + (1000 * x);
                const printTime = cost * factor;
                savedCoordinates[`${x},${y}`] = [shape, printTime];
                changed = true;
            }
        }
    }
} while(changed);

let res = 0;
for(const [_, printTime] of Object.values(savedCoordinates)){
    res += printTime;
}

const result = res;

const pEnd = performance.now();

console.log("Partial repair: " + result);
console.log(pEnd - pStart);
