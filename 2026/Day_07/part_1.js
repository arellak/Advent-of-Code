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

const dfs = (s) => {
    const rsv = [];
    const st = [s];

    while(st.length > 0){
        const n = st.pop();
        const loc = locs.get(n);
        let deps = [];

        if(loc.between) deps = loc.between;
        else if(loc.dependent) deps = [loc.dependent];
        
        if(deps.every(dep => rsv.includes(dep))){
            rsv.push(n);
            continue;
        }

        st.push(n);

        for(const neighbor of [...deps].reverse())
            !rsv.includes(neighbor) && st.push(neighbor);
    }

    return rsv;
};

const calcCoordinates = (vals) => {
    vals.forEach(val => {
        const loc = locs.get(val);
        if(loc.between){
            const fL = coords.get(loc.between[0]);
            const sL = coords.get(loc.between[1]);
            coords.set(val, {x: (fL.x + sL.x) / 2, y: (fL.y + sL.y) / 2});
        }
        else if(loc.dependent){
            const cd = coords.get(loc.dependent);
            coords.set(val, {x: cd.x + loc.x, y: cd.y + loc.y});
        }
        else coords.set(val, {x: loc.x, y: loc.y});
    });
};

INPUT.forEach(instr => {
    const splitted = instr.split(" ");
    const key = splitted[0];
    if(splitted.includes("between")){
        const findAnd = splitted.indexOf("and");
        locs.set(key, { between: [splitted[findAnd-1], splitted[findAnd+1]]});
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
        locs.set(key, {
            x: cords.x,
            y: cords.y,
            dependent: compVal,
        });
    }
    else{
        const [x, y] = splitted[splitted.length - 1].split(",").map(n => Number(n));
        locs.set(key, {x, y});
    }
});

calcCoordinates(dfs("SHOVEL"));

const result = `${coords.get("SHOVEL").x},${coords.get("SHOVEL").y}`;

const pEnd = performance.now();

console.log("Shovel coordinates: " + result);
console.log(pEnd - pStart);
