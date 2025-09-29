// morties/ClassicMorty.js
// ClassicMorty implementation (CommonJS)
class ClassicMorty {
  constructor(boxes) {
    this.boxes = boxes;
    // store values (filled by GameCore via generator results)
    this.first = null; // { final, mortyValue, keyHex, hmac, rickValue }
    this.second = null; // { final, mortyValue, keyHex, hmac, rickValue }
    this.portalBox = null;
  }

  // Morty receives first generation's result
  acceptFirst(genResult) {
    this.first = genResult;
    // portal will be determined by GameCore; morty stores it for reveal
  }

  acceptSecond(genResult) {
    this.second = genResult;
  }

  setPortalBox(portal) {
    this.portalBox = portal;
  }

  // Keep boxes: given player's guess, and r2 input (used by GameCore), we will not compute here
  // ClassicMorty doesn't need to do extra logic for kept boxes in this design.
  // Reveal: print keys and values in Morty style
  reveal(finalChoice) {
    // print exactly as teacher style
    console.log(
      `Morty: Aww man, my 1st random value is ${this.first.mortyValue}.`
    );
    console.log(`Morty: KEY1=${this.first.keyHex}`);
    console.log(
      `Morty: So the 1st fair number is (${this.first.mortyValue} + ${this.first.rickValue}) % ${this.boxes} = ${this.portalBox}.`
    );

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

module.exports = ClassicMorty;
