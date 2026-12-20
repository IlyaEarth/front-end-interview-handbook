// Задача № 0: Две суммы

function twoSum(arr, target) {
  let left = 0;
  let right = arr.length - 1;

  while (left < right) {
    const sum = arr[left] + arr[right]
    if (sum === target) {
      return [left + 1, right + 1];
    }

    if (sum < target) {
      left += 1;
    } else {
      right -= 1;
    }
  }

  return null;
}

console.log(twoSum([1, 2, 3, 4, 5, 6], 5));


// Задача № 1: проверка палиндрома
function isPalindrome(str) {
  let left = 0;
  let right = str.length - 1;

  while(left < right) {
    if (str[left] !== str[right]) {
      return false
    }

    left += 1;
    right -= 1;
  }

  return true;
}

console.log(isPalindrome("abba"));    // true
console.log(isPalindrome("racecar")); // true
console.log(isPalindrome("hello"));   // false
console.log(isPalindrome("a"));       // true
console.log(isPalindrome(""));        // true

// Задача № 2: удалить заданное значение на месте
function removeElement(arr, val) { // [3,2,2,3]
  let slow = 0;

  for (let fast = 0; fast < arr.length; fast++) {
    if (arr[fast] !== val) {
      arr[slow] = arr[fast];
      slow++;
    }
  }

  arr.length = slow;

  return arr;
}

console.log(removeElement([3,2,2,3], 3));

// Задача № 3: удалить дубликаты из отсортированного массива на месте.
function removeDuplicates(arr) {
  if (arr.length === 0) return 0;

  let slow = 1;

  for (let fast = 1; fast < arr.length; fast++) {
    if (arr[slow - 1] !== arr[fast]) {
      arr[slow] = arr[fast];
      slow += 1;
    }
  }

  arr.length = slow;
  return arr;
}

console.log(removeDuplicates([1, 1, 2, 2, 3]));

// Задача № 4: Напиши функцию moveZeroes(arr), которая перемещает все нули в конец массива, сохраняя порядок остальных элементов.

function moveZeroes(arr) {
  let slow = 0;

  for (let fast = 0; fast < arr.length; fast++) {
    if (arr[fast] !== 0) {
      arr[slow] = arr[fast];
      slow += 1;
    }
  }

  for (let i = slow; i < arr.length; i++) {
    arr[i] = 0;
  }
  
  return arr;
}

console.log(moveZeroes([0, 1, 0, 3, 12]));

// Задача N5 - расширить палиндром из центра
function expandFromCenter(str, center) {
  let left = center;
  let right = center;


  while (left >= 0 && right < str.length && str[left] === str[right]) {
    left -= 1;
    right += 1;
  }

  return str.slice(left + 1, right);
}

console.log(expandFromCenter("xxracecaryy", 5)); // "racecar"
console.log(expandFromCenter("abc", 1));        // "b"
console.log(expandFromCenter("aaaaa", 2));      // "aaaaa"


// Задача № 6: палиндром с центром между символами

function expandFromMiddle(str, left, right) {
  let leftIndex = left;
  let rightIndex = right;

  while (leftIndex >= 0 && rightIndex < str.length && str[leftIndex] === str[rightIndex]) {
    leftIndex -= 1;
    rightIndex += 1;
  }

  return str.slice(leftIndex + 1, rightIndex);
}

console.log(expandFromMiddle("abba", 1,2));
console.log(expandFromMiddle("xxabbaqq", 3,4));     
console.log(expandFromMiddle("aaaaa", 1,2));    


// Задача № 7:  проверка подпоследовательности
function isSubsequence(s, t) {
  let left = 0;
  let right = 0;

  while (left < s.length && right < t.length) {
    if (s[left] === t[right]) {
      left += 1;
    } 

    right += 1;
  }

  return s.length === left;
}

console.log(isSubsequence("ace", "abcde")); // true
console.log(isSubsequence("aec", "abcde")); // false
console.log(isSubsequence("", "abcde"));    // true
console.log(isSubsequence("abc", ""));      // false

// Задача № 8: слияние отсортированных массивов
function mergeSorted(a, b) {
  let left = 0;
  let right = 0;
  const result = [];

  while (left < a.length && right < b.length) {
    if (a[left] <= b[right]) {
      result.push(a[left]);
      left++;
    } else {
      result.push(b[right]);
      right++;
    }
  }

  while (left < a.length) {
    result.push(a[left]);
    left++;
  }

  while (right < b.length) {
    result.push(b[right]);
    right++;
  }

  return result;
}

console.log(mergeSorted([1, 4, 7], [2, 3, 8]));
console.log(mergeSorted([1, 2, 2], [2, 3]));
console.log(mergeSorted([], [1, 5]));
console.log(mergeSorted([], []));


// Ввод: nums = [-3,-2,0,1,3,5]
// Вывод: nums = [0,1,2,3,3,5,6]
// function sortNums(nums: number) {
//   const result = [];
//   let left = 0;
//   let right = nums.length - 1;

//   while (left <= right) {
//     if (Math.abs(nums[left] > Math.abs(nums[right]))) {
//       result.push(Math.abs(nums[left]);
//       left += 1;
//     } else {
//       result.push(Math.abs(nums[right]);
//       right += 1;
//     }
//   }

//   return result.reverse();
// }

function sortedSquares(nums) {
    const result = [];

    let left = 0;
    let right = nums.length - 1;

    while (left <= right) {
        if (Math.pow(nums[left], 2) > Math.pow(nums[right],2)) {
            result.push(Math.pow(nums[left], 2));
            left+=1;
        } else {
            result.push(Math.pow(nums[right], 2));
            right-=1;
        }
    }

    return result.reverse();
}

console.log('sortedSquares', sortedSquares([-4, -1, 0, 3, 10]))



function intersection(nums1, nums2) { 
  let p1 = 0;
  let p2 = 0;
  const result = [];

  while (p1 < nums1.length && p2 < nums2.length) {
    if (nums1[p1] === nums2[p2]) {
      result.push(nums1[p1]);
      p1++;
      p2++;
    } else if (nums1[p1] > nums2[p2]) {
      p2++;
    } else {
      p1++
    }
  }

  return result;
}

console.log(
  intersection(
    [-3, 2, 2, 5, 8, 19, 31],
    [1, 2, 2, 2, 6, 19, 52]
  )
);
