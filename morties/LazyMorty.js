class LazyMorty {
  constructor(boxes) {
    this.boxes = boxes;
  }

  // probability calculation
  probabilityIfSwitch() {
    return (this.boxes - 1) / this.boxes;
  }
  probabilityIfStay() {
    return 1 / this.boxes;
  }

  // automatic guess
  async guessBox() {
    return Math.floor(Math.random() * this.boxes);
  }

  // automatic decision for switching
  async decideSwitch(availableBoxes) {
    // pick second box randomly
    return availableBoxes[Math.floor(Math.random() * availableBoxes.length)];
  }
}

module.exports = { LazyMorty };
