// Parse CLI arguments and validate them
class ArgParser {
  static parse(args) {
    // args: [boxes, mortyPath, mortyClassName, rounds?, --auto?]
    if (!args || args.length === 0) {
      throw {
        friendly: true,
        message:
          "No arguments provided. Usage: node randm.js <boxes> <mortyPath> <mortyClassName> <rounds> [--auto]",
        hint: "Example: node randm.js 3 ./morties/ClassicMorty.js ClassicMorty 3",
      };
    }
    if (args.length < 3) {
      throw {
        friendly: true,
        message:
          "Too few arguments. Need at least <boxes> <mortyPath> <mortyClassName>.",
        hint: "Example: node randm.js 3 ./morties/ClassicMorty.js ClassicMorty 3",
      };
    }

    const boxes = Number(args[0]);
    if (!Number.isInteger(boxes) || boxes < 3) {
      throw {
        friendly: true,
        message: `Invalid boxes value "${args[0]}". Must be an integer >= 3.`,
        hint: "Example: 3",
      };
    }

    const mortyPath = args[1];
    const mortyClassName = args[2];

    // parse rounds if present (3rd index)
    const roundsRaw = args[3];
    let rounds = 1;
    let autoMode = false;

    if (roundsRaw) {
      if (roundsRaw === "--auto" || args.includes("--auto")) {
        // If rounds omitted but --auto present, default to 10 rounds
        rounds = 10;
        autoMode = true;
      } else {
        const r = Number(roundsRaw);
        if (!Number.isInteger(r) || r < 1) {
          throw {
            friendly: true,
            message: `Invalid rounds value "${roundsRaw}". Must be integer >= 1.`,
            hint: "Example: 3",
          };
        }
        rounds = r;
        // check for --auto as 5th arg
        if (args.includes("--auto")) autoMode = true;
      }
    } else {
      // if only three args but user provided --auto as 4th, handle above
      if (args.includes("--auto")) {
        rounds = 10;
        autoMode = true;
      }
    }

    return { boxCount: boxes, mortyPath, mortyClassName, rounds, autoMode };
  }
}

module.exports = ArgParser;
