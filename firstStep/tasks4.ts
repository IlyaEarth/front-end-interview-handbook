/* 1 */
// Что выведет код на 4-8 строках? Как это исправить?

for(var i = 0; i < 10; i++) {
  setTimeout(function() {
      console.log(i);
  }, 10);
}

for(let i = 0; i < 10; i++) {
  setTimeout(function () {
      console.log(i);
  }, 10);
}

for (var i = 0; i < 10; i++) {
  ((j) => setTimeout(function() {
      console.log(j);
  }, 10))(i);
}

/* 2 */
// Что выводят консоль логи? Что происходит на каждой строчке? //СПРОСИТЬ У СОНИ

Promise.resolve(1)                 // 1
.then(x => x + 1)                // 2
.then(x => { throw x })       // в catch переходит с 2
.then(x => console.log(x)) // не попадет
.catch(err => console.log(err))   // 2
.then(x => Promise.resolve(1))    // 1
.catch(err => console.log(err))   // не попадет
.then(x => console.log(x))        // 1
