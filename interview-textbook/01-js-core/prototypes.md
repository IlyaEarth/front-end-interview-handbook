# Тема 3. Прототипы и наследование

**Уровень:** базовый → продвинутый · **Задач:** 10 новых · **Время на тему:** 3–4 часа

JavaScript — единственный массовый язык с прототипным наследованием. Даже современный синтаксис `class` — это «синтаксический сахар» над прототипами. На собеседованиях проверяют, понимаете ли вы, как объект находит методы, и чем `prototype` отличается от `[[Prototype]]`.

---

## 1. Теория: как работают прототипы

### 1.1. `[[Prototype]]` и `prototype`: в чём разница

- **`[[Prototype]]`** (доступен через `Object.getPrototypeOf(obj)` или устаревший `obj.__proto__`) — скрытая ссылка на объект-родитель, по которой ищутся свойства. Есть у **любого** объекта.
- **`prototype`** — обычное свойство, которое есть только у **функций-конструкторов**. Оно определяет, каким будет `[[Prototype]]` у объектов, созданных через `new Constructor()`.

```js
function Animal(name) {
  this.name = name;
}

// Метод добавляется в объект-прототип — он будет общим для всех экземпляров
Animal.prototype.speak = function () {
  return `${this.name} издаёт звук`;
};

const dog = new Animal('Рекс');

console.log(dog.speak()); // 'Рекс издаёт звук'
console.log(Object.getPrototypeOf(dog) === Animal.prototype); // true
console.log(dog.constructor === Animal); // true (constructor лежит в Animal.prototype)
```

### 1.2. Цепочка прототипов и затенение свойств

Когда вы читаете `obj.prop`, движок выполняет поиск:
1. Есть ли собственное свойство `prop` у `obj`?
2. Если нет — ищет в `Object.getPrototypeOf(obj)`.
3. Поднимается вверх, пока не найдёт свойство или не дойдёт до `null`.

```text
dog.name ('Рекс')          — собственное свойство (Own Property)
        │
        ▼
Animal.prototype           — speak(), constructor: Animal
        │
        ▼
Object.prototype           — toString(), hasOwnProperty(), valueOf()
        │
        ▼
      null                 — конец цепочки
```

Если присвоить `dog.speak = () => 'Гав!'`, создаётся **собственное** свойство `speak` у `dog`, которое **затеняет (shadows)** метод из прототипа, но не изменяет его для других животных.

**Важные методы проверки:**
- `'prop' in obj` — ищет свойство **по всей цепочке прототипов**.
- `Object.hasOwn(obj, 'prop')` (ES2022) — проверяет **только собственные** свойства. Работает даже для `Object.create(null)` (в отличие от `obj.hasOwnProperty('prop')`, которого у такого объекта нет!).

### 1.3. Наследование через классы (ES2022+)

```js
class Shape {
  // Приватное поле (недоступно снаружи и не попадает в прототип)
  #id = crypto.randomUUID();

  constructor(name) {
    this.name = name;
  }

  // Метод попадает в Shape.prototype (один на все экземпляры)
  describe() {
    return `Фигура ${this.name} (${this.#id.slice(0, 8)})`;
  }

  static isShape(obj) {
    return obj instanceof Shape;
  }
}

class Circle extends Shape {
  #radius;

  constructor(radius) {
    super('Круг'); // Обязательный вызов родительского конструктора до this
    this.#radius = radius;
  }

  get radius() {
    return this.#radius;
  }

  set radius(value) {
    if (value <= 0) throw new RangeError('Радиус должен быть > 0');
    this.#radius = value;
  }

  area() {
    return Math.PI * this.#radius ** 2;
  }
}
```

---

## 2. Практические задачи (10 новых задач)

### Задача 1 (Лёгкая). Поиск по цепочке прототипов: что выведет консоль?

**Условие:**
Определите вывод каждого `console.log` и объясните, почему `toString` доступен у `dog`, хотя мы его не писали.

```js
function Dog(name) {
  this.name = name;
}
Dog.prototype.sound = 'гав';
Dog.prototype.getSound = function () {
  return this.sound;
};

const dog = new Dog('Бобик');
dog.sound = 'молчит';

console.log(dog.name);                    // 1
console.log(dog.getSound());              // 2
console.log(Dog.prototype.getSound.call({ sound: 'мяу' })); // 3
console.log(typeof dog.toString);         // 4
console.log(dog.hasOwnProperty('sound')); // 5
```

**Зачем это нужно:**
Проверяет базовое понимание затенения свойств, общего прототипа и того, что `this` в методе прототипа определяется объектом, на котором метод вызван.

**Пример входных и выходных данных:**
Пять строк в консоль (`'Бобик'`, `'молчит'`, `'мяу'`, `'function'`, `true`).

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Присваивание `dog.sound = 'молчит'` создаёт собственное свойство у `dog`, не меняя `Dog.prototype.sound`. А `toString` ищется выше по цепочке — в `Object.prototype`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

1. `'Бобик'` — собственное свойство `name`, созданное в конструкторе.
2. `'молчит'` — `getSound` найден в `Dog.prototype`, но `this` равен `dog`, поэтому `this.sound` берёт затеняющее собственное свойство `'молчит'`.
3. `'мяу'` — `getSound` вызван с `this = { sound: 'мяу' }`.
4. `'function'` — `toString` найден в `Object.prototype`, до которого дошла цепочка `dog -> Dog.prototype -> Object.prototype`.
5. `true` — свойство `sound` есть непосредственно у `dog`.

</details>

**Типичные ошибки кандидатов:**
- Думать, что `dog.sound = 'молчит'` изменит `Dog.prototype.sound` для всех собак.
- Путать `dog.prototype` и `Dog.prototype` (у экземпляра `dog` нет свойства `.prototype`).

**Возможные уточняющие вопросы интервьюера:**
- Что вернёт `Object.hasOwn(dog, 'getSound')`? *(`false`, потому что метод лежит в прототипе).*
- Что вернёт `'toString' in dog`? *(`true`, оператор `in` проверяет всю цепочку).*

---

### Задача 2 (Лёгкая). Безопасная проверка свойств для словаря без прототипа

**Условие:**
Создайте словарь `const dict = Object.create(null)` для подсчёта частоты слов. Объясните, почему вызов `dict.hasOwnProperty('a')` выбросит ошибку, и напишите правильную проверку того, что ключ уже есть в словаре.

**Зачем это нужно:**
В реальных проектах `Object.create(null)` используют для чистых словарей, чтобы избежать коллизий с `Object.prototype` (например, ключ `"toString"` или `"constructor"`). На собеседованиях это классическая ловушка.

**Пример входных и выходных данных:**
```js
const dict = Object.create(null);
dict['toString'] = 1;
console.log(dict['toString']); // 1
// Проверка наличия ключа 'hasOwnProperty' без ошибки
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

У объекта, созданного через `Object.create(null)`, цепочка прототипов заканчивается сразу — у него нет `Object.prototype`. Используйте статический метод `Object.hasOwn` или проверку значения через `Object.getOwnPropertyDescriptor`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
const dict = Object.create(null);

function addWord(word) {
  // Object.hasOwn работает даже без прототипа и не вызывает геттеры прототипа
  if (Object.hasOwn(dict, word)) {
    dict[word] += 1;
  } else {
    dict[word] = 1;
  }
}

addWord('toString');
addWord('toString');
addWord('constructor');

console.log(dict.toString);    // 2
console.log(dict.constructor); // 1
console.log(Object.hasOwn(dict, 'hasOwnProperty')); // false (без ошибки!)
```

**По шагам:**
1. `Object.create(null)` создаёт объект с `[[Prototype]] === null`.
2. У него нет метода `.hasOwnProperty`, поэтому прямой вызов упал бы с `TypeError`.
3. `Object.hasOwn(dict, key)` — статический метод ES2022, которому не нужен прототип у самого словаря.

</details>

**Типичные ошибки кандидатов:**
- Использовать обычный `{}` для словаря частот без проверки `Object.hasOwn`: `dict['toString']++` даст `NaN`, потому что `dict['toString']` изначально — функция из прототипа!
- Использовать `dict[key] !== undefined` — сломается, если значением ключа легально является `undefined`.

**Возможные уточняющие вопросы интервьюера:**
- Какой минус у `Object.create(null)` в современном JS по сравнению с `Map`? *(`Map` быстрее для частых вставок/удалений, хранит ключи любых типов и имеет `.size`).*

---

### Задача 3 (Лёгкая). Потерянный `constructor` при наследовании на функциях

**Условие:**
Найдите две ошибки в коде наследования на функциях-конструкторах. Почему `rect instanceof Shape` возвращает `false`, а `rect.constructor` указывает не туда?

```js
function Shape(color) {
  this.color = color;
}
Shape.prototype.getColor = function () {
  return this.color;
};

function Rectangle(color, width) {
  this.color = color;
  this.width = width;
}

Rectangle.prototype = {
  getArea() {
    return this.width * this.width;
  },
};

const rect = new Rectangle('red', 10);
console.log(rect instanceof Shape);
console.log(rect.constructor === Rectangle);
```

**Зачем это нужно:**
Проверяет понимание того, что присваивание `Child.prototype = { ... }` полностью заменяет объект прототипа, стирая связь с родителем и свойство `constructor`.

**Пример входных и выходных данных:**
После исправления оба `console.log` должны выводить `true`, а `rect.getColor()` должен возвращать `'red'`.

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Нужно связать прототипы через `Object.create(Shape.prototype)` и явно прописать `constructor` обратно на `Rectangle`. А для инициализации `color` вызвать родительский конструктор с нужным `this`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function Shape(color) {
  this.color = color;
}
Shape.prototype.getColor = function () {
  return this.color;
};

function Rectangle(color, width) {
  // 1. Вызываем родительский конструктор с this нового экземпляра
  Shape.call(this, color);
  this.width = width;
}

// 2. Наследуем прототип, а не создаём пустой объект {}
Rectangle.prototype = Object.create(Shape.prototype);

// 3. Восстанавливаем ссылку constructor
Rectangle.prototype.constructor = Rectangle;

Rectangle.prototype.getArea = function () {
  return this.width * this.width;
};

const rect = new Rectangle('red', 10);
console.log(rect instanceof Shape);          // true
console.log(rect.constructor === Rectangle); // true
console.log(rect.getColor());                // 'red'
```

**По шагам:**
1. `Object.create(Shape.prototype)` делает `Shape.prototype` прототипом для `Rectangle.prototype` — появляется цепочка `rect -> Rectangle.prototype -> Shape.prototype`.
2. Без восстановления `constructor` свойство унаследовалось бы от `Shape.prototype`, и `rect.constructor` указывал бы на `Shape`.
3. `Shape.call(this, color)` переиспользует логику инициализации родителя.

</details>

**Типичные ошибки кандидатов:**
- Написать `Rectangle.prototype = Shape.prototype` — тогда добавление методов в `Rectangle` изменит и `Shape`!
- Вызвать `new Shape()` внутри `Rectangle` — создастся лишний объект.

**Возможные уточняющие вопросы интервьюера:**
- Как это выглядит на современном `class`? *(`class Rectangle extends Shape { constructor(c, w) { super(c); this.width = w; } }`).*

---

### Задача 4 (Средняя). Полифилл `Object.create(proto, descriptors)`

**Условие:**
Реализуйте функцию `myObjectCreate(proto, propertyObject)`, которая работает как `Object.create`:
- Создаёт новый объект с прототипом `proto` (включая `null`).
- Если передан `propertyObject` — добавляет свойства с учётом дескрипторов (`value`, `writable`, `enumerable`, `configurable`, `get`, `set`).
- Если `proto` не объект и не `null` — бросает `TypeError`.

**Зачем это нужно:**
Проверяет знание дескрипторов свойств, `Object.defineProperties` и умение создать объект с нужным `[[Prototype]]` без `Object.create` (через временный конструктор).

**Пример входных и выходных данных:**
```js
const obj = myObjectCreate({ greet() { return 'hi'; } }, {
  name: { value: 'Аня', enumerable: true, writable: false }
});
console.log(obj.greet()); // 'hi'
console.log(obj.name);    // 'Аня'
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Создайте временную функцию `function Temp() {}`, присвойте `Temp.prototype = proto`, вызовите `new Temp()`, а затем скопируйте дескрипторы из `propertyObject` через `Object.getOwnPropertyDescriptors` и `Object.defineProperties`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function myObjectCreate(proto, propertyObject) {
  if (proto !== null && typeof proto !== 'object') {
    throw new TypeError('Прототип должен быть объектом или null');
  }

  // Временный конструктор для установки [[Prototype]]
  function Temp() {}
  Temp.prototype = proto;
  const obj = new Temp();
  // Убираем ссылку на Temp.prototype, чтобы объект был чистым
  Temp.prototype = null;

  if (propertyObject !== undefined) {
    if (propertyObject === null || typeof propertyObject !== 'object') {
      throw new TypeError('propertyObject должен быть объектом');
    }
    // Копируем дескрипторы только собственных свойств
    const descriptors = Object.getOwnPropertyDescriptors(propertyObject);
    Object.defineProperties(obj, descriptors);
  }

  return obj;
}
```

**По шагам:**
1. Валидируем `proto`.
2. Привязываем `proto` к `Temp.prototype` и создаём экземпляр `new Temp()` — его `[[Prototype]]` теперь равен `proto` (включая `null`).
3. Если передан второй аргумент, получаем дескрипторы его собственных свойств и определяем их на новом объекте (по умолчанию дескрипторы в `Object.create` делают свойства неизменяемыми и неперечисляемыми — `Object.getOwnPropertyDescriptors` сохраняет это поведение).

</details>

**Типичные ошибки кандидатов:**
- Скопировать свойства через `for...in` или `Object.assign` — потеряются геттеры/сеттеры и флаги `writable: false`.
- Забыть проверить `proto === null` — `typeof null === 'object'`, поэтому проверка `typeof proto !== 'object'` пропустит `null` корректно, а вот явное отклонение `null` будет ошибкой.

**Возможные уточняющие вопросы интервьюера:**
- Чем `Object.create(null)` отличается от `{}` в плане памяти? *(У первого нет ссылки на `Object.prototype`, экономится место и исключаются коллизии ключей).*

---

### Задача 5 (Средняя). Полифилл `myInstanceof(obj, Constructor)`

**Условие:**
Напишите функцию `myInstanceof(obj, Constructor)`, которая возвращает `true`, если `Constructor.prototype` встречается в цепочке прототипов объекта `obj`, и `false` в противном случае. Нельзя использовать оператор `instanceof`.

**Зачем это нужно:**
Классическая задача на собеседованиях. Проверяет, понимаете ли вы, что `instanceof` — это просто цикл `while` по `Object.getPrototypeOf`, а не магия классов.

**Пример входных и выходных данных:**
```js
class Animal {}
class Dog extends Animal {}

const d = new Dog();
console.log(myInstanceof(d, Dog));    // true
console.log(myInstanceof(d, Animal)); // true
console.log(myInstanceof(d, Object)); // true
console.log(myInstanceof(d, Array));  // false
console.log(myInstanceof({}, Object)); // true
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Начните с `Object.getPrototypeOf(obj)` и поднимайтесь вверх по цепочке, пока не встретите `Constructor.prototype` или не дойдёте до `null`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function myInstanceof(obj, Constructor) {
  if ((typeof obj !== 'object' && typeof obj !== 'function') || obj === null) {
    return false;
  }
  if (typeof Constructor !== 'function') {
    throw new TypeError('Правая часть instanceof должна быть функцией');
  }

  const targetProto = Constructor.prototype;
  let currentProto = Object.getPrototypeOf(obj);

  while (currentProto !== null) {
    if (currentProto === targetProto) {
      return true;
    }
    currentProto = Object.getPrototypeOf(currentProto);
  }

  return false;
}
```

**По шагам:**
1. Примитивы (`1`, `'str'`, `null`, `undefined`) сразу возвращают `false` (настоящий `instanceof` не упаковывает примитивы в объекты-обёртки!).
2. Получаем `[[Prototype]]` объекта.
3. Сравниваем его с `Constructor.prototype` по ссылке (`===`).
4. Если не совпало — поднимаемся на уровень выше, пока не дойдём до `null`.

</details>

**Типичные ошибки кандидатов:**
- Начинать проверку с самого `obj`, а не с его прототипа (`obj === Constructor.prototype` тоже должен быть `true` для `myInstanceof(Dog.prototype, Dog)`, поэтому цикл сразу с `Object.getPrototypeOf(obj)` корректен).
- Использовать устаревший `obj.__proto__` вместо `Object.getPrototypeOf`.

**Возможные уточняющие вопросы интервьюера:**
- Как переопределить поведение `instanceof` для своего класса? *(Через статический метод `[Symbol.hasInstance](obj)`.)

---

### Задача 6 (Средняя). Кастомный `Symbol.hasInstance`

**Условие:**
Создайте класс `Point2D`, для которого выражение `obj instanceof Point2D` возвращает `true` для любого объекта, у которого есть числовые свойства `x` и `y`, даже если он создан простым литералом `{ x: 1, y: 2 }`.

**Зачем это нужно:**
Проверяет знание встроенных символов (`Symbol.hasInstance`) и умение кастомизировать встроенные операторы языка.

**Пример входных и выходных данных:**
```js
console.log({ x: 10, y: 20 } instanceof Point2D); // true
console.log({ x: '10', y: 20 } instanceof Point2D); // false
console.log(new Point2D(1, 2) instanceof Point2D); // true
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Определите в классе статический метод `[Symbol.hasInstance](obj)`, который будет проверять структуру объекта (утиная типизация).

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
class Point2D {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }

  static [Symbol.hasInstance](obj) {
    // Сначала проверяем стандартную цепочку прототипов
    if (Object.getPrototypeOf(obj) === Point2D.prototype) {
      return true;
    }
    // Затем проверяем структуру (duck typing)
    return (
      obj !== null &&
      typeof obj === 'object' &&
      typeof obj.x === 'number' &&
      typeof obj.y === 'number'
    );
  }
}

console.log({ x: 1, y: 2 } instanceof Point2D); // true
console.log(new Point2D(3, 4) instanceof Point2D); // true
```

**По шагам:**
1. Оператор `instanceof` ищет у правого операнда метод `Symbol.hasInstance`.
2. Наш статический метод получает проверяемый объект.
3. Если объект создан через `new Point2D`, срабатывает проверка прототипа; иначе проверяются типы полей `x` и `y`.

</details>

**Типичные ошибки кандидатов:**
- Сделать метод `[Symbol.hasInstance]` нестатическим — оператор `instanceof` вызывает его именно на конструкторе (классе), а не на экземпляре.
- Забыть проверку `obj !== null`.

**Возможные уточняющие вопросы интервьюера:**
- Где ещё применяются встроенные символы? *(`Symbol.iterator`, `Symbol.toPrimitive`, `Symbol.toStringTag`).*

---

### Задача 7 (Средняя). Наследование от `Array` и ловушка `Symbol.species`

**Условие:**
Создайте класс `NumberList extends Array` с методом `sum()`, возвращающим сумму элементов. Объясните, что вернёт `list.map(x => x * 2)` и как сделать так, чтобы `map`/`filter` возвращали обычный `Array`, а не `NumberList`.

**Зачем это нужно:**
Вопрос на понимание встроенных классов, `super()` и статического геттера `Symbol.species`, который контролирует, какой конструктор используют методы `map`, `filter`, `slice`.

**Пример входных и выходных данных:**
```js
const list = new NumberList(1, 2, 3);
console.log(list.sum()); // 6
const doubled = list.map(x => x * 2);
console.log(doubled instanceof NumberList); // До фикса true, после фикса false
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

По умолчанию `Array.prototype.map` создаёт результат через `new this.constructor[Symbol.species](length)`. Переопределите `static get [Symbol.species]()`, чтобы он возвращал `Array`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
class NumberList extends Array {
  sum() {
    return this.reduce((acc, n) => acc + n, 0);
  }

  // Указываем, какой класс использовать для map/filter/slice
  static get [Symbol.species]() {
    return Array;
  }
}

const list = new NumberList(1, 2, 3);
console.log(list.sum()); // 6

const doubled = list.map((x) => x * 2);
console.log(doubled instanceof NumberList); // false
console.log(doubled instanceof Array);      // true
```

**По шагам:**
1. `class NumberList extends Array` вызывает `super(...args)` неявно в конструкторе по умолчанию.
2. Методы прототипа `Array` проверяют `this.constructor[Symbol.species]`.
3. Возвращая `Array` из геттера `Symbol.species`, мы заставляем `map` и `filter` создавать обычные массивы, избегая неожиданных вызовов конструктора `NumberList` с числом длины внутри `map`.

</details>

**Типичные ошибки кандидатов:**
- Не знать про `Symbol.species` и удивляться, почему `filter` вернул `NumberList`.
- Забыть, что `Array.isArray(list)` вернёт `true` для подкласса массива.

**Возможные уточняющие вопросы интервьюера:**
- Как ещё можно проверить массив, кроме `Array.isArray`? *(`Object.prototype.toString.call(obj) === '[object Array]'`).*

---

### Задача 8 (Сложная). Приватные поля `#` и геттеры/сеттеры в прототипе

**Условие:**
Реализуйте класс `Temperature`:
- Хранит температуру в приватном поле `#celsius`.
- Геттер `celsius` и сеттер `celsius(value)` (отклоняет значения ниже абсолютного нуля `-273.15` через `RangeError`).
- Геттер `fahrenheit` (пересчёт по формуле `C * 1.8 + 32`) и сеттер `fahrenheit(value)`.
- Объясните, где физически хранятся геттеры `celsius`/`fahrenheit` и почему `temp.#celsius` снаружи вызывает `SyntaxError`.

**Зачем это нужно:**
Проверяет современный синтаксис ES2022 (`#private`), отличие полей экземпляра от аксессоров прототипа и инкапсуляцию в классах.

**Пример входных и выходных данных:**
```js
const t = new Temperature(25);
console.log(t.fahrenheit); // 77
t.fahrenheit = 32;
console.log(t.celsius);    // 0
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Геттеры и сеттеры в теле `class` попадают в `Temperature.prototype` как свойства с дескрипторами `get`/`set`. Приватные поля `#` создаются на каждом экземпляре отдельно и проверяются на этапе парсинга.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
class Temperature {
  #celsius;

  constructor(celsius = 0) {
    this.celsius = celsius; // Используем сеттер для валидации
  }

  get celsius() {
    return this.#celsius;
  }

  set celsius(value) {
    if (typeof value !== 'number' || value < -273.15) {
      throw new RangeError('Температура ниже абсолютного нуля');
    }
    this.#celsius = value;
  }

  get fahrenheit() {
    return this.#celsius * 1.8 + 32;
  }

  set fahrenheit(value) {
    this.celsius = (value - 32) / 1.8;
  }
}

const t = new Temperature(25);
console.log(t.fahrenheit); // 77
t.fahrenheit = 32;
console.log(t.celsius);    // 0
console.log(Object.hasOwn(t, 'celsius')); // false — геттер в прототипе!
```

**По шагам:**
1. `#celsius` создаётся на экземпляре как приватный слот, доступный только коду внутри класса.
2. `get celsius()` / `set celsius()` записываются в `Temperature.prototype` (проверить можно через `Object.getOwnPropertyDescriptor(Temperature.prototype, 'celsius')`).
3. Сеттер `fahrenheit` делегирует запись сеттеру `celsius`, поэтому валидация абсолютного нуля работает и для Фаренгейта.

</details>

**Типичные ошибки кандидатов:**
- Писать `this.#celsius` в конструкторе до его объявления или пытаться обратиться к `t.#celsius` снаружи.
- Не валидировать значение в сеттере `fahrenheit`, обходя проверку.

**Возможные уточняющие вопросы интервьюера:**
- Можно ли добавить приватное поле `#x` динамически после создания объекта? *(Нет, приватные поля должны быть объявлены синтаксически в теле класса).*

---

### Задача 9 (Сложная). Наследование статических методов и `super` в статике

**Условие:**
Что выведет код ниже? Объясните, наследуются ли статические свойства и методы в JavaScript, и как работает `super` внутри статического метода.

```js
class Parent {
  static title = 'Parent';
  static getTitle() {
    return this.title;
  }
}

class Child extends Parent {
  static title = 'Child';
  static shout() {
    return super.getTitle().toUpperCase() + '!';
  }
}

console.log(Parent.getTitle()); // 1
console.log(Child.getTitle());  // 2
console.log(Child.shout());     // 3
console.log(Parent.shout);      // 4
```

**Зачем это нужно:**
Многие думают, что `extends` наследует только прототип экземпляров. На самом деле `Child.[[Prototype]] === Parent`, поэтому статика тоже наследуется, а `this` в статике — это сам класс.

**Пример входных и выходных данных:**
Четыре строки вывода.

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Проверьте `Object.getPrototypeOf(Child) === Parent`. А `super.getTitle()` в статическом методе вызывает метод родителя, но `this` внутри него остаётся равным `Child`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

**Вывод:**
```text
1: Parent
2: Child
3: CHILD!
4: undefined
```

**По шагам:**
1. `Parent.getTitle()` вызывается на `Parent`, `this.title === 'Parent'`.
2. `Child.getTitle()` найден через цепочку `Child -> Parent` (статическое наследование), но `this === Child`, поэтому берётся собственное статическое поле `Child.title === 'Child'`.
3. `super.getTitle()` вызывает `Parent.prototype`... точнее `Parent.getTitle` с `this = Child` → `'Child'`, затем `.toUpperCase()` → `'CHILD!'`.
4. У `Parent` нет метода `shout`, статика наследуется только вниз, не вверх → `undefined`.

</details>

**Типичные ошибки кандидатов:**
- Считать, что `super.getTitle()` вернёт `'Parent'`, потому что метод взят из `Parent`.
- Думать, что статические методы доступны через `new Child().getTitle()` (не доступны!).

**Возможные уточняющие вопросы интервьюера:**
- Что вернёт `Object.getPrototypeOf(Child)`? *(`Parent`).*

---

### Задача 10 (Сложная). Миксины (Mixins) для классов

**Условие:**
В JavaScript нет множественного наследования (`class A extends B, C`). Реализуйте паттерн **Mixin** в виде функций, принимающих базовый класс и возвращающих подкласс:
- `Timestamped(Base)` — добавляет поле `createdAt` и метод `getAge()`.
- `Serializable(Base)` — добавляет метод `toJSON()`, возвращающий копию публичных полей без служебных.
Соберите `class User extends Serializable(Timestamped(BaseUser))` и объясните порядок вызова конструкторов и методов.

**Зачем это нужно:**
Вопрос на продвинутое ООП в JS: как композиция классов заменяет множественное наследование и как работает цепочка `super` в миксинах.

**Пример входных и выходных данных:**
```js
class BaseUser {
  constructor(name) { this.name = name; }
}
class User extends Serializable(Timestamped(BaseUser)) {}
const u = new User('Аня');
console.log(u.name); // 'Аня'
console.log(typeof u.createdAt); // 'number'
console.log(u.toJSON().name); // 'Аня'
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Миксин — это обычная функция `(Base) => class extends Base { ... }`. В конструкторе миксина обязательно вызовите `super(...args)`, чтобы не сломать инициализацию базового класса.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
const Timestamped = (Base) =>
  class extends Base {
    constructor(...args) {
      super(...args); // Вызываем следующий конструктор в цепочке
      this.createdAt = Date.now();
    }

    getAge() {
      return Date.now() - this.createdAt;
    }
  };

const Serializable = (Base) =>
  class extends Base {
    toJSON() {
      const { createdAt, ...rest } = this;
      return { ...rest };
    }
  };

class BaseUser {
  constructor(name) {
    this.name = name;
  }
}

class User extends Serializable(Timestamped(BaseUser)) {}

const u = new User('Аня');
console.log(u.name);            // 'Аня'
console.log(u.getAge() >= 0);   // true
console.log(u.toJSON());        // { name: 'Аня' } (без createdAt)
```

**По шагам:**
1. `Timestamped(BaseUser)` возвращает анонимный класс, наследующий `BaseUser`.
2. `Serializable(...)` оборачивает этот класс ещё одним слоем.
3. При `new User('Аня')` конструкторы идут снизу вверх по цепочке: `Serializable` → `Timestamped` (ставит `createdAt`) → `BaseUser` (ставит `name`).
4. Цепочка прототипов: `u -> User.prototype -> Serializable.prototype -> Timestamped.prototype -> BaseUser.prototype`.

</details>

**Типичные ошибки кандидатов:**
- Забыть `super(...args)` в конструкторе миксина — `this` будет неинициализирован или потеряются поля базового класса.
- Думать, что миксин копирует методы (на самом деле строится настоящая цепочка прототипов).

**Возможные уточняющие вопросы интервьюера:**
- В чём минус миксинов? *(Неявные зависимости от полей базового класса и возможные конфликты имён методов).*

---

## 3. Самопроверка по теме (5 вопросов)

<details>
<summary>1. Чем свойство <code>prototype</code> функции отличается от <code>[[Prototype]]</code> объекта?</summary>

<code>prototype</code> — свойство функции-конструктора, которое станет прототипом для создаваемых через <code>new</code> объектов. <code>[[Prototype]]</code> — скрытая ссылка на родительский объект в самом объекте (доступна через <code>Object.getPrototypeOf</code>).

</details>

<details>
<summary>2. В чём разница между <code>key in obj</code> и <code>Object.hasOwn(obj, key)</code>?</summary>

<code>in</code> проверяет наличие ключа по всей цепочке прототипов, а <code>Object.hasOwn</code> — только собственные свойства объекта.

</details>

<details>
<summary>3. Что произойдёт при <code>Child.prototype = { ... }</code> без восстановления constructor?</summary>

Потеряется ссылка на родительский прототип (наследование сломается), а <code>instance.constructor</code> будет указывать на родительский конструктор, унаследованный выше по цепочке.

</details>

<details>
<summary>4. Как работает оператор <code>instanceof</code>?</summary>

Проверяет, встречается ли <code>Constructor.prototype</code> в цепочке <code>[[Prototype]]</code> объекта (или вызывает кастомный метод <code>Symbol.hasInstance</code> у конструктора).

</details>

<details>
<summary>5. Где хранятся методы и геттеры класса, а где поля экземпляра и приватные поля <code>#</code>?</summary>

Методы и геттеры/сеттеры хранятся в <code>Class.prototype</code> (общие для всех экземпляров). Публичные и приватные поля создаются на каждом экземпляре отдельно.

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
| 1 | Поиск по цепочке прототипов | ⬜ Не начато | | |
| 2 | Словарь без прототипа `Object.create(null)` | ⬜ Не начато | | |
| 3 | Потерянный `constructor` при наследовании | ⬜ Не начато | | |
| 4 | Полифилл `Object.create` | ⬜ Не начато | | |
| 5 | Полифилл `myInstanceof` | ⬜ Не начато | | |
| 6 | Кастомный `Symbol.hasInstance` | ⬜ Не начато | | |
| 7 | Наследование от `Array` и `Symbol.species` | ⬜ Не начато | | |
| 8 | Приватные поля и геттеры `Temperature` | ⬜ Не начато | | |
| 9 | Наследование статики и `super` | ⬜ Не начато | | |
| 10 | Миксины для классов | ⬜ Не начато | | |

---

[← Тема 2. Контекст this](this.md) | [На главную](../README.md) | [Общий трекер](../tracker.md)
