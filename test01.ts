// function isNonNullObject(
//   value: unknown,
// ): value is Record<PropertyKey, unknown> {
//   return value !== null && typeof value === 'object';
// }

// var obj = { a: 1 };
// function f1(o) {
//   o.a = 5;
// } // мутирует исходный объект
// function f2(o) {
//   o = { b: 2 };
// } // переприсваивает только локальную ссылку
// f1(obj);
// console.log(obj); // { a: 5 }
// f2(obj);
// console.log(obj); // { a: 5 } — ссылка внутри f2 менялась, внешний obj не изменился

// function f() {
//   console.log(this.x);
// }

// const objY = { x: 'yandex' };

// f.call(objY);
// f.apply(objY, []);
// f.bind(objY)();

// Function.prototype.myBind = function <T, A extends unknown[], R>(
//   this: (this: T, ...args: A) => R,
//   context: T,
//   ...boundArgs: unknown[]
// ) {
//   const fn = this;

//   return function (this: unknown, ...callArgs: A[]): R {
//     return fn.apply(context, [...boundArgs, ...callArgs] as A);
//   };
// };

// function greet(this: { name: string }, greeting: string, punct: string) {
//   return `${greeting}, ${this.name}${punct}`;
// }

// const bound = greet.myBind({ name: 'Аня' }, 'Привет');
// console.log(bound('!')); // "Привет, Аня!"

// function createCounter(init: number) {
//   let value = init;
//   return {
//     increment: () => ++value,
//     decrement: () => --value,
//     reset: () => (value = init),
//   };
// }

// function Book() {
//   this.name = 'foo';
// }

// Book.prototype = {
//   constructor: Book,
//   getName() {
//     return this.name;
//   },
// };

// var book = new Book();

// Book.prototype.getUpperName = function () {
//   return this.getName().toUpperCase();
// };

// console.log(book.getUpperName()); // 'FOO'

// function debounce(fn, delay) {
//   let timer;
//   return () => {
//     clearInterval(timer);
//     timer = setTimeout(() => fn, delay);
//   };
// }

// function debounceT(fn, delay) {
//   let timer;

//   return (...args) => {
//     clearInterval(timer);
//     timer = setTimeout(() => {
//       fn.apply(this, args);
//     }, delay);
//   };
// }

// function debounce(fn, delay, options = {}) {
//   let timeoutId = null;
//   const { leading = false, trailing = true } = options;

//   return function (...args) {
//     const shouldCallLeading = leading && timeoutId === null;

//     if (timeoutId !== null) {
//       clearTimeout(timeoutId);
//     }

//     if (shouldCallLeading) {
//       fn.apply(this, args);
//     }

//     timeoutId = setTimeout(() => {
//       if (trailing) {
//         fn.apply(this, args);
//       }
//     }, delay);
//   };
// }

// function throttle(fn, delay) {
//   let isWaitting = false;

//   return (...args) => {
//     if (isWaitting) return;
//     fn.apply(this, args);
//     isWaitting = true;
//     setTimeout(() => {
//       isWaitting = false;
//     }, delay);
//   };
// }

// const t = throttle(() => console.log('throttle'), 500);
// t();
// t();
// t();

// function memomize(fn) {
//   const cache = new Map();

//   return (...args) => {
//     const key = JSON.stringify(args);
//     if (cache.has(key)) {
//       return cache.get(key);
//     }

//     const result = fn(...args);
//     cache.set(key, result);
//     return result;
//   };
// }

// const slowSquare = (n) => {
//   console.log('считаю...');
//   return n * n;
// };

// const fastSquare = memoize(slowSquare);

// fastSquare(5); // выведет "считаю...", вернёт 25
// fastSquare(5); // вернёт 25 из кэша, без вывода

// function curry(fn) {
//   return function curried(...args) {
//     if (fn.length >= args.length) {
//       return fn.apply(this, args);
//     }

//     return function (...nextArgs) {
//       return curried.apply(this, [...args, ...nextArgs]);
//     };
//   };
// }

// const sum = (a, b, c) => a + b + c;
// const curriedSum = curry(sum);

// curriedSum(1)(2)(3); // 6
// curriedSum(1, 2)(3); // 6
// curriedSum(1)(2, 3); // 6

// function memoizeAsunc(fn, ttl) {
//   let cachedPromise = null;
//   let expireAt = 0;

//   return function () {
//     const now = Date.now();
//     if (cachedPromise && now < expireAt) {
//       return cachedPromise;
//     }

//     cachedPromise = fn().then(
//       (value) => {
//         expireAt = Date.now() + ttl;
//         return value;
//       },
//       (error) => {
//         cachedPromise = null;
//         expireAt = null;
//         throw error;
//       },
//     );

//     return cachedPromise;
//   };
// }

// function spy(fn) {
//   function wrapper(...args) {
//     wrapper.calls.push(args);
//     return fn.apply(this, args);
//   }

//   wrapper.calls = [];
//   return wrapper;
// }

function sum(value: number) {
  let saved = value;
  return function next(arg: number): typeof next {
    const current = saved + arg;
    saved = arg;
    console.log(current);
    return next;
  };
}

console.log(sum(1)(2)(3)(7)); // выведет 1 (или сразу 3), 3, 5, 10