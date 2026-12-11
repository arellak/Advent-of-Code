"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

// ========================= //
// = Copyright (c) arellak = //
// ========================= //

const INPUT = String(fs.readFileSync(path.join(__dirname, "input.txt"))).trim().split("\n");

const pStart = performance.now();

let acc = 2026;

INPUT.forEach(instr => {
    const [calc, condition] = instr.split("=")[1].trim().split(" if ");

    if(condition){
        const [, operator, value] = condition.trim().split(" ");
        const number = Number(value);

        if(operator === ">" && acc <= number) return;
        if(operator === "<" && acc >= number) return;
    }

    if(calc.startsWith("acc + ")){
        acc += Number(calc.split(" + ")[1]);
    }
    else{
        acc = Number(calc.split(" - ")[0]) - acc;
    }
});

const result = acc;

const pEnd = performance.now();

console.log("2026 Location ID: " + result);
console.log(pEnd - pStart);
