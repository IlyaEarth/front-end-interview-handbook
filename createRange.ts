// custom iterable через Symbol.iterator

function createRange(from: number, to: number): Iterable<number> {
  return {
    [Symbol.iterator](): Iterator<number> {
      let current = from;

      return {
        next() {
          if (current <= to) {
            return {
              value: current++,
              done: false
            };
          } else {
            return {
              value: undefined,
              done: true
            }
          }
        }
      };
    },
  };
}

function* createRange2(from: number, to: number): Generator<number, void, unknown> {
  for (let current = from; current <= to; current++) {
      yield current;
  }
}
