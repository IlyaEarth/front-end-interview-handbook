/*     1       */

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

function arrayToObject(array) {
  return array.reduce((acc, { name, value }) => {
    return {
      ...acc,
      [name]: value,
    }
  }, {});
}

console.log(arrayToObject(arr));

//---------------------------------------------------


/*     2       */

/**
* Есть функция и объект. Необходимо, чтобы функция в консоли вывела значение 'yandex'.
* Как добиться желаемого, не изменяя тело функции?
*/
function f(a, b) { console.log(this.x); }
var obj1 = {x: 'yandex'};

f.call(obj1);

//---------------------------------------------------

/*     3       */

Promise.resolve(1)
  .then(function (x) { return x + 1; }) // 2
  .then(function (x) { throw new Error('My Error'); })// переносит в блок catch
  .catch(function () { return 1; }) // т.к возвращается "валидное" значение, идёт дальше в then
  .then(function (x) { return x + 1; }) // 2
  .then(function (x) { console.log(x); }) // 2
  .catch(console.error) // Не отрабатывает


// написать функцию, которая будет возвращать промис спустя определённое время

const timeout = ms => {
  return new Promise((res, rej) => {
      setTimeout(() => res(), ms)
  })
}

timeout(2000).then(() => {})

// написать просто какой-нибудь промис
const promise = new Promise(res => res(1));


// В чем разница?
// 1
promise.then(a).then(b);
// 2
promise.then(a);
promise.then(b);

// ОТВЕТ: во втором случае b не зависит от a.


// Какие логи выведутся?
new Promise(resolve => {
  console.log('0')
  resolve(1)
  console.log('1')
  resolve(2)
  console.log('2')
}).then(console.log); // console.log(0) ---> 1 ---> промис зарезолвится, выполнение прекратится

//---------------------------------------------------


/*     4       */

/* Написать функцию, которая может запоминать результат своего выполнения и отдавать его в течение заданного времени. */
/*НАПРИМЕР:*/
function getData() {
  return new Promise(resolve => {
      setTimeout(() => resolve(42), 1000)
  })
}

let memoized = memoize(getData, 1000);

memoized()
  .then(data1 => console.log(data1)) // получаем долго
  .then(memoized)
  .then(data2 => console.log(data2)) // получаем быстро, из кеша
  .then(memoized)
  .then(data3 => console.log(data3)); // получаем быстро, из кеш

/*  РЕШЕНИЕ
Функция memorize принимает на вход функцию, отдающую промис, под названием getData и промежуток времени.
Задаём переменную result для записи результата. При первом вызове getData переменная result заполнится результатом её выполнения - зарезолвленным промисом.
Задаём переменные для фиксации времени.

Если в результате что-то лежит и время ещё не прошло, возвращаем зарезолвлоенный result.
В противном случае, вызываем функцию getData, записываем рез-т её вызова в result и начинаем отсчёт времени.
*/

function memoize(cb, time) {
  let result;
  let start;
  let end;
  return () => {
      end = Date.now()
      if (result && end - start < time) {
          return new Promise((res, rej) => res(result))
      } else {
          return cb().then(res => {
              result = res
              start = Date.now()
          })
      }
  }
}