// Логи в каком порядке выведутся и почему?

console.log('script start'); // 1

setTimeout(function() {
  console.log('setTimeout'); // 5
}, 0);

Promise.resolve().then(function() {
  console.log('promise1'); //  3
}).then(function() {
  console.log('promise2'); //  4
});

console.log('script end'); // 2

// ------------------------

/**
 * Дана строка, состоящая из букв A-Z:
 * "AAAABBBCCXYZDDDDEEEFFFAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBB"
 * Нужно написать функцию RLE, которая на выходе даст строку вида:
 * "A4B3C2XYZD4E3F3A6B28"
 * И сгенерирует любую ошибку, если на вход пришла невалидная строка.
 *
 * Пояснения:
 * 1. Если символ встречается 1 раз, он остается без изменений
 * 2. Если символ повторяется более 1 раза, к нему добавляется количество повторений
 */

function RLE(str) {
    // your code
    const re = /^[A-Z]+$/;
    if (!re.test(str)) {
        return new Error('невалидная строка');
    }
    
    let lastLetter = str[0];
    let count = 1;
    const resRle = [];
    
    for (let i = 1; i < str.length; i++) {
        if (str[i] === lastLetter) {
            count++;
        } else {
            if (count === 1) {
                resRle.push(lastLetter);
            } else {
                resRle.push(lastLetter, count);
                count = 1;                    
            }
            lastLetter = str[i];
        }
    }
    
    if (count === 1) {
        resRle.push(lastLetter);
    } else {
        resRle.push(lastLetter, count);           
    }
    
    return resRle.join("");
}

console.log(RLE("AAAABBBCCXYZDDDDEEEFFFAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBB")) //A4B3C2XYZD4E3F3A6B28

// --------------------------

/*
Есть объект с методами геттером и сеттером value. 
Но свойство _value можно поменять напрямую, что плохо. Как это исправить?

const object = {
  _value: null,
  getValue: function() {
      return this._value;            
  },
  setValue: function(val) {
      _value = val;
  },
};

object.setValue(42);
object._value = 73; // изменили напрямую приватное свойство
object.getValue(); // 73
*/

class Object2 {
  private _value = null;

  getValue = function() {
    return this._value;            
  }
  setValue = function(val) {
    this._value = val;
  }
}

const val = new Object2();


// Решение
function Obj() {
  let value = null;
  this.getValue = function() {
    return value;            
  }
  this.setValue = function(val) {
    value = val;
  }
}

const object = new Obj()

object.setValue(42);
object._value = 73; // изменили напрямую приватное свойство
object.getValue(); // 73


// ------------------------ ЕСТЬ ЛИ ЕЩЁ РЕШЕНИЯ?
/*
Дан массив строк, нужно сгруппировать в нем анаграммы.
Важно, что это нужно сделать максимально эффективно по памяти и времени.
Слово X является анаграммой слова Y, если оно может быть 
получено из другого перестановкой букв.
*/

groupAnagrams(['сон', 'нос', 'сорт', 'трос', 'торт', 'рост']);
// возвращает
/*
[
  ['сон', 'нос'],
  ['сорт', 'трос', 'рост'],
  ['торт']
]
*/

function groupAnagrams(arr: string[]) {
  const map = arr.reduce((acc, word) => {
    const sorted = word.toLowerCase().split('').sort().join('');

    return {
      ...acc,
      [sorted]: acc[sorted] ? [...acc[sorted], word] : [word],
    }
  }, {});

  return Object.values(map);
}

function groupAnagrams2(arr: string[]) {
  const map = {};

  arr.forEach(word => {
    const sorted = word.toLowerCase().split('').sort().join('');

    if (map[sorted]) {
      map[sorted].push(word)
    } else {
      map[sorted] = [word]
    }
  })

  return Object.entries(map).map(([_, value]) => value);
}

function groupAnagrams3(list) {
    // your code here
    const map = {};
    const grouped = [];
    
    list.forEach(word => {
        const sortedWord = word.split('').sort().join('');
        if (map[sortedWord]) {
            map[sortedWord].push(word);
        } else {
            map[sortedWord] = [word];
        }
    });
    
    for (word in map) {
      grouped.push(map[word]);
    }
    
    return grouped;
}
