// Написать функцию, которая находит два наибольших числа в массиве.
var arr = [1, -3, -1, 0, 6, 4, 2];

// С бекенда приходит массив такого вида:
var arr = [
  { name: 'width', value: 10 },
  { name: 'height', value: 20 },
];

// Нужно получить объект такого вида:
/*
{
width: 10,
height: 20,
...
}
*/

const obj = arr.reduce((acc, { name, value }) => {
  return {
    ...acc,
    [name]: value,
  };
}, {});

console.log('obj', obj);

/**
* Есть функция и объект. Необходимо, чтобы функция в консоли вывела значение 'yandex'.
* Как добиться желаемого, не изменяя тело функции?
*/
function f(a, b) { console.log(this.x); }
var obj1 = {x: 'yandex'};

f.call(obj1);



// написать функцию, которая будет возвращать промис спустя определённое время

Promise.resolve(1)
  .then(function (x) { return x + 1; }) // 2
  .then(function (x) { throw new Error('My Error'); })// переносит в блок catch
  .catch(function () { return 1; }) // т.к возвращается "валидное" значение, идёт дальше в then
  .then(function (x) { return x + 1; }) // 2
  .then(function (x) { console.log(x); }) // 2
  .catch((x) => console.log('x1', x)) // Не отрабатывает


Promise.reject(1)
  .catch(() => 1)
  .then((x) => console.log('x2', x))
  .catch(() => console.log('x3'));


/* Написать функцию, которая может запоминать результат своего выполнения и отдавать его в течение заданного времени. */
/*НАПРИМЕР:*/

function memomize(callback, time) {
  let promise = null;
  let expire = 0;

  if (promise && Date.now() < expire) {
    return promise;
  }

  expire = Infinity;
  return () => {
    promise = callback().then((res) => {
      expire = Date.now() + time;
      return res;
    }, (err) => {
      promise = null;
      expire = 0;
      throw err;
    });

    return promise;
  };
};

const fetchUser = () => {
  console.log('запрос на сервер');
  return new Promise((resolve) => setTimeout(() => resolve({ name: 'Аня' }), 500));
};

const getUser = memomize(fetchUser, 2000);

getUser().then(console.log);
getUser().then(console.log);
setTimeout(() => getUser(), 3000) 