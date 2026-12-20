var add = function(a,b) { return a+b;}
var add2 = bindFunc(add, 2);
add2(6)  // outputs 8
add2(10) // outputs 12

function bindFunc(cb, ...args) {
  return cb.bind(null, ...args)
}
function bindFunc(cb, ...rest) {
  return (...args) => cb(...rest.concat(args))
}

function bindFunc(fn, context) {
  const bindArgs = [].slice().call(arguments, 2)
  return function () {
    const args = [].slice().call(arguments)

    return fn.apply(context, bindArgs.concat(args))
  }
}

Function.prototype.myBind = function(fn, context, ...rest) {
  return function (...args) {
    return fn.call(context, ...rest.concat(args));
  }
}

function work(a, b) {
  alert( a + b ); // произвольная функция или метод
}

function spy(fn) {

  function wrapper(...args) {
    wrapper.calls.push(args);
    
    return fn.apply(this, args)
  }

  wrapper.calls = []

  return wrapper;
}

const work1 = spy(work);

work1(1, 2); // 3
work1(4, 5); // 9

for (let args of work.calls) {
  alert( 'call:' + args.join() ); // "call:1,2", "call:4,5"
}

// вывести сумму текущего и предыдущего аргумента вызова

function sum(value: number) {
  console.log(value);
  let savedArg = value;

  return function wrapper(arg: number) {
    console.log(savedArg + arg);

    savedArg = arg;

    return wrapper;
  };
}

sum(1)(2)(3)(7); // 1 3 5 10

// sum(0)(5)(6); // 0 5 11

function debounce(fn, ms) {
  let isCallDown = false;

  return function(...args) {
    if (isCallDown) return;

    fn.apply(this, args);
    
    isCallDown = true;

    setTimeout(() => isCallDown = false,ms)
  }
}

let f = debounce(alert, 1000);

f(1); // выполняется немедленно
f(2); // проигнорирован

setTimeout( () => f(3), 100); // проигнорирован (прошло только 100 мс)
setTimeout( () => f(4), 1100); // выполняется
setTimeout( () => f(5), 1500);



function f(a) {
  console.log(a)
}

function throttle(fn, ms) {
  let savedArgs;
  let savedThis;
  let isCallDown = false

  function wrapper(...args) {
    if (isCallDown) {
      savedArgs = args
      savedThis = this
    };

    fn.apply(this, args);
    
    isCallDown = true;

    setTimeout(() => {
      isCallDown = false
      if (savedArgs) {
        wrapper.apply(savedThis, savedArgs);
        savedArgs = savedThis = null;
      }
    },ms)
  }

  return wrapper;
}

// f1000 передаёт вызовы f максимум раз в 1000 мс
let f1000 = throttle(f, 1000);

f1000(1); // показывает 1
f1000(2); // (ограничение, 1000 мс ещё нет)
f1000(3); // (ограничение, 1000 мс ещё нет)

// когда 1000 мс истекли ...
// ...выводим 3, промежуточное значение 2 было проигнорировано

// карирование

function curry(f) { // curry(f) выполняет каррирование
  return function(a) {
    return function(b) {
      return f(a, b);
    };
  };
}

function curry(func) {
  return function curried(...args) {
    if (args.length >= func.length) {
      return func.apply(this, args);
    } else {
      return function(...args2) {
        return curried.apply(this, args.concat(args2));
      }
    }
  };

}

// fibonachi

function fib(n) {
  return n <= 1 ? n : fib(n - 1) + fib(n - 2);
}