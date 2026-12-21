# 04. Алгоритмы и структуры данных

**Файлы репозитория:** `MY/number.ts`, `MY/hash.ts`, `MY/string.ts`, `MY/windows.ts`, `MY/tasks0.ts`, `MY/tasks3.ts`, `twoStep/findSubstring.ts`, `twoStep/manysums.ts`, `twoStep/stringsInMaxDepth.ts`, `twoStep/task1.ts`–`task5.ts`, `firstStep/tasks0.ts`, `firstStep/tasks2.ts` (задача 5), `firstStep/tasks3.ts`, `firstStep/tasks5.ts` (задачи 5–6), `firstStep/tasks6.ts` (задача 4), `firstStep/tasks7.ts` (задача 1), `firstStep/tasks8.ts` (задачи 2, 7), `firstStep/tasks9.ts` (задача 2).

На фронтенд-собеседованиях алгоритмы обычно проще, чем на бэкенде: не нужно писать красно-чёрные деревья, но нужно уверенно владеть **двумя указателями**, **скользящим окном**, **хеш-таблицами** и понимать, почему `sort()` внутри цикла — это плохо.

> **Карта всех задач по темам:** если хотите видеть сгруппированный список всех алгоритмов из папок `firstStep/`, `twoStep/` и `MY/` с признаками распознавания паттерна и чек-листом для прорешивания, откройте **[Алгоритмы по темам: навигатор и банк задач](topics.md)**. Ниже в этой главе — подробные разборы и эталонные решения.

---

## 1. Хеш-таблицы (`Map`, `Set`, объект)

### 1.1. Два наибольших числа (`firstStep/tasks0.ts`, `MY/tasks0.ts`)
- **С сортировкой:** `O(n log n)` по времени, `O(n)` по памяти (копия массива).
- **За один проход:** `O(n)` по времени, `O(1)` по памяти.

```ts
function twoMax(arr: number[]): [number, number] {
  let max1 = -Infinity;
  let max2 = -Infinity;

  for (const num of arr) {
    if (num > max1) {
      max2 = max1;
      max1 = num;
    } else if (num > max2) {
      max2 = num;
    }
  }

  return [max1, max2];
}
```
**Ловушка:** инициализация нулями сломается на массиве из отрицательных чисел (`[-3, -1]`). Используем `-Infinity`. Обратите внимание на порядок возврата: в `firstStep` возвращали `[max1, max2]`, а в `MY/tasks0.ts` — `[max2, max1]`. На интервью согласуйте формат!

### 1.2. `Two Sum` — пара чисел с заданной суммой (`MY/hash.ts`, `twoStep/task2.ts`)
- **Brute force (два вложенных цикла):** `O(n²)` по времени, `O(1)` по памяти. *(В `firstStep/tasks9.ts` вложенный цикл ещё и содержит баг с `count` — см. главу 06).*
- **Через `Map`:** `O(n)` по времени, `O(n)` по памяти.

```ts
function twoSum(nums: number[], target: number): [number, number] | null {
  const seen = new Map<number, number>(); // значение -> индекс

  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement)!, i];
    }
    seen.set(nums[i], i);
  }

  return null;
}
```
**Ключевой момент:** сначала проверяем `seen.has(complement)`, и только потом записываем текущее число в `seen`. Иначе при `target = 6` и `nums = [3, 2]` число `3` найдёт само себя.

### 1.3. Подсчёт частоты и первая уникальная (`MY/hash.ts`, `firstStep/tasks5.ts`)
- **Подсчёт символов с сохранением порядка первого вхождения (`orderedCount`):** `Map` в JS сохраняет порядок вставки ключей! Поэтому не нужно хранить `index`, как в `orderedCount2`.
  ```ts
  function orderedCount(str: string): [string, number][] {
    const counts = new Map<string, number>();
    for (const char of str) {
      counts.set(char, (counts.get(char) ?? 0) + 1);
    }
    return [...counts.entries()];
  }
  ```
- **Группировка анаграмм (`groupAnagrams`, `firstStep/tasks6.ts`):**
  Ключ группы — отсортированная строка. Сложность: `O(N * K log K)`, где `N` — число слов, `K` — длина слова (сортировка букв). *(Оптимизация до `O(N * K)`: считать частоты букв в массиве из 26 элементов).*

### 1.4. Преобразование массива в объект (`firstStep/tasks1.ts`, `firstStep/tasks8.ts`)
```ts
const arr = [{ name: 'width', value: 10 }, { name: 'height', value: 20 }];

// Вариант 1: цикл / reduce — O(n) по времени
const obj = Object.fromEntries(arr.map(({ name, value }) => [name, value]));

// Вариант 2: reduce с мутацией аккумулятора (не копируем объект на каждой итерации!)
const obj2 = arr.reduce((acc, { name, value }) => {
  acc[name] = value;
  return acc;
}, {} as Record<string, number>);
```
> **Важно:** в исходниках часто используется `return { ...acc, [name]: value }` внутри `reduce`. Это создаёт новый объект на каждой итерации и работает за `O(n²)`! На собеседовании всегда мутируйте `acc` внутри `reduce`, если вам не нужна иммутабельность промежуточных шагов.

---

## 2. Два указателя (Two Pointers)

Приём для отсортированных массивов и строк. Сложность почти всегда `O(n)` по времени и `O(1)` по памяти.

### 2.1. Задачи на месте (in-place) в массиве (`MY/number.ts`)
Техника **медленный (`slow`) и быстрый (`fast`) указатели**: `fast` сканирует весь массив, `slow` отмечает позицию для записи следующего подходящего элемента.

```ts
// Удалить все вхождения val на месте
function removeElement(arr: number[], val: number): number[] {
  let slow = 0;
  for (let fast = 0; fast < arr.length; fast++) {
    if (arr[fast] !== val) {
      arr[slow++] = arr[fast];
    }
  }
  arr.length = slow; // обрезаем хвост массива
  return arr;
}

// Переместить все нули в конец, сохранив порядок остальных
function moveZeroes(arr: number[]): number[] {
  let slow = 0;
  for (let fast = 0; fast < arr.length; fast++) {
    if (arr[fast] !== 0) {
      arr[slow++] = arr[fast];
    }
  }
  for (let i = slow; i < arr.length; i++) arr[i] = 0;
  return arr;
}
```

### 2.2. Слияние отсортированных массивов и пересечение (`MY/number.ts`, `firstStep/tasks5.ts`)
Два указателя `i` и `j` идут с начала обоих массивов:
- Если `a[i] < b[j]` → берём `a[i]`, двигаем `i`.
- Если `a[i] > b[j]` → двигаем `j`.
- Если равны → берём элемент в результат, двигаем **оба** указателя.

Сложность: `O(n + m)` по времени, `O(min(n, m))` или `O(n + m)` по памяти (на результат).
*(В `firstStep/tasks5.ts` `findEqualElements` использовал `arr2.includes(elem)` внутри цикла — это `O(n * m)`, не использовавшее преимущество сортировки!).*

### 2.3. Квадраты отсортированного массива (`sortedSquares`, `MY/number.ts`)
Для массива вида `[-4, -1, 0, 3, 10]` максимальный квадрат всегда находится на одном из концов (слева — самое отрицательное, справа — самое положительное). Заполняем результат с конца:
```ts
function sortedSquares(nums: number[]): number[] {
  const res = new Array(nums.length);
  let left = 0;
  let right = nums.length - 1;

  for (let i = nums.length - 1; i >= 0; i--) {
    if (nums[left] ** 2 > nums[right] ** 2) {
      res[i] = nums[left] ** 2;
      left++;
    } else {
      res[i] = nums[right] ** 2;
      right--;
    }
  }
  return res;
}
```

### 2.4. Палиндромы: проверка и расширение из центра (`MY/number.ts`)
- **Проверка палиндрома:** указатели `left = 0`, `right = str.length - 1`, сдвигаем навстречу.
- **Самый длинный палиндром (Expand Around Center):** запускаем расширение для каждого индекса `i` дважды: для нечётной длины `(i, i)` и чётной `(i, i + 1)`. Сложность `O(n²)` по времени, `O(1)` по памяти (лучше, чем `O(n³)` у полного перебора подстрок).

---

## 3. Скользящее окно (Sliding Window) и префиксные суммы

### 3.1. Максимальная сумма подмассива длины `k` (`MY/windows.ts`)
Вместо пересчёта суммы окна с нуля (`O(n * k)`) вычитаем уходящий элемент и прибавляем входящий (`O(n)`):
```ts
function maxWindowSum(nums: number[], k: number): number {
  if (k > nums.length || k <= 0) return 0;

  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i];

  let maxSum = sum;
  for (let right = k; right < nums.length; right++) {
    sum = sum - nums[right - k] + nums[right];
    maxSum = Math.max(maxSum, sum);
  }
  return maxSum; // ВАЖНО: в MY/windows.ts забыли return!
}
```

### 3.2. Длина самого длинного подмассива с суммой `<= limit` (`varWindowLength`)
Расширяем правый указатель `right`, добавляя элементы в `sum`. Пока `sum > limit`, сдвигаем левый указатель `left` и вычитаем элементы. Работает для **неотрицательных** чисел за `O(n)`.

### 3.3. Подотрезок с заданной суммой `X` (`twoStep/manysums.ts`, `twoStep/task2.ts`)
**Критическое замечание по исходнику:** функция `manySums` в репозитории сдвигает `left` и обнуляет `total`, если `total > sum`. Это **не работает с отрицательными числами**! Например, для `[-1, -1, 1]` и `sum = 0` правильный ответ `[-1, 1]` (или индексы `[1, 2]`), а код выше вернёт «невозможно».

**Универсальное решение для ЛЮБЫХ чисел — префиксные суммы + `Map`:**
Если `prefixSum[j] - prefixSum[i] === X`, то сумма элементов между `i + 1` и `j` равна `X`. Значит, нам нужно найти `prefixSum[i] === prefixSum[j] - X`.

```ts
function subarraySum(nums: number[], target: number): [number, number] | null {
  // key: префиксная сумма, value: самый ранний индекс, где она встретилась
  const seen = new Map<number, number>([[0, -1]]);
  let prefix = 0;

  for (let i = 0; i < nums.length; i++) {
    prefix += nums[i];

    if (seen.has(prefix - target)) {
      return [seen.get(prefix - target)! + 1, i];
    }

    // Сохраняем самый ранний индекс (не перезаписываем, если уже есть)
    if (!seen.has(prefix)) {
      seen.set(prefix, i);
    }
  }

  return null;
}
// subarraySum([-1, -1, 1], 0) -> [1, 2] (элементы -1 + 1 = 0)
```
Сложность: `O(n)` по времени, `O(n)` по памяти. Работает с любыми числами (включая отрицательные и нули).

### 3.4. Подстрока-анаграмма (`twoStep/findSubstring.ts`)
Нужно найти в `text` непрерывную подстроку, которая является перестановкой `str` (например, `('abba', 'bab')` → `'abb'`).

**Эталонное скользящее окно фиксированной длины `str.length`:**
```ts
function findSubstring(text: string, pattern: string): string | number {
  if (pattern.length === 0) return '';
  if (pattern.length > text.length) return -1;

  const need = new Map<string, number>();
  for (const ch of pattern) need.set(ch, (need.get(ch) ?? 0) + 1);

  let left = 0;
  let matched = 0; // сколько символов текущего окна учтено в need

  for (let right = 0; right < text.length; right++) {
    const ch = text[right];

    if (need.has(ch)) {
      need.set(ch, need.get(ch)! - 1);
      if (need.get(ch)! >= 0) matched++; // учитываем лишние повторы сверх need
    }

    // Окно стало больше pattern.length — убираем левый символ
    if (right - left + 1 > pattern.length) {
      const leftCh = text[left];
      if (need.has(leftCh)) {
        if (need.get(leftCh)! >= 0) matched--;
        need.set(leftCh, need.get(leftCh)! + 1);
      }
      left++;
    }

    // Окно ровно нужной длины и все символы совпали по количеству
    if (right - left + 1 === pattern.length && matched === pattern.length) {
      return text.slice(left, right + 1);
    }
  }

  return -1;
}
```
*(В черновике `twoStep/findSubstring.ts` условие `!map.get(text[j])` считало символ посторонним, когда его счётчик становился равен `0`, из-за чего `findSubstring('aaab', 'aba')` возвращал `-1` вместо `'aab'`. Подробнее в главе 06).*

### 3.5. Максимум единиц при удалении одного элемента (`twoStep/task5.ts`)
Можно удалить либо `0` (склеив две группы единиц), либо `1` (если нулей нет).
**Решение через префиксы и суффиксы за `O(n)`:**
- `prefix[i]` — число единиц подряд, заканчивающихся в `i`.
- `suffix[i]` — число единиц подряд, начинающихся в `i`.
- Для каждого нуля `i` ответ-кандидат: `prefix[i - 1] + suffix[i + 1]`.
- Если нулей не было — `n - 1`.

---

## 4. Строки и стек

### 4.1. RLE-кодирование (`firstStep/tasks3.ts`, `firstStep/tasks6.ts`, `MY/tasks3.ts`)
`"AAAABBBCCXYZ"` → `"A4B3C2XYZ"`.
Идём по строке, считаем длину текущей серии одинаковых символов. Когда символ меняется (или строка закончилась) — сбрасываем накопленное в результат.
- **Сложность:** `O(n)` по времени, `O(n)` по памяти (массив `chunks` + `join('')` быстрее конкатенации строк в цикле в старых движках, в современных V8 разница невелика, но массив предпочтительнее).
- **Валидация (`firstStep/tasks6.ts`):** проверка `/^[A-Z]+$/.test(str)`. *(Обратите внимание на пустую строку `''`: регулярка с `+` отклонит её как невалидную, а реализации без проверки пустой строки в `firstStep/tasks3.ts` вернут мусор вроде `',0'` вместо `''`.)*

### 4.2. Удаление смайликов `:-)))` и `:-((` (`twoStep/task4.ts`)
```ts
function removeSmiles(str: string): string {
  // Регулярка: двоеточие, дефис, затем одна или более одинаковых скобок
  return str.replace(/:-(\)+|\(+)/g, '');
}
```
Итеративный вариант без регулярок (как в исходнике): если видим `:` + `-` + скобка, пропускаем `i` вперёд до первого символа, отличного от этой скобки.

### 4.3. Строки на максимальной глубине вложенности скобок (`twoStep/stringsInMaxDepth.ts`)
Пример: `"((AAX(AB)(UP)F(Z))(HH))"` → `['AB', 'UP', 'Z']`.
Алгоритм со стеком:
1. При `(` запоминаем индекс начала содержимого `i + 1` и увеличиваем `depth`.
2. При `)`:
   - Если `depth > maxDepth` → очищаем `res`, обновляем `maxDepth = depth`, пушим `str.slice(start, i)`.
   - Иначе если `depth === maxDepth` → просто пушим `str.slice(start, i)`.
   - Уменьшаем `depth`.
3. Если скобок не было (`maxDepth === 0`) → возвращаем `[str]`.

Сложность: `O(n)` по времени и памяти.

### 4.4. Разбиение строк по разделителю (`MY/string.ts`)
```ts
const splitWordsBySeparator = (words: string[], separator: string): string[] =>
  words.flatMap((word) => word.split(separator)).filter(Boolean);
```
**Почему `filter(Boolean)`:** `''.split('.')` или `'a..b'.split('.')` дают пустые строки `''`, которые являются falsy и отфильтровываются.

---

## 5. Рекурсия vs Итерация: `flatten`

Развернуть вложенный массив любой глубины без `Array.prototype.flat` (`firstStep/tasks3.ts`, `twoStep/task3.ts`, `MY/tasks3.ts`).

### Рекурсивный вариант (`O(n)` по времени, `O(d)` по памяти стека, где `d` — глубина)
```ts
function flattenRecursive(list: unknown[]): unknown[] {
  const result: unknown[] = [];
  for (const item of list) {
    if (Array.isArray(item)) {
      result.push(...flattenRecursive(item));
    } else {
      result.push(item);
    }
  }
  return result;
}
```

### Итеративный вариант через стек (`twoStep/task3.ts`)
В условии задачи `twoStep/task3.ts` явно сказано: **«не должно содержать рекурсивные вызовы»**.
```ts
function flattenIterative(list: unknown[]): unknown[] {
  const result: unknown[] = [];
  // Кладём элементы в стек в обратном порядке, чтобы сохранить исходный порядок
  const stack: unknown[] = [...list].reverse();

  while (stack.length > 0) {
    const item = stack.pop();
    if (Array.isArray(item)) {
      for (let i = item.length - 1; i >= 0; i--) {
        stack.push(item[i]);
      }
    } else {
      result.push(item);
    }
  }

  return result;
}
```
> **Почему вариант с `array.shift()` из `twoStep/task3.ts` хуже?**
> `shift()` удаляет элемент из начала массива и сдвигает все остальные элементы — это `O(n)` на каждый вызов. Итоговая сложность деградирует до `O(n²)`. Использование `stack.pop()` даёт амортизированное `O(1)`.

---

## 6. Сортировки и сжатие диапазонов (`twoStep/task1.ts`)

Задача: `[1, 4, 5, 2, 3, 9, 8, 11, 0]` → `"0-5,8-9,11"`.

### Собственная сортировка (QuickSort / MergeSort)
В файле реализована **быстрая сортировка (QuickSort)**:
- Выбираем опорный элемент `pivot`.
- Раскладываем остальные на `left` (`< pivot`) и `right` (`>= pivot`).
- Рекурсивно сортируем части.
- **Средняя сложность:** `O(n log n)`. **Худшая:** `O(n²)` (если массив уже отсортирован, а pivot выбирается серединой — тут повезло, середина спасает от худшего случая на отсортированном массиве).
- **Сортировка слиянием (MergeSort)** в закомментированном коде: стабильно `O(n log n)` и `O(n)` по памяти.

### Сжатие в диапазоны
После сортировки за один проход группируем соседние числа:
```ts
function makeRange(list: number[]): string {
  if (list.length === 0) return '';

  const sorted = [...list].sort((a, b) => a - b); // не мутируем вход!
  const ranges: Array<[number, number]> = [];

  for (const num of sorted) {
    const last = ranges[ranges.length - 1];
    if (last && num === last[1] + 1) {
      last[1] = num; // продолжаем текущий диапазон
    } else if (!last || num !== last[1]) {
      ranges.push([num, num]); // начинаем новый диапазон
    }
  }

  return ranges
    .map(([start, end]) => (start === end ? `${start}` : `${start}-${end}`))
    .join(',');
}
// makeRange([1, 4, 5, 2, 3, 9, 8, 11, 0]) -> "0-5,8-9,11"
```
Общая сложность: `O(n log n)` по времени, `O(n)` по памяти.

---

## Вопросы на самопроверку

<details>
<summary>Почему скользящее окно для поиска подотрезка с суммой X не всегда работает, и какое решение универсально?</summary>

Классическое скользящее окно полагается на монотонность: при добавлении справа сумма растёт, при удалении слева уменьшается. Отрицательные числа нарушают монотонность. Универсальный метод — префиксные суммы + хеш-таблица (`Map`) за O(n).

</details>

<details>
<summary>Какая временная сложность у <code>reduce</code> с <code>{ ...acc, [key]: val }</code> и как её улучшить?</summary>

O(n²), потому что на каждой итерации копируется объект размером до n ключей. Если внутри reduce мутировать аккумулятор (`acc[key] = val; return acc;`), сложность станет O(n). Ещё проще — `Object.fromEntries`.

</details>

<details>
<summary>Как развернуть массив любой вложенности без рекурсии и без <code>.flat()</code>?</summary>

Использовать стек: положить элементы в обратном порядке, в цикле доставать через `pop()`. Если элемент — массив, класть его элементы в стек тоже в обратном порядке. Иначе — пушить в результат. Сложность O(n).

</details>

---

[← 03. Асинхронность и Promise](../03-async-promises/README.md) | [Содержание](../README.md) | [Далее: 05. Браузер и производительность →](../05-browser-performance/README.md)
