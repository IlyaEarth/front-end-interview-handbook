# 06. Клиника багов (разбор ошибок в исходниках)

При анализе всех 44 файлов репозитория я проверил спорные места через Node.js и нашёл **15 реальных ошибок** в черновиках и решениях. Это нормальная часть процесса обучения!

На собеседовании часто дают задание формата **Code Review**: «Вот код коллеги, он работает неправильно. Найдите и исправьте ошибки». Используйте этот раздел как тренажёр: сначала сами найдите баг в фрагменте, затем откройте объяснение.

---

## 1. `MY/f.ts` — Мемоизация, которая никогда не истекает

**Код из файла:**
```ts
function memomize(callback, time) {
  let promise = null;
  let expire = 0;

  if (promise && Date.now() < expire) { // <-- БАГ 1 и БАГ 2
    return promise;
  }

  expire = Infinity; // <-- БАГ 3
  return () => { /* ... */ };
}
```

**В чём ошибки:**
1. **Проверка кеша вне замыкания.** Условие `if (promise && ...)` выполняется **один раз** при вызове `memomize(fetchUser, 2000)`, когда `promise` ещё равен `null`. При вызовах `getUser()` эта проверка вообще не выполняется.
2. **`expire = Infinity` навсегда.** Перед возвратом обёртки срок жизни становится бесконечным. Даже если бы проверка была внутри, кеш никогда бы не устарел.
3. **Тип возврата.** При попадании в кеш возвращался бы `Promise`, а при создании — функция (несогласованный контракт).

**Как исправить:** перенести проверку `Date.now() < expiresAt` **внутрь** возвращаемой функции (см. эталон в [главе 02](../02-functions-patterns/README.md#32-мемоизация-асинхронной-функции-с-ttl-myfts-и-firststeptasks1ts)).

---

## 2. `firstStep/tasks1.ts` — Потерянный `return` в мемоизации

**Код из файла:**
```ts
function memoize(cb, time) {
  let result, start, end;
  return () => {
    end = Date.now();
    if (result && end - start < time) {
      return Promise.resolve(result);
    } else {
      return cb().then(res => {
        result = res;
        start = Date.now();
        // ЗАБЫЛИ return res;
      });
    }
  };
}
```

**Симптом:** первый вызов `memoized().then(data1 => ...)` выведет `undefined`, хотя `getData` резолвится числом `42`. Второй вызов из кеша сработает правильно.
**Причина:** колбэк в `.then` ничего не возвращает, поэтому результирующий промис зарезолвится значением `undefined`.
**Исправление:** добавить `return res;` в конец `.then`.

---

## 3. `MY/promise.ts` — Три бага в сумме промисов

**Код из файла:**
```ts
const addTwoPromises = async function (promise1, promise2) {
  const [res1, res2] = await Promise.allSettled([promise1, promise1]); // БАГ 1: promise1 дважды!

  const getValue = (r) => {
    if (r.status === 'fulfiled') { // БАГ 2: опечатка 'fulfiled' вместо 'fulfilled'
      return r.value;
    }
    return r.reason;
  };

  return getValue(res1) + getValue(res2);
};
```

**Симптом:** `addTwoPromises(Promise.resolve(10), Promise.resolve(20))` вернёт `NaN` (так как оба статуса не прошли проверку `'fulfiled'`, функция вернула `undefined + undefined`). А если первый промис упадёт, второй вообще не будет учтён.
**Исправление:** если по условию промисы всегда успешны, достаточно:
```ts
const [a, b] = await Promise.all([promise1, promise2]);
return a + b;
```
Если нужно обрабатывать ошибки — использовать `Promise.allSettled([promise1, promise2])` и точное строковое значение `'fulfilled'`.

---

## 4. `MY/windows.ts` — Функция ничего не возвращает

**Код из файла:**
```ts
function maxWindowSum(nums, k) {
  // ... вычисления ...
  let maxSum = sum;
  for (let right = k; right < nums.length; right++) {
    sum -= nums[right - k];
    sum += nums[right];
    maxSum = Math.max(maxSum, sum);
  }
  // БАГ: нет return maxSum;
}
```
**Симптом:** `console.log(maxWindowSum([1, 2, 3, 4], 2))` выводит `undefined`.
**Исправление:** добавить `return maxSum;` и защиту `if (k > nums.length) return 0;`.

---

## 5. `getPromiseAll.ts` — Кириллическая буква в имени переменной

**Код из файла:**
```ts
let сount = 0; // 'с' — это СИМВОЛ КИРИЛЛИЦЫ (Unicode U+0441), а не латинская 'c'!
// ...
сount++;
if (сount === tasks.length) { /* ... */ }
```
**Симптом:** код работает, пока вы копируете переменную, но стоит вручную дописать `count++` латиницей — получите `ReferenceError: count is not defined` или тихий баг с глобальной переменной вне строгого режима.
**Исправление:** всегда писать код в английской раскладке, включить в IDE подсветку неоднозначных Unicode-символов.

---

## 6. `twoStep/findSubstring.ts` — Нулевой счётчик принят за чужой символ

**Код из файла:**
```ts
while (j < text.length) {
  if (!map.get(text[j])) { // <-- БАГ: 0 — это falsy!
    // алгоритм думает, что символа нет в паттерне, хотя он там просто исчерпан
  }
}
```
**Симптом (проверено в Node.js):** `findSubstring('aaab', 'aba')` возвращает `-1`, хотя подстрока `'aab'` — валидная анаграмма.
**Причина:** после встречи двух букв `'a'` счётчик `map.get('a')` становится равным `0`. Условие `!0` истинно, и алгоритм ошибочно начинает сдвигать левую границу.
**Исправление:** проверять наличие ключа через `map.has(ch)` и считать совпавшие символы отдельным счётчиком `matched` (полный код в [главе 04](../04-algorithms/README.md#34-подстрока-анаграмма-twostepfindsubstringts)).

---

## 7. `twoStep/manysums.ts` и `twoStep/task2.ts` — Скользящее окно на отрицательных числах

**Код из файла:**
```ts
if (total + arr[right] <= sum) {
  total += arr[right];
  right++;
} else {
  total = 0;
  left++;
  right = left;
}
```
**Симптом:** `manySums([-1, -1, 1], 0)` не находит отрезок `[-1, 1]` (в файле автор сам оставил пометку `// НЕ РЕШЁН!!!`).
**Причина:** при `left = 0` сумма `-1 <= 0`, добавляем следующий `-1` → `-2 <= 0`, добавляем `1` → `-1 <= 0`, правая граница выходит за массив, алгоритм сдвигает `left` и теряет комбинацию. Классическое окно требует монотонности суммы, которую нарушают отрицательные числа.
**Исправление:** использовать префиксные суммы + `Map` (см. [главу 04](../04-algorithms/README.md#33-подотрезок-с-заданной-суммой-x-twostepmanysumsts-twosteptask2ts)).

---

## 8. `firstStep/tasks2.ts` — Три задачи с потерянным `return` и ветвлением

### Баг 8.1: `getUrl` (retry)
```ts
} catch (error) {
  if (attempts < 1) throw error;
  getUrl(url, attempts - 1); // БАГ: нет return!
}
```
При первой же ошибке `fetch` выполнение уходит в `catch`, запускается рекурсивный вызов **без `return`**, и внешний `async`-промис немедленно резолвится `undefined`.
**Исправление:** `return getUrl(url, attempts - 1);` (или цикл `for`, как в [главе 03](../03-async-promises/README.md#3-повтор-запросов-при-ошибке-retry)).

### Баг 8.2: `getResponses0` (аналог `allSettled`)
```ts
const newPromises = array.map((promise) => {
  promise.then(...).catch(...); // БАГ: фигурные скобки без return!
});
return Promise.all(newPromises); // [undefined, undefined]
```
**Исправление:** убрать фигурные скобки у стрелочной функции `map(promise => promise.then(...))` или добавить `return`.

### Баг 8.3: `oddSort` (сортировка только нечётных)
```ts
return array.map((item) => {
  if (item % 2 !== 0) {
    return result.shift();
  }
  // БАГ: для чётных чисел неявно возвращается undefined!
});
```
**Исправление:** добавить `return item;` после `if`.

---

## 9. `twoStep/task3.ts` — Квадратичный `flatten` и индексы в `makeRequest`

1. **`flatten` через `array.shift()`:** удаление первого элемента массива сдвигает все остальные `n - 1` элементов. На большом массиве получается `O(n²)`. Заменить на стек с `pop()`.
2. **`makeRequest` (лимит запросов):**
   ```ts
   promises.push(fetch(url));
   // ...
   promises.splice(index, 1);
   ```
   Индекс в массиве активных `promises` **не равен** индексу URL во входном массиве `urls` (особенно после `splice`). Кроме того, `fetch(url)` не парсит `.json()`, не сохраняет все результаты в итоговый массив и не реализует мемоизацию. Эталон — пул воркеров из `runWithLimit.ts`.

---

## 10. `firstStep/tasks9.ts` — Сломанный перебор в `twoSum`

**Код из файла:**
```ts
for (let i = 0; i < nums.length; i++) {
  let count;
  for (let j = count || 1; j < nums.length; j++) { // БАГ: j всегда начинается с 1!
    if (nums[j] + nums[i] === target) return [i, j];
  }
  count += 1 || 2; // 1 || 2 — это всегда 1
}
```
**В чём ошибки:**
- Внутренний цикл всегда начинается с `j = 1`, независимо от `i`, поэтому пара `(0, 1)` не проверяется корректно, а элементы сравниваются сами с собой (`i === j`).
- Выражение `1 || 2` возвращает `1`.
**Исправление:** вложенный цикл `for (let j = i + 1; j < nums.length; j++)` для `O(n²)`, либо хеш-таблица `Map` для `O(n)`.

---

## 11. Мелкие, но важные замечания для Code Review

| Файл | Что не так | Как сделать правильно |
| :--- | :--- | :--- |
| `MY/throttle.ts` | `setTimeout(..., [delay])` — массив вместо числа | `setTimeout(..., delay)` (работает только из-за неявного приведения `['1000']` → `'1000'` → `1000`) |
| `test.ts` (`throttle`) | `fn.apply(this, args)` вызывается даже при `isCallDown === true` | Вызов `fn` должен быть только при снятии блокировки или в `trailing` |
| `test.ts` (`debounce`) | Реализован флаг `isCallDown`, блокирующий вызовы | Это `leading`-throttle, а не debounce: debounce должен делать `clearTimeout` |
| `firstStep/tasks6.ts` | Комментарий `// 73` у `object.getValue()` | На самом деле вернёт `42`, так как `value` в замыкании защищено |
| `firstStep/tasks6.ts`, `tasks7.ts` | `for (word in map)` без `let`/`const` | Создаёт глобальную переменную `word`. Всегда `for (const key in obj)` |
| `firstStep/tasks0.ts` | `newTask2` вообще без `return` | Функция всегда возвращает `undefined`; использовать итеративный `newTask` |
| `firstStep/tasks5.ts`, `tasks7.ts` | `{ ...acc, [key]: val }` внутри `reduce` | Копирование объекта на каждом шаге даёт `O(n²)`; мутировать `acc` |
| `twoStep/task1.ts` | `list.sort()` мутирует входной массив | `[...list].sort()` — не изменять аргументы функции без предупреждения |
| `firstStep/tasks3.ts` | `RLE1('')` возвращает `',0'` | Добавить в начале `if (!str.length) return '';` |

---

[← 05. Браузер и производительность](../05-browser-performance/README.md) | [Содержание](../README.md) | [Далее: 07. Тренировочное собеседование →](../07-mock-interview/README.md)
