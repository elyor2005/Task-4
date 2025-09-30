// src/ProvablyFairGenerator.js
const crypto = require("crypto");
const RandomKeyManager = require("./RandomKeyManager");

class ProvablyFairGenerator {
  constructor(io) {
    this.io = io;
    const hashes = crypto.getHashes();
    this.algorithm = hashes.includes("sha3-256") ? "sha3-256" : null;
    if (!this.algorithm) {
      throw {
        friendly: true,
        message:
          "Your Node.js installation does not support sha3-256 required by the task. Use Node >=20 or add a SHA-3 library.",
      };
    }
  }

  /**
   * Generates a provably fair random number and HMAC for Morty
   * @param {number} range - positive integer, number of boxes
   * @returns {object} { mortyValue, keyHex, hmac }
   */
  async generate(range) {
    if (!Number.isInteger(range) || range <= 0)
      throw new Error("range must be positive integer");

    // 1. Morty chooses where to hide the gun
    const key = RandomKeyManager.createKey(); // secret key
    const mortyValue = crypto.randomInt(range); // hidden gun position

    // 2. Commit with HMAC
    const hmac = crypto
      .createHmac(this.algorithm, key)
      .update(String(mortyValue))
      .digest("hex")
      .toUpperCase();

    this.io.print(`Morty: HMAC=${hmac}`);
    this.io.print(
      `Morty: Okay Rick, I've hidden the gun in one of the ${range} boxes.`
    );

    // 3. Reveal Morty’s secret
    this.io.print(`Morty: My secret key was: ${RandomKeyManager.toHex(key)}`);
    this.io.print(`Morty: My hidden box was: ${mortyValue}`);

    // 4. Verify HMAC
    const verify = crypto
      .createHmac(this.algorithm, key)
      .update(String(mortyValue))
      .digest("hex")
      .toUpperCase();

    if (verify !== hmac) {
      this.io.print(
        "❌ ERROR: HMAC verification failed! Something went wrong."
      );
    } else {
      this.io.print("✅ HMAC verified successfully.");
    }

    return {
      mortyValue,
      keyHex: RandomKeyManager.toHex(key),
      hmac,
    };
  }
}

module.exports = ProvablyFairGenerator;
