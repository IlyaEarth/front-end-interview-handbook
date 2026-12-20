/* 1 */
// Для чего служит оператор typeof?
// Указать что возвращают typeof ниже

typeof undefined // undefined
typeof 0 // number
typeof true // boolean
typeof "foo" // string
typeof {} // object
typeof [] // object
typeof null // object
typeof function() {} // function
typeof (function() {})() // undefined
typeof Symbol() // symbol
typeof typeof window // string

/* 2   СПРОСИТЬ!!! */
// Что выведет нижний лог?
// Почему?

function Book() {
    this.name = 'foo';
}

Book.prototype = {
    getName: function() {
        return this.name;
    }
}

var book = new Book();

Book.prototype.getUpperName = function() {
    return this.getName().toUpperCase();
}

console.log(book.getUpperName()); // 'FOO'

/* 3 */
// Какой будет результат выполнения строк, отмеченных коментариями?
// Почему?

var a = {
  name: 'a',
  foo: function () {
    console.log(this.name);
  }
};

a.foo(); // 'a'

var bar = a.foo;
bar(); // foo (this.name будет относиться к window)

var b = {
  name: 'b'
};
b.foo = a.foo;
b.foo(); // 'b'

var c = {
  name: 'c'
};

bar.call(c, 1, 2); // 'c'
a.foo.apply(b, [1, 2]); // 'b'
a.foo.bind(b).call(c); // 'b'
a.foo.bind(b).bind(c)(); // 'b'


/* 4 */
// Написать значения логов. Почему они такие?
var n = 1;

function f(n) {
  n = 3;
}
f(n);

console.log(n); // 1 // область видимости var ограничивается обл. видимости функции или становится глобальной, если перем объявлена вне функции


var obj = { a: 1 };

function f1(o) {
  o.a = 5;
}
f1(obj);

console.log(obj); // { a: 5 } / [object Object]

var obj = { a: 1 };

function f2(o) {
  o = { hello: 1 };
}

f2(obj);

console.log(obj); // { a: 1 }


/* 5 */
// Подсчитать количество вхождений каждого символа в строке и вернуть результат в приведенном ниже формате.
// Порядок символов в результате должен соответствовать исходной строке.

// Пример:
// orderedCount("abracadabra") // => [['a', 5], ['b', 2], ['r', 2], ['c', 1], ['d', 1]]

function orderedCount(str: string) {
  const map = str.split('').reduce((acc, letter) => ({
    ...acc,
    [letter]: acc[letter] ? acc[letter] + 1 : 1,
  }), {})

  return Object.entries(map);
}

const orderedCount2 = string => {
    const map = {};
    let counter = 0; 

    string.split('').forEach((letter) => {
        if (map[letter]) {
            map[letter].count += 1;
        } else {
            map[letter] = {
                count: 1,
                index: counter,
            };
            counter++;
        }
    })

    const res = [];
    
    for (letter in map) {
        res[map[letter].index] = [letter, map[letter].count];
    }

    return res;
}


/* 6 */
// Есть два сортированных массива с числами.
// Нужно написать функцию, которая возвращает новый массив,
// содержащий элементы, которые встречаются в обоих массивах.

const a = [ 1, 2, 2, 4, 7, 11, 19 ];
const b = [ 2, 2, 7, 19, 28, 31 ];

function findEqualElements(arr1, arr2) {
  const result = [];

  arr1.forEach((elem) => {
    if (arr1.includes(elem) && arr2.includes(elem)) {
      result.push(elem);
    }
  });

  return result;
}

function findEqualElements2(arr1, arr2) {
    let index1 = 0;
    let index2 = 0;
    const interlapse = [];

    while (index1 < arr1.length && index2 < arr2.length) {
        if (arr1[index1] > arr2[index2]) {
            index2++;
        } else if (arr1[index1] < arr2[index2]) {
            index1++;
        } else {
            interlapse.push(arr1[index1]);
            index1++;
            index2++;
        }
    }
    return interlapse;
}

// Примеры
findEqualElements([1, 2, 3], [2]); // => [2]
findEqualElements([2], [1, 2, 3]); // => [2]
findEqualElements([1, 2, 2, 3], [2, 2, 2, 2]); // => [2, 2]

findEqualElements([], [1, 2, 3]) // []


/* 7 */
// Promise в JavaScript. Какую проблему решают?
// Напишите промис

const promise = new Promise((res, rej) => {
    res('Hello world');
});


promise.then(data => {
    console.log(data); // 'Hello world'
    return data;
}).catch(err => {
    console.log(err);
})


promise.then(() => {})

// Что происходит на каждой строчке?

Promise.resolve(1)
  .then(function (x) { return x + 1; }) // возвращается 2
  .then(function (x) { throw new Error('My Error'); })// переход в catch
  .catch(function () { return 1; }) // обработки ошибки не происходит, возвращается валидное значение, код идёт дальше
  .then(function (x) { return x + 1; }) // возвращается 2, передаётся дальше
  .then(function (x) { console.log(x); }) // 2 выводится в консоль
  .catch(console.error) // не отрабатывает

// Напишите промис, который разрезолвится через 3 секунды

const promise = new Promise((res) => {
  setTimeout(() => res(), 3000)
});

// В чем отличие двух записей ниже?

promise.then(a).then(b)

promise.then(a); promise.then(b) // b не зависит от a