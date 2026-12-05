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

INPUT.forEach(pp => {
    const vals = pp.split(",").map(l => l.split(":"));
    let validForPassport = 0;
    vals.forEach(val => {
        if(vals.length < 7) return;

        if(val[0] === "byr" && /^\d{4}$/.test(val[1]) && Number(val[1]) >= 1920 && Number(val[1]) <= 2002) {
            validForPassport++;
            return;
        }

        if(val[0] === "iyr" && (Number(val[1]) >= 2010 && Number(val[1]) <= 2020)){
            validForPassport++;
            return;
        }

        if(val[0] === "eyr" && (Number(val[1]) >= 2020 && Number(val[1]) <= 2030)){
            validForPassport++;
            return;
        }

        if(val[0] === "hgt" && ((val[1].endsWith("in") && Number(val[1].split("in")[0]) >= 59 && Number(val[1].split("in")[0]) <= 76) || val[1].endsWith("cm") && Number(val[1].split("cm")[0]) >= 150 && Number(val[1].split("cm")[0]) <= 193) && /^\d+(cm|in)$/.test(val[1])){
            validForPassport++;
            return;
        }

        if(val[0] === "hcl" && /^#[0-9a-f]{6}$/.test(val[1])){
            validForPassport++;
            return;
        }

        if(val[0] === "ecl" && ["amb", "blu", "brn", "gry", "grn", "hzl", "oth"].includes(val[1])){
            validForPassport++;
            return;
        }

        if(val[0] === "pid" && /^\d{9}$/.test(val[1])){
            validForPassport++;
            return;
        }

    });

    if(validForPassport >= 7) valid++;
});

const result = valid;

const pEnd = performance.now();

console.log("<DESCRIPTION>: " + result);
console.log(pEnd - pStart);
