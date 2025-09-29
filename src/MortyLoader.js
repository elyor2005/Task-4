const path = require("path");
const fs = require("fs");

class MortyLoader {
  static load(modulePath, className) {
    const resolved = path.resolve(modulePath);
    if (!fs.existsSync(resolved)) {
      throw {
        friendly: true,
        message: `Morty module file not found at "${modulePath}"`,
        hint: "Provide a valid file path, e.g. ./morties/ClassicMorty.js",
      };
    }
    const mod = require(resolved);

    // If className provided, pick it
    if (className) {
      if (mod && mod[className]) return mod[className];
      if (
        typeof mod === "function" &&
        (mod.name === className || className === "default")
      )
        return mod;
      throw {
        friendly: true,
        message: `Morty class "${className}" not exported by module ${modulePath}.`,
        hint: "Export the class as e.g. module.exports = { ClassicMorty }",
      };
    }

    // If no className, try to find first export
    if (typeof mod === "function") return mod;
    const keys = Object.keys(mod || {});
    if (keys.length === 1) return mod[keys[0]];
    throw {
      friendly: true,
      message: `Could not find Morty class in ${modulePath}. Provide class name as third argument.`,
      hint: "Example: node randm.js 3 ./morties/ClassicMorty.js ClassicMorty",
    };
  }
}

module.exports = MortyLoader;
