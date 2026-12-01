#!/usr/bin/node
import fs from "node:fs/promises";

// ========================= //
// = Copyright (c) NullDev = //
// ========================= //

if (await fs.stat("./config/config.custom.js").catch(() => false)){
    console.log("Config file already exists. Skipping...");
    process.exit(0);
}
const legacyConfig = await fs.readFile("./config.json", "utf8")
    .then(JSON.parse)
    .catch(error => {
        if (error.code === "ENOENT") return null;
        throw error;
    });

if (legacyConfig){
    await fs.writeFile("./config/config.custom.js", `export default ${JSON.stringify(legacyConfig, null, 4)};\n`);
}
else {
    await fs.copyFile("./config/config.template.js", "./config/config.custom.js");
}
