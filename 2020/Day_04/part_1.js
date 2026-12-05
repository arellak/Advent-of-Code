"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

// ========================= //
// = Copyright (c) arellak = //
// ========================= //

const INPUT = String(fs.readFileSync(path.join(__dirname, "input.txt"))).trim().split("\n\n").map(pp => pp.split("\n").map(psp => psp.split(" ").join()).join());

const pStart = performance.now();

let valid = 0;

const reqFields = ["ecl", "pid", "eyr", "hcl", "byr", "iyr", "hgt"];

INPUT.forEach(pp => {
    const vals = pp.split(",").map(l => l.split(":"));
    let validForPassport = 0;
    vals.forEach(val => {
        if(vals.length < 7) return;
        if(reqFields.includes(val[0])) validForPassport++;
    });

    if(validForPassport >= 7) valid++;
});

const result = valid;

const pEnd = performance.now();

console.log("<DESCRIPTION>: " + result);
console.log(pEnd - pStart);
