# 01. Ядро JavaScript

**Файлы репозитория:** `firstStep/tasks1.ts` (задача 2), `firstStep/tasks2.ts` (задачи 1–2), `firstStep/tasks4.ts`, `firstStep/tasks5.ts`, `firstStep/tasks6.ts` (задача 3), `firstStep/tasks8.ts` (задачи 4–5), `MY/object.ts`, `test.ts`.

Ядро JavaScript — самый частый блок вопросов на первом техническом этапе. Интервьюер проверяет, понимаете ли вы, *как движок исполняет код*, или просто запомнили синтаксис.

---

## 1. Типы данных и `typeof`

В JavaScript 8 типов данных:
- **Примитивы (7):** `number`, `string`, `boolean`, `undefined`, `null`, `symbol`, `bigint`.
- **Объекты (1):** `object` (включая массивы, функции, даты, `Map`, `Set`, `null`).

### Ловушки оператора `typeof` (`firstStep/tasks5.ts`)
| Выражение | Результат | Почему |
| :--- | :--- | :--- |
| `typeof null` | `'object'` | Историческая ошибка в первой реализации JS (тег типа `0` у `null`) |
| `typeof []` | `'object'` | Массив — это объект; проверка массива: `Array.isArray(val)` |
| `typeof function(){}` | `'function'` | Специальное значение для вызываемых объектов |
| `typeof (function(){})()` | `'undefined'` | Функция без `return` возвращает `undefined` |
| `typeof typeof window` | `'string'` | `typeof window` → `'object'`, а `typeof 'object'` → `'string'` |

Для надёжной проверки «непримитивного объекта» (как в `example.ts`):
```ts
function isNonNullObject(value: unknown): value is Record<PropertyKey, unknown> {
  return value !== null && typeof value === 'object';
}
```

---

## 2. Примитивы vs Объекты: передача в функции

Частый вопрос (`firstStep/tasks5.ts`, задача 4; `firstStep/tasks8.ts`, задача 5):
```js
var n = 1;
function f(n) { n = 3; }
f(n);
console.log(n); // 1 — примитив копируется по значению

var obj = { a: 1 };
function f1(o) { o.a = 5; }     // мутирует исходный объект
function f2(o) { o = { b: 2 }; } // переприсваивает только локальную ссылку
f1(obj);
console.log(obj); // { a: 5 }
f2(obj);
console.log(obj); // { a: 5 } — ссылка внутри f2 менялась, внешний obj не изменился
```

**Правило:** аргументы всегда передаются **по значению**, но значением объекта является **ссылка** на него в памяти.

**Нюанс с примитивами (`firstStep/tasks8.ts`):**
```js
var d = 'test';
d.d = 1;
console.log(d.d); // undefined
// Строка — примитив. При обращении d.d JS временно создаёт объект-обёртку String,
// записывает свойство в него и тут же выбрасывает обёртку. Исходная строка не меняется.
```

---

## 3. Контекст `this` и методы `call`, `apply`, `bind`

Значение `this` определяется **во время вызова функции**, а не при её создании (кроме стрелочных функций).

### 3.1. Классическая задача (`firstStep/tasks1.ts`, `firstStep/tasks5.ts`, `firstStep/tasks8.ts`)
```js
function f() { console.log(this.x); }
var obj = { x: 'yandex' };

f();             // undefined (в strict mode) или window.x
f.call(obj);     // 'yandex'
f.apply(obj, []); // 'yandex'
f.bind(obj)();   // 'yandex'
```

### 3.2. Потеря контекста и повторный `bind` (`firstStep/tasks5.ts`)
```js
var a = { name: 'a', foo() { console.log(this.name); } };
var bar = a.foo;

a.foo();                      // 'a' — вызов как метода объекта
bar();                        // undefined / window.name — контекст потерян
a.foo.bind({ name: 'b' })();  // 'b'
a.foo.bind({ name: 'b' }).bind({ name: 'c' })(); // 'b'!
// ВАЖНО: bind возвращает новую функцию с ЖЁСТКО привязанным контекстом.
// Повторный bind не может перебить контекст первого bind (но call/apply тоже не смогут).
```

### 3.3. Собственный полифилл `bind` (`test.ts`)
В `test.ts` есть три варианта `bindFunc`. Обратите внимание на правильную сигнатуру (`fn, context, ...args`), а не `Function.prototype.myBind = function(fn, context, ...)` — у метода `bind` функция уже находится в `this`!

```ts
Function.prototype.myBind = function <T, A extends unknown[], R>(
  this: (this: T, ...args: A) => R,
  context: T,
  ...boundArgs: unknown[]
) {
  const fn = this;
  return function (this: unknown, ...callArgs: A[]): R {
    // Определяем контекст вызова: если вызвали как метод объекта (new или obj.method()),
    // используем переданный context; при вызове через new bind тоже ведёт себя особым образом,
    // но для базового полифилла достаточно apply(context, ...).
    return fn.apply(context, [...boundArgs, ...callArgs] as A);
  };
};
```
*Для middle-уровня стоит дополнительно упомянуть поддержку `new` (проверка `this instanceof boundFn`) и частичное применение аргументов.*

---

## 4. Замыкания (Closures)

**Замыкание** — это функция, которая помнит переменные из своей внешней лексической области видимости, даже после того, как внешняя функция завершила выполнение.

### 4.1. Счётчик вызовов (`firstStep/tasks2.ts`, `MY/object.ts`)
```ts
function canGetCount(count: number) {
  let called = 0;
  return function (): 'yes' | 'no' {
    if (called < count) {
      called++;
      return 'yes';
    }
    return 'no';
  };
}

function createCounter(init: number) {
  let value = init;
  return {
    increment: () => ++value,
    decrement: () => --value,
    reset: () => (value = init),
  };
}
```
Каждый вызов `canGetCount(2)` и `canGetCount(3)` создаёт **свою собственную** переменную `called` в замыкании — они независимы.

### 4.2. Цикл с `var` vs `let` в `setTimeout` (`firstStep/tasks4.ts`)
```js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 10); // 3, 3, 3
}
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log(j), 10); // 0, 1, 2
}
for (var k = 0; k < 3; k++) {
  ((idx) => setTimeout(() => console.log(idx), 10))(k); // 0, 1, 2 (через IIFE)
}
```
**Почему:** `var` имеет функциональную область видимости — все колбэки замыкаются на одну общую переменную `i`, которая к моменту срабатывания таймера равна `3`. `let` создаёт **новую переменную на каждую итерацию** цикла.

### 4.3. Коварный цикл с глобальной переменной (`firstStep/tasks2.ts`)
```js
(function() {
  function foo() {
    for (i = 0; i < 3; i++) console.log(i); // i без let/var!
  }
  for (i = 0; i < 3; i++) {
    foo();
  }
})();
```
**Вывод:** `0, 1, 2` (и всё, цикл завершается!).
**Почему:** обе переменные `i` без объявления попадают в глобальную область видимости. Внешний цикл вызывает `foo()`, внутренний цикл крутит ту же самую глобальную `i` до `3`. Когда `foo()` завершается, внешний цикл проверяет `i < 3`, видит `i === 3` и сразу выходит.

---

## 5. Прототипы и наследование

### Ловушка с перезаписью прототипа (`firstStep/tasks5.ts`)
```js
function Book() { this.name = 'foo'; }

Book.prototype = {
  getName() { return this.name; }
};

var book = new Book();
Book.prototype.getUpperName = function() {
  return this.getName().toUpperCase();
};

console.log(book.getUpperName()); // 'FOO'
```
**Почему работает:**
1. `new Book()` создаёт объект со скрытой ссылкой `[[Prototype]]` на текущий объект `Book.prototype` (на момент вызова `new`).
2. Метод `getUpperName` добавляется в тот же самый объект прототипа, поэтому `book` его видит через цепочку прототипов.
3. Метод `getName` вызывается на `book` (`this === book`), поэтому `this.name` возвращает `'foo'`.

> **Что ответить дополнительно:** при присваивании `Book.prototype = { ... }` теряется свойство `constructor` (оно становится равным `Object`). Правильнее писать `Book.prototype.getName = function() {...}` или восстанавливать `constructor: Book` в литерале.

### Приватные свойства через замыкание (`firstStep/tasks6.ts`)
До появления `#private` полей в классах приватность делали через замыкание в конструкторе:
```js
function SecureBox() {
  let value = null; // доступно только внутри замыкания методов
  this.setValue = (val) => { value = val; };
  this.getValue = () => value;
}
const box = new SecureBox();
box.setValue(42);
box._value = 73;       // создаёт обычное публичное свойство, не трогая замыкание!
console.log(box.getValue()); // 42 (в комментарии исходника ошибочно написано 73)
```

---

## 6. Event Loop (Цикл событий)

JavaScript однопоточен. Асинхронные операции выполняются через очереди задач:

1. **Call Stack** — синхронный код исполняется сверху вниз.
2. **Microtasks (микротаски)** — `.then`, `.catch`, `.finally`, `queueMicrotask`, `MutationObserver`. Выполняются **все** после каждого макрозадания, пока очередь не опустеет.
3. **Macrotasks (макрозадачи)** — `setTimeout`, `setInterval`, `fetch` (колбэк сети), события DOM, `setImmediate` (Node.js). Выполняется **одна** макрозадача за тик, после чего цикл снова проверяет микротаски и рендер.

```mermaid
flowchart TD
    S[Синхронный код в Call Stack] --> M{Есть микротаски?}
    M -->|Да, выполнить ВСЕ| R[Рендер браузера, если нужен]
    M -->|Нет| R
    R --> T[Взять 1 макрозадачу из очереди]
    T --> M
```

### Задача на порядок логов (`firstStep/tasks6.ts`)
```js
console.log('script start');

setTimeout(() => console.log('setTimeout'), 0);

Promise.resolve()
  .then(() => console.log('promise1'))
  .then(() => console.log('promise2'));

console.log('script end');
```
**Вывод:**
1. `script start` — синхронный `console.log`.
2. `script end` — синхронный `console.log`.
3. `promise1` — первая микротаска.
4. `promise2` — вторая микротаска (добавилась в очередь после `promise1`, выполняется до таймера).
5. `setTimeout` — макрозадача, выполняется только когда стек и очередь микротасок пусты.

---

## Вопросы на самопроверку

<details>
<summary>Что выведет <code>console.log(typeof null)</code> и как правильно проверить, что значение — непустой объект?</summary>

`'object'`. Проверка: `value !== null && typeof value === 'object'`. Для массива дополнительно исключают через `!Array.isArray(value)`.

</details>

<details>
<summary>Чем <code>let</code> отличается от <code>var</code> при создании замыканий внутри цикла <code>for</code>?</summary>

`var` создаёт одну переменную на всю функцию, поэтому все таймеры видят её финальное значение. `let` создаёт отдельную привязку на каждой итерации, поэтому каждый таймер получает своё значение счётчика.

</details>

<details>
<summary>Что вернёт <code>a.foo.bind(b).bind(c)()</code>, если в <code>a.foo</code> выводится <code>this.name</code>, а в <code>b.name = 'b'</code>, <code>c.name = 'c'</code>? Почему?</summary>

`'b'`. Метод `bind` возвращает экзотическую функцию (Bound Function), у которой целевой контекст фиксируется при первом вызове `bind` и не может быть изменён повторным `bind`, `call` или `apply`.

</details>

<details>
<summary>Выведется ли что-то после <code>resolve(1); resolve(2);</code> внутри <code>new Promise</code>?</summary>

Промис переходит из `pending` в `fulfilled` только один раз. Повторный `resolve(2)` игнорируется. При этом синхронный код внутри executor-функции продолжает выполняться до конца, а `.then` вызовется один раз со значением `1`.

</details>

---

[← 00. Процесс подготовки](../00-process/README.md) | [Содержание](../README.md) | [Далее: 02. Паттерны работы с функциями →](../02-functions-patterns/README.md)
