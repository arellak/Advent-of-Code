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

const locs = new Map();
const coords = new Map();

const indices = new Map();
const mx = [];

const addInstruction = (k, instr) => {
    if(!locs.has(k)) locs.set(k, []);
    locs.get(k).push(instr);
};

const addIndex = (k) => {
    if(!indices.has(k)) indices.set(k, indices.size);
};

INPUT.forEach(instr => {
    const splitted = instr.split(" ");
    const key = splitted[0];
    if(splitted.includes("between")){
        const findAnd = splitted.indexOf("and");
        addInstruction(key, { between: [splitted[findAnd-1], splitted[findAnd+1]]});
        addIndex(splitted[findAnd-1]);
        addIndex(splitted[findAnd+1]);
    }
    else if(splitted.includes("from")){
        const compVal = splitted[splitted.length - 1];
        const cords = {};
        splitted.forEach(l => {
            const cordSplit = l.split(",");
            if(cordSplit.length === 2){
                const nums = cordSplit.map(x => Number(x));
                cords.x = nums[0];
                cords.y = nums[1];
            }
        });
        addInstruction(key, {
            x: cords.x,
            y: cords.y,
            dependent: compVal,
        });
        addIndex(compVal);
    }
    else{
        const [x, y] = splitted[splitted.length - 1].split(",").map(n => Number(n));
        addInstruction(key, {x, y});
    }
    addIndex(key);
});

const gaussianElimination = (m) => {
    const rows = m.length;
    const cols = m[0].length - 2;

    let pivotRow = 0;

    for(let col = 0; col < cols; col++){
        let pivot = -1;
        for(let r = pivotRow; r < rows; r++){
            if(Math.abs(m[r][col]) > 1e-10){
                pivot = r;
                break;
            }
        }
        if(pivot === -1) continue;

        const temp = m[pivotRow];
        m[pivotRow] = m[pivot];
        m[pivot] = temp;

        const divisor = m[pivotRow][col];
        for(let c = 0; c < cols + 2; c++) m[pivotRow][c] /= divisor;

        for(let r = 0; r < rows; r++){
            if(r === pivotRow) continue;
            const factor = m[r][col];
            if(Math.abs(factor) < 1e-10) continue;
            for(let c = 0; c < cols + 2; c++) m[r][c] -= factor * m[pivotRow][c];
        }
        pivotRow++;
    }
};

const getCoordinates = (key) => {
    const index = indices.get(key);
    for(const row of mx){
        if(Math.abs(row[index] - 1) > 1e-10) continue;
        let isValid = true;
        for(let c = 0; c < indices.size; c++){
            if(c === index) continue;
            if(Math.abs(row[c]) > 1e-10){
                isValid = false;
                break;
            }
        }

        if(isValid) return { x: row[indices.size], y: row[indices.size+1], };
    }
};

for(const [k, instructions] of locs){
    for(const instr of instructions){
        const r = new Array(indices.size + 2).fill(0);

        if(instr.between){
            r[indices.get(k)] = 2;
            r[indices.get(instr.between[0])] = -1;
            r[indices.get(instr.between[1])] = -1;
        }
        else if(instr.dependent){
            r[indices.get(k)] = 1;
            r[indices.get(instr.dependent)] = -1;
            r[indices.size] = instr.x;
            r[indices.size + 1] = instr.y;
        }
        else{
            r[indices.get(k)] = 1;
            r[indices.size] = instr.x;
            r[indices.size + 1] = instr.y;
        }

        mx.push(r);
    }
}

gaussianElimination(mx);

const cords = getCoordinates("X");
const result = `${cords.x},${cords.y}`;

const pEnd = performance.now();

console.log("X coordinates: " + result);
console.log(pEnd - pStart);
