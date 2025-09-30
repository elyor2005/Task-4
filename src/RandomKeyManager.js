const crypto = require("crypto");

class RandomKeyManager {
  static createKey() {
    return crypto.randomBytes(32); // 256-bit
  }

  static toHex(buffer) {
    return buffer.toString("hex").toUpperCase();
  }
}

module.exports = RandomKeyManager;
