// Custom Promise.any

function getPromiseAny<T>(tasks: Array<T | PromiseLike<T>>): Promise<T> {
  return new Promise((resolve, reject) => {
    const errors: unknown[] = new Array(tasks.length);
    let count = 0;

    if (tasks.length === 0) {
      reject(
        new AggregateError(
          [],
          'All promises were rejected'
        )
      );
      return;
    }

    tasks.forEach((task, index) => {
      Promise.resolve(task)
        .then((value) => {
          resolve(value);
        })
        .catch((error) => {
          errors[index] = error;
          count++;

          if (count === tasks.length) {
            reject(new AggregateError(
              errors,
              'All promises were rejected'
            ));
          }
        })
    });
  });
}
