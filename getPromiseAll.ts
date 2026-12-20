// Custom Promise.all

function getPromiseAll<T>(tasks: Array<T | PromiseLike<T>>): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const results: T[] = new Array(tasks.length);
    let сount = 0;
  
    if (tasks.length === 0) {
      resolve(results);
      return;
    }
  
    tasks.forEach((task, index) => {
      Promise.resolve(task)
        .then((value) => {
          results[index] = value;
          сount++;

          if (сount === tasks.length) {
            resolve(results);
          }
        })
        .catch(reject)
    });
  });
}
