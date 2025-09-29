class Statistics {
  constructor() {
    this.roundsWhenSwitched = 0;
    this.winsWhenSwitched = 0;
    this.roundsWhenStayed = 0;
    this.winsWhenStayed = 0;
  }

  record(switched, win) {
    if (switched) {
      this.roundsWhenSwitched++;
      if (win) this.winsWhenSwitched++;
    } else {
      this.roundsWhenStayed++;
      if (win) this.winsWhenStayed++;
    }
  }

  estimates() {
    return {
      switched:
        this.roundsWhenSwitched === 0
          ? null
          : this.winsWhenSwitched / this.roundsWhenSwitched,
      stayed:
        this.roundsWhenStayed === 0
          ? null
          : this.winsWhenStayed / this.roundsWhenStayed,
    };
  }
}

module.exports = Statistics;
