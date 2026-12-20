function strjoin(sep, ...args) {
  const arr = [...args];
  return arr.join(sep);
}

console.log(strjoin('.', 'a', 'b', 'c')); // 'a.b.c'
console.log(strjoin('-', 'a', 'b', 'c', 'd', 'e', 'f')); // 'a-b-c-d-e-f'

/*   Задача 2
Необходимо обработать запросы к внешнему API. Для отрисовки раздела помощи
пользователю необходимо получить ряд данных по нему. При этом часть данных
является критичным, а часть дополнительной информацией (обозначено []).
    Формат ответа на усмотрение кандидата.
    Если критичные данные не ответили, функция должна вернуть ошибку  */
// return Promise with {token, userId, order, promo} data

function getAuth() {} // return Promise (critical) with token

function getUser(token) {} // [return Promise with userId]
function getOrder(token, userId) {} // [return Promise]
function getPromo(token) {} // [return Promise]

async function getData() {
  let userId, order, promo, token;

  const authResult = await getAuth();
  token = authResult.token;

  const [promoResult, userResult] = await Promise.allSettled([
    getPromo(token),
    getUser(token),
  ]);

  if (promoResult.status === 'fulfilled') {
    promo = promoResult.value.promo;
  }

  if (userResult.status === 'fulfilled') {
    userId = userResult.value.userId;
    try {
      const orderResult = await getOrder(token, userId);
      order = orderResult.order;
    } catch (e) {
      console.error('Не удалось получить заказ:', e);
    }
  }

  return { token, userId, promo, order };
}


/*   Задача 3

Дан массив, в котором могут храниться любые типы данных.
    [1, 'any [complex] string', null, function() {}, [1, 2, [3, '4'], 0], [], { a: 1 }];

flatten([1, 'any [complex] string', null, function() {}, [1, 2, [3, '4'], 0], [], { a: 1 }]);
// возвращает
//      [1, 'any [complex] string', null, function() {}, 1, 2, 3, '4', 0, { a: 1 }]
 */

function flatten(...args) {
  return args.flat(Infinity);
}

console.log(flatten([1, 'any [complex] string', null, function() {}, [1, 2, [3, '4'], 0], [], { a: 1 }]));

function flatten2(arr) {
  const result = [];

  for (const item of arr) {
    if (Array.isArray(item)) {
      result.push(...flatten2(item));
    } else {
      result.push(item)
    }
  }

  return result;
}

console.log(flatten2([1, 'any [complex] string', null, function() {}, [1, 2, [3, '4'], 0], [], { a: 1 }]));
/*   Задача 4

Дана строка (возможно, пустая), состоящая из букв A-Z:
AAAABBBCCXYZDDDDEEEFFFAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBB
Нужно написать функцию RLE, которая на выходе даст строку вида:
    A4B3C2XYZD4E3F3A6B28

Пояснения:
Если символ встречается 1 раз, он остается без изменений;
Если символ повторяется более 1 раза, к нему добавляется количество повторений.   */

function RLE1(str) { 
  let result = '';
  let count = 0;
  
  for (let i = 0; i < str.length; i++) {  
    count++;
    if (str[i] !== str[i+1]) {
      result += str[i];
      if (count > 1) {
        result += count;        
      }
      count = 0;  
    }
  }

  return result;
}

console.log(RLE1('AAAABBBCCXYZDDDDEEEFFFAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBB'));
