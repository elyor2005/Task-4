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

  // range: integer > 0
  // label: optional string to prefix printed prompts (e.g., "1st ", "2nd ")
  async generate(range, label = "") {
    if (!Number.isInteger(range) || range <= 0)
      throw new Error("range must be positive integer");

    // generate key bytes
    const key = RandomKeyManager.createKey(); // Buffer
    const mortyValue = crypto.randomInt(range);

    // compute HMAC (sha3-256) of message = mortyValue as string
    const hmac = crypto
      .createHmac(this.algorithm, key)
      .update(String(mortyValue))
      .digest("hex")
      .toUpperCase();

    // print HMAC to user
    this.io.print(`${label}Morty: HMAC=${hmac}`);

    // ask Rick for his number in range
    const rickValue = await this.io.askInt(
      `${label}Morty: Rick, enter your number [0,${range}) so you don’t whine later that I cheated, alright? `,
      0,
      range - 1
    );

    // compute final
    const final = (mortyValue + rickValue) % range;

    return {
      final,
      mortyValue,
      keyHex: RandomKeyManager.toHex(key),
      hmac,
      rickValue,
    };
  }
}

module.exports = ProvablyFairGenerator;
