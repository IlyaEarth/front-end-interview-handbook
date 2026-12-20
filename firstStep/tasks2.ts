/*     1       */

/**
 * Нужно написать функцию, которая принимает число N и возвращает функцию,
 * вызов которой первые N раз возвращает 'yes', а потом – 'no'.
 */


function canGetCount(count) {
  let res = 0;

  return function () {
    if (res < count) {
      res++;

      return 'yes';
    } else {
      return 'no';
    }
  }
}

const getOne = canGetCount(2);

getOne()  === 'yes'
getOne()  === 'yes'
getOne()  === 'no'


const getOne1 = canGetCount(3);

/*     2       */

/**
* Что будет в консоли?
*/
(function() {
  function foo() {
    for(i = 0; i < 3; i++) {
      console.log(i);
    }
  }

  for(i = 0; i < 3; i++) {
    foo();
  }
})()

/**
* ОТВЕТ:
* 012
* Значение i в обоих циклах всплывает в глобальную область видимости. Сначала 3 раза срабатывает вызов foo
* и, соответственно, верхний цикл. К тому моменту, как цикл отработал значение i = 2. Когда из-за нижнего
* цикла оно переключается на 3, цикл завершается, а вместе с ним и функция.
*/


/*     3       */

/**
Написать функцию, принимающую на вход урл, по которому нужно сходить за данными
для отображения и количество попыток.
Если функция не смогла за переданное количество попыток получить данные, то
необходимо вывести ошибку в консоль.
*/


async function getUrl(url, attempts) {
  if (attempts === 0) {
    throw Error('превышено количество попыток');
  }

  try {
    const res = await fetch(url);

    return res.json();
  } catch (error) {
    if (attempts < 1) {
      throw error;
    }
    getUrl(url, attempts - 1)
  }
}

function getUrl0(url, att) {
  return new Promise((res, rej) => {
    let count = att;

    const sendReq = () => {
      if (count < 1) {
        rej('превышено количество попыток');
      }

      fetch(url)
        .then((res) => res.json())
        .then(json => res(json))
        .catch((err) => {
          if (count < 1) {
            rej(err);
          }

          count--
          sendReq();
        })
    }

    sendReq();
  })
}

function getUrl2(url) {
  return new Promise((res, rej) => {
      let counter = 0;
  
      function sendReq() {
          if (counter > 5) {
              return rej("Заданный URL недоступен");
          }

          fetch(url)
              .then(ftch => ftch.json())
              .then(json => res(json))
              .catch((err) => {
                  counter++;
                  sendReq();
              })
      }
      
      sendReq();
  });
}

getUrl2("https://yandex.ru")
  .then(res => console.log(res))
  .catch(err => console.error(err))

/*     4       */

/**
Написать функцию, принимающую на вход массив промисов и возвращающую все результаты в форме объекта
return Promise.resolve([{"status": "resolved", "value": 42}, {"status": "rejected", "reason": "nope"}]);

*/

const promises = [
  delay(50).then(() => 42),
  delay(75).then(() => { throw 'nope'; })
];


function getResponses0(array: Array<Promise<any>>) {
  const newPromises = array.map((promise) => {
    promise
      .then((res) => ({ status: 'resolved', value: res}))
      .catch((err) => ({ status: 'rejected', reason: err }))
  });

  return Promise.all(newPromises);
}
/**     РЕШЕНИЕ:      */
function getResponses(array: Array<Promise<any>>) {
  const newPromises = array.map(promise => (
    promise
    .then((res) => ({status: "resolved", value: res }))
    .catch((err) => ({ status: "rejected", reason: err }))
  ));

  return Promise.all(newPromises);
}

/** "Соль" задачи в том, что метод Promise.all вернёт результат только, если все промисы зарезолвятся. Чтобы класть
* также и зареджеченные промисы, необходимо в блоке catch возвращать валидное значение. **/


/*     5    */

/**
* Дан массив. Необходимо отсортировать нечетные по значению числа по возрастанию,
* а четные оставить на своих местах [ 2, 3, 7, 4, 6, 1, 5, 8, 9 ] -> [ 2, 1, 3, 4, 6, 5, 7, 8, 9 ]
*/

function oddSort(array) {
  const result = []

  for (let index = 0; index < array.length; index++) {
    const element = array[index];
    
    if (element % 2 !== 0) {
      result.push(element)
    }
  }
  result.sort((a, b) => a - b);

  return array.map((item) => {
    if (item % 2 !== 0) {
      return result.shift();
    }
  })
}

console.log(oddSort([ 2, 3, 7, 4, 6, 1, 5, 8, 9 ])); // [ 2, 1, 3, 4, 6, 5, 7, 8, 9 ]