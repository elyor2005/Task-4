// src/Game.js
const ProvablyFairGenerator = require("./ProvablyFairGenerator");

class Game {
  constructor(io, boxes) {
    this.io = io;
    this.boxes = boxes;

    // statistics
    this.switched = 0;
    this.stayed = 0;
    this.winsSwitched = 0;
    this.winsStayed = 0;

    this.pfg = new ProvablyFairGenerator(io);
  }

  // Play a single round
  async playRound(roundNum, rickGuess) {
    this.io.print(`\n🔹 Round ${roundNum}\n`);

    // --- Step 1: Hide portal gun ---
    const hide = await this.pfg.generate(this.boxes);
    const portalBox = hide.final;

    // Step 2: Morty removes boxes, keeps 2
    const nonGuessed = [...Array(this.boxes).keys()].filter(
      (b) => b !== rickGuess
    );
    const keepGen = await this.pfg.generate(this.boxes - 1, "2nd ");
    const keptIndex = keepGen.final % nonGuessed.length;
    const otherBox = nonGuessed[keptIndex];

    this.io.print(
      `Morty: I'm keeping the box you chose, I mean ${rickGuess}, and the box ${otherBox}.`
    );

    // Step 3: Rick decides to stay or switch
    const finalChoice = await this.io.askInt(
      `Morty: You can switch your box (enter ${otherBox}), or stick with it (enter ${rickGuess}).\nRick: `,
      0,
      this.boxes - 1
    );

    // --- Update stats ---
    const switched = finalChoice !== rickGuess;
    if (switched) {
      this.switched++;
      if (finalChoice === portalBox) this.winsSwitched++;
    } else {
      this.stayed++;
      if (finalChoice === portalBox) this.winsStayed++;
    }

    // --- Reveal keys and numbers ---
    this.io.print(
      `Morty: Aww man, my first random value is ${hide.mortyValue}.`
    );
    this.io.print(`Morty: KEY1=${hide.keyHex}`);
    this.io.print(
      `Morty: So the 1st fair number is (${hide.mortyValue} + ${hide.rickValue}) % ${this.boxes} = ${portalBox}.`
    );

    this.io.print(
      `Morty: Aww man, my second random value is ${keepGen.mortyValue}.`
    );
    this.io.print(`Morty: KEY2=${keepGen.keyHex}`);
    this.io.print(
      `Morty: Uh, okay, the 2nd fair number is (${keepGen.mortyValue} + ${
        keepGen.rickValue
      }) % ${this.boxes - 1} = ${keepGen.final}.`
    );

    this.io.print(`Morty: Your portal gun is in the box ${portalBox}.`);
    this.io.print(
      finalChoice === portalBox
        ? "🎉 Rick wins this round!"
        : "😅 Morty wins this round!"
    );
  }

  showStats() {
    this.io.print("\n                  GAME STATS");
    this.io.print("────────────────────────────────────────");
    this.io.print(`Rounds switched: ${this.switched}`);
    this.io.print(`Rounds stayed:  ${this.stayed}`);
    this.io.print(`Wins when switched: ${this.winsSwitched}`);
    this.io.print(`Wins when stayed:  ${this.winsStayed}`);

    const pSwitched =
      this.switched > 0 ? (this.winsSwitched / this.switched).toFixed(3) : "?";
    const pStayed =
      this.stayed > 0 ? (this.winsStayed / this.stayed).toFixed(3) : "?";

    this.io.print("\nP (estimate):");
    this.io.print(` - switched: ${pSwitched}`);
    this.io.print(` - stayed : ${pStayed}`);

    // theoretical (Monty Hall)
    this.io.print("\nP (exact):");
    this.io.print(` - switched: ${(this.boxes - 1) / this.boxes}`);
    this.io.print(` - stayed : ${1 / this.boxes}`);
    this.io.print("────────────────────────────────────────");
  }
}

module.exports = Game;
