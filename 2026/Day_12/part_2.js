"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

// ========================= //
// = Copyright (c) arellak = //
// ========================= //

const pStart = performance.now();

const pEnd = performance.now();

console.log("GG: ");
console.log(pEnd - pStart);
