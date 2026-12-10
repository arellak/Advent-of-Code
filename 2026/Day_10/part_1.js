// @ts-nocheck
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");

// ========================= //
// = Copyright (c) arellak = //
// ========================= //

const INPUT = String(fs.readFileSync(path.join(__dirname, "input.txt"))).trim().split("\n\n").map(x => x.split("\n")).map(x => x.map(n => n.split("")));

const pStart = performance.now();

const bfs = (map, start) => {
    const queue = [{...start, distance: 0}];
    const visited = new Set([`${start.x},${start.y}`]);

    const directions = [
        { x: 0, y: -1 }, // UP
        { x: 0, y: 1 }, // DOWN
        { x: -1, y: 0 }, // LEFT
        { x: 1, y: 0 }, // RIGHT
    ];

    while(queue.length > 0){
        const current = queue.shift();
        if(map[current.y][current.x] === "S"){
            return current.distance;
        }

        for(const dir of directions){
            const nx = current.x + dir.x;
            const ny = current.y + dir.y;
            if(ny >= 0 && ny < map.length && nx >= 0 && nx < map[ny].length){
                if(map[ny][nx] !== "#" && !visited.has(`${nx},${ny}`)){
                    visited.add(`${nx},${ny}`);
                    queue.push({x: nx, y: ny, distance: current.distance+1});
                }
            }
        }
    }
};

let gRes = 1;

INPUT.forEach(map => {
    const robotCoordinates = [];
    for(let y = 0; y < map.length - 1; y++){
        const row = map[y];
        for(let x = 0; x < row.length - 1; x++){
            const column = row[x];
            if(column === "@") robotCoordinates.push({x, y});
        }
    }
    
    let res = 0;
    robotCoordinates.forEach(rb => {
        const srch = bfs(map, rb);
        res += srch;
    });
    gRes *= res;
});

const result = gRes;

const pEnd = performance.now();

console.log("One robot at a time: " + result);
console.log(pEnd - pStart);
