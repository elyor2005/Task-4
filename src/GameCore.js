// src/GameCore.js
const readline = require("readline");
const ProvablyFairGenerator = require("./ProvablyFairGenerator");

class GameCore {
  constructor(boxes, MortyClass, rounds = 1) {
    this.boxes = boxes;
    this.rounds = rounds;
    this.MortyClass = MortyClass;

    // Stats
    this.stats = {
      roundsWhenSwitched: 0,
      winsWhenSwitched: 0,
      roundsWhenStayed: 0,
      winsWhenStayed: 0,
    };
  }

  ask(rl, prompt) {
    return new Promise((resolve) => {
      rl.question(prompt, (ans) => resolve(ans.trim()));
    });
  }

  async askInt(rl, prompt, min, max) {
    while (true) {
      const raw = await this.ask(rl, prompt);
      const n = Number(raw);
      if (!Number.isInteger(n) || n < min || n > max) {
        console.log(`Please enter an integer between ${min} and ${max}.`);
        continue;
      }
      return n;
    }
  }

  makeIO(rl) {
    return {
      print: (s) => console.log(s),
      askInt: (prompt, min, max) => this.askInt(rl, prompt, min, max),
    };
  }

  async playRound(roundNum, rl) {
    console.log(`\n🔹 Round ${roundNum} of ${this.rounds}\n`);

    const morty = new this.MortyClass(this.boxes);
    const pf = new ProvablyFairGenerator(this.makeIO(rl));

    // --- Step 1: Hide portal gun ---
    console.log(
      `Morty: Oh geez, Rick, I'm gonna hide your portal gun in one of the ${this.boxes} boxes, okay?`
    );

    const hide = await pf.generate(this.boxes); // only Morty generates value and HMAC

    const rGuess = await this.askInt(
      rl,
      `Morty: Okay, okay, I hid the gun. What’s your guess [0,${this.boxes})?\nRick: `,
      0,
      this.boxes - 1
    );

    const fairNumber1 = (hide.mortyValue + rGuess) % this.boxes;

    console.log(`Morty: Aww man, my first random value is ${hide.mortyValue}.`);
    console.log(`Morty: KEY1=${hide.keyHex}`);
    console.log(
      `Morty: So the 1st fair number is (${hide.mortyValue} + ${rGuess}) % ${this.boxes} = ${fairNumber1}.`
    );

    // --- Step 2: Keep two boxes ---
    const possibleBoxes = [...Array(this.boxes).keys()].filter(
      (b) => b !== rGuess
    );

    let keepGen, otherBox;
    if (possibleBoxes.length > 0) {
      keepGen = await pf.generate(possibleBoxes.length);
      const idx = keepGen.mortyValue % possibleBoxes.length;
      otherBox = possibleBoxes[idx];

      console.log(`Morty: HMAC2=${keepGen.hmac}`);
      console.log(
        `Morty: Aww man, my second random value is ${keepGen.mortyValue}.`
      );
      console.log(`Morty: KEY2=${keepGen.keyHex}`);

      const fairNumber2 = (keepGen.mortyValue + rGuess) % possibleBoxes.length;
      console.log(
        `Morty: Uh, okay, the 2nd fair number is (${keepGen.mortyValue} + ${rGuess}) % ${possibleBoxes.length} = ${fairNumber2}.`
      );
    } else {
      otherBox = rGuess;
      keepGen = { mortyValue: 0, hmac: "N/A", keyHex: "N/A" };
      console.log("Morty: Only one box left, skipping 2nd randomization.");
    }

    console.log(
      `Morty: I'm keeping the box you chose, I mean ${rGuess}, and the box ${otherBox}.`
    );

    const finalChoice = await this.askInt(
      rl,
      `Morty: You can switch your box (enter ${otherBox}), or stick with it (enter ${rGuess}).\nRick: `,
      0,
      this.boxes - 1
    );

    // --- Reveal portal gun location ---
    const portalBox = fairNumber1; // first fair number decides hidden box
    console.log(`Morty: Your portal gun is in the box ${portalBox}.`);

    // --- Update stats ---
    const rickWon = finalChoice === portalBox;
    console.log(
      rickWon
        ? "Morty: Aww man, you won, Rick!"
        : "Morty: 😅 You lost, Rick. Now we gotta go on one of *my* adventures!"
    );

    const switched = finalChoice !== rGuess;
    if (switched) {
      this.stats.roundsWhenSwitched++;
      if (rickWon) this.stats.winsWhenSwitched++;
    } else {
      this.stats.roundsWhenStayed++;
      if (rickWon) this.stats.winsWhenStayed++;
    }
  }

  showStats() {
    const s = this.stats;
    console.log("\n                  GAME STATS ");
    console.log("────────────────────────────────────────");
    console.log(`Rounds switched: ${s.roundsWhenSwitched}`);
    console.log(`Rounds stayed:  ${s.roundsWhenStayed}`);
    console.log(`Wins when switched: ${s.winsWhenSwitched}`);
    console.log(`Wins when stayed:  ${s.winsWhenStayed}`);

    const estSwitched = s.roundsWhenSwitched
      ? s.winsWhenSwitched / s.roundsWhenSwitched
      : "?";
    const estStayed = s.roundsWhenStayed
      ? s.winsWhenStayed / s.roundsWhenStayed
      : "?";

    console.log("\nP (estimate):");
    console.log(
      ` - switched: ${estSwitched === "?" ? "?" : estSwitched.toFixed(3)}`
    );
    console.log(
      ` - stayed : ${estStayed === "?" ? "?" : estStayed.toFixed(3)}`
    );

    console.log("\nP (exact):");
    console.log(` - switched: ${((this.boxes - 1) / this.boxes).toFixed(3)}`);
    console.log(` - stayed : ${(1 / this.boxes).toFixed(3)}`);
    console.log("────────────────────────────────────────\n");
  }

  async run() {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    console.log("====================================");
    console.log(" Welcome to Rick & Morty’s Box Game ");
    console.log("====================================");
    console.log(
      `Morty type: ${this.MortyClass.name}  |  Boxes: ${this.boxes}  |  Rounds: ${this.rounds}`
    );
    console.log("------------------------------------");
    console.log("Sequence:");
    console.log(
      "1) Morty commits (HMAC1) -> Rick provides a number for first round."
    );
    console.log("2) Morty hides the gun using fair result.");
    console.log(
      "3) Morty commits (HMAC2) -> Rick provides a number for second round."
    );
    console.log("4) Morty keeps two boxes; Rick stays or switches.");
    console.log("5) Morty reveals secret keys and values for verification.");
    console.log("====================================\n");

    for (let i = 1; i <= this.rounds; i++) {
      await this.playRound(i, rl);
    }

    rl.close();
    this.showStats();
  }
}

module.exports = GameCore;
