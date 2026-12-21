# Тема 8. Глубокое копирование и сравнение объектов

**Уровень:** базовый → продвинутый · **Задач:** 10 новых · **Время на тему:** 3–4 часа

В JavaScript объекты и массивы передаются по ссылке. Поверхностная копия (`{ ...obj }`) ломается на вложенных объектах. На собеседованиях просят реализовать `deepClone` (включая циклические ссылки!), `deepEqual` и объяснить, чем `structuredClone` лучше `JSON.parse(JSON.stringify())`.

---

## 1. Теория: ссылки, копии и сравнение

### 1.1. Три способа скопировать объект

| Способ | Вложенные объекты | Циклические ссылки | `Date`, `Map`, `Set`, `RegExp` | Функции, `DOM`, прототипы |
| :--- | :--- | :--- | :--- | :--- |
| **Spread / `Object.assign`** | Общие по ссылке (shallow) | Не применимо | Копирует как `{}` или ссылку | Прототип теряется (становится `Object.prototype`) |
| **`JSON.parse(JSON.stringify(obj))`** | Глубокая копия | 💥 `TypeError` | `Date` → строка, `Map`/`Set` → `{}`, `undefined`/`NaN` теряются | Функции игнорируются, прототип теряется |
| **`structuredClone(obj)`** (современный стандарт) | Глубокая копия | ✅ Поддерживает (`Map` внутри!) | ✅ Полная поддержка встроенных типов | ❌ Функции (`DataCloneError`), прототипы классов не сохраняются |

### 1.2. Циклические ссылки (Circular References)

```text
const a = { name: 'A' };
const b = { name: 'B', ref: a };
a.ref = b; // Цикл!

a ──► { name: 'A', ref: ───┐
 ▲                         │
 └─────────────────────────┘
```

Если писать рекурсивный `deepClone` без `WeakMap`/`Map` уже посещённых объектов, он уйдёт в бесконечную рекурсию и упадёт со `Maximum call stack size exceeded`. Поэтому перед копированием объекта проверяют: **«мы уже копировали этот объект?»** — если да, возвращают ранее созданную копию из `WeakMap`.

### 1.3. Примитивы, `NaN` и `Object.is`

Для сравнения примитивов в `deepEqual` используют `Object.is(a, b)`, а не `===`, потому что:
- `Object.is(NaN, NaN)` → `true` (а `NaN === NaN` → `false`).
- `Object.is(+0, -0)` → `false` (а `+0 === -0` → `true`).

---

## 2. Практические задачи (10 новых задач)

### Задача 1 (Лёгкая). Поверхностная копия vs вложенные объекты

**Условие:**
Объясните, что выведет код, и перепишите копирование так, чтобы изменение `copy.profile.city` не меняло `original`.

```js
const original = { name: 'Аня', profile: { city: 'Москва' } };
const copy = { ...original };
copy.profile.city = 'Питер';
console.log(original.profile.city);
```

**Зачем это нужно:**
Базовый вопрос на понимание shallow copy. Проверяет, что разработчик не мутирует props/state в React и данные при обработке.

**Пример входных и выходных данных:**
До исправления выводит `'Питер'`, после — `'Москва'`.

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Spread копирует только первый уровень свойств. Для вложенных объектов используйте `structuredClone` (современный способ) или вложенный spread для конкретного поля.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
const original = { name: 'Аня', profile: { city: 'Москва' } };

// Способ 1: вложенный spread (если структура известна заранее)
const copy = {
  ...original,
  profile: { ...original.profile },
};
copy.profile.city = 'Питер';
console.log(original.profile.city); // 'Москва'

// Способ 2: универсальное глубокое копирование
const deepCopy = structuredClone(original);
deepCopy.profile.city = 'Казань';
console.log(original.profile.city); // 'Москва'
```

**По шагам:**
1. `{ ...original }` копирует ссылку на объект `profile`.
2. Изменение `copy.profile.city` мутирует общий вложенный объект.
3. Вложенный spread создаёт новый объект `profile`, а `structuredClone` копирует всё дерево.

</details>

**Типичные ошибки кандидатов:**
- Делать `{ ...original }` на 3 уровнях вложенности — код становится нечитаемым и хрупким.
- Использовать `JSON.parse(JSON.stringify())` там, где в данных есть `Date` или `Map`.

**Возможные уточняющие вопросы интервьюера:**
- Почему в React нельзя мутировать `state.user.name = '...'` даже если сделать `setState({ ...state })`? *(Потому что ссылка на `user` не изменится, и `React.memo` / shallow-сравнение не заметят обновления).*

---

### Задача 2 (Лёгкая). Ограничения `JSON.parse(JSON.stringify())`

**Условие:**
Что вернёт функция `badClone` для объекта ниже? Перечислите все потерянные или изменённые данные.

```js
const data = {
  id: 1,
  createdAt: new Date('2026-01-01'),
  tags: new Set(['a', 'b']),
  meta: new Map([['key', 'value']]),
  count: undefined,
  price: NaN,
  fn: () => {},
};
const badClone = JSON.parse(JSON.stringify(data));
```

**Зачем это нужно:**
Проверяет, понимаете ли вы, почему популярный «лайфхак» глубокого копирования через JSON опасен в реальном коде.

**Пример входных и выходных данных:**
Восстановите итоговый объект `badClone` мысленно и сравните с эталоном.

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

JSON поддерживает только строки, числа, boolean, null, массивы и объекты. Всё остальное либо выбрасывается, либо приводится к строке/`null`/`{}`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
// Результат badClone:
// {
//   id: 1,
//   createdAt: '2026-01-01T00:00:00.000Z', // Date стал строкой (вызван toJSON)
//   tags: {},                              // Set превратился в пустой объект
//   meta: {},                              // Map превратился в пустой объект
//   price: null                            // NaN стал null (undefined выброшен)
// }
// Поля count и fn полностью отсутствуют!
```

**По шагам:**
1. `JSON.stringify` вызывает `toJSON` у `Date`, превращая её в ISO-строку.
2. Свойства со значениями `undefined` и функциями пропускаются.
3. `NaN` и `Infinity` сериализуются как `null`.
4. `Set` и `Map` не имеют перечисляемых собственных свойств — становятся `{}`.

</details>

**Типичные ошибки кандидатов:**
- Забывать, что `Date` становится строкой, и вызывать `clone.createdAt.getTime()` (ошибка `TypeError`).
- Не знать, что в массивах `undefined` и функции превращаются в `null`, а не выбрасываются.

**Возможные уточняющие вопросы интервьюера:**
- Как скопировать этот объект без потерь? *(`structuredClone(data)`, кроме функции `fn` — её нужно исключить или копировать отдельно).*

---

### Задача 3 (Лёгкая). Сравнение примитивов и `Object.is`

**Условие:**
Напишите функцию `sameValue(a, b)`, которая работает как `===`, но считает `NaN` равным `NaN`, а `+0` и `-0` — разными. Нельзя использовать `Object.is`.

**Зачем это нужно:**
Проверяет знание краевых случаев сравнения примитивов — основы любого `deepEqual`.

**Пример входных и выходных данных:**
```js
console.log(sameValue(NaN, NaN)); // true
console.log(sameValue(0, -0));    // false
console.log(sameValue(1, 1));     // true
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Проверьте случай `a === b` отдельно (там нужно отличить `+0` от `-0` через `1 / a === 1 / b`), а случай `NaN` — через `Number.isNaN`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function sameValue(a, b) {
  if (a === b) {
    // Для +0 и -0 результат деления 1/x будет +Infinity и -Infinity
    return a !== 0 || 1 / a === 1 / b;
  }
  // Единственное значение, не равное самому себе — NaN
  return Number.isNaN(a) && Number.isNaN(b);
}
```

**По шагам:**
1. Если `a === b`, проверяем ноль: `1 / +0 === Infinity`, `1 / -0 === -Infinity`, они не равны.
2. Если `a !== b`, они могут быть равны только если оба — `NaN`.

</details>

**Типичные ошибки кандидатов:**
- Писать `a === b || (Number.isNaN(a) && Number.isNaN(b))` — это не отличит `+0` от `-0`.
- Использовать глобальный `isNaN(a)` вместо `Number.isNaN(a)` — глобальный приводит типы (`isNaN('abc') === true`).

**Возможные уточняющие вопросы интервьюера:**
- Где ещё используется алгоритм SameValue? *(В `Object.is`, `Map.prototype.has`/`set` — ключи `NaN` в `Map` считаются одинаковыми, а `+0` и `-0` в `Map` наоборот считаются одним ключом через SameValueZero).*

---

### Задача 4 (Средняя). Глубокое сравнение `deepEqual` для объектов и массивов

**Условие:**
Реализуйте `deepEqual(a, b)` для примитивов, массивов и простых объектов:
- Типы и значения примитивов сравниваются через `Object.is`.
- Массивы равны, если совпадают длина и все элементы по индексам (с учётом дырок).
- Объекты равны, если совпадает набор собственных перечисляемых ключей и значения по ним равны рекурсивно.

**Зачем это нужно:**
Частая задача на рекурсию и проверку структур данных. Лежит в основе тестирования (`expect(a).toEqual(b)`) и shallow/deep-сравнения в библиотеках.

**Пример входных и выходных данных:**
```js
deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }); // true
deepEqual({ a: 1, b: 2 }, { b: 2, a: 1 });             // true (порядок ключей не важен)
deepEqual([1, , 3], [1, undefined, 3]);                // false
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Сначала проверьте `Object.is(a, b)`. Затем убедитесь, что оба значения — непустые объекты и оба либо массивы, либо нет. Сравните длины массивов ключей (`Object.keys`), а затем рекурсивно каждый ключ.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function deepEqual(a, b) {
  if (Object.is(a, b)) {
    return true;
  }

  const aIsObj = a !== null && typeof a === 'object';
  const bIsObj = b !== null && typeof b === 'object';
  if (!aIsObj || !bIsObj) {
    return false;
  }

  const aIsArr = Array.isArray(a);
  if (aIsArr !== Array.isArray(b)) {
    return false;
  }

  if (aIsArr) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      // Проверяем совпадение дырок и значений
      if ((i in a) !== (i in b)) return false;
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }

  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) {
    return false;
  }

  for (const key of aKeys) {
    if (!Object.hasOwn(b, key) || !deepEqual(a[key], b[key])) {
      return false;
    }
  }

  return true;
}
```

**По шагам:**
1. Быстрый выход через `Object.is` отсекает примитивы и ссылки на один и тот же объект.
2. Проверяем, что оба значения — объекты, и совпадает «массивность».
3. Для массивов сравниваем длину, наличие индексов и элементы.
4. Для объектов сравниваем количество собственных ключей и рекурсивно значения каждого ключа (проверяя `Object.hasOwn(b, key)`, чтобы не сравнить с унаследованным свойством).

</details>

**Типичные ошибки кандидатов:**
- Сравнивать объекты через `JSON.stringify(a) === JSON.stringify(b)` — зависит от порядка ключей!
- Не проверять `Array.isArray` — тогда `[1, 2]` и `{ 0: 1, 1: 2, length: 2 }` могут ошибочно совпасть (или `[]` и `{}`).
- Забыть `Object.hasOwn` — ключ из прототипа может дать ложное совпадение.

**Возможные уточняющие вопросы интервьюера:**
- Какие типы ещё нужно поддержать для полноценного `deepEqual`? *(`Date` по `getTime()`, `RegExp` по `source`/`flags`, `Map`, `Set`, `ArrayBuffer`).*

---

### Задача 5 (Средняя). Глубокое копирование с поддержкой циклических ссылок

**Условие:**
Реализуйте `deepClone(value)` для примитивов, массивов и простых объектов с поддержкой **циклических ссылок** (как внутри одного объекта, так и между несколькими объектами в графе).

**Зачем это нужно:**
Ключевая задача на `WeakMap` и рекурсию. Показывает, умеете ли вы сохранять топологию графа объектов при копировании.

**Пример входных и выходных данных:**
```js
const a = { name: 'A' };
const b = { name: 'B' };
a.partner = b;
b.partner = a;

const copyA = deepClone(a);
console.log(copyA === a);             // false
console.log(copyA.partner === a.partner); // false (партнёр тоже скопирован)
console.log(copyA.partner.partner === copyA); // true (цикл сохранён!)
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Создайте `WeakMap`, где ключом является исходный объект, а значением — его новая копия. Перед созданием нового объекта проверяйте `visited.has(value)`: если копия уже есть — верните её.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function deepClone(value, visited = new WeakMap()) {
  // Примитивы и null возвращаем как есть
  if (value === null || typeof value !== 'object') {
    return value;
  }

  // Если этот объект уже копировали — возвращаем его копию (разрываем цикл)
  if (visited.has(value)) {
    return visited.get(value);
  }

  const copy = Array.isArray(value) ? [] : {};
  // Запоминаем связь ДО рекурсивного обхода вложенных свойств!
  visited.set(value, copy);

  for (const key of Object.keys(value)) {
    copy[key] = deepClone(value[key], visited);
  }

  return copy;
}
```

**По шагам:**
1. Примитивы копируются по значению.
2. Проверяем `visited`: при встрече цикла (`b.partner === a`) мы уже записали `a → copyA` в `visited`, поэтому вернётся `copyA`, а не новая рекурсия.
3. Важно вызвать `visited.set(value, copy)` **до** обхода детей, иначе при возврате к родителю копии ещё не будет в кеше.
4. Рекурсивно копируем все собственные перечисляемые свойства.

</details>

**Типичные ошибки кандидатов:**
- Использовать обычный `Map` вместо `WeakMap` — копии будут удерживать исходные объекты в памяти.
- Делать `visited.set` после рекурсии — циклические ссылки вызовут переполнение стека.
- Копировать `Date` как `{}` (пустой объект без собственных ключей).

**Возможные уточняющие вопросы интервьюера:**
- Почему `WeakMap`, а не `Map`? *(Если `deepClone` кеширует что-то глобально, `WeakMap` не мешает сборке мусора исходных объектов; здесь `visited` живёт только во время вызова, но `WeakMap` — хорошая привычка).*

---

### Задача 6 (Средняя). Расширенный `deepClone`: `Date`, `RegExp`, `Map`, `Set`

**Условие:**
Расширьте `deepClone` из задачи 5 поддержкой встроенных типов:
- `Date` (копия по `getTime()`),
- `RegExp` (копия по `source` и `flags`, с сохранением `lastIndex`),
- `Map` (клонируются и ключи, и значения!),
- `Set` (клонируются значения).

**Зачем это нужно:**
Проверяет, умеете ли вы работать с типами, у которых данные хранятся не в перечисляемых свойствах, а во внутренних слотах.

**Пример входных и выходных данных:**
```js
const original = {
  when: new Date('2026-05-01'),
  map: new Map([[{ id: 1 }, 'value']]),
  set: new Set([{ id: 2 }]),
};
const copy = deepClone(original);
console.log(copy.when instanceof Date); // true
console.log(copy.map.keys().next().value === original.map.keys().next().value); // false
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Проверяйте тип через `instanceof` до создания `{}`. Не забудьте зарегистрировать созданную копию в `visited` до обхода элементов `Map`/`Set`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function deepClone(value, visited = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value;
  if (visited.has(value)) return visited.get(value);

  if (value instanceof Date) {
    return new Date(value.getTime());
  }
  if (value instanceof RegExp) {
    const copy = new RegExp(value.source, value.flags);
    copy.lastIndex = value.lastIndex;
    return copy;
  }
  if (value instanceof Map) {
    const copy = new Map();
    visited.set(value, copy);
    for (const [k, v] of value) {
      copy.set(deepClone(k, visited), deepClone(v, visited));
    }
    return copy;
  }
  if (value instanceof Set) {
    const copy = new Set();
    visited.set(value, copy);
    for (const item of value) {
      copy.add(deepClone(item, visited));
    }
    return copy;
  }

  const copy = Array.isArray(value) ? [] : {};
  visited.set(value, copy);
  for (const key of Object.keys(value)) {
    copy[key] = deepClone(value[key], visited);
  }
  return copy;
}
```

**По шагам:**
1. `Date` и `RegExp` не содержат вложенных ссылок на другие объекты внутри своих данных, поэтому копируются напрямую.
2. Для `Map` и `Set` сначала создаётся пустая копия и регистрируется в `visited`, затем рекурсивно клонируются элементы.
3. Остальные объекты обрабатываются как раньше.

</details>

**Типичные ошибки кандидатов:**
- Скопировать `Map` через `new Map(value)` — ключи и значения останутся общими по ссылке!
- Забыть про `RegExp.lastIndex` при клонировании глобальных регулярок.

**Возможные уточняющие вопросы интервьюера:**
- Что сделает `structuredClone` с этим объектом? *(Скопирует всё корректно, включая циклы и общие ссылки на ключи в `Map`).*

---

### Задача 7 (Сложная). Сохранение прототипа и символьных ключей при клонировании

**Условие:**
Дополните `deepClone` так, чтобы:
- Копировались также свойства с ключами-`Symbol` (перечисляемые).
- У копии экземпляра класса сохранялся его прототип (`copy instanceof MyClass === true`).

**Зачем это нужно:**
Показывает ограничения `structuredClone` (он не сохраняет прототипы классов!) и проверяет знание `Reflect.ownKeys` и `Object.getOwnPropertyDescriptors`.

**Пример входных и выходных данных:**
```js
class User { constructor(name) { this.name = name; } }
const u = new User('Аня');
const copy = deepClone(u);
console.log(copy instanceof User); // true
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Вместо `{}` используйте `Object.create(Object.getPrototypeOf(value))`. А чтобы скопировать и строковые, и символьные ключи с сохранением дескрипторов, используйте `Reflect.ownKeys` + `Object.getOwnPropertyDescriptor`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function deepClone(value, visited = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value;
  if (visited.has(value)) return visited.get(value);

  if (value instanceof Date) return new Date(value.getTime());

  // Сохраняем прототип (включая null и классы)
  const proto = Object.getPrototypeOf(value);
  const copy = Array.isArray(value) ? [] : Object.create(proto);
  visited.set(value, copy);

  // Reflect.ownKeys включает и строки, и Symbol-ключи
  for (const key of Reflect.ownKeys(value)) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (descriptor.enumerable) {
      if ('value' in descriptor) {
        copy[key] = deepClone(descriptor.value, visited);
      } else {
        // Геттеры/сеттеры копируем как есть
        Object.defineProperty(copy, key, descriptor);
      }
    }
  }

  return copy;
}
```

**По шагам:**
1. `Object.create(proto)` создаёт объект с тем же `[[Prototype]]`, что и у оригинала, поэтому `instanceof` работает.
2. `Reflect.ownKeys(value)` возвращает все собственные ключи, включая `Symbol`.
3. Для обычных свойств рекурсивно клонируем значение; для аксессоров копируем дескриптор.

</details>

**Типичные ошибки кандидатов:**
- Использовать `Object.keys` — символьные свойства потеряются.
- Использовать `structuredClone` для классов и ожидать, что методы сохранятся (не сохранятся!).

**Возможные уточняющие вопросы интервьюера:**
- Почему `structuredClone` не сохраняет прототипы классов? *(По спецификации HTML Structured Clone алгоритм создаёт обычные объекты, чтобы избежать выполнения произвольного кода и проблем с приватными полями).*

---

### Задача 8 (Сложная). Иммутабельное обновление вложенного объекта (`updateIn`)

**Условие:**
Напишите функцию `updateIn(obj, path, updater)`, которая возвращает **новый** объект с обновлённым значением по пути `['user', 'address', 'city']`, применяя к старому значению функцию `updater(oldValue)`. Все остальные ветки объекта должны сохранить свои ссылки (структурное разделение, как в Redux/Immer).

**Зачем это нужно:**
Ключевой навык для React и Redux: как обновить глубоко вложенное поле без мутации и без копирования всего огромного state целиком.

**Пример входных и выходных данных:**
```js
const state = {
  user: { name: 'Аня', address: { city: 'Москва', zip: '101000' } },
  theme: { mode: 'dark' },
};
const next = updateIn(state, ['user', 'address', 'city'], () => 'Питер');

console.log(next.user.address.city); // 'Питер'
console.log(next.user.address.zip);  // '101000'
console.log(next.theme === state.theme); // true (неизменённая ветка — та же ссылка!)
console.log(next.user === state.user);   // false (изменённая ветка — новая ссылка)
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Это не полное глубокое копирование! На каждом уровне пути создавайте копию только текущего узла (`{ ...node }` или `[...node]`), а нетронутые соседние свойства оставляйте по ссылке.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function updateIn(obj, path, updater) {
  if (path.length === 0) {
    return updater(obj);
  }

  const [head, ...rest] = path;
  const newNode = Array.isArray(obj) ? [...obj] : { ...obj };
  newNode[head] = updateIn(obj[head], rest, updater);
  return newNode;
}
```

**По шагам:**
1. Базовый случай рекурсии: путь пуст — вычисляем новое значение через `updater(obj)`.
2. На каждом шаге создаём поверхностную копию текущего узла (`newNode`).
3. Рекурсивно вычисляем обновлённого ребёнка и присваиваем его в копию.
4. Все соседние свойства (`theme`, `zip`) остаются теми же ссылками, что и в исходном объекте.

</details>

**Типичные ошибки кандидатов:**
- Делать `deepClone` всего `state` — ломает мемоизацию `React.memo` для всех дочерних компонентов, потому что все ссылки становятся новыми!
- Мутировать `obj[head]` напрямую — теряется иммутабельность.

**Возможные уточняющие вопросы интервьюера:**
- Как эту задачу решает библиотека Immer? *(Через Proxy: вы пишете «мутирующий» код на черновике (draft), а Immer сам строит структурно разделённую копию только изменённых путей).*

---

### Задача 9 (Сложная). Глубокое сравнение с циклическими ссылками

**Условие:**
Модифицируйте `deepEqual` так, чтобы он не падал со `Stack Overflow` при сравнении двух объектов с одинаковой циклической структурой, и корректно определял их равенство.

**Зачем это нужно:**
Продвинутая версия `deepEqual`. Проверяет умение отслеживать пары уже сравниваемых объектов.

**Пример входных и выходных данных:**
```js
const a = { val: 1 }; a.self = a;
const b = { val: 1 }; b.self = b;
console.log(deepEqualCircular(a, b)); // true
const c = { val: 2 }; c.self = c;
console.log(deepEqualCircular(a, c)); // false
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Используйте `WeakMap`, где ключ — объект `a`, а значение — множество (`WeakSet`) уже сравненных с ним объектов `b`. Если пара `(a, b)` уже встречалась в текущем сравнении — считайте её равной и выходите из рекурсии.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function deepEqualCircular(a, b, seen = new WeakMap()) {
  if (Object.is(a, b)) return true;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
    return false;
  }

  // Проверяем, сравнивали ли мы уже эту пару (a, b)
  let comparedWithA = seen.get(a);
  if (comparedWithA?.has(b)) {
    return true;
  }
  if (!comparedWithA) {
    comparedWithA = new WeakSet();
    seen.set(a, comparedWithA);
  }
  comparedWithA.add(b);

  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && a.length !== b.length) return false;

  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;

  for (const key of aKeys) {
    if (!Object.hasOwn(b, key) || !deepEqualCircular(a[key], b[key], seen)) {
      return false;
    }
  }
  return true;
}
```

**По шагам:**
1. Перед рекурсией регистрируем пару `(a, b)` в `seen`.
2. При встрече `a.self === a` и `b.self === b` пара `(a, b)` уже есть в `seen`, поэтому рекурсия останавливается и возвращает `true`.
3. Значения `val` сравниваются обычным образом, поэтому `val: 1` vs `val: 2` вернёт `false`.

</details>

**Типичные ошибки кандидатов:**
- Хранить один общий `Set` вместо пар `(a, b)` — можно ошибочно посчитать равными `{ x: a, y: a }` и `{ x: b1, y: b2 }` с разными `b1`/`b2`.
- Не добавлять пару в `seen` до обхода свойств.

**Возможные уточняющие вопросы интервьюера:**
- Почему `WeakMap`/`WeakSet` подходят здесь лучше обычных `Map`/`Set`? *(Не препятствуют сборке мусора сравниваемых объектов после завершения функции).*

---

### Задача 10 (Сложная). Полифилл `structuredClone` (упрощённый)

**Условие:**
Объедините все наработки в функцию `myStructuredClone(value)`:
- Поддерживает циклы, `Date`, `RegExp`, `Map`, `Set`, `ArrayBuffer` (или `TypedArray`).
- Сохраняет общие ссылки (если два свойства ссылались на один и тот же объект, в копии они тоже должны ссылаться на один и тот же новый объект).
- Бросает `DOMException` с именем `'DataCloneError'` (или `Error` в Node) при попытке клонировать функцию.

**Зачем это нужно:**
Итоговая задача на тему копирования. Проверяет способность собрать надёжную утилиту, близкую к платформенному стандарту.

**Пример входных и выходных данных:**
```js
const shared = { x: 1 };
const source = { a: shared, b: shared, fn: () => {} };
myStructuredClone(source); // DataCloneError

const source2 = { a: shared, b: shared };
const copy = myStructuredClone(source2);
console.log(copy.a === copy.b); // true (общая ссылка сохранена!)
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Проверяйте `typeof value === 'function'` в самом начале и бросайте ошибку. Используйте `WeakMap` для сохранения общих ссылок и циклов. Для `ArrayBuffer` вызывайте `value.slice(0)`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function myStructuredClone(value, visited = new WeakMap()) {
  if (typeof value === 'function') {
    throw new Error('DataCloneError: Функции не могут быть клонированы');
  }
  if (value === null || typeof value !== 'object') return value;
  if (visited.has(value)) return visited.get(value);

  if (value instanceof Date) return new Date(value.getTime());
  if (value instanceof RegExp) {
    const copy = new RegExp(value.source, value.flags);
    copy.lastIndex = value.lastIndex;
    return copy;
  }
  if (value instanceof ArrayBuffer) return value.slice(0);
  if (ArrayBuffer.isView(value)) {
    // TypedArray / DataView
    return new value.constructor(value.buffer.slice(0), value.byteOffset, value.length);
  }
  if (value instanceof Map) {
    const copy = new Map();
    visited.set(value, copy);
    for (const [k, v] of value) copy.set(myStructuredClone(k, visited), myStructuredClone(v, visited));
    return copy;
  }
  if (value instanceof Set) {
    const copy = new Set();
    visited.set(value, copy);
    for (const item of value) copy.add(myStructuredClone(item, visited));
    return copy;
  }

  const copy = Array.isArray(value) ? [] : {};
  visited.set(value, copy);
  for (const key of Object.keys(value)) {
    copy[key] = myStructuredClone(value[key], visited);
  }
  return copy;
}
```

**По шагам:**
1. Отсекаем функции с ошибкой `DataCloneError`.
2. Обрабатываем специальные встроенные типы.
3. Благодаря `visited.set(value, copy)` до обхода свойств все повторные ссылки на один объект возвращают одну и ту же копию.

</details>

**Типичные ошибки кандидатов:**
- Использовать `JSON.parse(JSON.stringify())` — теряет циклы, `Map`, `Set`, `Date`.
- Копировать `Map` поверхностно — ключи-объекты остаются общими.

**Возможные уточняющие вопросы интервьюера:**
- Что такое `Transferable objects` в `structuredClone(value, { transfer: [...] })`? *(Объекты вроде `ArrayBuffer`, которые не копируются, а «перемещаются» в другой поток/окно, обнуляясь в исходном).*

---

## 3. Самопроверка по теме (5 вопросов)

<details>
<summary>1. Чем <code>structuredClone</code> лучше <code>JSON.parse(JSON.stringify())</code>?</summary>

Поддерживает циклические ссылки, сохраняет <code>Date</code>, <code>Map</code>, <code>Set</code>, <code>RegExp</code>, <code>undefined</code> и <code>NaN</code>, не вызывает <code>toJSON</code>.

</details>

<details>
<summary>2. Как предотвратить бесконечную рекурсию при клонировании циклических объектов?</summary>

Использовать <code>WeakMap</code>, где исходному объекту сопоставляется его копия ДО рекурсивного обхода вложенных свойств. При повторной встрече объекта возвращается уже созданная копия.

</details>

<details>
<summary>3. Почему для сравнения примитивов в <code>deepEqual</code> используют <code>Object.is</code>?</summary>

Потому что <code>Object.is(NaN, NaN)</code> возвращает <code>true</code>, а <code>Object.is(+0, -0)</code> — <code>false</code>, в отличие от оператора <code>===</code>.

</details>

<details>
<summary>4. Что такое структурное разделение (structural sharing) при иммутабельном обновлении?</summary>

При обновлении вложенного поля создаются новые копии только узлов на пути к этому полю, а все остальные ветки сохраняют прежние ссылки. Это сохраняет эффективность shallow-сравнения в React.

</details>

<details>
<summary>5. Сохраняет ли <code>structuredClone</code> прототипы экземпляров пользовательских классов?</summary>

Нет. Клон экземпляра класса становится обычным объектом с прототипом <code>Object.prototype</code>, а попытка клонировать функцию выбрасывает <code>DataCloneError</code>.

</details>

---

## 4. Трекер прогресса по теме

- [ ] Понимаю теорию
- [ ] Решил все 10 задач без подсказок
- [ ] Могу объяснить тему своими словами
- [ ] Знаю типичные ошибки
- [ ] Прошёл самопроверку (5 вопросов по теме)

| Номер | Название задачи | Статус | Дата | Комментарий |
| :-: | :--- | :--- | :-: | :--- |
| 1 | Поверхностная копия vs вложенные объекты | ⬜ Не начато | | |
| 2 | Ограничения копирования через JSON | ⬜ Не начато | | |
| 3 | Сравнение примитивов и `sameValue` | ⬜ Не начато | | |
| 4 | Глубокое сравнение `deepEqual` | ⬜ Не начато | | |
| 5 | `deepClone` с циклическими ссылками | ⬜ Не начато | | |
| 6 | `deepClone` для `Date`, `RegExp`, `Map`, `Set` | ⬜ Не начато | | |
| 7 | Сохранение прототипа и Symbol-ключей | ⬜ Не начато | | |
| 8 | Иммутабельное обновление `updateIn` | ⬜ Не начато | | |
| 9 | `deepEqual` с циклическими ссылками | ⬜ Не начато | | |
| 10 | Упрощённый полифилл `structuredClone` | ⬜ Не начато | | |

---

[← Базовая глава 05](README.md) | [На главную](../README.md) | [Общий трекер](../tracker.md)
