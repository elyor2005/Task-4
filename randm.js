#!/usr/bin/env node
// randm.js
const path = require("path");
const fs = require("fs");

const GameCore = require("./src/GameCore");

async function main() {
  try {
    const args = process.argv.slice(2);

    if (args.length < 3) {
      console.log(
        "Usage: node randm.js <boxes> <MortyClassPath> <MortyClassName> [rounds]"
      );
      process.exit(1);
    }

    const boxes = parseInt(args[0], 10);
    const mortyPath = path.resolve(args[1]);
    const mortyClassName = args[2];
    const rounds = args[3] ? parseInt(args[3], 10) : 1;

    if (!fs.existsSync(mortyPath)) {
      console.error(`Morty file does not exist: ${mortyPath}`);
      process.exit(1);
    }

    const MortyModule = require(mortyPath);

    if (!MortyModule[mortyClassName]) {
      console.error(
        `Morty class "${mortyClassName}" not found in ${mortyPath}`
      );
      process.exit(1);
    }

    const MortyClass = MortyModule[mortyClassName];

    console.log("\n🎮 Starting the Rick & Morty Box Game...\n");

    const game = new GameCore(boxes, MortyClass, rounds);
    await game.run();
  } catch (err) {
    console.error("Fatal error during game:", err);
  }
}

main();
