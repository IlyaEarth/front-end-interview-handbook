/**
 * flatten.
 *
 * Дан массив, в котором могут храниться любые типы данных.
 * Нужно реализовать функцию, которая разворачивает вложенные массивы в исходный массив.
 * Данные остальных типов должны остаться без изменений.
 * Решение должно учитывать любую вложенность элементов (т.е. не должно содержать рекурсивные вызовы).
 * Встроенный метод Array.flat() использовать нельзя
flatten([1, 'any [complex] string', null, function() {}, [1, 2, [3, '4'], 0], [], { a: 1 }]);
возвращает -> [1, 'any [complex] string', null, function() {}, 1, 2, 3, '4', 0, { a: 1 }]
 */

//  function flatten(list) {
//   const stack1 = [];
//   const stack2 = [];
//   const resArr = [];
//   for (let i = 0; i < list.length; i++) {
//       if (Array.isArray(list[i])) {
//           stack1.push(...list[i]);
//           while (stack1.length || stack2.length) {
//               if (stack1.length) {
//                   stack2.push(stack1.pop());
//               } else if (Array.isArray(stack2[stack2.length - 1])) {
//                   stack1.push(...stack2.pop());
//               } else {
//                   resArr.push(stack2.pop());
//               }
//           }
//       } else {
//           resArr.push(list[i]);
//       }
//   }
//   return resArr;
// }

function flatten(list) {
  const result = []
  let array = list

  while (array.length) {
    const item = array.shift()

    if (Array.isArray(item) && item.length) {
      array = item.concat(array)
    } else {
      result.push(item)
    }
  }

  return result
}

console.log(flatten([1, 'any [complex] string', null, function() {}, [1, 2, [3, '4'], 0], [], { a: 1 }]))

/*
Дан массив ссылок: ['url1', 'url2', ...] и лимит одновременных запросов (limit)
Необходимо реализовать функцию, которая опросит урлы и вызовет callback c массивом ответов
['url1_answer', 'url2_answer', ...] так, чтобы в любой момент времени выполнялось не более limit
запросов (как только любой из них завершился, сразу же отправляется следующий)
Т.е. нужно реализовать шину с шириной равной limit.

Требования:
- Порядок в массиве ответов должен совпадать с порядком в массиве ссылок
Дополнительно:
- Функция должна обладать мемоизацией (один и тот же урл не опрашивать дважды)

Для опроса можно использовать fetch или $.get
Ошибки обрабатывать не нужно

*/

const promiseRace = promises => {
  return new Promise((resolve, reject) => {
    promises.forEach((promise, index) => {
      promise.then(data => { resolve({ data, index }) }, reject);
    });
  })
};

function makeRequest(urls, limit = 2) {
  return new Promise(async (res) => {
    const promises = [];
    const responses = []
  
    for (const url of urls) {
      if (promises.length >= limit) {
        const { index, data } = await promiseRace(promises);
  
        promises.splice(index, 1);
        responses[index] = data
      }
      promises.push(fetch(url));
    }
  
    res(responses);
  })
}

async function makeRequest(urls, limit = 2) {
  const promises = [];
  // const responses = []

  for (const url of urls) {
    if (promises.length >= limit) {
      const { index, data } = await promiseRace(promises);

      promises.splice(index, 1);
      console.log('index', index)
      // responses.push(data.json())
    }
    promises.push(fetch(url));
  }

  return Promise.all(promises);
}

(async () => {
  try {
    const urls = [];

    for (let i = 0; i < 20; i++) {
      urls.push(`https://jsonplaceholder.typicode.com/todos/${i + 1}`);
    }

    const responses = await makeRequest(urls);
    console.log('end', responses);
  } catch (e) {
    console.error(e);
  }
})();

const batchRequest = (urls, batchSize = 2) => {
  return new Promise(async resolve => {
    let response = [] // [2]
    let data = []

    for (let i = 0; i < urls.length; i += batchSize) {
      const batch = urls.slice(i, i + batchSize)

      const result = await Promise.all(batch.map((url) => fetch(url).then((response) => response.json())))
      response = response.concat(result)
    }
    // separate successful requests from errors
    response.forEach(res => data.push(res))
    resolve(data)
  })
}

// function makeRequests(urls, max) {
//   return new Promise(resolve => {
//     const results = Array(urls.length).fill(null);
//     const groupedUrls = urls.reduce((acc, n, i) => ((acc[n] ||= []).push(i), acc), {});
//     const uniqueUrls = Object.keys(groupedUrls);
//     let countRequests = 0;
//     let countResponses = 0;

//     for (let i = 0; i < Math.min(max, uniqueUrls.length); i++) {
//       request();
//     }

//     function request() {
//       const url = uniqueUrls[countRequests++];
//       fetch(url)
//         .then(result => result.json())
//         .catch(error => error)
//         .then(result => {
//           groupedUrls[url].forEach(n => results[n] = result);

//           if (++countResponses === uniqueUrls.length) {
//             resolve(results);
//           } else if (countRequests < uniqueUrls.length) {
//             request();
//           }
//         });
//     }
//   });
// }
