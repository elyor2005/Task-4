// src/morties/ClassicMorty.js
class ClassicMorty {
  constructor(boxes) {
    this.boxes = boxes;
  }

  // Probability calculation methods for teacher’s requirement
  probabilityIfSwitch() {
    return (this.boxes - 1) / this.boxes;
  }

  probabilityIfStay() {
    return 1 / this.boxes;
  }
}

module.exports = { ClassicMorty }; // export the class directly
