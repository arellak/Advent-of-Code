// @ts-nocheck
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

// ========================= //
// = Copyright (c) arellak = //
// ========================= //

const INPUT = String(fs.readFileSync(path.join(__dirname, "input.txt"))).trim().split("\n").map(x => x.split(":")[1].trim());

const pStart = performance.now();

const SEED = INPUT[0];
const START = 100000000000000 + Number(INPUT[1]);
const LENGTH = Number(INPUT[2]);

const triangular = n => n * (n + 1) / 2;
const inverseTriangular = x => Math.ceil((Math.sqrt(8 * x + 1) - 1) / 2);

const getChar = (index) => {
    while(index >= SEED.length){
        const n = inverseTriangular(index - SEED.length + 1);
        const offset = index - SEED.length - triangular(n - 1);

        index = 2 * n - 2 - offset;
    }

    return SEED[index];
};

let password = "";
for(let i = START - 1; i < START + LENGTH - 1; i++) password += getChar(i);

const result = password;

const pEnd = performance.now();

console.log("Password with 'offset': " + result);
console.log(pEnd - pStart);
