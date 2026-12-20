// 1. Подсчитать количество повторений
function countNumbers(arr) {
  const counts = new Map();

  for (let i = 0; i < arr.length; i++) {
    const currentCount = counts.get(arr[i]) || 0;
    counts.set(arr[i], currentCount + 1);
  }

  return counts;
}

console.log(countNumbers([1, 2, 2, 3, 1, 1]));

// 2. Найти первое неповторяющееся число
function firstUnique(numbers) {
  const count = new Map();
  const candidates = [];
  let head = 0;

  for (const number of numbers) {
    count.set(number, (count.get(number) ?? 0) + 1);
    candidates.push(number);

    while (head < candidates.length && count.get(candidates[head]) > 1) {
      head++;
    }
  }

  return head < candidates.length ? candidates[head] : undefined;
}

console.log(firstUnique([4, 5, 1, 2, 1, 4, 5]));


const twoSum = (nums, target) => { 
  let usedNums = {};
  for (let idx = 0; idx < nums.length; idx++) {
    let secondNum = nums[idx];
    let firstNum = target - secondNum;

    if (firstNum in usedNums) {
      return [usedNums[firstNum], idx]
    }

    usedNums[secondNum] = idx;
  }

  return []
}