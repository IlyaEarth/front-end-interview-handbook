Promise.resolve(2)
  .then((res) => {
    // в микротаску ()
    console.log('res1-1', res);
    return res;
  })
  .catch((e) => {
    // не выполняется (пропускам)
    console.log('err1-1', e);
    return e;
  })
  .then((res) => {
    console.log('res1-2', res);
  });

Promise.reject('Error')
  .catch((err) => {
    console.log('err2-1', err);
    throw err;
  })
  .then((res) => {
    console.log('res2-1', res);
  })
  .catch((err) => {
    console.log('err2-2', err);
  });

// res1-1
// err2-1
// res1-2
// err2-2
// ------

