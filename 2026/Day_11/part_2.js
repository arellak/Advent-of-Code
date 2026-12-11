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

let ranges = [[-Infinity, Infinity, 1n]];

for(const instr of INPUT){
    const [calc, condition] = instr
        .split("=")[1]
        .trim()
        .split(" if ");

    const addition = calc.startsWith("acc + ");
    const number = Number(addition
        ? calc.split(" + ")[1]
        : calc.split(" - ")[0]);

    const events = new Map();

    const addEvent = (position, count) => {
        events.set(position, (events.get(position) || 0n) + count);
    };

    const addRange = (min, max, count, execute) => {
        if(min > max) return;

        if(execute){
            if(addition){
                min += number;
                max += number;
            }
            else{
                const oldMin = min;
                min = number - max;
                max = number - oldMin;
            }
        }

        addEvent(min, count);
        addEvent(max + 1, -count);
    };

    for(const [min, max, count] of ranges){
        if(!condition){
            addRange(min, max, count, true);
            continue;
        }

        const [, operator, value] = condition.trim().split(" ");
        const limit = Number(value);

        if(operator === "<"){
            addRange(min, Math.min(max, limit - 1), count, true);
            addRange(Math.max(min, limit), max, count, false);
        }
        else{
            addRange(Math.max(min, limit + 1), max, count, true);
            addRange(min, Math.min(max, limit), count, false);
        }
    }

    ranges = [];

    let count = 0n;
    let start = -Infinity;

    const positions = [...events.keys()].sort((a, b) => a - b);

    for(const position of positions){
        const change = events.get(position);

        if(change === 0n) continue;

        if(count > 0n && start < position){
            ranges.push([start, position - 1, count]);
        }

        count += change;
        start = position;
    }
}

let result = 0n;

for(const [min, max, count] of ranges){
    if(min <= 2026 && 2026 <= max){
        result = count;
        break;
    }
}

const pEnd = performance.now();

console.log("Location IDs that produce 2026: " + result);
console.log(pEnd - pStart);
