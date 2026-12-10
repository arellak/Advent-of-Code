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

const getKey = robots => robots.map(rb => `${rb.x},${rb.y}`).join("|");

const directions = [
    { x: 0, y: -1 }, // UP
    { x: 0, y: 1 }, // DOWN
    { x: -1, y: 0 }, // LEFT
    { x: 1, y: 0 }, // RIGHT
];

const bfs = (map, robots, tables, depthLimit) => {
    const queue = [{robots, distance: 0}];
    const visited = new Set([getKey(robots)]);

    while(queue.length > 0){
        const current = queue.shift();
        if(current.robots.every(rb => map[rb.y][rb.x] === "S")){
            return current.distance;
        }

        const lowerBound = getLowerBound(current.robots, tables);
        if(current.distance + lowerBound > depthLimit){
            continue;
        }

        for(const dir of directions){
            const nextRobots = [];

            for(const rb of current.robots){
                const nx = rb.x + dir.x;
                const ny = rb.y + dir.y;

                if(ny >= 0 && ny < map.length && nx >= 0 && nx < map[ny].length && map[ny][nx] !== "#"){
                    nextRobots.push({x: nx, y: ny});
                }
                else{
                    nextRobots.push({x: rb.x, y: rb.y});
                }
            }
            const key = getKey(nextRobots);
            if(!visited.has(key)){
                visited.add(key);
                queue.push({
                    robots: nextRobots,
                    distance: current.distance + 1,
                });
            }
        }
    }

    return null;
};

const getLowerBound = (robots, tables) => {
    let lowerBound = 0;
    
    for(const table of tables){
        const key = getKey([
            robots[table.i],
            robots[table.j],
        ]);

        const distance = table.distances.get(key) ?? Infinity;

        lowerBound = Math.max(lowerBound, distance);
    }

    return lowerBound;
};

const isWalkable = (map, x, y) => {
    return y >= 0 && y < map.length && x >= 0 && x < map[y].length && map[y][x] !== "#";
};

const getPredecessor = (map, rb, dir) => {
    const predecessors = [];

    const px = rb.x - dir.x;
    const py = rb.y - dir.y;

    if(isWalkable(map, px, py)){
        predecessors.push({x: px, y: py});
    }

    if(!isWalkable(map, rb.x + dir.x, rb.y + dir.y)){
        predecessors.push({x: rb.x, y: rb.y});
    }

    return predecessors;
};

const getShelter = (map, start) => {
    const queue = [start];
    const visited = new Set([getKey([start])]);

    while(queue.length > 0){
        const current = queue.shift();

        if(map[current.y][current.x] === "S"){
            return current;
        }

        for(const dir of directions){
            const nx = current.x + dir.x;
            const ny = current.y + dir.y;
            const key = `${nx},${ny}`;

            if(isWalkable(map, nx, ny) && !visited.has(key)){
                visited.add(key);
                queue.push({x: nx, y: ny});
            }
        }
    }
};

const reverseBfs = (map, shelterA, shelterB) => {
    const robots = [shelterA, shelterB];
    const queue = [{robots, distance: 0}];

    const distances = new Map([
        [getKey(robots), 0], 
    ]);

    while(queue.length > 0){
        const current = queue.shift();

        for(const dir of directions){
            const predecessorA = getPredecessor(map, current.robots[0], dir);
            const predecessorB = getPredecessor(map, current.robots[1], dir);

            for(const a of predecessorA){
                for(const b of predecessorB){
                    const pair = [a, b];
                    const key = getKey(pair);

                    if(!distances.has(key)){
                        const distance = current.distance + 1;
                        distances.set(key, distance);
                        queue.push({robots: pair, distance});
                    }
                }
            }
        }
    }

    return distances;
};

const buildPairTables = (map, robots) => {
    const shelters = robots.map(rb => getShelter(map, rb));
    const tables = [];

    for(let i = 0; i < robots.length; i++){
        for(let j = i + 1; j < robots.length; j++){
            tables.push({i, j, distances: reverseBfs(map, shelters[i], shelters[j])});
        }
    }

    return tables;
};

let gRes = 1;
INPUT.forEach(map => {
    const robotCoordinates = [];

    for(let y = 0; y < map.length; y++){
        const row = map[y];

        for(let x = 0; x < row.length; x++){
            if(row[x] === "@"){
                robotCoordinates.push({x, y});
            }
        }
    }

    const tables = buildPairTables(map, robotCoordinates);
    let depthLimit = getLowerBound(robotCoordinates, tables);
    let res = null;

    while(res === null){
        res = bfs(map, robotCoordinates, tables, depthLimit);
        if(res === null){
            depthLimit++;
        }
    }

    gRes *= res;
});

const result = gRes;

const pEnd = performance.now();

console.log("Multiple layers: " + result);
console.log(pEnd - pStart);
