// Подотрезок с суммой X
// Дан массив целых чисел, нужно найти непустой подотрезок (непрерывную подпоследовательность) с заданной суммой X, либо сказать, что это невозможно.
//     Для найденного отрезка (если он существует) следует выдать на выход индексы его концов.


function twoSum(arr, target) {
  let map = {};
  for (let i = 0; i < arr.length; i++) {
    if (map[arr[i]] === undefined) {
        map[target - arr[i]] = i;
    } else {
        return [map[arr[i]], i]
    }
  }
  return 'Подходящего числа нет'
}
  
console.log(twoSum([2,7,7,4,15], 18)) // [2, 7]

var twoSum = function(nums, target) {
  const res = [];
  for (let i=0; i < nums.length; i++) {
      let current = nums[i]
      let count;
      for (let j = count || 1; j < nums.length; j++) {
          if ((nums[j] + current) === target) {
              res.push(i, j)
              return res
          }
      }
      count += 1 || 2;
  }
};
console.log(twoSum([2, 5, 3, 5, 11], 16));

function manySums(arr, sum) {
  let result = [];
  let count = 0;
  let l = 0, r = 0;

  // Если полученная сумма <= данной --- если точно равна, возвращаем ответ, если нет, прибавляем и переводим правый указатель
  // Если перебор, то обнуляем массив с результатами и накапливающую переменную. Сдвигаем левый указатель на 1, правый возвращаем на место левого

  while (l < arr.length) {
      if (count + arr[r] <= sum && r < arr.length) {
          result.push(arr[r]);
          count += arr[r]
          if (count === sum) return result;
          r++;
      } else {
          result = [];
          count = 0;
          l+= 1;
          r = l;
      }
  }

  return 'Слагаемые найти невозможно';
}

console.log(manySums([2, 5, 5, 5, 5, 11], 20));