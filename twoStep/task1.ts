// Дан список интов, повторяющихся элементов в списке нет. Нужно преобразовать это множество в строку, сворачивая соседние по числовому ряду числа в диапазоны.
// Примеры:
// [1,4,5,2,3,9,8,11,0] => "0-5,8-9,11"
// [1,4,3,2] => "1-4"
// [1,4] => "1,4"


// function sort(arr) {

//   if (arr.length <= 1) return arr;
//   const middleIndex = Math.floor(arr.length / 2);
//   const left = arr.slice(0, middleIndex);
//   const right = arr.slice(middleIndex);
//   const sortedLeft = sort(left);
//   const sortedRight = sort(right);
//   return merge(sortedLeft, sortedRight)
// }

// function merge(left, right) {
//   let res = []
//   let leftIdx = 0, rightIdx = 0;
//   while (left.length > leftIdx && right.length > rightIdx) {
//       let min = null;
//       if (left[leftIdx] < right[rightIdx]) {
//           min = left[leftIdx];
//           leftIdx += 1
//       } else {
//           min = right[rightIdx];
//           rightIdx += 1
//       }
//       res.push(min)
//   }
//   return res.concat(left.slice(leftIdx)).concat(right.slice(rightIdx));
// }

// function makeRange(arr) {
//   let result = [];
//   const sortedArr = sort(arr)
//   for (let i = 0; i < sortedArr.length; i += 1) {
//       for (let j = i; j < sortedArr.length; j += 1) {
//           if (sortedArr[j + 1] !== sortedArr[j] + 1) {
//               if (sortedArr[j] === sortedArr[j + 1]) continue;

//               if (i === j) {
//                   result.push(`${sortedArr[i]}`);
//               } else {
//                   result.push(`${sortedArr[i]}->${sortedArr[j]}`);
//               }
//               i = j + 1;
//           }
//       }
//   }

//   return result;
// }

// реализовать свою функцию sort
function sort(array) {
  if (array.length <= 1) {
    return array
  }

  let middleInd = Math.floor(array.length / 2);
  let middle = array[middleInd]
  let left = []
  let right = []

  for (let i = 0; i < array.length; i++) {
    if(i === middleInd) continue

    if (array[i] < middle) {
      left.push(array[i])
    } else {
      right.push(array[i])
    }
  }
  return [...sort(left), middle, ...sort(right)]
}

/*
  Пробегаемся по осортированному массиву, и если разница текущий элемент и предыдущего > 1,
  то добавляем новый массив с текущим элементом в массив результата.
  Иначе, добавляем в последний массив вторым элементом (закрываем интерва) текущий элемен.
  [[0, 4], [7, 9]]
*/
// O(n) + O(log(n)) = O(n log(n))

function makeRange(array) {
  const sortedArr = sort(array)

  return sortedArr.reduce((acc, item, i) => {
    const prev = sortedArr[i - 1];

    if (prev !== undefined && item - prev === 1) {
      acc[acc.length - 1][1] = item;
    } else {
      acc.push([item]);
    }

    return acc;
  }, []).map(arr => arr.join("-")).join(", ");
}

const makeRange2 = (list) => {
  const res = [];
  const sortedList = list.sort((a, b) => a - b)
  let start = 0;

  for (let i = 0; i < sortedList.length; i++) {
    const item = sortedList[i];
    const nextItem = sortedList[i + 1];

    if (item === nextItem - 1 && i !== sortedList.length - 1) { // проверяем разницу между соседними числами, если 1 - двигаемся дальше
      continue;
    } else if (item !== start) {
      const interval = `${start}-${item}`;

      res.push(interval);

      start = nextItem;
    } else {
      res.push(start);
    }
  }

  return res.join(",");
};

// console.log(makeRange([1, 2, 2, -4, -5, 2, 7, 3, 9, 8, 11, 0]))
console.log(makeRange2([1,4,5,2,3,9,8,11,0])) // "0-5,8-9,11"
// console.log(makeRange([1, 4, 3, 2])) // "1-4"
// console.log(makeRange([1, 4])) // "1,4"
// console.log(makeRange([]))