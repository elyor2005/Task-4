// src/GameCore.js
const readline = require("readline");
const ProvablyFairGenerator = require("./ProvablyFairGenerator");
const RandomKeyManager = require("./RandomKeyManager");

class GameCore {
  constructor(boxes, MortyClass, rounds = 1) {
    this.boxes = boxes;
    this.rounds = rounds;
    this.MortyClass = MortyClass;

    // stats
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

  // IO object passed to ProvablyFairGenerator
  makeIO(rl) {
    return {
      print: (s) => console.log(s),
      askInt: (prompt, min, max) => this.askInt(rl, prompt, min, max),
    };
  }

  async playRound(roundNum, rl) {
    console.log(`\n🔹 Round ${roundNum} of ${this.rounds}\n`);

    // create Morty instance
    const morty = new this.MortyClass(this.boxes);

    // create provably-fair generator with IO
    const pf = new ProvablyFairGenerator(this.makeIO(rl));

    // Step 1: first generation (Morty commits + Rick provides number)
    console.log(
      `Morty: Oh geez, Rick, I'm gonna hide your portal gun in one of the ${this.boxes} boxes, okay?`
    );
    const first = await pf.generate(this.boxes, "1st ");
    // first: { final, mortyValue, keyHex, hmac, rickValue }
    console.log(`Morty: HMAC1=${first.hmac}`);

    // The protocol already asked Rick for the number inside generate(); show confirmation of Rick's submission:
    // Ask Rick for their guess (this is the user's game guess)
    const rGuess = await this.askInt(
      rl,
      `Morty: Okay, okay, I hid the gun. What’s your guess [0,${this.boxes})?\nRick: `,
      0,
      this.boxes - 1
    );

    // portal position according to protocol:
    const portalBox = first.final; // (mortyValue + rickValue) % boxes

    // Step 2: second generation to pick which of remaining boxes to keep
    console.log(
      `Morty: Let’s, uh, generate another value now, I mean, to select a box to keep in the game.`
    );
    const second = await pf.generate(this.boxes - 1, "2nd ");
    console.log(`Morty: HMAC2=${second.hmac}`);

    // Ask Rick for the index used in the second subspace (generator already asked Rick's number inside generate)
    // But per sequence, we still ask for an additional input to confirm the sub-choice index for keep-other calculation:
    const r2 = await this.askInt(
      rl,
      `Morty: Rick, enter your number [0,${
        this.boxes - 1
      }), and, uh, don’t say I didn’t play fair, okay?\nRick: `,
      0,
      this.boxes - 2
    );

    // Construct list of non-guessed boxes in ascending order
    const nonGuessed = [...Array(this.boxes).keys()].filter(
      (b) => b !== rGuess
    );
    // choose one index among nonGuessed by second.final (which is (morty+rick)%range)
    const keepIndex = second.final % nonGuessed.length; // final already in [0,range)
    const otherKept = nonGuessed[keepIndex];

    console.log(
      `Morty: I'm keeping the box you chose, I mean ${rGuess}, and the box ${otherKept}.`
    );
    // Now Rick chooses final box (either stay with rGuess or switch to otherKept)
    const finalChoice = await this.askInt(
      rl,
      `Morty: You can switch your box (enter ${otherKept}), or, you know, stick with it (enter ${rGuess}).\nRick: `,
      0,
      this.boxes - 1
    );

    // Reveal step: print morty values and keys for verification
    console.log(`Morty: Aww man, my 1st random value is ${first.mortyValue}.`);
    console.log(`Morty: KEY1=${first.keyHex}`);
    console.log(
      `Morty: So the 1st fair number is (${first.mortyValue} + ${first.rickValue}) % ${this.boxes} = ${portalBox}.`
    );

    console.log(`Morty: Aww man, my 2nd random value is ${second.mortyValue}.`);
    console.log(`Morty: KEY2=${second.keyHex}`);
    console.log(
      `Morty: Uh, okay, the 2nd fair number is (${
        second.mortyValue
      } + ${r2}) % ${this.boxes - 1} = ${second.final}.`
    );

    console.log(`Morty: You portal gun is in the box ${portalBox}.`);

    const rickWon = finalChoice === portalBox;
    if (rickWon) {
      console.log("Morty: Aww man, you won, Rick. I hate this game!");
    } else {
      console.log(
        "Morty: Aww man, you lost, Rick. Now we gotta go on one of *my* adventures!"
      );
    }

    // Stats: switched vs stayed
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
      : null;
    const estStayed = s.roundsWhenStayed
      ? s.winsWhenStayed / s.roundsWhenStayed
      : null;
    console.log("\nP (estimate):");
    console.log(
      ` - switched: ${estSwitched === null ? "?" : estSwitched.toFixed(3)}`
    );
    console.log(
      ` - stayed : ${estStayed === null ? "?" : estStayed.toFixed(3)}`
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
    // Welcome message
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
      // ask whether to continue after each round
      if (i < this.rounds) {
        const cont = await this.ask(
          rl,
          "Morty: D-do you wanna play another round (y/n)? "
        );
        if (cont.trim().toLowerCase().startsWith("n")) {
          break;
        }
      }
    }

    rl.close();
    this.showStats();
  }
}

module.exports = GameCore;
