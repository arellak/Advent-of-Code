// @ts-nocheck
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

// ========================= //
// = Copyright (c) arellak = //
// ========================= //

const INPUT = String(fs.readFileSync(path.join(__dirname, "input.txt"))).trim().split("\n")[0].split(" ").map(l => l.replaceAll("[", "").replaceAll("]", ""));
const pStart = performance.now();

const results = new Map([[0, ""]]);

const evaluate = (sequence) => {
    const instructions = sequence.split(" ");
    let val = 0;

    instructions.forEach(instr => {
        if (instr.includes("*")) {
            val *= Number(instr[1]);
        }
        else if (instr.includes("/")) {
            val = Math.floor(val / Number(instr.slice(1)));
        }
        else if (instr.includes("->")) {
            const splittedInstr = instr.split("->");
            val = Number(String(val).replaceAll(splittedInstr[0], splittedInstr[1]));
        }
        else if (instr === "oct") {
            val = Number(val.toString(8));
        }
        else if (instr === "bksp") {
            val = Number(String(val).slice(0, -1));
        }
        else {
            val = Number(String(val) + instr);
        }
    });

    return val;
};

const add = (sequence) => {
    const value = evaluate(sequence);

    if (!results.has(value) || sequence.split(" ").length < results.get(value).split(" ").length) {
        results.set(value, sequence);
    }
}

for (const a of INPUT) {
    add(a);

    for (const b of INPUT) {
        add(`${a} ${b}`);

        for (const c of INPUT) {
            add(`${a} ${b} ${c}`);
        }
    }
}

const result = [...results.keys()].reduce((acc, curr) => acc += curr, 0);

const pEnd = performance.now();

console.log("Max 3 button presses: " + result);
console.log(pEnd - pStart);
