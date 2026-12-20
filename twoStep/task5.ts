// 1. Дан массив из нулей и единиц. Нужно определить, какой максимальный
// по длине подинтервал единиц можно получить, удалив ровно один элемент массива.

// Непрерывная последовательность может получиться двумя способами: если несколько единиц в строке не прерывались нулями или когда убрали один ноль.
// В случае, если в строке только единицы, придётся удалить одну единицу.

/*
                                               Текущий эл. = 0?

                             да                                             нет
                      hasSplits = true                             Обновляем финальный результат

                   Следующий элемент = 1?

          да                                 нет
 Обновляем финальный результат       Обнуляем предыдущий и пред-
 Проверяем, сколько в сумме дают     предыдущиий отрезки.
 два предыдущих отрезка единиц.      Обновляем финальный результат.

    На последней итерации возвращаем наибольшее число (либо counterNoInterruption, либо res
 */

  const findSubsequentOnes = (arr) => {
    if (!arr.length) return 0;

    let counterNoInterruption = 0; // 
    let res = 0; // 
    let beforeCount = 0; // 
    let afterCount = 0; // 
    let hasSplit = false;

    for (let i = 0; i < arr.length; i++) {
        if (arr[i] === 0) {
            hasSplit = true;

            if (arr[i + 1] === 1) {
                res = Math.max(res, Math.max(counterNoInterruption, afterCount + beforeCount))
                // если в массива после 0 идет 1, то левому отрезку назначаем правый и сбрасываем его
                beforeCount = afterCount;
                afterCount = 0;
            } else {
                // если в массиве подряд идет больше одного ноля, сбрасываем отрезки
                res = Math.max(counterNoInterruption, afterCount + beforeCount)
                beforeCount = 0;
                afterCount = 0;
            }

            if (i === arr.length - 1) {
                return Math.max(counterNoInterruption, afterCount + beforeCount)
            }
        } else {
            afterCount += 1;
            counterNoInterruption = Math.max(counterNoInterruption, afterCount)
            res = Math.max(res, Math.max(counterNoInterruption, afterCount + beforeCount))
            if (i === arr.length - 1) {
                return  hasSplit ? res : counterNoInterruption - 1;
            }
        }
    }

    return res;
}

console.log(findSubsequentOnes([])) //       0
console.log(findSubsequentOnes([0, 0, 0])) //      0
console.log(findSubsequentOnes([1])) //      0
console.log(findSubsequentOnes([1, 1])) //   1
console.log(findSubsequentOnes([0, 1])) //   1
console.log(findSubsequentOnes([0, 1, 0]))  // 1
console.log(findSubsequentOnes([1, 0, 0, 1])) // 1
console.log(findSubsequentOnes([1, 0, 1]))    // 2
console.log(findSubsequentOnes([1, 1, 0, 1, 0, 0, 1]))    // 3
console.log(findSubsequentOnes([1, 1, 0, 1, 0, 1, 1]))    // 3
console.log(findSubsequentOnes([1, 1, 0, 1, 1, 1, 0, 1])) // 5
console.log(findSubsequentOnes([1, 0, 1, 0, 1, 0, 1, 1])) // 3
console.log(findSubsequentOnes([1, 0, 0, 1, 0, 1]))     // 2
console.log(findSubsequentOnes([1, 1, 0, 0, 1, 1, 1, 0, 1]))    // 5