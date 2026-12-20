/*   1    */

function parseJson(str) {
  return new Promise((res, rej) => {
      res(JSON.parse(str))
  })
}

parseJson('{"foo":"bar"}')
  .then(console.log)
  .catch(console.error);

/*   2    */

// [20,37,20,21], 1 -> [20,37,21]
//    [1,2,3,1,2,1,2,3], 2 -> [1,2,3,1,2,3]


function mergeArray(arr, repeats) {
  const helper = {}
  const res = []
  for (let i = 0; i < arr.length; i++) {
      if (!helper[arr[i]]) {
          helper[arr[i]] = 1;
          res.push(arr[i])
      } else if (helper[arr[i]] >= repeats) {
          continue
      } else {
          helper[arr[i]] += 1;
          res.push(arr[i])
      }
  }
  return res;
}

console.log(mergeArray([1, 2, 3, 1, 2, 1, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3], 8));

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
console.log(twoSum(
  [2, 5, 5, 11],
  10));