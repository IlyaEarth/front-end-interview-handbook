// chunking long task

function processAll<T>(
  items: T[],
  processor: (item: T, index: number) => void,
  timeBudget = 8
): Promise<void> {
  return new Promise((resolve, reject) => {
    let index = 0

    function runChunk() {
      const startTime = performance.now();

      try {
        while (index < items.length && performance.now() - startTime < timeBudget) {
          processor(items[index], index);
          index++;
        }
      } catch (error) {
        reject(error);
        return;
      }

      if (index < items.length) {
        setTimeout(runChunk, 0);
      } else {
        resolve();
      }
    }

    runChunk();
  });
}
