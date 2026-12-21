# Тема 2. Контекст `this`, `call`, `apply`, `bind`

**Уровень:** базовый → продвинутый · **Задач:** 10 новых · **Время на тему:** 3–4 часа

Вопрос «чему равен `this` в этой строке?» — самый популярный теоретический вопрос на собеседованиях по JavaScript. Если вы научитесь за 5 секунд определять `this` по правилам приоритета, половина задач на JS Core будет для вас автоматической.

---

## 1. Теория: как определяется `this`

### 1.1. Главное правило

Значение `this` определяется **во время вызова функции**, а не во время её объявления (исключение — стрелочные функции, у которых `this` лексический).

У `this` есть **4 правила и строгий приоритет** между ними:

```text
Вызывается функция fn(...)
        │
        ▼
1. Вызвана через new fn()?
        │ ДА ──► this = новый созданный объект (экземпляр)
        │ НЕТ
        ▼
2. Это стрелочная функция?
        │ ДА ──► this = this из внешней лексической области (игнорирует всё ниже)
        │ НЕТ
        ▼
3. Вызвана через fn.bind(ctx)() / fn.call(ctx) / fn.apply(ctx)?
        │ ДА ──► this = ctx (если несколько bind — побеждает ПЕРВЫЙ bind)
        │ НЕТ
        ▼
4. Вызвана как метод объекта obj.fn()?
        │ ДА ──► this = obj (объект слева от точки в момент вызова)
        │ НЕТ
        ▼
5. Просто fn() (потеря контекста)
        └──────► 'use strict' / ESM: this === undefined
                 Обычный скрипт без strict: this === globalThis (window)
```

### 1.2. Правило 1: неявная привязка и потеря контекста

Когда функция вызывается как метод объекта, `this` — это объект **непосредственно перед точкой**:

```js
const user = {
  name: 'Аня',
  greet() {
    console.log(this.name);
  },
};

user.greet(); // 'Аня' — слева от точки user

const sayHi = user.greet; // Просто скопировали ссылку на функцию
sayHi(); // undefined (в strict mode) — перед точкой (а точки нет) ничего нет!
```

**Классическая ошибка в браузере:** передать метод как колбэк.
```js
class Counter {
  count = 0;
  increment() {
    this.count++; // Если передать просто this.increment в addEventListener,
                  // this станет DOM-кнопкой, а this.count — undefined -> NaN
  }
}
// button.addEventListener('click', counter.increment); // ❌ Потеря контекста
// button.addEventListener('click', () => counter.increment()); // ✅ Стрелочная обёртка
```

### 1.3. Правило 2: `call`, `apply`, `bind`

Все три метода существуют на `Function.prototype` и позволяют **явно** указать `this`.

| Метод | Когда вызывает функцию | Как передаются аргументы | Что возвращает | Можно ли перебить `this` повторно? |
| :--- | :--- | :--- | :--- | :--- |
| **`call(ctx, a, b)`** | Сразу | Списком через запятую | Результат функции | Да (если это не `bind`) |
| **`apply(ctx, [a, b])`** | Сразу | Массивом или псевдомассивом | Результат функции | Да (если это не `bind`) |
| **`bind(ctx, a, b)`** | **Нет**, только создаёт обёртку | Списком (поддерживает каррирование) | **Новую функцию** | **Нет!** Первый `bind` необратим |

```js
function introduce(city, hobby) {
  return `${this.name} из ${city}, увлечение: ${hobby}`;
}

const person = { name: 'Илья' };

introduce.call(person, 'Москва', 'код');        // Списком
introduce.apply(person, ['Москва', 'код']);     // Массивом
const boundIntro = introduce.bind(person, 'Москва'); // Частичное применение
boundIntro('музыка'); // 'Илья из Москва, увлечение: музыка'
```

### 1.4. Правило 3: стрелочные функции

У стрелочных функций **нет собственного `this`**:
- Они берут `this` из ближайшей внешней **не-стрелочной** функции или лексического окружения в момент создания.
- Методы `call`, `apply`, `bind` **не могут изменить** `this` стрелочной функции (аргументы они передадут, а `this` — проигнорируют).
- У стрелочных функций нет собственного объекта `arguments` и их нельзя вызывать через `new`.

```js
function outer() {
  this.value = 42;
  const arrow = () => this.value;
  return arrow;
}

const fn = outer.call({ value: 100 });
console.log(fn());          // 100 (взяла this из outer)
console.log(fn.call({ value: 999 })); // 100 (call не смог изменить this стрелки!)
```

### 1.5. Правило 4: вызов через `new`

Когда функция вызывается с оператором `new`:
1. Создаётся новый пустой объект.
2. Его прототипом становится `Constructor.prototype`.
3. Конструктор вызывается с `this`, равным этому новому объекту.
4. Если конструктор не вернул свой объект, возвращается `this`.

Это самый высокий приоритет: `new (fn.bind(obj))()` всё равно создаст новый объект, игнорируя `obj` в качестве `this`.

---

## 2. Практические задачи (10 новых задач)

### Задача 1 (Лёгкая). Потерянный `this` в таймере

**Условие:**
Найдите ошибку в коде и исправьте её **тремя способами**, не вынося `this` в переменную `self`.

```js
class Stopwatch {
  seconds = 0;

  start() {
    setInterval(function () {
      this.seconds += 1;
      console.log(`Прошло секунд: ${this.seconds}`);
    }, 1000);
  }
}

new Stopwatch().start();
```

**Зачем это нужно:**
Самая частая ошибка начинающих (и классических React-компонентов) — передача обычной функции в колбэк таймера или обработчика событий. Проверяет понимание правила №5 (привязка по умолчанию) и способов сохранения контекста.

**Пример входных и выходных данных:**
Сейчас в консоли `NaN` (или `TypeError`, если включён строгий режим и `this.seconds` читается у `undefined`). После исправления каждую секунду должно выводиться `1`, `2`, `3`...

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Внутри `setInterval` колбэк вызывается как обычная функция, поэтому `this` теряется. Вспомните про лексический `this` стрелочных функций и метод `bind`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

**Способ 1: стрелочная функция в колбэке (самый популярный)**
```js
class Stopwatch {
  seconds = 0;

  start() {
    // Стрелочная функция берёт this из метода start(), где this — экземпляр Stopwatch
    setInterval(() => {
      this.seconds += 1;
      console.log(`Прошло секунд: ${this.seconds}`);
    }, 1000);
  }
}
```

**Способ 2: `.bind(this)`**
```js
class Stopwatch {
  seconds = 0;

  start() {
    setInterval(function () {
      this.seconds += 1;
      console.log(`Прошло секунд: ${this.seconds}`);
    }.bind(this), 1000); // Жёстко привязываем контекст экземпляра
  }
}
```

**Способ 3: стрелочное поле класса (ES2022)**
```js
class Stopwatch {
  seconds = 0;

  // Поле-стрелка создаётся на экземпляре и навсегда запоминает его this
  tick = () => {
    this.seconds += 1;
    console.log(`Прошло секунд: ${this.seconds}`);
  };

  start() {
    setInterval(this.tick, 1000);
  }
}
```

**По шагам:**
- В исходном коде `function () { ... }` вызывается таймером без объекта слева от точки, поэтому `this` равен `undefined` (в ESM/strict mode), и чтение `this.seconds` падает.
- Во всех трёх исправлениях функция получает правильный `this` до того, как таймер её вызовет.

</details>

**Типичные ошибки кандидатов:**
- Делать стрелочной саму функцию `start = () => {...}` — это не спасёт обычный `function` внутри `setInterval`.
- Забывать останавливать `setInterval` (утечка памяти — стоит упомянуть `clearInterval`).

**Возможные уточняющие вопросы интервьюера:**
- Почему `setInterval(this.tick, 1000)` в третьем способе не теряет контекст? *(Потому что `tick` — стрелочная функция, её `this` зафиксирован при создании экземпляра).*
- Как остановить этот секундомер? *(Сохранить `this.intervalId = setInterval(...)` и вызвать `clearInterval(this.intervalId)` в методе `stop()`).*

---

### Задача 2 (Лёгкая). Приоритет привязок: что выведет консоль?

**Условие:**
Определите вывод каждого `console.log` и объясните, какое правило `this` сработало в каждой строке.

```js
const alice = {
  name: 'Alice',
  sayName() {
    console.log(this.name);
  },
};

const bob = { name: 'Bob' };

alice.sayName(); // 1

const boundToBob = alice.sayName.bind(bob);
boundToBob.call(alice); // 2

const boundToAlice = boundToBob.bind(alice);
boundToAlice(); // 3

const detached = alice.sayName;
detached.apply(bob); // 4
```

**Зачем это нужно:**
Проверяет знание двух ключевых правил: явный `bind` сильнее неявного вызова, а первый `bind` нельзя перебить ни `call`, ни вторым `bind`.

**Пример входных и выходных данных:**
Четыре строки в консоль.

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Помните: метод `bind` возвращает «экзотическую» привязанную функцию. У неё контекст записан в скрытое внутреннее свойство при первом вызове `bind` и больше не меняется.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

**Вывод:**
```text
1: Alice
2: Bob
3: Bob
4: Bob
```

**По шагам:**
1. `alice.sayName()` — вызов как метода объекта `alice`, `this === alice` → `'Alice'`.
2. `boundToBob` создан через `.bind(bob)`, его контекст навсегда зафиксирован как `bob`. Вызов `.call(alice)` меняет аргументы, но **не может** изменить привязанный `this` → `'Bob'`.
3. Повторный `.bind(alice)` на уже привязанной функции возвращает новую обёртку, но внутри всё равно вызывается оригинальная функция с первым контекстом `bob` → `'Bob'`.
4. `detached` — это та же функция `sayName`. Вызов `.apply(bob)` явно устанавливает `this = bob` → `'Bob'`.

</details>

**Типичные ошибки кандидатов:**
- Считать, что второй `bind` или `call` перебивает первый `bind`.
- Думать, что `const detached = alice.sayName` сохраняет связь с `alice`.

**Возможные уточняющие вопросы интервьюера:**
- Что если `sayName` — стрелочная функция `sayName: () => console.log(this.name)`? *(В модуле/скрипте верхнего уровня `this` не `alice`, выведет `undefined`, и `bind`/`call` не помогут).*
- Как узнать, что функция уже привязана через `bind`? *(У неё нет собственного свойства `prototype`, а `fn.name` начинается с `'bound '`).*

---

### Задача 3 (Лёгкая). `call` vs `apply`: сумма и максимум

**Условие:**
Есть функция `sum(...numbers)`, принимающая любое количество чисел, и массив `const nums = [4, 8, 15, 16, 23, 42]`.
1. Вызовите `sum` с числами из массива через `apply` (без spread-оператора в вызове).
2. Вызовите `Math.max` с тем же массивом через `apply`.
3. Напишите, как сделать то же самое через `call`, и объясните, зачем сегодня нужны `call`/`apply`, если есть spread `...`.

**Зачем это нужно:**
Проверяет практическую разницу между передачей аргументов списком и массивом. До ES6 `apply` был единственным способом передать массив в функцию с переменным числом аргументов (`...args`), и вопрос до сих пор встречается на собеседованиях.

**Пример входных и выходных данных:**
```js
// Ожидаемый результат: 108 и 42
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

У `apply` вторым аргументом идёт массив. У `call` нужно «распаковать» массив в список аргументов. А если функции нужен именно массив (например, `Array.isArray`), spread разобьёт его на отдельные числа.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function sum(...numbers) {
  return numbers.reduce((acc, n) => acc + n, 0);
}

const nums = [4, 8, 15, 16, 23, 42];

// 1. apply принимает массив вторым аргументом
const total = sum.apply(null, nums); // 108 (this не используется, поэтому null)

// 2. Math.max принимает числа списком, поэтому через apply передаём массив
const max = Math.max.apply(null, nums); // 42

// 3. Через call нужно передать элементы по одному (spread в аргументах call)
const totalViaCall = sum.call(null, ...nums); // 108
const maxViaCall = Math.max.call(null, ...nums); // 42
```

**По шагам:**
1. `apply(null, nums)` разворачивает массив `nums` так, как если бы мы написали `sum(4, 8, 15, 16, 23, 42)`.
2. `call(null, ...nums)` делает то же самое, потому что spread внутри списка аргументов раскладывает массив на отдельные значения.
3. **Зачем нужны `call`/`apply` сегодня:** когда функция ожидает **один массив**, а не список (`fn.call(ctx, nums)`), либо когда мы создаём полифиллы и обёртки (`Reflect.apply` внутри Proxy), либо при работе с `this` в чужих API.

</details>

**Типичные ошибки кандидатов:**
- Передавать массив в `call` без spread: `sum.call(null, nums)` — тогда `numbers` станет `[[4, 8, ...]]`, и сумма будет `NaN` или строкой.
- Писать `sum.apply(nums)` — забывать первый аргумент `thisArg`.

**Возможные уточняющие вопросы интервьюера:**
- Что будет, если передать в `apply` вторым аргументом строку `'abc'` или псевдомассив `arguments`? *(Строка вызовет `TypeError: CreateListFromArrayLike called on non-object`, а `arguments` сработает, так как это array-like объект).*
- Есть ли ограничение на количество аргументов у `Math.max.apply(null, hugeArray)`? *(Да, при сотнях тысяч элементов возможен `RangeError: Maximum call stack size exceeded` — для больших массивов лучше цикл или `reduce`).*

---

### Задача 4 (Средняя). Полифилл `Function.prototype.myCall`

**Условие:**
Реализуйте собственный метод `Function.prototype.myCall(context, ...args)`, повторяющий поведение `Function.prototype.call`.
Требования:
- Нельзя использовать встроенные `call`, `apply`, `bind` и `Reflect.apply`.
- Если `context` равен `null` или `undefined`, в нестрогом режиме `this` должен стать `globalThis`, а если передан примитив (число, строка) — объект-обёртка (`Object(context)`).
- Нельзя перезаписать существующее свойство объекта `context`.
- Временное свойство должно удаляться даже если вызываемая функция выбросила ошибку.

**Зачем это нужно:**
Одна из самых частых задач на полифиллы. Проверяет понимание того, как работает неявная привязка `this` (через точку), Symbol-ключи, `Object()` и `try...finally`.

**Пример входных и выходных данных:**
```js
function greet(greeting) {
  return `${greeting}, ${this.name || 'аноним'}!`;
}

console.log(greet.myCall({ name: 'Аня' }, 'Привет')); // 'Привет, Аня!'
console.log(greet.myCall(null, 'Hello'));             // 'Hello, аноним!'
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Чтобы получить `this === context` без `call`, вызовите функцию как метод этого объекта: `context.tempFn()`. Чтобы не затереть чужое свойство и не было коллизий, используйте ключ `Symbol()`, а удаление оберните в `try...finally`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
Function.prototype.myCall = function (context, ...args) {
  if (typeof this !== 'function') {
    throw new TypeError('myCall может вызываться только на функциях');
  }

  // null/undefined -> globalThis (sloppy mode), примитивы -> объект-обёртка
  const ctx = context == null ? globalThis : Object(context);

  // Уникальный ключ, который гарантированно не совпадёт с чужими свойствами
  const uniqueKey = Symbol('myCall.fn');
  ctx[uniqueKey] = this;

  try {
    // Вызов через точку: this внутри функции станет равен ctx
    return ctx[uniqueKey](...args);
  } finally {
    // Удаляем временный метод в любом случае, даже при throw
    delete ctx[uniqueKey];
  }
};
```

**По шагам:**
1. Проверяем, что `myCall` вызван на функции (`this` — это сама исходная функция).
2. Приводим `context`: `Object(null)` вернул бы `{}`, поэтому `null`/`undefined` обрабатываем отдельно через `== null`.
3. Создаём уникальный ключ `Symbol()`, чтобы не перезаписать, например, `obj.id` или `obj.toString`.
4. Записываем функцию в `ctx[uniqueKey]` и вызываем её как метод: `ctx[uniqueKey](...args)`.
5. В `finally` удаляем временное свойство, не мешая возврату результата или пробросу ошибки.

</details>

**Типичные ошибки кандидатов:**
- Использовать строковый ключ вроде `context.fn = this` — можно затереть реальный метод `fn` у объекта!
- Забыть `delete context.fn` — объект засоряется ссылкой на функцию.
- Не использовать `try...finally` — при ошибке внутри `fn` временное свойство останется навсегда.
- Вернуть `ctx[uniqueKey](...args)` без `delete` (если написать `delete` после `return`, он никогда не выполнится!).

**Возможные уточняющие вопросы интервьюера:**
- Почему нельзя использовать `Object.defineProperty`? *(Можно, и это даже чище, так как свойство не будет видно в `for...in` и `Object.keys`).*
- Что будет, если `context` заморожен через `Object.freeze()`? *(В strict mode присваивание `ctx[uniqueKey]` выбросит `TypeError` — именно поэтому внутри движка `call` реализован нативно, без записи свойств).*

---

### Задача 5 (Средняя). Полифилл `Function.prototype.myApply`

**Условие:**
Реализуйте `Function.prototype.myApply(context, argsArray)`.
Требования:
- Использовать `myCall` из предыдущей задачи (или продублировать логику).
- Если `argsArray` равен `null` или `undefined`, функция вызывается без аргументов.
- Поддерживать настоящие массивы и псевдомассивы (`arguments`, `NodeList`, объект `{ 0: 'a', 1: 'b', length: 2 }`).
- Если второй аргумент — не объект и не `null`/`undefined` (например, число или строка), бросать `TypeError`, как настоящий `apply`.

**Зачем это нужно:**
Проверяет понимание разницы между массивами и псевдомассивами (array-like), а также умение безопасно приводить array-like к массиву.

**Пример входных и выходных данных:**
```js
function sum(a, b, c) {
  return a + b + c;
}

console.log(sum.myApply(null, [1, 2, 3]));      // 6
console.log(sum.myApply(null, null));           // NaN (аргументы undefined)
console.log(sum.myApply(null, { 0: 5, 1: 5, length: 2 })); // NaN или 10 для sum(a,b)
sum.myApply(null, 123); // TypeError
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Вам нужно превратить `argsArray` в настоящий массив перед передачей в `myCall`. Вспомните про `Array.from()` — он умеет работать и с массивами, и с псевдомассивами по свойству `length`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
Function.prototype.myApply = function (context, argsArray) {
  if (typeof this !== 'function') {
    throw new TypeError('myApply может вызываться только на функциях');
  }

  if (argsArray == null) {
    return this.myCall(context);
  }

  // Строки — примитивы, настоящий apply их не принимает (нужен объект)
  if (typeof argsArray !== 'object' && typeof argsArray !== 'function') {
    throw new TypeError('Второй аргумент apply должен быть объектом или null');
  }

  // Array.from корректно обрабатывает массивы и псевдомассивы с .length
  const args = Array.from(argsArray);
  return this.myCall(context, ...args);
};
```

**По шагам:**
1. Проверяем, что вызываем на функции.
2. Если аргументов нет (`null`/`undefined`), вызываем `myCall(context)` без аргументов.
3. Валидируем тип: настоящий `apply` принимает только объекты (массивы, псевдомассивы) или `null`/`undefined`.
4. `Array.from(argsArray)` превращает `{ 0: 'a', length: 1 }` в `['a']`.
5. Передаём массив через spread в `myCall`.

</details>

**Типичные ошибки кандидатов:**
- Сделать `[].slice.call(argsArray)` без проверки на `null` — упадёт на `apply(ctx, null)`.
- Принять строку `'abc'` как массив из 3 символов — настоящий `apply` выбросит `TypeError`.
- Забыть про псевдомассивы, проверяя только `Array.isArray(argsArray)`.

**Возможные уточняющие вопросы интервьюера:**
- Что вернёт `Array.from({ length: 3 })`? *(Массив из трёх `undefined`: `[undefined, undefined, undefined]`).*
- Чем `Reflect.apply(fn, ctx, args)` отличается от `fn.apply(ctx, args)`? *(Не требует, чтобы `fn` была вызвана как метод, и всегда возвращает результат вызова без сюрпризов с переопределённым `Function.prototype.apply`).*

---

### Задача 6 (Средняя). Полифилл `myBind` с поддержкой оператора `new`

**Условие:**
Реализуйте `Function.prototype.myBind(context, ...boundArgs)`.
Требования:
- Возвращает новую функцию с жёстко привязанным `context` и предустановленными аргументами `boundArgs`.
- При обычном вызове объединяет `boundArgs` и аргументы вызова.
- При вызове через `new boundFn(...)` должен создаваться новый объект, связываться с прототипом исходной функции, а `boundContext` должен игнорироваться (как у настоящего `bind`).
- Повторный `bind` или `call` не должен перебивать контекст первого `myBind`.

**Зачем это нужно:**
Задача уровня Middle/Senior. В базовом `myBind` многие забывают про `new.target` и цепочку прототипов. Проверяет глубокое понимание того, как работают `bind`, `new` и `instanceof`.

**Пример входных и выходных данных:**
```js
function User(name, role) {
  this.name = name;
  this.role = role;
}

const BoundUser = User.myBind({ ignored: true }, 'Аня');
const user = new BoundUser('admin');

console.log(user.name); // 'Аня'
console.log(user.role); // 'admin'
console.log(user instanceof User); // true
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Внутри возвращаемой функции проверьте специальное свойство `new.target` — оно определено только при вызове через `new`. А чтобы `instanceof User` работал, свяжите прототип возвращаемой функции с прототипом исходной через `Object.create`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
Function.prototype.myBind = function (boundContext, ...boundArgs) {
  const fn = this;
  if (typeof fn !== 'function') {
    throw new TypeError('myBind может вызываться только на функциях');
  }

  function boundFn(...callArgs) {
    // new.target определён, только если функцию вызвали через new
    const isCalledWithNew = new.target !== undefined;
    const ctx = isCalledWithNew ? this : boundContext;

    return fn.apply(ctx, [...boundArgs, ...callArgs]);
  }

  // Настраиваем прототип только если у исходной функции он есть (не у стрелок)
  if (fn.prototype) {
    boundFn.prototype = Object.create(fn.prototype);
    boundFn.prototype.constructor = boundFn;
  }

  return boundFn;
};
```

**По шагам:**
1. Сохраняем исходную функцию `fn` и аргументы `boundArgs` в замыкании.
2. Возвращаем `boundFn`. При её вызове проверяем `new.target`:
   - Если `undefined` — обычный вызов, берём `boundContext`.
   - Если `boundFn` — вызов через `new`, движок уже создал `this` и связал его с `boundFn.prototype`. Используем этот `this`.
3. Вызываем `fn.apply(ctx, [...boundArgs, ...callArgs])`.
4. Связываем `boundFn.prototype` с `fn.prototype` через `Object.create`, чтобы `new BoundUser()` создавал экземпляр, проходящий проверку `instanceof User`.
5. Так как `boundContext` захвачен в замыкании `boundFn`, никакой последующий `.call()` или `.bind()` не сможет его изменить.

</details>

**Типичные ошибки кандидатов:**
- Вернуть стрелочную функцию вместо обычной — у стрелок нет `new.target` и `prototype`, вызов через `new` сломается.
- Всегда использовать `boundContext`, проигнорировав `new`.
- Не связать прототипы — `new BoundUser() instanceof User` вернёт `false`.

**Возможные уточняющие вопросы интервьюера:**
- Как написать проверку на `new` без `new.target` (в старом JS)? *(`const isNew = this instanceof boundFn`).*
- Почему `new (fn.bind(obj))()` игнорирует `obj`? *(Потому что оператор `new` создаёт собственный `this` до вызова тела функции, и привязанная функция передаёт управление конструктору с этим новым `this`).*

---

### Задача 7 (Средняя). Стрелки в объектах и классах: что выведет консоль?

**Условие:**
Определите вывод каждого `console.log` в коде ниже (код выполняется как ES-модуль в браузере).

```js
const obj = {
  x: 10,
  getX() {
    return this.x;
  },
  getArrowX: () => this.x,
  makeGetter() {
    return () => this.x;
  },
};

class Counter {
  x = 100;

  getArrow = () => this.x;

  getRegular() {
    return this.x;
  }
}

const c = new Counter();

console.log(obj.getX());           // 1
console.log(obj.getArrowX());      // 2
console.log(obj.makeGetter()());   // 3
console.log(c.getArrow());         // 4
const detached = c.getArrow;
console.log(detached());           // 5
const detachedReg = c.getRegular;
console.log(detachedReg?.call(obj)); // 6
```

**Зачем это нужно:**
Проверяет частое заблуждение: «стрелочные функции в объекте берут `this` этого объекта». Это не так! А вот стрелочные **поля класса** — берут `this` экземпляра. Отличие принципиальное.

**Пример входных и выходных данных:**
Шесть значений в консоль.

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Литерал объекта `{}` не создаёт лексического окружения функции. А вот тело метода `makeGetter()` — функция, и у неё есть свой `this`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

**Вывод:**
```text
1: 10
2: undefined
3: 10
4: 100
5: 100
6: 10
```

**По шагам:**
1. `obj.getX()` — обычный метод, вызван через точку → `this === obj` → `10`.
2. `obj.getArrowX` — стрелка создана в лексической области модуля, где `this === undefined` → `undefined`.
3. `obj.makeGetter()` — сначала вызывается обычный метод `makeGetter` (`this === obj`). Внутри него создаётся стрелка, которая замыкается на `this === obj`. При её вызове возвращает `10`.
4. `c.getArrow` — стрелочное **поле класса** инициализируется в конструкторе экземпляра, где `this === c` → `100`.
5. `detached()` — даже без объекта `c` слева от точки стрелка помнит `this === c` → `100`.
6. `detachedReg.call(obj)` — обычный метод класса вызывается с явным `this = obj` → `obj.x === 10`.

</details>

**Типичные ошибки кандидатов:**
- Ожидать `10` во втором `console.log`, считая `{ x: 10, ... }` областью видимости для `this`.
- Думать, что `detached()` из класса потеряет `this` — для стрелочных полей это не так.

**Возможные уточняющие вопросы интервьюера:**
- Почему в React-классах раньше писали `this.handleClick = this.handleClick.bind(this)` в конструкторе? *(Чтобы метод можно было передать в `onClick={this.handleClick}` без потери `this`; сегодня вместо этого используют стрелочные поля класса или функциональные компоненты).*

---

### Задача 8 (Сложная). Массовая привязка методов `bindMethods`

**Условие:**
Напишите функцию `bindMethods(obj, ...methodNames)`, которая принимает объект и имена его методов, привязывает каждый из них к `obj` и возвращает этот же объект.
Требования:
- Если метода с таким именем нет или он не является функцией — бросать `TypeError` с понятным сообщением.
- Методы должны безопасно деструктурироваться (`const { save, load } = bindMethods(...)`) и передаваться в колбэки без потери `this`.
- Не дать случайно привязать одну и ту же функцию дважды, создав лишнюю обёртку (можно проверять флаг или маркер).

**Зачем это нужно:**
Практическая утилита для работы с классами и объектами-сервисами (часто использовалась в React class components и при передаче методов сторов в обработчики событий).

**Пример входных и выходных данных:**
```js
const service = {
  value: 5,
  getValue() { return this.value; },
  double() { return this.value * 2; },
};

bindMethods(service, 'getValue', 'double');
const { getValue, double } = service;

console.log(getValue()); // 5
console.log(double());   // 10
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Пройдитесь по `methodNames`, проверьте `typeof obj[name] === 'function'` и перезапишите `obj[name] = obj[name].bind(obj)`. Для защиты от повторной привязки можно хранить `WeakSet` привязанных функций или проверять префикс `bound ` в `fn.name`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function bindMethods(obj, ...methodNames) {
  if (obj === null || typeof obj !== 'object') {
    throw new TypeError('Первый аргумент должен быть объектом');
  }

  for (const name of methodNames) {
    const fn = obj[name];

    if (typeof fn !== 'function') {
      throw new TypeError(`Свойство "${name}" не является функцией`);
    }

    // Защита от повторной привязки: у bound-функций name начинается с 'bound '
    if (fn.name.startsWith('bound ')) {
      continue;
    }

    obj[name] = fn.bind(obj);
  }

  return obj;
}
```

**По шагам:**
1. Валидируем входной объект и каждый метод до изменения (или в процессе).
2. Пропускаем уже привязанные функции, чтобы не плодить вложенные обёртки.
3. Вызываем `fn.bind(obj)` — теперь даже если метод вызвать отдельно от объекта, его `this` останется равен `obj`.
4. Возвращаем `obj` для удобства цепочек и деструктуризации.

</details>

**Типичные ошибки кандидатов:**
- Создавать копию объекта `{ ...obj }` — методы могут зависеть от других неперечисляемых свойств или прототипа.
- Не проверять существование метода — `undefined.bind` выбросит непонятную ошибку.
- Привязывать методы в цикле `for...in` по всем свойствам, включая геттеры и чужие методы прототипа.

**Возможные уточняющие вопросы интервьюера:**
- Как сделать неизменяемую версию, которая возвращает прокси, не трогая исходный объект? *(Вернуть `new Proxy(obj, { get(target, prop) { const val = target[prop]; return typeof val === 'function' ? val.bind(target) : val; } })`).*
- Почему `fn.name.startsWith('bound ')` — эвристика, а не стопроцентная гарантия? *(Имя функции можно изменить через `Object.defineProperty`, надёжнее хранить `WeakSet` созданных обёрток).*

---

### Задача 9 (Сложная). Каррирование с сохранением динамического `this`

**Условие:**
Реализуйте функцию `curry(fn)`, которая превращает функцию от `N` аргументов в цепочку вызовов, **сохраняя контекст `this`**, с которым была вызвана исходная или каррированная функция.

```js
const calculator = {
  multiplier: 10,
  compute(a, b) {
    return (a + b) * this.multiplier;
  },
};

const curried = curry(calculator.compute);
console.log(curried.call(calculator, 2)(3)); // 50
```

**Зачем это нужно:**
В классическом каррировании легко потерять `this`, если накапливать аргументы в замыкании, а `fn` вызывать просто как `fn(...args)`. Эта задача проверяет умение правильно пробрасывать контекст через цепочку вложенных функций.

**Пример входных и выходных данных:**
Приведён в условии: `(2 + 3) * 10 = 50`.

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Внутри возвращаемой функции `curried` доступен `this`. Когда аргументов набирается достаточно (`args.length >= fn.length`), вызывайте `fn.apply(this, args)` — причём `this` берите именно из текущего вызова, а не из стрелочной функции.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function curry(fn) {
  if (typeof fn !== 'function') {
    throw new TypeError('Ожидается функция');
  }

  return function curried(...args) {
    if (args.length >= fn.length) {
      // Используем this текущего вызова curried
      return fn.apply(this, args);
    }

    // Возвращаем обычную функцию (не стрелку!), чтобы поймать this следующего вызова
    return function (...nextArgs) {
      // Вызываем curried с тем же this, что был у следующего звена цепочки
      return curried.apply(this, [...args, ...nextArgs]);
    };
  };
}
```

**По шагам:**
1. `curried` — обычная функция, поэтому при вызове `curried.call(calculator, 2)` её `this` равен `calculator`.
2. Аргументов пока один (`2 < 2`? Нет, `1 < 2`), поэтому возвращается внутренняя функция от `nextArgs`, замкнутая на `[2]`.
3. При вызове `(3)` внутренняя функция тоже вызвана как метод (`curried.call(calculator, 2)(3)`), поэтому её `this` тоже равен `calculator`.
4. Она вызывает `curried.apply(this, [2, 3])`. Теперь аргументов `2 >= fn.length (2)`, и выполняется `fn.apply(calculator, [2, 3])` → `50`.
5. Если бы мы использовали стрелки внутри, `this` мог бы «застыть» на `undefined` при первом вызове вне объекта.

</details>

**Типичные ошибки кандидатов:**
- Вызывать `fn(...args)` без `apply(this, args)` — контекст теряется.
- Использовать `fn.length` для функций с дефолтными параметрами (`function f(a, b = 1)` имеет `length === 1`) — предупредить интервьюера о этом ограничении будет плюсом!
- Сохранять `this` в замыкании только на первом шаге, игнорируя `this` на последующих шагах.

**Возможные уточняющие вопросы интервьюера:**
- Как должно работать каррирование при вызове без аргументов `curried()(2)(3)`? *(Если `args.length === 0`, можно возвращать `curried` без изменений).*
- Что если `fn` — стрелочная функция? *(У стрелок `this` всё равно лексический, поэтому проброс `this` на неё не повлияет).*

---

### Задача 10 (Сложная). Собственная реализация оператора `new` (`myNew`)

**Условие:**
Напишите функцию `myNew(Constructor, ...args)`, которая работает аналогично оператору `new`:
1. Создаёт новый объект, прототипом которого является `Constructor.prototype`.
2. Вызывает `Constructor` с `this`, равным этому объекту, и аргументами `args`.
3. Если `Constructor` вернул объект или функцию — возвращает именно его.
4. Если `Constructor` вернул примитив или `undefined` — возвращает созданный объект.

**Зачем это нужно:**
Финальная задача на тему `this`. Она объединяет всё: создание объекта, цепочку прототипов, явную привязку `this` через `apply` и правила возврата из конструктора.

**Пример входных и выходных данных:**
```js
function Car(brand) {
  this.brand = brand;
}

function WeirdCar() {
  this.brand = 'Lada';
  return { brand: 'Tesla' }; // Вернул свой объект
}

function PrimitiveCar() {
  this.brand = 'Volvo';
  return 123; // Примитив игнорируется
}

console.log(myNew(Car, 'BMW').brand);      // 'BMW'
console.log(myNew(WeirdCar).brand);        // 'Tesla'
console.log(myNew(PrimitiveCar).brand);    // 'Volvo'
console.log(myNew(Car, 'Audi') instanceof Car); // true
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Используйте `Object.create(Constructor.prototype)` для создания объекта с нужным прототипом и `Constructor.apply(obj, args)` для вызова конструктора. А проверку «вернул ли конструктор объект» делайте через `typeof result === 'object' && result !== null` (не забудь про функции!).

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function myNew(Constructor, ...args) {
  if (typeof Constructor !== 'function') {
    throw new TypeError('Constructor должен быть функцией');
  }

  // 1. Создаём новый объект со связью с прототипом конструктора
  const instance = Object.create(Constructor.prototype);

  // 2. Вызываем конструктор с this = instance
  const result = Constructor.apply(instance, args);

  // 3. Проверяем тип возвращённого значения
  const isObjectResult =
    result !== null &&
    (typeof result === 'object' || typeof result === 'function');

  // 4. Возвращаем объект конструктора, если он есть, иначе — instance
  return isObjectResult ? result : instance;
}
```

**По шагам:**
1. `Object.create(Constructor.prototype)` создаёт пустой объект и сразу настраивает цепочку прототипов — поэтому работает `instanceof Car` и доступны методы прототипа.
2. `Constructor.apply(instance, args)` запускает код конструктора, где `this` указывает на `instance`.
3. Если в конструкторе написать `return { ... }` или `return function(){}`, оператор `new` (и наш `myNew`) вернёт этот объект вместо `instance`.
4. Если конструктор вернул число, строку, `null`, `undefined` или ничего не вернул — возвращается `instance`.

</details>

**Типичные ошибки кандидатов:**
- Проверять только `typeof result === 'object'` без `result !== null` (`typeof null === 'object'`) и без учёта функций.
- Использовать `{}` вместо `Object.create(Constructor.prototype)` — теряется прототипное наследование.
- Пытаться вызвать так `class MyClass {}` через `apply` — классы в JS нельзя вызвать без `new`, будет `TypeError: Class constructor MyClass cannot be invoked without 'new'`!

**Возможные уточняющие вопросы интервьюера:**
- Почему `myNew` не сможет создать экземпляр ES6-класса? *(Потому что классы имеют внутренний слот `[[IsClassConstructor]]`, и их вызов через `apply`/`call` запрещён спецификацией).*
- Что такое `Reflect.construct(Constructor, args)`? *(Нативный аналог `new` в виде функции, который умеет работать и с ES6-классами).*

---

## 3. Самопроверка по теме (5 вопросов)

<details>
<summary>1. Назовите 4 правила определения <code>this</code> в порядке их приоритета.</summary>

1) Вызов через <code>new</code> (this — новый экземпляр); 2) Стрелочная функция (лексический this из внешней функции); 3) Явная привязка <code>call</code>/<code>apply</code>/<code>bind</code> (при нескольких bind побеждает первый); 4) Вызов как метода объекта <code>obj.fn()</code> (this — obj); 5) Простой вызов <code>fn()</code> (undefined в strict mode, globalThis в sloppy mode).

</details>

<details>
<summary>2. Почему <code>const fn = obj.method; fn();</code> теряет контекст, а <code>obj.method()</code> — нет?</summary>

Потому что значение <code>this</code> определяется в момент вызова. В записи <code>obj.method()</code> объект <code>obj</code> стоит слева от точки вызова. При присваивании <code>const fn = obj.method</code> копируется только ссылка на функцию без привязки к объекту, и при вызове <code>fn()</code> слева от точки ничего нет.

</details>

<details>
<summary>3. Чем <code>call</code> отличается от <code>apply</code> и от <code>bind</code>?</summary>

<code>call</code> и <code>apply</code> вызывают функцию немедленно: <code>call</code> принимает аргументы списком, <code>apply</code> — массивом/псевдомассивом. <code>bind</code> не вызывает функцию, а возвращает новую функцию с жёстко зафиксированным <code>this</code> и поддержкой частичного применения аргументов.

</details>

<details>
<summary>4. Можно ли изменить <code>this</code> у стрелочной функции с помощью <code>.call()</code> или <code>.bind()</code>?</summary>

Нет. Стрелочные функции не имеют собственного <code>this</code> — они всегда используют <code>this</code> из ближайшей внешней не-стрелочной функции или лексического окружения модуля. Методы <code>call</code>/<code>apply</code>/<code>bind</code> смогут изменить только аргументы, но не <code>this</code>.

</details>

<details>
<summary>5. Что произойдёт, если конструктор при вызове через <code>new</code> вернёт примитив, а если вернёт объект?</summary>

Если возвращён примитив (число, строка, boolean, null, undefined), он игнорируется и <code>new</code> возвращает созданный экземпляр <code>this</code>. Если возвращён объект или функция, оператор <code>new</code> вернёт именно этот объект вместо созданного экземпляра.

</details>

---

## 4. Трекер прогресса по теме

- [ ] Понимаю теорию
- [ ] Решил все 10 задач без подсказок
- [ ] Могу объяснить тему своими словами
- [ ] Знаю типичные ошибки
- [ ] Прошёл самопроверку (5 вопросов по теме)

### Таблица отметки задач

| Номер | Название задачи | Статус | Дата | Комментарий |
| :-: | :--- | :--- | :-: | :--- |
| 1 | Потерянный `this` в таймере (3 способа) | ⬜ Не начато | | |
| 2 | Приоритет привязок: что выведет консоль? | ⬜ Не начато | | |
| 3 | `call` vs `apply`: сумма и максимум | ⬜ Не начато | | |
| 4 | Полифилл `Function.prototype.myCall` | ⬜ Не начато | | |
| 5 | Полифилл `Function.prototype.myApply` | ⬜ Не начато | | |
| 6 | Полифилл `myBind` с поддержкой `new` | ⬜ Не начато | | |
| 7 | Стрелки в объектах и классах | ⬜ Не начато | | |
| 8 | Массовая привязка методов `bindMethods` | ⬜ Не начато | | |
| 9 | Каррирование с сохранением `this` | ⬜ Не начато | | |
| 10 | Собственный оператор `new` (`myNew`) | ⬜ Не начато | | |

*Статусы для заполнения: `⬜ Не начато` · `🔄 В процессе` · `✅ Решено`*

---

[← Тема 1. Замыкания](closures.md) | [На главную](../README.md) | [Общий трекер](../tracker.md)
