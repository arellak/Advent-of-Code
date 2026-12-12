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

// build rooms
const rooms = new Map();
let currentRoom = null;

for(const line of INPUT){
    const value = line.trim();

    if(value === "") continue;
    if(value.startsWith("Room")){
        const name = value.split('"')[1];

        currentRoom = {
            recursive: [],
            mundane: [],
        };

        rooms.set(name, currentRoom);
    }
    else if(value.includes("#") || value.includes(".")){
        currentRoom?.mundane.push(value);
    }
    else{
        currentRoom.recursive.push(value);
    }
}

const getDoors = (room) => {
    const grid = room.mundane;
    const size = grid.length;
    const doors = [];

    for(let i = 0; i < size; i++){
        if(grid[0][i] === ".") doors.push({ x: i, y: 0, side: "N" });
        if(grid[i][size - 1] === ".") doors.push({ x: size - 1, y: i, side: "E" });
        if(grid[size - 1][i] === ".") doors.push({ x: i, y: size - 1, side: "S" });
        if(grid[i][0] === ".") doors.push({ x: 0, y: i, side: "W" });
    }
    
    return doors;
};

const shortestPaths = (matrix, sources) => {
    const graph = [];
    for(let i = 0; i < matrix.length; i++){
        graph[i] = [];

        for(let j = 0; j < matrix.length; j++){
            if(i !== j && matrix[i][j] !== Infinity){
                graph[i].push([j, matrix[i][j]]);
            }
        }
    }

    for(const start of sources){
        const distances = new Array(matrix.length).fill(Infinity);
        distances[start] = 0;

        const queue = [[start, 0]];

        while(queue.length > 0){
            let min = 0;

            for(let i = 1; i < queue.length; i++){
                if(queue[i][1] < queue[min][1]) min = i;
            }

            const [node, distance] = queue[min];

            queue[min] = queue[queue.length - 1];
            queue.pop();

            if(distance !== distances[node]) continue;

            for(const [neighbor, cost] of graph[node]){
                const next = distance + cost;
                if(next < distances[neighbor]){
                    distances[neighbor] = next;
                    queue.push([neighbor, next]);
                }
            }
        }
        matrix[start] = distances;
    }
    return matrix;
};

const getDoorDistances = (room) => {
    const grid = room.mundane;
    const size = grid.length;
    const count = size * size;
    const doors = getDoors(room);

    const matrix = [];

    for(let i = 0; i < count; i++){
        matrix[i] = new Array(count).fill(Infinity);
        matrix[i][i] = 0;
    }

    for(let y = 0; y < size; y++){
        for(let x = 0; x < size; x++){
            if(grid[y][x] === "#") continue;

            const id = y * size + x;
            if(x + 1 < size && grid[y][x+1] === "."){
                matrix[id][id+1] = 1;
                matrix[id+1][id] = 1;
            }

            if(y + 1 < size && grid[y+1][x] === "."){
                matrix[id][id+size] = 1;
                matrix[id+size][id] = 1;
            }
        }
    }

    shortestPaths(matrix, doors.map(d => d.y * size + d.x));

    const distances = [];
    for(const from of doors){
        const row = [];
        const fromId = from.y * size + from.x;

        for(const to of doors){
            const toId = to.y * size + to.x;
            row.push(matrix[fromId][toId]);
        }

        distances.push(row);
    }

    return {doors, distances};
};

const combineRooms = (template, previous, childSize) => {
    const nodes = [];
    const positions  = new Map();
    const connections = [];

    const size = template.length * childSize;

    for(let y = 0; y < template.length; y++){
        for(let x = 0; x < template[y].length; x++){
            const room = previous.get(template[y][x]);
            const offset = nodes.length;

            for(const door of room.doors){
                const node = {
                    x: x * childSize + door.x,
                    y: y * childSize + door.y,
                    side: door.side,
                };

                positions.set(`${node.x},${node.y}`, nodes.length);
                nodes.push(node);
            }

            for(let i = 0; i < room.doors.length; i++){
                for(let j = i + 1; j < room.doors.length; j++){
                    const distance = room.distances[i][j];
                    if(distance !== Infinity){
                        connections.push([
                            offset + i,
                            offset + j,
                            distance,
                        ]);
                    }
                }
            }
        }
    }

    const matrix = [];
    for(let i = 0; i < nodes.length; i++){
        matrix[i] = new Array(nodes.length).fill(Infinity);
        matrix[i][i] = 0;
    }

    for(const [a, b, distance] of connections){
        matrix[a][b] = distance;
        matrix[b][a] = distance;
    }

    for(let i = 0; i < nodes.length; i++){
        const {x, y, side} = nodes[i];
        let neighbor;

        if(side === "E"){
            neighbor = positions.get(`${x + 1},${y}`);
        }
        if(side === "S"){
            neighbor = positions.get(`${x},${y + 1}`);
        }

        if(neighbor !== undefined){
            matrix[i][neighbor] = 1;
            matrix[neighbor][i] = 1;
        }
    }

    const outer = [];
    for(let i = 0; i < nodes.length; i++){
        const {x, y} = nodes[i];

        if(x === 0 || y === 0 || x === size - 1 || y === size - 1) outer.push(i);
    }

    shortestPaths(matrix, outer);

    const useful = [];

    for(const i of outer){
        for(const j of outer){
            if(i !== j && matrix[i][j] !== Infinity){
                useful.push(i);
                break;
            }
        }
    }

    return {
        doors: useful.map(i => nodes[i]),
        distances: useful.map(i => useful.map(j => matrix[i][j])),
    };
};

let previous = new Map();
let childSize = rooms.get("T").mundane.length;

for(const [name, room] of rooms){
    previous.set(name, getDoorDistances(room));
}

for(let level = 0; level < 9; level++){
    const next = new Map();

    for(const [name, room] of rooms){
        next.set(
            name,
            combineRooms(room.recursive, previous, childSize)
        );
    }

    childSize *= rooms.get("T").recursive.length;
    previous = next;
}

const finalRoom = previous.get("T");
let result = Infinity;

for(let i = 0; i < finalRoom.doors.length; i++){
    if(finalRoom.doors[i].side !== "W") continue;

    for(let j = 0; j < finalRoom.doors.length; j++){
        if(finalRoom.doors[j].side !== "E") continue;

        const distance = finalRoom.distances[i][j];

        if(distance < result){
            result = distance;
        }
    }
}

const pEnd = performance.now();

console.log("Fewest Steps: " + result);
console.log(pEnd - pStart);
