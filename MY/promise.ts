/**
 * Реализуйте функцию, которая принимает на вход два объекта Promise
 * с типом `number` и возвращает Promise с их суммой
 */

// Вариант 1
const addTwoPromises = async function (promise1, promise2) {
  const [res1, res2] = await Promise.allSettled([promise1, promise1]);

  const getValue = (r) => {
    if (r.status === 'fulfiled') {
      return r.value;
    }

    return r.reason
  }

  return getValue(res1) + getValue(res2);
};

const addTwoPromises2 = async function (promise1, promise2) {
  const results = await Promise.allSettled([promise1, promise1]);

  const getValue = async (p) => {
    try {
      return await p;
    } catch (err) {
      return err;
    }
  };

  const [res1, res2] = await Promise.all([
    getValue(promise1),
    getValue(promise2),
  ]);

  return res1 + res2;
};

addTwoPromises(Promise.reject(12), Promise.resolve(2)).then((res) => console.log(res));
