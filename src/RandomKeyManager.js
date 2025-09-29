// src/RandomKeyManager.js
const crypto = require("crypto");

class RandomKeyManager {
  static createKey() {
    // 32 bytes = 256 bits
    return crypto.randomBytes(32);
  }

  static toHex(buf) {
    return Buffer.from(buf).toString("hex").toUpperCase();
  }
}

module.exports = RandomKeyManager;
