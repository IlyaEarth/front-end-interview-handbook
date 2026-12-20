function maxWindowSum(nums, k) {
  let sum = 0;

  for (let i = 0; i < k; i++) {
    sum += nums[i];
  }

  let maxSum = sum;


  for (let right = k; right < nums.length; right++) {
    sum -= nums[right - k];
    sum += nums[right];

    maxSum = Math.max(maxSum, sum);
  }
}

function varWindowLength(nums, limit) { // 1  2  3  4 -- 7
  let left = 0;
  let sum = 0;
  let maxLength = 0;
 
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];

    while (sum > limit) { // вычитаем слева
      sum -= nums[left];
      left++;
    }

    const length = right - left + 1;
    maxLength = Math.max(maxLength, length);
  }

  return maxLength;
}
