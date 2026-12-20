/**
 * Необходимо написать функцию, которая разделит каждую строку
 * в массиве `words` по строке `separator`.
 * Необходимо вернуть массив получившихся после разделения строк,
 * исключая пустые строки
 */

// ["one.two.three","four.five","six"] -> ["one","two","three","four","five","six"]
const splitWordsBySeparator = (words, separator) => {
  return words.flatMap((word) => word.split(separator)).filter(Boolean);
};

console.log(splitWordsBySeparator(["one.two.three","four.five","six"], '.'));
