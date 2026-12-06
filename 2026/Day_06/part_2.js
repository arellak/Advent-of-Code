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

const tfs = [
    (x, y) => ({x: x, y: y}),
    (x, y) => ({x: x, y: -y}),
    (x, y) => ({x: -x, y: y}),
    (x, y) => ({x: -x, y: -y}),

    (x, y) => ({x: y, y: x}),
    (x, y) => ({x: y, y: -x}),
    (x, y) => ({x: -y, y: x}),
    (x, y) => ({x: -y, y: -x}),
];

const buildGraph = () => {
    const cns = new Map();

    INPUT.forEach(i => {
        const [s, e] = i.split("-");
        const ex = e.split(",").map(n => Number(n));

        if(!cns.get(Number(s))) cns.set(Number(s), []);

        ex.forEach(n => {
            if(!cns.get(n)) cns.set(n, []);
            cns.get(n).push(Number(s));
        });

        cns.get(Number(s)).push(...ex);
    });

    return cns;
};

const bfs = (c, sN) => {
    const q = [sN];
    const v = new Set([sN]);
    const d = new Map([[sN, 0]]);

    while(q.length > 0){
        const cn = q.shift();

        c.get(cn).forEach(n => {
            if(!v.has(n)){
                v.add(n);
                q.push(n);
                d.set(n, d.get(cn) + 1);
            }
        });
    }

    return d;
};

const getCornerPoints = c => [...c].filter(([k, v]) => v.length === 2).map(([k]) => k);

const buildCoordinates = (g, cpts, ad) => {
    const cd = new Map();
    let cB;
    const n = Math.sqrt(g.size);

    cpts.forEach(cn => ad[0].get(cn) === n - 1 ? cB = cn : undefined);

    const idxB = cpts.indexOf(cB);

    g.keys().forEach(nId => cd.set(nId, {
            x: ((ad[0].get(nId) - ad[idxB].get(nId) + n - 1) / 2),
            y: (ad[0].get(nId) - (ad[0].get(nId) - ad[idxB].get(nId) + n - 1) / 2)
    }));

    return cd;
};

const orientGrid = (cd) => {
    for(const tf of tfs){
        const tfmd = tf(cd.get(1).x, cd.get(1).y);
        const ofX = 47 - tfmd.x;
        const ofY = 30 - tfmd.y;

        const td2 = tf(cd.get(2).x, cd.get(2).y);
        const td3 = tf(cd.get(3).x, cd.get(3).y);

        if((tf(cd.get(2).x, cd.get(2).y).x + ofX === 29 && td2.y + ofY === 59) 
            && (td3.x + ofX === 56 && td3.y + ofY === 35)){
            const transformL = tf(cd.get(2026).x, cd.get(2026).y);
            return {x: transformL.x + ofX, y: transformL.y + ofY}
        }
    }

    return {x: -1, y: -1};
};

const getResult = () => {
    const g = buildGraph();
    const cpts = getCornerPoints(g);

    return orientGrid(buildCoordinates(g, cpts, cpts.map(c => bfs(g, c))));
}

const result = getResult();

const pEnd = performance.now();

console.log(`Coordinates lamp: ${result.x},${result.y}`);
console.log(pEnd - pStart);
