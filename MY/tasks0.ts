// Написать функцию, которая находит два наибольших числа в массиве.
var arr = [1, 22, -3, -1, 0, 6, 4, 2, 10, 3];

function twoMax(arr) {
  let max1 = -Infinity;
  let max2 = -Infinity;

  for (let num of arr) {
    if (num > max1) {
      max2 = max1;
      max1 = num;
    } else if (num > max2) {
      max2 = num;
    }
  }

  return [max2, max1];
}

function twoMax2(arr) {
  return [...arr].sort((a, b) =>  a - b).splice(arr.length - 2, 2)
}

console.log(twoMax(arr));
console.log(twoMax2(arr));


// Написать функцию, которая принимает объект и путь. 
// Результат вывода должен быть значением последнего указанного в пути ключа.
var obj = {
  a: {
    b: {
      c: 'privet',
    },
  },
};

function getValueForPath(obj, path) {
  const data = path.split('.');

  let tmp = obj;

  for (const item of data) {
    tmp = tmp[item];
  }

  return tmp;
}

console.log(getValueForPath(obj, 'a.b.c'));