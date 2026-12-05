// @ts-nocheck
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

// ========================= //
// = Copyright (c) arellak = //
// ========================= //

const INPUT = String(fs.readFileSync(path.join(__dirname, "input.txt"))).trim().split(" ").map((l) => l.replaceAll("[", "").replaceAll("]", ""));
const pStart = performance.now();

const results = new Map([[0, ""]]);
const evaluate = (sequence, val = 0) => {
    const instructions = sequence.split(" ");

    instructions.forEach((instr) => {
        if (instr.includes("*")) {
            val *= Number(instr[1]);
        } else if (instr.includes("/")) {
            val = Math.floor(val / Number(instr[1]));
        } else if (instr.includes("->")) {
            const splittedInstr = instr.split("->");
            val = Number(
                String(val).replaceAll(splittedInstr[0], splittedInstr[1]),
            );
        } else if (instr === "oct") {
            val = Number(val.toString(8));
        } else if (instr === "bksp") {
            val = Number(String(val).slice(0, -1));
        } else {
            val = Number(String(val) + instr);
        }
    });

    return val;
};

const visited = new Set([0]);
const queue = [0];

for (let i = 0; i < queue.length; i++) {
    const current = queue[i];

    for (const button of INPUT) {
        const next = evaluate(button, current);

        if (next > 9999 || visited.has(next)) continue;

        visited.add(next);
        queue.push(next);
    }
}

const result = [...visited].reduce((acc, curr) => acc + curr, 0);

const pEnd = performance.now();

console.log("Unlimited button presses: " + result);
console.log(pEnd - pStart);
