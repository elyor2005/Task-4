// morties/LazyMorty.js
// LazyMorty: deterministic removal (lowest indices) - still conforms to interface
class LazyMorty {
  constructor(boxes) {
    this.boxes = boxes;
    this.first = null;
    this.second = null;
    this.portalBox = null;
  }

  acceptFirst(genResult) {
    this.first = genResult;
  }

  acceptSecond(genResult) {
    this.second = genResult;
  }

  setPortalBox(portal) {
    this.portalBox = portal;
  }

  // LazyMorty deterministic kept box: pick lowest-index non-guess
  keptOtherBox(rickGuess) {
    for (let i = 0; i < this.boxes; i++) {
      if (i !== rickGuess && i !== this.portalBox) {
        return i;
      }
    }
    // fallback
    for (let i = 0; i < this.boxes; i++) if (i !== rickGuess) return i;
    return 0;
  }

  reveal(finalChoice) {
    // For LazyMorty we still reveal first values (even if second wasn't used)
    console.log(
      `Morty: Aww man, my 1st random value is ${this.first.mortyValue}.`
    );
    console.log(`Morty: KEY1=${this.first.keyHex}`);
    console.log(
      `Morty: So the 1st fair number is (${this.first.mortyValue} + ${this.first.rickValue}) % ${this.boxes} = ${this.portalBox}.`
    );

    // For second, LazyMorty didn't rely on it — still reveal to be honest
    console.log(
      `Morty: Aww man, my 2nd random value is ${this.second.mortyValue}.`
    );
    console.log(`Morty: KEY2=${this.second.keyHex}`);
    console.log(
      `Morty: Uh, okay, the 2nd fair number is (${this.second.mortyValue} + ${
        this.second.rickValue
      }) % ${this.boxes - 1} = ${this.second.final}.`
    );

    console.log(`Morty: You portal gun is in the box ${this.portalBox}.`);

    if (parseInt(finalChoice, 10) === this.portalBox) {
      console.log("Morty: Aww man, you won, Rick. I hate this game!");
    } else {
      console.log(
        "Morty: Aww man, you lost, Rick. Now we gotta go on one of *my* adventures!"
      );
    }
  }
}

module.exports = LazyMorty;
