// concurrency limiter
const tasks = [
  () => fetch('/api/1'),
  () => fetch('/api/2'),
  () => fetch('/api/3'),
  () => fetch('/api/4'),
];

async function runWithLimit<T>(tasks: Array<() => Promise<T>>, limit = 2) {
  const results: T[] = new Array(tasks.length)
  let index = 0;

  async function worker() {
    while(index < tasks.length) {
      const current = index++;

      const result = await tasks[current]();
      results[current] = result;
    }
  };

  const workers = Array.from(
    { length: Math.min(limit, tasks.length) },
    () => worker()
  );

  await Promise.all(workers);
  return results;
}
