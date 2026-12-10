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

const getPossibleShapes = (x, y, savedCoordinates) => {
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

    return possibleShapes;
};

const hasInvalidCycle = (savedCoordinates) => {
    const visited = new Set();
    let totalTraces = 0;
    for(const row of INPUT){
        for(const column of row){
            if(column !== "#") totalTraces++;
        }
    }

    for(const startKey of Object.keys(savedCoordinates)){
        if(visited.has(startKey)) continue;

        const stack = [startKey];
        let count = 0;
        let isClosed = true;

        while(stack.length > 0){
            const key = stack.pop();

            if(visited.has(key)) continue;

            visited.add(key);
            count++;

            const [x, y] = key.split(",").map(x => Number(x));
            const [shape] = savedCoordinates[key];
            const direction = SHAPES[shape][0];

            for(const [dir, offset] of Object.entries(DIRECTIONS)){
                if(!direction.includes(dir)) continue;

                const nx = x + offset.x;
                const ny = y + offset.y;
                const neighborKey = `${nx},${ny}`;

                if(!savedCoordinates[neighborKey]){
                    isClosed = false;
                    continue;
                }

                if(!visited.has(neighborKey)){
                    stack.push(neighborKey);
                }
            }
        }
        if(isClosed && count < totalTraces){
            return true;
        }
    }

    return false;
};

const repair = (savedCoordinates) => {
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

                const possibleShapes = getPossibleShapes(x, y, savedCoordinates);
                
                if(possibleShapes.length === 0){
                    return false;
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

    return true;
}

const solve = (savedCoordinates) => {
    if(!repair(savedCoordinates)) return null;
    if(hasInvalidCycle(savedCoordinates)) return null;

    let bestField = null;

    for(let y = 0; y < INPUT.length; y++){
        for(let x = 0; x < INPUT[y].length; x++){
            if(INPUT[y][x] !== ".") continue;
            if(savedCoordinates[`${x},${y}`]) continue;

            const possibleShapes = getPossibleShapes(x, y, savedCoordinates);
            if(bestField === null || possibleShapes.length < bestField.shapes.length){
                bestField = {
                    x,
                    y,
                    shapes: possibleShapes,
                };
            }
        }
    }

    if(bestField === null){
        return savedCoordinates;
    }

    for(const shape of bestField.shapes){
        const copy = {...savedCoordinates};
        const {x, y} = bestField;
        const factor = 1 + y + (1000 * x);
        const printTime = SHAPES[shape][1] * factor;
        copy[`${x},${y}`] = [shape, printTime];

        const result = solve(copy);
        if(result !== null){
            return result;
        }
    }

    return null;
};

const solved = solve(savedCoordinates);
if(solved === null){
    throw new Error("No solution found");
}

let res = 0;
for(const [_, printTime] of Object.values(solved)){
    res += printTime;
}

const result = res;

const pEnd = performance.now();

console.log("Full repair: " + result);
console.log(pEnd - pStart);
