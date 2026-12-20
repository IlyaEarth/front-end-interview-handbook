// Custom Promise.allSettled
type SettledResult<T> =
  | { status: 'fulfilled'; value: T }
  | { status: 'rejected'; reason: unknown };

function getPromiseAllSettled<T>(tasks: Array<T | PromiseLike<T>>): Promise<Array<SettledResult<T>>> {
  return new Promise((resolve) => {
    const results: Array<SettledResult<T>> = new Array(tasks.length);
    let count = 0;

    if (tasks.length === 0) {
      resolve(results);
      return;
    }

    const complete = () => {
      count++;

      if (count === tasks.length) {
        resolve(results);
      }
    };

    tasks.forEach((task, index) => {
      Promise.resolve(task)
        .then((value) => {
          results[index] = {
            status: 'fulfilled',
            value,
          };

          complete();
        })
        .catch((error) => {
          results[index] = {
            status: 'rejected',
            reason: error,
          };
          complete();
        })
    });
  });
}
