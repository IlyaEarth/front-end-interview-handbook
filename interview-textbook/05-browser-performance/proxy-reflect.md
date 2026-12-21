# Тема 10. `Proxy` и `Reflect`

**Уровень:** средний → продвинутый · **Задач:** 10 новых · **Время на тему:** 3 часа

`Proxy` позволяет перехватывать обращения к объектам: чтение и запись свойств, вызов функций, проверку `in`, удаление. Именно на `Proxy` построена реактивность Vue 3, MobX 6 и Immer. На собеседованиях просят написать наблюдаемый объект, валидацию или объяснить, зачем нужен `Reflect`.

---

## 1. Теория: перехват операций

### 1.1. Синтаксис и основные ловушки (Traps)

```js
const proxy = new Proxy(target, {
  get(target, prop, receiver) { /* чтение proxy.prop */ },
  set(target, prop, value, receiver) { /* запись proxy.prop = value */ return true; },
  has(target, prop) { /* prop in proxy */ return true; },
  deleteProperty(target, prop) { /* delete proxy.prop */ return true; },
  apply(target, thisArg, args) { /* вызов proxy(...args) для функций */ },
});
```

| Ловушка | Какая операция перехватывается | Что должен вернуть обработчик |
| :--- | :--- | :--- |
| `get(target, prop, receiver)` | `proxy.x`, `proxy[x]` | Любое значение свойства |
| `set(target, prop, value, receiver)` | `proxy.x = 1` | `true` (успех) или `false` (в strict mode → `TypeError`) |
| `has(target, prop)` | `'x' in proxy` | `boolean` |
| `deleteProperty(target, prop)` | `delete proxy.x` | `boolean` |
| `ownKeys(target)` | `Object.keys`, `for...in`, spread | Массив ключей |
| `apply(target, thisArg, args)` | `proxyFn(...)` | Результат вызова функции |
| `construct(target, args, newTarget)` | `new proxyFn(...)` | Новый объект |

### 1.2. Зачем нужен `Reflect` и параметр `receiver`

`Reflect` — встроенный объект, методы которого повторяют ловушки `Proxy` (`Reflect.get`, `Reflect.set`, `Reflect.has`...).

**Главная ловушка для новичков:** внутри `get` писать `return target[prop]` вместо `return Reflect.get(target, prop, receiver)`.

```js
const parent = {
  get fullName() {
    return `${this.first} ${this.last}`; // От чего зависит this?
  },
};

const proxy = new Proxy(parent, {
  get(target, prop, receiver) {
    // Если написать return target[prop], то this внутри геттера станет target!
    // А Reflect.get(..., receiver) сохранит this === proxy (включая цепочку наследования)
    return Reflect.get(target, prop, receiver);
  },
});
```

### 1.3. Ограничения `Proxy`

- Нельзя создать прокси для примитива — только для объекта или функции.
- Нельзя отменить `Proxy` (до ES2024 не было `Proxy.revocable`, с ES2015 есть `Proxy.revocable(target, handler)` → `{ proxy, revoke }`).
- Есть инварианты: нельзя запретить чтение неизменяемого (`writable: false, configurable: false`) свойства или вернуть другое значение — иначе `TypeError`.

---

## 2. Практические задачи (10 новых задач)

### Задача 1 (Лёгкая). Отрицательные индексы массива

**Условие:**
Напишите функцию `withNegativeIndices(arr)`, возвращающую прокси над массивом, где `arr[-1]` возвращает последний элемент, `arr[-2]` — предпоследний, а запись `arr[-1] = x` изменяет последний элемент.

**Зачем это нужно:**
Простая задача на ловушки `get` и `set`, парсинг ключа свойства (ключи массивов в прокси приходят строками!).

**Пример входных и выходных данных:**
```js
const a = withNegativeIndices([10, 20, 30]);
console.log(a[-1]); // 30
a[-2] = 99;
console.log(a[1]);  // 99
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Проверьте `typeof prop === 'string' && prop.startsWith('-')`. Переведите ключ в число и прибавьте к `target.length`. Используйте `Reflect.get`/`Reflect.set`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function withNegativeIndices(arr) {
  return new Proxy(arr, {
    get(target, prop, receiver) {
      if (typeof prop === 'string' && /^-\d+$/.test(prop)) {
        const index = target.length + Number(prop);
        return Reflect.get(target, index, receiver);
      }
      return Reflect.get(target, prop, receiver);
    },
    set(target, prop, value, receiver) {
      if (typeof prop === 'string' && /^-\d+$/.test(prop)) {
        const index = target.length + Number(prop);
        return Reflect.set(target, index, value, receiver);
      }
      return Reflect.set(target, prop, value, receiver);
    },
  });
}
```

**По шагам:**
1. Ключ `'-1'` приходит в ловушку как строка.
2. Регулярка проверяет, что это отрицательное целое число.
3. Вычисляется реальный индекс (`3 + (-1) = 2`), и операция делегируется через `Reflect`.

</details>

**Типичные ошибки кандидатов:**
- Сравнивать `prop < 0` без учёта того, что `prop` — строка (хотя неявное приведение сработает, регулярка надёжнее и не трогает свойства вроде `'-foo'`).
- Забыть обработать `set`, реализовав только чтение.

**Возможные уточняющие вопросы интервьюера:**
- Что вернёт `a[-10]` для массива из 3 элементов? *(`undefined`, так как индекс `-7` не существует).*

---

### Задача 2 (Лёгкая). Логирующий прокси

**Условие:**
Напишите `createLoggedProxy(obj)`, который выводит в консоль:
- `GET <prop> -> <value>` при каждом чтении свойства;
- `SET <prop>: <oldValue> -> <newValue>` при каждой записи.

**Зачем это нужно:**
Базовое применение `Proxy` для отладки и понимания порядка вызова ловушек.

**Пример входных и выходных данных:**
```js
const p = createLoggedProxy({ count: 0 });
p.count++; // GET count -> 0, SET count: 0 -> 1
console.log(p.count); // GET count -> 1, затем 1
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

В `get` прочитайте значение через `Reflect.get`, выведите лог и верните значение. В `set` прочитайте старое значение, вызовите `Reflect.set` и выведите лог.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function createLoggedProxy(obj) {
  return new Proxy(obj, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      console.log(`GET ${String(prop)} ->`, value);
      return value;
    },
    set(target, prop, value, receiver) {
      const oldValue = Reflect.get(target, prop, receiver);
      const success = Reflect.set(target, prop, value, receiver);
      console.log(`SET ${String(prop)}:`, oldValue, '->', value);
      return success;
    },
  });
}
```

**По шагам:**
1. Операция `p.count++` сначала вызывает `get('count')`, затем `set('count', 1)`.
2. `String(prop)` безопасно приводит ключ, даже если это `Symbol`.
3. `Reflect.set` возвращает `true`, что обязательно вернуть из ловушки `set`.

</details>

**Типичные ошибки кандидатов:**
- Возвращать `undefined` из `set` — в строгом режиме это приведёт к `TypeError: 'set' on proxy: trap returned falsish for property 'count'`.
- Вызывать `proxy[prop]` внутри ловушки вместо `target` — получится бесконечная рекурсия!

**Возможные уточняющие вопросы интервьюера:**
- Почему нельзя внутри ловушки `get` обращаться к `proxy[prop]`? *(Каждое обращение снова вызовет ловушку `get` — бесконечный цикл и переполнение стека).*

---

### Задача 3 (Лёгкая). Валидирующий прокси для данных формы

**Условие:**
Напишите `createValidatedUser()`, возвращающий прокси объекта пользователя с правилами:
- `age` — целое число от 0 до 120;
- `email` — строка, содержащая `@`;
- `name` — непустая строка.
При нарушении правила запись отклоняется с `TypeError` с описанием причины.

**Зачем это нужно:**
Демонстрирует централизованную валидацию при записи свойств — альтернативу размазанным по коду `if`-проверкам.

**Пример входных и выходных данных:**
```js
const user = createValidatedUser();
user.age = 25;      // OK
user.age = -5;      // TypeError: Возраст должен быть от 0 до 120
user.email = 'bad'; // TypeError: Некорректный email
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

В ловушке `set` используйте `switch (prop)` или объект валидаторов `{ age: (v) => ..., email: (v) => ... }`. Если валидация не прошла — бросьте `TypeError`, иначе делегируйте в `Reflect.set`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function createValidatedUser() {
  const validators = {
    age: (v) => Number.isInteger(v) && v >= 0 && v <= 120 || 'Возраст должен быть целым числом от 0 до 120',
    email: (v) => typeof v === 'string' && v.includes('@') || 'Некорректный email',
    name: (v) => typeof v === 'string' && v.trim().length > 0 || 'Имя не может быть пустым',
  };

  return new Proxy({}, {
    set(target, prop, value, receiver) {
      const validate = validators[prop];
      if (validate) {
        const result = validate(value);
        if (result !== true) {
          throw new TypeError(String(result));
        }
      }
      return Reflect.set(target, prop, value, receiver);
    },
  });
}
```

**По шагам:**
1. Для каждого контролируемого свойства вызывается валидатор.
2. Валидатор возвращает `true` при успехе или строку с ошибкой при неудаче.
3. При ошибке бросается `TypeError`, и `Reflect.set` не выполняется — объект остаётся в корректном состоянии.

</details>

**Типичные ошибки кандидатов:**
- Возвращать `false` вместо выброса ошибки (тогда в нестрогом режиме ошибка молча игнорируется).
- Проверять `v.age >= 0` без `Number.isInteger` — пропустит строку `'25'` или `NaN`.

**Возможные уточняющие вопросы интервьюера:**
- Как это связано с валидацией форм в React? *(В React состояние обычно валидируют в обработчиках или через библиотеки вроде Zod, а не через Proxy над state, потому что React сравнивает ссылки).*

---

### Задача 4 (Средняя). Прокси с значением по умолчанию (Default Value)

**Условие:**
Напишите `withDefaults(obj, defaultValue)`, где при чтении несуществующего свойства возвращается `defaultValue` (или результат функции `defaultValue(prop)`), но само свойство при этом **не создаётся** в объекте.

**Зачем это нужно:**
Проверяет разницу между чтением (`get`) и проверкой существования ключа (`has` / `Object.keys`). Полезно для конфигов и переводов (i18n).

**Пример входных и выходных данных:**
```js
const config = withDefaults({ port: 8080 }, (key) => `DEFAULT_${key}`);
console.log(config.port);      // 8080
console.log(config.host);      // 'DEFAULT_host'
console.log('host' in config); // false (свойство не создано!)
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

В ловушке `get` проверяйте `Reflect.has(target, prop)`. Если свойства нет — возвращайте дефолт, не записывая его в `target`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function withDefaults(obj, defaultValue) {
  return new Proxy(obj, {
    get(target, prop, receiver) {
      if (Reflect.has(target, prop)) {
        return Reflect.get(target, prop, receiver);
      }
      return typeof defaultValue === 'function'
        ? defaultValue(prop)
        : defaultValue;
    },
  });
}
```

**По шагам:**
1. Если свойство существует (собственное или в прототипе), возвращаем его через `Reflect.get`.
2. Иначе вычисляем значение по умолчанию, не мутируя целевой объект.

</details>

**Типичные ошибки кандидатов:**
- Проверять `if (value === undefined)` — если у объекта есть свойство `x: undefined`, оно будет перезаписано дефолтом, хотя ключ существует.
- Записывать дефолт в `target[prop] = ...` — засоряет объект при каждом промахе.

**Возможные уточняющие вопросы интервьюера:**
- Где такой подход применяется в библиотеках? *(В словарях переводов: если перевода нет, показывается ключ или дефолтная строка).*

---

### Задача 5 (Средняя). Наблюдаемый объект `observable`

**Условие:**
Реализуйте `observable(obj, onChange)`, где `onChange({ prop, oldValue, newValue })` вызывается при каждом изменении свойства верхнего уровня (включая добавление нового свойства и удаление через `delete`).

**Зачем это нужно:**
Упрощённая модель реактивности. Проверяет умение сравнивать старое и новое значения и не дёргать подписчиков при записи того же самого значения.

**Пример входных и выходных данных:**
```js
const state = observable({ count: 0 }, (change) => console.log(change));
state.count = 1; // { prop: 'count', oldValue: 0, newValue: 1 }
state.count = 1; // Ничего не выводится (значение не изменилось)
delete state.count; // { prop: 'count', oldValue: 1, newValue: undefined }
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

В `set` сравните `oldValue` и `value` через `Object.is` перед тем, как вызывать `onChange`. Для удаления добавьте ловушку `deleteProperty`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function observable(obj, onChange) {
  return new Proxy(obj, {
    set(target, prop, value, receiver) {
      const oldValue = Reflect.get(target, prop, receiver);
      const hadKey = Reflect.has(target, prop);
      const success = Reflect.set(target, prop, value, receiver);

      if (success && (!hadKey || !Object.is(oldValue, value))) {
        onChange({ prop, oldValue, newValue: value });
      }
      return success;
    },
    deleteProperty(target, prop) {
      if (!Reflect.has(target, prop)) return true;
      const oldValue = Reflect.get(target, prop);
      const success = Reflect.deleteProperty(target, prop);
      if (success) {
        onChange({ prop, oldValue, newValue: undefined });
      }
      return success;
    },
  });
}
```

**По шагам:**
1. При записи запоминаем, было ли свойство и какое у него было значение.
2. Если запись прошла успешно и значение реально изменилось (`!Object.is`), вызываем `onChange`.
3. При удалении проверяем существование ключа, удаляем и уведомляем подписчика.

</details>

**Типичные ошибки кандидатов:**
- Вызывать `onChange` даже при присваивании того же значения — вызовет лишние перерисовки в UI.
- Забыть `deleteProperty` — удаление свойств пройдёт незамеченным.

**Возможные уточняющие вопросы интервьюера:**
- Почему Vue 3 перешёл с `Object.defineProperty` (Vue 2) на `Proxy`? *(`defineProperty` не перехватывал добавление/удаление свойств и индексы массивов без обёрток, а `Proxy` перехватывает всё нативно).*

---

### Задача 6 (Средняя). Глубокая реактивность для вложенных объектов и массивов

**Условие:**
Доработайте `deepObservable(obj, onChange)` так, чтобы изменения во **вложенных** объектах (`state.user.name = '...'`) и методы массивов (`state.items.push(...)`) тоже вызывали `onChange`.

**Зачем это нужно:**
Вложенные объекты по умолчанию не перехватываются прокси верхнего уровня. Задача проверяет умение лениво оборачивать вложенные объекты в прокси при чтении.

**Пример входных и выходных данных:**
```js
const state = deepObservable({ user: { name: 'Аня' }, items: [1] }, console.log);
state.user.name = 'Борис'; // Сработает onChange!
state.items.push(2);       // Сработает onChange!
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

В ловушке `get` проверяйте: если возвращаемое значение — объект, оберните его в `deepObservable` (кешируя прокси в `WeakMap`, чтобы не создавать новый прокси при каждом чтении!).

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function deepObservable(obj, onChange, cache = new WeakMap()) {
  if (cache.has(obj)) return cache.get(obj);

  const proxy = new Proxy(obj, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (value !== null && typeof value === 'object') {
        return deepObservable(value, onChange, cache);
      }
      return value;
    },
    set(target, prop, value, receiver) {
      const oldValue = Reflect.get(target, prop, receiver);
      const success = Reflect.set(target, prop, value, receiver);
      if (success && !Object.is(oldValue, value)) {
        onChange({ prop, oldValue, newValue: value });
      }
      return success;
    },
  });

  cache.set(obj, proxy);
  return proxy;
}
```

**По шагам:**
1. При чтении любого вложенного объекта он рекурсивно оборачивается в прокси.
2. `WeakMap` гарантирует, что один и тот же вложенный объект всегда возвращает один и тот же прокси (иначе `state.user === state.user` было бы `false`, что сломало бы сравнения!).
3. `state.items.push(2)` вызывает `set` для индекса `'1'` и `length`, поэтому `onChange` срабатывает.

</details>

**Типичные ошибки кандидатов:**
- Не кешировать прокси в `WeakMap` — каждое чтение создаёт новый объект-обёртку, ломая `===` и вызывая утечки.
- Не проверять `value !== null` перед `typeof value === 'object'`.

**Возможные уточняющие вопросы интервьюера:**
- Почему `push` вызывает `set` дважды? *(Один раз для нового индекса, второй раз для обновления свойства `length` массива).*

---

### Задача 7 (Сложная). Профилировщик функций через ловушку `apply`

**Условие:**
Напишите `createProfiler(fn)`, возвращающую прокси функции, который:
- Считает количество вызовов в свойстве `.calls`;
- Измеряет время выполнения синхронной функции;
- Выводит в консоль `fnName вызвана N раз, время: X мс`, сохраняя `this` и результат.

**Зачем это нужно:**
Проверяет умение проксировать функции (ловушки `apply` и `construct`), а не только объекты.

**Пример входных и выходных данных:**
```js
const fastAdd = createProfiler((a, b) => a + b);
fastAdd(2, 3); // 5
fastAdd(10, 20); // 30
console.log(fastAdd.calls); // 2
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Проксируйте саму функцию `fn` с ловушкой `apply(target, thisArg, args)`. Вызывайте оригинал через `Reflect.apply(target, thisArg, args)` и замеряйте `performance.now()` до и после.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function createProfiler(fn) {
  let calls = 0;

  return new Proxy(fn, {
    apply(target, thisArg, args) {
      calls++;
      const start = performance.now();
      const result = Reflect.apply(target, thisArg, args);
      const duration = performance.now() - start;
      console.log(`${target.name || 'fn'} #${calls}: ${duration.toFixed(2)} мс`);
      return result;
    },
  });
}
```

**По шагам:**
1. Прокси можно создать над функцией, потому что функция — это объект.
2. Ловушка `apply` перехватывает прямой вызов `fastAdd(...)`.
3. `Reflect.apply` вызывает исходную функцию с правильным `this` и аргументами.
4. Свойство `.calls` можно добавить через `get`, если нужно читать счётчик напрямую с прокси.

</details>

**Типичные ошибки кандидатов:**
- Вызывать `target(...args)` вместо `Reflect.apply(target, thisArg, args)` — потеряется `this`.
- Забыть вернуть `result` из ловушки `apply`.

**Возможные уточняющие вопросы интервьюера:**
- Что будет, если вызвать `new fastAdd()`? *(Пройдёт через ловушку `construct`, которую мы не перехватывали — она сработает по умолчанию).*

---

### Задача 8 (Сложная). Глубокая защита от изменений (Deep Read-Only)

**Условие:**
Реализуйте `deepReadonly(obj)`, который запрещает изменять объект и **любые** его вложенные объекты и массивы: при попытке записи или удаления выбрасывается `TypeError('Объект доступен только для чтения')`.

**Зачем это нужно:**
Проверяет сочетание ловушек `set`, `deleteProperty` и рекурсивного проксирования. Аналог `Object.freeze`, но работающий рекурсивно и с понятной ошибкой.

**Пример входных и выходных данных:**
```js
const frozen = deepReadonly({ a: { b: 1 }, list: [1, 2] });
frozen.a.b = 2;      // TypeError
frozen.list.push(3); // TypeError
delete frozen.a;     // TypeError
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

В ловушках `set` и `deleteProperty` просто бросайте `TypeError`. В ловушке `get`, если значение — объект, возвращайте его `deepReadonly`-прокси (с кешем в `WeakMap`).

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function deepReadonly(obj, cache = new WeakMap()) {
  if (cache.has(obj)) return cache.get(obj);

  const proxy = new Proxy(obj, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      return value !== null && typeof value === 'object'
        ? deepReadonly(value, cache)
        : value;
    },
    set() {
      throw new TypeError('Объект доступен только для чтения');
    },
    deleteProperty() {
      throw new TypeError('Объект доступен только для чтения');
    },
  });

  cache.set(obj, proxy);
  return proxy;
}
```

**По шагам:**
1. Любая попытка записи или удаления на верхнем уровне перехватывается и выбрасывает `TypeError`.
2. Вложенные объекты оборачиваются в такой же прокси при чтении, поэтому защита распространяется на всё дерево.
3. `list.push(3)` внутри пытается выполнить `set` индекса массива — и тоже получает `TypeError`.

</details>

**Типичные ошибки кандидатов:**
- Использовать только `Object.freeze(obj)` — он не замораживает вложенные объекты (shallow freeze).
- Забыть `deleteProperty` — свойства верхнего уровня можно было бы удалить.

**Возможные уточняющие вопросы интервьюера:**
- Как `Object.freeze` ведёт себя при попытке записи в нестрогом режиме? *(Молча игнорирует ошибку, а в strict mode бросает `TypeError`).*

---

### Задача 9 (Сложная). Зачем нужен `receiver` в `Reflect.get`?

**Условие:**
Объясните разницу в поведении двух прокси ниже при наследовании от проксируемого объекта:

```js
const base = {
  name: 'Base',
  get upperName() {
    return this.name.toUpperCase();
  },
};

const proxy1 = new Proxy(base, {
  get(target, prop) {
    return target[prop]; // Без receiver
  },
});

const proxy2 = new Proxy(base, {
  get(target, prop, receiver) {
    return Reflect.get(target, prop, receiver); // С receiver
  },
});

const child1 = Object.create(proxy1);
child1.name = 'Child1';

const child2 = Object.create(proxy2);
child2.name = 'Child2';

console.log(child1.upperName); // ???
console.log(child2.upperName); // ???
```

**Зачем это нужно:**
Вопрос на понимание тонкой механики `receiver` — любимый вопрос интервьюеров, отличающий тех, кто просто читал документацию, от тех, кто понимает прототипы и прокси.

**Пример входных и выходных данных:**
Один из выводов будет `'BASE'`, а второй — `'CHILD2'`. Определите, какой где.

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Когда `child1.upperName` ищет геттер в прототипе `proxy1`, ловушка `get` вызывается на `proxy1`, но фактическим получателем вызова (`receiver`) остаётся `child1`. Если вернуть `target[prop]`, геттер вызовется на `base`, а не на `child1`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

**Вывод:**
```text
BASE
CHILD2
```

**По шагам:**
1. В `proxy1` ловушка делает `target[prop]`, где `target === base`. Геттер `upperName` вызывается на `base`, поэтому `this.name === 'Base'` → `'BASE'`. Свойство `child1.name` игнорируется!
2. В `proxy2` ловушка передаёт `receiver` (`child2`) в `Reflect.get`. Спецификация вызывает геттер с `this === child2`, поэтому `this.name` берёт `'Child2'` → `'CHILD2'`.

</details>

**Типичные ошибки кандидатов:**
- Считать, что `receiver` всегда равен `proxy`.
- Не понимать, почему вложенные геттеры в прокси ссылаются не на тот объект.

**Возможные уточняющие вопросы интервьюера:**
- Всегда ли `receiver === proxy`? *(Нет: если прокси является прототипом другого объекта, `receiver` будет этим дочерним объектом).*

---

### Задача 10 (Сложная). Ленивая инициализация тяжёлого объекта через `Proxy`

**Условие:**
Напишите `lazyInit(factory)`, которая принимает функцию создания тяжёлого объекта `factory()` и возвращает прокси. Функция `factory` должна вызваться **только один раз и только при первом обращении** к любому свойству или методу прокси. Если прокси так и не использовали — объект не создаётся вовсе.

**Зачем это нужно:**
Практический паттерн оптимизации: отложенное подключение тяжёлых SDK, создание соединений или парсинг больших данных только при реальном использовании.

**Пример входных и выходных данных:**
```js
let created = 0;
const heavy = lazyInit(() => {
  created++;
  console.log('Создан тяжёлый объект');
  return { greet: () => 'Привет' };
});
console.log(created); // 0
console.log(heavy.greet()); // 'Создан тяжёлый объект', затем 'Привет'
console.log(created); // 1
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Создайте прокси над пустой заглушкой `{}`. Внутри `get` (и `set`) проверяйте `if (!instance) instance = factory()`, а затем делегируйте операцию на `instance` через `Reflect.get(instance, prop, receiver)`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function lazyInit(factory) {
  let instance = null;

  const getInstance = () => {
    if (instance === null) {
      instance = factory();
    }
    return instance;
  };

  return new Proxy({}, {
    get(target, prop, receiver) {
      const obj = getInstance();
      const value = Reflect.get(obj, prop, obj);
      // Если это метод, привязываем его к реальному объекту
      return typeof value === 'function' ? value.bind(obj) : value;
    },
    set(target, prop, value) {
      return Reflect.set(getInstance(), prop, value);
    },
  });
}
```

**По шагам:**
1. До первого обращения `instance` равен `null`, `factory` не вызывалась.
2. При первом чтении `heavy.greet` срабатывает `getInstance()`, создающий объект и сохраняющий его в замыкании.
3. Все последующие обращения используют уже созданный `instance`.
4. Методы привязываем к `instance`, чтобы `this` внутри них указывал на реальный объект, а не на прокси-заглушку.

</details>

**Типичные ошибки кандидатов:**
- Вызывать `factory()` при создании прокси — теряется весь смысл ленивой инициализации.
- Не сохранять `instance` в замыкании — объект будет пересоздаваться при каждом обращении.

**Возможные уточняющие вопросы интервьюера:**
- Что если `factory` асинхронная? *(Тогда вместо прокси удобнее вернуть `const promise = factory()` один раз и кешировать сам промис — как в `memoizeAsync`).*

---

## 3. Самопроверка по теме (5 вопросов)

<details>
<summary>1. Что такое <code>Proxy</code> и для чего он нужен?</summary>

Обёртка над объектом или функцией, позволяющая перехватывать и изменять базовые операции (чтение/запись свойств, вызов, удаление, проверка <code>in</code>) через объект обработчиков (handler).

</details>

<details>
<summary>2. Зачем внутри ловушек <code>get</code> и <code>set</code> использовать <code>Reflect.get</code> / <code>Reflect.set</code> с <code>receiver</code>?</summary>

Чтобы корректно передавать контекст <code>this</code> при вызове геттеров/сеттеров и работе с цепочкой прототипов, а также избегать прямых обращений к <code>target</code> в обход логики прокси.

</details>

<details>
<summary>3. Что нужно вернуть из ловушки <code>set</code> и что будет, если вернуть <code>undefined</code>?</summary>

Нужно вернуть булево значение успеха операции (обычно результат <code>Reflect.set</code>). Если вернуть <code>falsy</code>, в строгом режиме будет выброшен <code>TypeError</code>.

</details>

<details>
<summary>4. Как перехватить вызов функции через прокси?</summary>

Создать <code>new Proxy(fn, { apply(target, thisArg, args) { ... } })</code>. Для вызова через <code>new</code> используется ловушка <code>construct</code>.

</details>

<details>
<summary>5. Почему при создании глубокого прокси важно кешировать созданные прокси в <code>WeakMap</code>?</summary>

Иначе каждое чтение вложенного свойства будет создавать новый объект-прокси, из-за чего сравнение ссылок <code>obj.a === obj.a</code> будет возвращать <code>false</code>, ломая мемоизацию и сравнения.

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
| 1 | Отрицательные индексы массива | ⬜ Не начато | | |
| 2 | Логирующий прокси | ⬜ Не начато | | |
| 3 | Валидирующий прокси для формы | ⬜ Не начато | | |
| 4 | Прокси со значением по умолчанию | ⬜ Не начато | | |
| 5 | Наблюдаемый объект `observable` | ⬜ Не начато | | |
| 6 | Глубокая реактивность для вложенных данных | ⬜ Не начато | | |
| 7 | Профилировщик функций через ловушку `apply` | ⬜ Не начато | | |
| 8 | Глубокая защита `deepReadonly` | ⬜ Не начато | | |
| 9 | Разбор `receiver` в `Reflect.get` | ⬜ Не начато | | |
| 10 | Ленивая инициализация через `Proxy` | ⬜ Нe начато | | |

---

[← Базовая глава 05](README.md) | [На главную](../README.md) | [Общий трекер](../tracker.md)
