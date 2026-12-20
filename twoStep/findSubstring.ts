// моё первое неоптимальное решение

// function findSubstring(text, str) {
//     let guess = ''

//     for (let i = 0; i < text.length; i++) {
//       const item = text[i]

//       if (str.includes(item)) {
//         guess += item

//         if (guess.length === str.length) return guess;

//         if (str.includes(text[i + 1])) {
//           guess += text[i + 1]

//           if (guess.length === str.length) return guess;

//           i += 1;

//         } else {
//             guess = ''
//         }
//       }
//     }
//     return -1;
// }

// Решение 2

// Создаём Map из анаграмм.
// Если текущий символ текста совпадает с анаграммой, r++, из анаграммы убираем
// Если не совпадаеет и l < r, то, начиная с l заполняем map обратно

function findSubstring(text, str) {
  const map = new Map();

  function addToAnagram(val) {
    if (!map.has(val)) {
      map.set(val, 1)
    } else {
      const curr = map.get(val);

      map.set(val, curr + 1);
    }
  }

  for (let i = 0; i < str.length; i++) {
    addToAnagram(str[i]);
  }


  let i = 0, j = 0;

  // map = {  P-> 1, O -> 1, R -> 1 }
  // 'PUPORX' = U

  while (j < text.length) {
      if (!map.get(text[j])) {
          if (i < j) {
            while (i < j) {              
              addToAnagram(text[i]) // добавлям в map, если нет предыдущий элемент text[i]
              i++
            }
          } else {
            j++
            i = j 
          }
      } else {
          const value = map.get(text[j]); // если встречается в map, уменьшаем счетчик букв, если равен 1, то удаляем из map

          if (value - 1 === 0) {
            map.delete(text[j])
          } else {
            map.set(text[j], value - 1);
          }

          j++

          if (map.size === 0) { // при полном совпадении обрезаем строку по индексам
            return text.slice(i, j)
          }
      }
  }

  return -1;
}


// console.log(findSubstring('', 'a')) // -1
// console.log(findSubstring('a', 'a')) // 'a'
// console.log(findSubstring('ab', 'ab')) // 'ab'
// console.log(findSubstring('ba', 'ba')) // 'ba'
// console.log(findSubstring('abba', 'bab')) // 'abb'
// console.log(findSubstring('abba', 'aba')) // -1

// console.log(findSubstring('PUPUTIN', 'PUTIN'))
console.log(findSubstring('PUPORX', 'POR')) // -1
