"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

// ========================= //
// = Copyright (c) arellak = //
// ========================= //

const INPUT = String(fs.readFileSync(path.join(__dirname, "input.txt"))).trim().split("\n").map(x => x.split(":")[1].trim());

const pStart = performance.now();

let currentString = INPUT[0];
let currentLength = currentString.length;
let currentIndex = 0;

while(currentLength < Number(INPUT[1]) + Number(INPUT[2]) - 1){
    for(let i = currentIndex * 2; i >= currentIndex; i--){
        currentString += currentString[i];
    }
    currentIndex++;
    currentLength = currentString.length;
}

let password = "";
for(let i = Number(INPUT[1]) - 1; i < Number(INPUT[1]) + Number(INPUT[2]) - 1; i++){
    password += currentString[i];
}

const result = password;

const pEnd = performance.now();

console.log("Password without 'offset': " + result);
console.log(pEnd - pStart);
