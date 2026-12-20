// Написать функцию, которая находит два наибольших числа в массиве.
var arr = [1, -3, -1, 0, 6, 4, 2];

// Решение:
function twoMax(array: number[]) {
  let max1 = -Infinity; //инфинити нужен для корректного сравнения с отрицательными числами.
  let max2 = -Infinity;
  for (let i = 0; i < array.length; i += 1) {
    if (array[i] > max1) {
      max2 = max1;
      max1 = array[i];
    } else if (array[i] > max2) {
      max2 = array[i];
    }
  }
  return [max1, max2];
}

// Сложность по алгоритму O(n)
function twoMax2(array: number[]) {
  return [...array].sort((a, b) => a - b).splice(array.length - 2, 2);
}

console.log(twoMax(arr));

// Написать функцию, которая принимает объект и путь. Результат вывода должен быть значением последнего указанного в пути ключа.
var obj = {
  a: {
    b: {
      c: 'privet',
    },
  },
};

const path = 'a.b.c';

function newTask(obj, path) {
  const arr = path.split('.');
  let result = obj;

  for (let i = 0; i < arr.length; i += 1) {
    if (result[arr[i]] === undefined) { //на случай, если у ключа не будет никакого значения.
      return undefined;
    }
    result = result[arr[i]];
  }
  return result;
}

console.log(newTask(obj, path));

// Сложность вроде O(log2n)
function newTask2(obj, path) {
  const pathArr = path.split('.');
  const lastPathElem = pathArr[pathArr.length - 1];
  let result;

  Object.entries(obj).forEach(([key, value]) => {
    if (lastPathElem === key) {
      result = value;
    }
    if(typeof value === 'object') {
      result = newTask(value, path)
    }

    return undefined;
  })
}