/*  1
   Напишите код, который при клике на любой div
   внутри root будет выводить в консоль его id.
   Можно использовать jQuery
   */
// <div id="root" style="background: red;">
//     root
//     <span id="id1" style="background: lightblue;">id1</span>
//     <div id="id2" style="background: green;">
//         id2
//         <div id="id3" style="background: yellow;">id3</div>
//     </div>
// </div>

const divs = document.querySelectorAll('div');

divs.forEach((div) => {
  div.addEventListener('click', (e) => {
    e.stopPropagation();
    console.log(e.target.id);
  })
})

// 2  С бекенда приходит массив такого вида:
var arr = [
  { name: 'width', value: 10 },
  { name: 'height', value: 20 },
  { name: 'date', value: 30 }
];

// Нужно получить объект такого вида:
/*
{
width: 10,
height: 20,
...
}
*/

function objFromArr(array) {
  return array.reduce((acc, { name, value }) => ({
    ...acc,
    [name]: value,
  }), {})
}

function objFromArr2(arr) {
  let result = {};
  for (let i = 0; i < arr.length; i++){
      result[arr[i].name] = arr[i].value
  }
  return result;
}

function objFromArr3(arr) {
 return Object.fromEntries(arr.map(obj => Object.values(obj)));
}

console.log(objFromArr(arr))


// 3 Что будет в консоли после выполнения фрагмента кода?

var i = 10;
var array = [];

/*while (i--) {
  array.push(function() {
      return i + i;
  });
}*/

while (i--) {
  array.push((function(ind) {
      // let t = i
      return function () {
          return ind + ind;
      }
  })(i)); // массив записывает функцию, обёрнутую в IIFE, которая запоминает текущий i
}

/*console.log([
  array[0](), // ???
  array[1](), // ???
])  // -2 , -2*/

/*5*/
var b = {};
var c;

b.b = 1;
c = b;
c.b = 2;

/*console.log('1)', b.b); // ? 1) 2
console.log('2)', c.b); // ? 2) 2*/

var a = { counter: 1 };
function inc(obj) {
  obj.counter++;
  obj.changed = true;
}

inc(a);
// console.log('3)', a);   // ? {counter: 2, changed: true}

var d = 'test';
d.d = 1;
// console.log('4)', d.d); // ?  4) undefined -- у строки нет метода d


/*6*/
/**
* Есть функция и объект. Необходимо, чтобы функция в консоли вывела значение 'yandex'.
* Как добиться желаемого, не изменяя тело функции?
*/
function f() { console.log(this.x); }
var obj = {x: 'yandex'};

console.log(f.call(obj));

/*7*/
function changePlace(obj) {
  let res = new Map()
  for (let key in obj) {
      res.set(obj[key], key);
  }

  return res
}

console.log(changePlace({a: "b", c: "d"}))
