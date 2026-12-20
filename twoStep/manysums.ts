// Дан массив целых чисел, нужно найти непустой подотрезок (непрерывную подпоследовательность) с заданной суммой X, либо сказать, что это невозможно.
// Для найденного отрезка (если он существует) следует выдать на выход индексы его концов

function manySums(arr, sum) {
  let result = []; // []
  let total = 0; // 
  let left = 0; // 
  let right = 0; // 

  // Если полученная сумма <= данной --- если точно равна, возвращаем ответ, если нет, прибавляем и переводим правый указатель
  // Если перебор, то обнуляем массив с результатами и накапливающую переменную. Сдвигаем левый указатель на 1, правый возвращаем на место левого

  while (left < arr.length) {
    if (total + arr[right] <= sum && right < arr.length) {
        result.push(arr[right]);

        total += arr[right]

        if (total === sum) return result;
        right++;
    } else {
        result = [];
        total = 0;
        left++;
        right = left;
    }
  }

  return 'Слагаемые найти невозможно';
}

// console.log(manySums([4, 11, 3, 1], 8)) // 'Слагаемые найти невозможно'
console.log(manySums([4, 3, 3, 1, 4], 8)) // [3, 1, 4]
// console.log(manySums([-1, -1, 1], 0)) // [-1, 1]

// const subarraySum = function (nums, k) {
//   let currSum = 0;
//   let count = 0;
//   let l = 0, r = 0;

//   while (r < nums.length) {
//       if (nums[r] === k) {
//           count++
//           l++;
//           r++;
//       }
//       currSum += nums[r];
//       if (currSum === k) {
//           count++
//           currSum = 0;
//           l += 1;
//           r = l;
//       } else {
//           r++;
//       }

//   }
//   return count;
// }

// console.log(subarraySum([1, 1, 1], 2))   // 2
// console.log(subarraySum([1, -1, 0], 0))  // 2
// console.log(subarraySum([-1, -1, 1], 0)) // 1 ------ НЕ РЕШЁН!!!

// function twoSum(arr, target) {
//     let map = {};
//     for (let i = 0; i < arr.length; i++) {
//       if (map[arr[i]] === undefined) {
//           map[target - arr[i]] = i;
//       } else {
//           return [map[arr[i]], i]
//       }
//     }
//     return 'Подходящего числа нет'
//   }
    
//   console.log(twoSum([2,7,7,4,15], 18)) // [2, 7]
  
//   var twoSum = function(nums, target) {
//     const res = [];
//     for (let i=0; i < nums.length; i++) {
//         let current = nums[i]
//         let count;
//         for (let j = count || 1; j < nums.length; j++) {
//             if ((nums[j] + current) === target) {
//                 res.push(i, j)
//                 return res
//             }
//         }
//         count += 1 || 2;
//     }
//   };
//   console.log(twoSum([2, 5, 3, 5, 11], 16));