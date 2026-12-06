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

const buildGraph = () => {
    const c = new Map();

    INPUT.forEach(i => {
        const [s, e] = i.split("-");
        const ex = e.split(",").map(n => Number(n));

        if(!c.get(Number(s))) c.set(Number(s), []);

        ex.forEach(n => {
            if(!c.get(n)) c.set(n, []);
            c.get(n).push(Number(s));
        });

        c.get(Number(s)).push(...ex);
    });

    return c;
};

const bfs = (c, sN) => {
    const q = [sN];
    const v = new Set([sN]);
    const d = new Map([[sN, 0]]);

    while(q.length > 0){
        const cc = q.shift();
        const cD = d.get(cc);
        for(const n of c.get(cc)){
            if(!v.has(n)){
                v.add(n);
                q.push(n);
                d.set(n, cD + 1);
            }
        }
    }

    return d;
};

const getCornerPoints = c => [...c].filter(([k, v]) => v.length === 2).map(([k]) => k);

const getResult = () => {
    const g = buildGraph();
    const cpts = getCornerPoints(g);

    const aD = [];
    cpts.forEach(c => {
        const d = bfs(g, c);
        aD.push(d);
    });

    for(const nId of g.keys()){
        const uqD = new Set();
        for(const d of aD) uqD.add(d.get(nId));
        if(uqD.size === 1) return nId;
    }

    return -1;
};

const result = getResult();

const pEnd = performance.now();

console.log("Middle lamp: " + result);
console.log(pEnd - pStart);
