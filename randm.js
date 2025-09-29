// randm.js
const path = require("path");
const fs = require("fs");

// simple arg parsing
const args = process.argv.slice(2);
if (args.length < 3) {
  console.error(
    "Usage: node randm.js <numBoxes> <mortyPath> <mortyClass> [rounds]"
  );
  console.error(
    "Example: node randm.js 3 ./morties/ClassicMorty.js ClassicMorty 3"
  );
  process.exit(1);
}

const [numBoxesStr, mortyPathRaw, mortyClassName, roundsStr] = args;
const numBoxes = parseInt(numBoxesStr, 10);
const rounds = roundsStr ? parseInt(roundsStr, 10) : 1;

if (!Number.isInteger(numBoxes) || numBoxes < 3) {
  console.error("Error: <numBoxes> must be an integer >= 3.");
  process.exit(1);
}
if (!Number.isInteger(rounds) || rounds < 1) {
  console.error("Error: <rounds> must be an integer >= 1.");
  process.exit(1);
}

const mortyPath = path.resolve(mortyPathRaw);
if (!fs.existsSync(mortyPath)) {
  console.error(
    `Error: Morty module not found at "${mortyPathRaw}". Provide a valid relative path.`
  );
  process.exit(1);
}

try {
  const mortyModule = require(mortyPath);
  const MortyClass =
    mortyModule[mortyClassName] || mortyModule.default || mortyModule;
  if (typeof MortyClass !== "function") {
    console.error(
      `Error: Morty class "${mortyClassName}" not found in module ${mortyPathRaw}.`
    );
    process.exit(1);
  }

  const GameCore = require("./src/GameCore");
  const game = new GameCore(numBoxes, MortyClass, rounds);
  game.run();
} catch (err) {
  console.error("Fatal error: ", err.message || err);
  process.exit(1);
}
