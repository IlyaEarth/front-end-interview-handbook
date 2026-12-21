# Часть 5. Паттерны проектирования в JavaScript

**Паттернов:** 11 · **Задач:** 44 (по 4 на паттерн)

Паттерны проектирования — это типовые решения повторяющихся архитектурных проблем. На фронтенд-собеседованиях их спрашивают не для зубрёжки определений из книги GoF, а чтобы понять, как вы структурируете код и знаете ли современные аналоги паттернов в React и браузерном API.

---

## 1. Module (Модуль)

**Что это:** способ инкапсулировать приватное состояние и открыть наружу только публичный API. До ES6 реализовывался через IIFE, сегодня — через нативные ES-модули.

**Когда применять:** всегда, когда нужно скрыть внутренние детали реализации и избежать загрязнения глобальной области видимости.

```js
const UserStore = (() => {
  let users = []; // Приватная переменная

  return {
    add(user) { users.push(user); },
    getAll() { return [...users]; },
  };
})();
```

**Плюсы:** инкапсуляция, отсутствие конфликтов имён, явные зависимости.
**Минусы:** с IIFE сложнее тестировать и трясти дерево (tree shaking), поэтому в современном JS используют ES-модули.

**Как спрашивают на собеседовании:**
- Чем IIFE-модуль отличается от ES-модуля?
- Как создать «приватный» метод в модуле? *(Объявить функцию внутри IIFE/модуля, но не экспортировать её).*

### Задачи по паттерну Module
1. **Счётчик в IIFE:** создайте модуль `CounterModule` с методами `inc()`, `dec()`, `get()`. Внешний код не должен иметь доступа к переменной счётчика.
2. **Приватный хелпер:** добавьте в модуль приватную функцию валидации `isValid()`, которая недоступна снаружи, но используется внутри `add()`.
3. **Модуль настроек:** реализуйте `ConfigModule`, который при первом обращении читает настройки из `localStorage`, а при записи сохраняет их туда.
4. **Реестр плагинов:** напишите модуль `PluginRegistry` с методами `register(name, fn)` и `run(name, ...args)`, скрывающий внутренний объект плагинов.

<details>
<summary>✅ Краткие решения задач (Module)</summary>

```js
// 1. Счётчик
const CounterModule = (() => {
  let count = 0;
  return {
    inc: () => ++count,
    dec: () => --count,
    get: () => count,
  };
})();

// 2. Приватный хелпер
const UserModule = (() => {
  const users = [];
  function isValid(user) { return Boolean(user?.name); } // Не экспортируется
  return {
    add(user) {
      if (!isValid(user)) throw new Error('Некорректный пользователь');
      users.push(user);
    },
  };
})();

// 3. Настройки
const ConfigModule = (() => {
  let config = null;
  function load() {
    if (!config) config = JSON.parse(localStorage.getItem('cfg') || '{}');
    return config;
  }
  return {
    get: (key) => load()[key],
    set(key, val) {
      load();
      config[key] = val;
      localStorage.setItem('cfg', JSON.stringify(config));
    },
  };
})();

// 4. Реестр плагинов
const PluginRegistry = (() => {
  const plugins = new Map();
  return {
    register: (name, fn) => plugins.set(name, fn),
    run: (name, ...args) => {
      if (!plugins.has(name)) throw new Error(`Плагин ${name} не найден`);
      return plugins.get(name)(...args);
    },
  };
})();
```

</details>

---

## 2. Singleton (Одиночка)

**Что это:** гарантирует, что у класса есть **только один экземпляр**, и предоставляет глобальную точку доступа к нему.

**Когда применять:** менеджер соединения с БД, глобальный конфиг, логгер, корзина покупок. В ES-модулях синглтоном естественным образом является сам модуль (кешируется загрузчиком).

```js
class Database {
  static #instance = null;

  constructor() {
    if (Database.#instance) {
      return Database.#instance;
    }
    this.connection = 'connected';
    Database.#instance = this;
  }

  static getInstance() {
    return new Database();
  }
}
```

**Плюсы:** единая точка доступа к общему ресурсу, контроль создания.
**Минусы:** глобальное состояние, скрытые зависимости, сложность тестирования (нужно сбрасывать состояние между тестами).

**Как спрашивают на собеседовании:**
- Является ли ES-модуль синглтоном? *(Да, в рамках одного загрузчика модулей он выполняется один раз).*
- Чем Singleton плох для тестирования? *(Общее состояние протекает между тестами).*

### Задачи по паттерну Singleton
1. **Логгер:** создайте класс `Logger`, при вызове `new Logger()` дважды возвращающий один и тот же объект.
2. **Корзина:** реализуйте `Cart` как синглтон с методом `add(item)` и `getTotal()`.
3. **Проверка идентичности:** напишите код, доказывающий, что два импорта одного ES-модуля возвращают один и тот же объект состояния.
4. **Сброс для тестов:** добавьте в Singleton статический метод `resetInstance()`, позволяющий создать чистый экземпляр в unit-тестах.

<details>
<summary>✅ Краткие решения задач (Singleton)</summary>

```js
// 1 & 4. Логгер со сбросом
class Logger {
  static #instance = null;
  logs = [];
  constructor() {
    if (Logger.#instance) return Logger.#instance;
    Logger.#instance = this;
  }
  log(msg) { this.logs.push(msg); }
  static resetInstance() { Logger.#instance = null; }
}
console.log(new Logger() === new Logger()); // true

// 2. Корзина-синглтон
class Cart {
  static #instance;
  #items = [];
  constructor() {
    if (Cart.#instance) return Cart.#instance;
    Cart.#instance = this;
  }
  add(item) { this.#items.push(item); }
  getTotal() { return this.#items.reduce((s, i) => s + i.price, 0); }
}

// 3. ES-модуль как синглтон
// state.js: export const state = { count: 0 };
// В любом другом файле `import { state } from './state.js'` даст тот же объект.
```

</details>

---

## 3. Factory (Фабрика)

**Что это:** инкапсулирует логику создания объектов. Клиент передаёт параметры (тип), а фабрика возвращает нужный экземпляр без использования `new` в клиентском коде.

**Когда применять:** когда тип создаваемого объекта определяется во время выполнения (например, создание уведомления `email` / `sms` / `push`).

```js
function createNotification(type, message) {
  const channels = {
    email: (msg) => `📧 Email: ${msg}`,
    sms: (msg) => `📱 SMS: ${msg}`,
    push: (msg) => `🔔 Push: ${msg}`,
  };
  const send = channels[type];
  if (!send) throw new Error(`Неизвестный канал: ${type}`);
  return { send: () => send(message) };
}
```

**Плюсы:** убирает сложные условия `if/switch` из клиентского кода, упрощает добавление новых типов (Open/Closed Principle).
**Минусы:** добавляет лишний уровень абстракции, если типов всего два и они не меняются.

**Как спрашивают на собеседовании:**
- Чем Factory отличается от вызова конструктора `new`?
- Как добавить новый тип в фабрику, не меняя её код? *(Через регистрацию типов `register(type, creator)`).*

### Задачи по паттерну Factory
1. **Фабрика фигур:** создайте `ShapeFactory.create('circle' | 'square', size)` с методом `area()`.
2. **Расширяемая фабрика:** добавьте в фабрику уведомлений метод `registerChannel(type, handler)`, чтобы новые каналы добавлялись без изменения функции.
3. **Фабрика парсеров:** напишите фабрику, возвращающую парсер для `'json'`, `'csv'` или `'xml'` (достаточно JSON и CSV).
4. **Фабрика валидаторов:** создайте `ValidatorFactory`, возвращающую функцию проверки строки по типу (`'email'`, `'phone'`).

<details>
<summary>✅ Краткие решения задач (Factory)</summary>

```js
// 1. Фигуры
const ShapeFactory = {
  create(type, size) {
    if (type === 'circle') return { area: () => Math.PI * size ** 2 };
    if (type === 'square') return { area: () => size ** 2 };
    throw new Error('Неизвестная фигура');
  },
};

// 2. Расширяемая фабрика уведомлений
function createNotifier() {
  const channels = new Map();
  return {
    register: (type, fn) => channels.set(type, fn),
    create(type, msg) {
      if (!channels.has(type)) throw new Error('Неизвестный канал');
      return { send: () => channels.get(type)(msg) };
    },
  };
}

// 3. Парсеры
function createParser(format) {
  if (format === 'json') return (text) => JSON.parse(text);
  if (format === 'csv') return (text) => text.split('\n').map((r) => r.split(','));
  throw new Error('Неподдерживаемый формат');
}

// 4. Валидаторы
const ValidatorFactory = {
  create(type) {
    const rules = {
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      phone: (v) => /^\+?\d{10,15}$/.test(v),
    };
    return rules[type] ?? (() => false);
  },
};
```

</details>

---

## 4. Observer (Наблюдатель)

**Что это:** объект (Subject) ведёт список зависимых от него объектов (Observers) и автоматически уведомляет их при изменении своего состояния. Обычно observers имеют метод `update(data)`.

**Когда применять:** реактивные интерфейсы, модели данных, события в UI.

```js
class Subject {
  #observers = new Set();

  subscribe(observer) {
    this.#observers.add(observer);
    return () => this.#observers.delete(observer);
  }

  notify(data) {
    for (const obs of this.#observers) {
      obs.update(data);
    }
  }
}
```

**Плюсы:** слабая связанность, легко добавлять новых подписчиков.
**Минусы:** нужно не забывать отписываться (утечки памяти); в JS чаще используют `EventEmitter` (строковые события вместо метода `update`).

**Как спрашивают на собеседовании:**
- Чем Observer отличается от Pub/Sub?
- Как Observer реализован в React? *(Подписка на стор в `useSyncExternalStore`).*

### Задачи по паттерну Observer
1. **Термометр и дисплей:** создайте `Thermometer` (Subject), который при изменении температуры обновляет `DisplayObserver` и `LoggerObserver`.
2. **Отписка:** добавьте возможность отписать один из наблюдателей, не затронув других.
3. **Наблюдение за формой:** при изменении поля ввода уведомляйте два независимых валидатора.
4. **Реализация через `Proxy`:** сделайте так, чтобы `notify` вызывался автоматически при присваивании `subject.state = newState`.

<details>
<summary>✅ Краткие решения задач (Observer)</summary>

```js
// 1 & 2. Термометр с отпиской
class Thermometer {
  #observers = new Set();
  subscribe(obs) {
    this.#observers.add(obs);
    return () => this.#observers.delete(obs);
  }
  setTemp(temp) {
    for (const obs of this.#observers) obs.update(temp);
  }
}
const thermo = new Thermometer();
const offDisplay = thermo.subscribe({ update: (t) => console.log('Дисплей:', t) });
thermo.subscribe({ update: (t) => console.log('Лог:', t) });
thermo.setTemp(25);
offDisplay();

// 3. Валидаторы формы
const formSubject = new Thermometer(); // Переиспользуем Subject
formSubject.subscribe({ update: (v) => console.log('Проверка длины:', v.length >= 3) });
formSubject.subscribe({ update: (v) => console.log('Без пробелов:', !v.includes(' ')) });

// 4. Observer на Proxy
function createObservableSubject() {
  const observers = new Set();
  return new Proxy({ state: null }, {
    set(target, prop, value) {
      target[prop] = value;
      for (const obs of observers) obs.update(value);
      return true;
    },
  });
}
```

</details>

---

## 5. Pub/Sub (Издатель — Подписчик)

**Что это:** развитие Observer, где издатели и подписчики общаются через **посредника (Event Bus / Broker)** по именованным каналам (событиям) и вообще не знают друг о друге.

**Когда применять:** связь независимых модулей приложения (корзина → аналитика, уведомления, рекомендации).

```js
class EventBus {
  #channels = new Map();

  on(event, fn) {
    if (!this.#channels.has(event)) this.#channels.set(event, new Set());
    this.#channels.get(event).add(fn);
    return () => this.#channels.get(event)?.delete(fn);
  }

  emit(event, payload) {
    this.#channels.get(event)?.forEach((fn) => fn(payload));
  }
}
```

**Плюсы:** полная отвязка отправителя и получателя, поддержка множества событий.
**Минусы:** сложнее отслеживать поток данных в большом приложении («невидимые» зависимости), риск утечек без отписки.

**Как спрашивают на собеседовании:**
- В чём ключевое отличие Pub/Sub от Observer? *(Наличие посредника и событийных каналов; Subject и Observer знают интерфейс друг друга).*
- Что будет, если подписчик бросит ошибку внутри `emit`? *(Остановит цикл `forEach` — нужен `try/catch` вокруг вызова каждого подписчика).*

### Задачи по паттерну Pub/Sub
1. **Событийная шина:** реализуйте `EventBus` с методами `on`, `off`, `emit`.
2. **Одноразовая подписка:** добавьте метод `once(event, fn)`.
3. **Изоляция ошибок:** измените `emit` так, чтобы ошибка в одном подписчике не мешала выполнению остальных.
4. **История событий:** создайте `StickyEventBus`, который запоминает последнее событие каждого канала и сразу вызывает его для нового подписчика.

<details>
<summary>✅ Краткие решения задач (Pub/Sub)</summary>

```js
class EventBus {
  #channels = new Map();
  #lastEvents = new Map();

  on(event, fn) {
    if (!this.#channels.has(event)) this.#channels.set(event, new Set());
    this.#channels.get(event).add(fn);
    if (this.#lastEvents.has(event)) fn(this.#lastEvents.get(event)); // Задача 4
    return () => this.#channels.get(event)?.delete(fn);
  }

  once(event, fn) {
    const off = this.on(event, (...args) => { off(); fn(...args); });
    return off;
  }

  emit(event, payload) {
    this.#lastEvents.set(event, payload); // Задача 4
    for (const fn of [...(this.#channels.get(event) ?? [])]) {
      try { fn(payload); } catch (e) { console.error(e); } // Задача 3
    }
  }
}
```

</details>

---

## 6. Strategy (Стратегия)

**Что это:** определяет семейство взаимозаменяемых алгоритмов (стратегий) и позволяет выбирать нужный алгоритм во время выполнения без изменения клиентского кода.

**Когда применять:** расчёт скидок, способы оплаты, валидация, сжатие данных, маршрутизация.

```js
const discountStrategies = {
  regular: (price) => price,
  vip: (price) => price * 0.8,
  student: (price) => price * 0.9,
};

function calculateTotal(price, strategyName) {
  const strategy = discountStrategies[strategyName] ?? discountStrategies.regular;
  return strategy(price);
}
```

**Плюсы:** устраняет громоздкие `switch`, алгоритмы легко тестировать изолированно.
**Минусы:** клиент должен знать, какая стратегия ему нужна.

**Как спрашивают на собеседовании:**
- Как Strategy помогает следовать принципу Открытости/Закрытости?
- Чем Strategy отличается от Factory? *(Factory создаёт объект, Strategy выбирает алгоритм поведения).*

### Задачи по паттерну Strategy
1. **Способы доставки:** реализуйте стратегии расчёта стоимости доставки `pickup` (0), `courier` (300), `express` (600).
2. **Сортировка:** напишите функцию `sortData(items, strategy)` со стратегиями `'name'`, `'priceAsc'`, `'priceDesc'`.
3. **Сжатие текста:** реализуйте стратегии `'none'` и `'uppercase'` (или RLE) для обработчика текста.
4. **Выбор стратегии по условию:** автоматически выбирайте стратегию скидки в зависимости от суммы заказа (`> 1000` → vip, иначе regular).

<details>
<summary>✅ Краткие решения задач (Strategy)</summary>

```js
// 1. Доставка
const delivery = {
  pickup: () => 0,
  courier: () => 300,
  express: () => 600,
};
const getDeliveryCost = (type) => delivery[type]();

// 2. Сортировка
const sorters = {
  name: (a, b) => a.name.localeCompare(b.name),
  priceAsc: (a, b) => a.price - b.price,
  priceDesc: (a, b) => b.price - a.price,
};
const sortData = (items, strategy) => [...items].sort(sorters[strategy]);

// 3. Сжатие/трансформация текста
const textStrategies = {
  none: (s) => s,
  uppercase: (s) => s.toUpperCase(),
  rle: (s) => s.replace(/(.)\1+/g, (m, c) => c + m.length),
};

// 4. Автовыбор стратегии
const getDiscount = (sum) => (sum > 1000 ? discountStrategies.vip(sum) : discountStrategies.regular(sum));
```

</details>

---

## 7. Decorator (Декоратор)

**Что это:** динамически добавляет объекту или функции новое поведение, **оборачивая** его, не изменяя исходный код.

**Когда применять:** логирование, кеширование, дебаунс, проверка прав доступа, middleware.

```js
function withLogging(fn) {
  return function (...args) {
    console.log(`Вызов ${fn.name} с`, args);
    const result = fn.apply(this, args);
    console.log(`Результат:`, result);
    return result;
  };
}

const add = (a, b) => a + b;
const loggedAdd = withLogging(add);
```

**Плюсы:** расширение поведения без наследования, композиция нескольких декораторов.
**Минусы:** большое количество мелких обёрток усложняет отладку стека вызовов.

**Как спрашивают на собеседовании:**
- Приведите примеры декораторов, которые вы пишете каждый день, даже не называя их так. *(`debounce`, `throttle`, `memoize`, `once`!).*
- Как декораторы связаны с HOC в React? *(HOC — это декоратор над компонентом).*

### Задачи по паттерну Decorator
1. **Кеширующий декоратор:** оберните функцию так, чтобы она кешировала результат по первому аргументу.
2. **Декоратор тайминга:** создайте `withTiming(fn)`, измеряющий время выполнения функции.
3. **Декоратор повторных попыток:** оберните асинхронную функцию так, чтобы при ошибке она повторялась до 3 раз.
4. **Декоратор доступа:** создайте `requireAuth(fn)`, которая проверяет `user.isAuthenticated` перед вызовом `fn`.

<details>
<summary>✅ Краткие решения задач (Decorator)</summary>

```js
// 1. Кеширование
function withCache(fn) {
  const cache = new Map();
  return (key, ...args) => {
    if (!cache.has(key)) cache.set(key, fn(key, ...args));
    return cache.get(key);
  };
}

// 2. Тайминг
function withTiming(fn) {
  return function (...args) {
    const start = performance.now();
    const res = fn.apply(this, args);
    console.log(`${fn.name}: ${(performance.now() - start).toFixed(2)} мс`);
    return res;
  };
}

// 3. Retry
function withRetry(fn, retries = 3) {
  return async (...args) => {
    for (let i = 0; i < retries; i++) {
      try { return await fn(...args); } catch (e) { if (i === retries - 1) throw e; }
    }
  };
}

// 4. Доступ
function requireAuth(fn) {
  return function (user, ...args) {
    if (!user?.isAuthenticated) throw new Error('Требуется авторизация');
    return fn.call(this, user, ...args);
  };
}
```

</details>

---

## 8. Proxy (Заместитель)

**Что это:** объект, который выступает посредником для другого объекта, контролируя доступ к нему (ленивая загрузка, защита, логирование, кеширование).

**Когда применять:** виртуальный прокси (отложенная загрузка), защитный прокси (права доступа), умная ссылка (подсчёт ссылок). В ES6+ реализуется через `new Proxy()` (см. [Тему 10](../05-browser-performance/proxy-reflect.md)).

```js
function createImageProxy(url) {
  let realImage = null;
  return {
    display() {
      if (!realImage) {
        realImage = { url, loaded: true }; // Тяжёлая загрузка при первом показе
        console.log('Загружено изображение:', url);
      }
      console.log('Отображаем:', realImage.url);
    },
  };
}
```

**Плюсы:** контроль доступа, экономия ресурсов (ленивая инициализация).
**Минусы:** дополнительная задержка при первом обращении, накладные расходы на перехват.

**Как спрашивают на собеседовании:**
- Чем Proxy-паттерн отличается от Decorator? *(Proxy контролирует доступ к объекту с тем же интерфейсом, Decorator добавляет новое поведение).*
- Где встроенный `Proxy` используется в современных фреймворках? *(Vue 3 reactivity, Immer).*

### Задачи по паттерну Proxy
1. **Защитный прокси:** создайте прокси для документа, который разрешает метод `delete()` только пользователю с ролью `admin`.
2. **Виртуальный прокси:** реализуйте ленивую загрузку большого JSON-файла только при первом вызове `getData()`.
3. **Кеширующий прокси:** перехватывайте `get` свойства через `new Proxy`, кешируя результат дорогого геттера.
4. **Прокси логирования сети:** оберните `fetch` в объект-прокси с методом `get(url)`, логирующим все запросы.

<details>
<summary>✅ Краткие решения задач (Proxy)</summary>

```js
// 1. Защитный прокси
function createDocProxy(doc, user) {
  return {
    read: () => doc.text,
    delete() {
      if (user.role !== 'admin') throw new Error('Доступ запрещён');
      doc.deleted = true;
    },
  };
}

// 2. Виртуальный прокси
function createLazyData(loader) {
  let data = null;
  return {
    async getData() {
      if (!data) data = await loader();
      return data;
    },
  };
}

// 3. Кеширующий Proxy
function cacheProxy(obj) {
  const cache = new Map();
  return new Proxy(obj, {
    get(target, prop, receiver) {
      if (cache.has(prop)) return cache.get(prop);
      const val = Reflect.get(target, prop, receiver);
      cache.set(prop, val);
      return val;
    },
  });
}

// 4. Сетевой прокси
const apiProxy = {
  async get(url) {
    console.log('Запрос:', url);
    return fetch(url).then((r) => r.json());
  },
};
```

</details>

---

## 9. Command (Команда)

**Что это:** инкапсулирует запрос (действие) в виде объекта со методом `execute()` (и опционально `undo()`). Позволяет ставить команды в очередь, логировать и отменять.

**Когда применять:** редакторы текста (Undo/Redo), горячие клавиши, очереди задач, чат-боты.

```js
class UpdateTextCommand {
  constructor(editor, newText) {
    this.editor = editor;
    this.newText = newText;
    this.prevText = editor.text;
  }
  execute() { this.editor.text = this.newText; }
  undo() { this.editor.text = this.prevText; }
}
```

**Плюсы:** отвязка отправителя команды от её исполнителя, поддержка отмены/повтора, макрокоманды.
**Минусы:** много мелких классов/объектов для простых действий (в JS часто заменяется функциями).

**Как спрашивают на собеседовании:**
- Как реализовать `Undo/Redo` в приложении с помощью Command?
- Почему в функциональном JS команду часто представляют просто функцией `() => void`?

### Задачи по паттерну Command
1. **Пульт управления:** создайте `RemoteControl` с методом `press(command)`, вызывающим `command.execute()`.
2. **Undo/Redo для счётчика:** реализуйте команды `IncrementCommand` и `DecrementCommand` со стеками истории и отмены.
3. **Макрокоманда:** создайте `MacroCommand`, которая выполняет массив команд по очереди.
4. **Команда как функция:** перепишите задачу 2 без классов, используя функции `{ execute, undo }`.

<details>
<summary>✅ Краткие решения задач (Command)</summary>

```js
// 1. Пульт
class RemoteControl {
  press(command) { command.execute(); }
}

// 2 & 3. История с Undo/Redo и макрокоманда
class CommandHistory {
  #undoStack = [];
  #redoStack = [];
  run(command) {
    command.execute();
    this.#undoStack.push(command);
    this.#redoStack = [];
  }
  undo() {
    const cmd = this.#undoStack.pop();
    if (cmd) { cmd.undo(); this.#redoStack.push(cmd); }
  }
  redo() {
    const cmd = this.#redoStack.pop();
    if (cmd) { cmd.execute(); this.#undoStack.push(cmd); }
  }
}

function createMacroCommand(commands) {
  return {
    execute: () => commands.forEach((c) => c.execute()),
    undo: () => [...commands].reverse().forEach((c) => c.undo()),
  };
}

// 4. Команда-счётчик на функциях
function createCounterCommand(counter, delta) {
  return {
    execute: () => { counter.value += delta; },
    undo: () => { counter.value -= delta; },
  };
}
```

</details>

---

## 10. Iterator (Итератор)

**Что это:** предоставляет способ последовательно обходить элементы коллекции, не раскрывая её внутреннюю структуру (массив, дерево, граф, ленивая последовательность).

**Когда применять:** обход сложных структур данных, ленивая загрузка элементов, единый интерфейс перебора. В JS — встроенный протокол `[Symbol.iterator]` (см. [Тему 9](../05-browser-performance/iterators-generators.md)).

```js
class NumberCollection {
  constructor(items) { this.items = items; }

  [Symbol.iterator]() {
    let index = 0;
    return {
      next: () => index < this.items.length
        ? { value: this.items[index++], done: false }
        : { value: undefined, done: true },
    };
  }
}
```

**Плюсы:** единый способ обхода разных коллекций, скрытие структуры, ленивость.
**Минусы:** накладные расходы на создание объекта итератора для простых массивов.

**Как спрашивают на собеседовании:**
- Как устроен протокол итерации в JS?
- Чем `for...of` отличается от `for...in`? *(`for...of` использует итератор по значениям, `for...in` перебирает перечисляемые ключи по цепочке прототипов).*

### Задачи по паттерну Iterator
1. **Обход дерева:** напишите итератор для бинарного дерева поиска (in-order: слева → корень → справа).
2. **Фильтрующий итератор:** создайте класс `FilterIterator`, который принимает итератор и предикат и выдаёт только подходящие элементы.
3. **Бесконечный итератор:** реализуйте класс `RangeIterator(from, step)` без конца.
4. **Итератор по страницам:** создайте объект с `[Symbol.iterator]`, который синхронно перебирает заранее загруженные страницы данных.

<details>
<summary>✅ Краткие решения задач (Iterator)</summary>

```js
// 1. In-order обход дерева генератором
function* inOrder(node) {
  if (!node) return;
  yield* inOrder(node.left);
  yield node.value;
  yield* inOrder(node.right);
}

// 2. Фильтрующий итератор
function* filterIterator(iterable, predicate) {
  for (const item of iterable) {
    if (predicate(item)) yield item;
  }
}

// 3. Бесконечный RangeIterator
class RangeIterator {
  constructor(from = 0, step = 1) { this.current = from; this.step = step; }
  [Symbol.iterator]() { return this; }
  next() {
    const value = this.current;
    this.current += this.step;
    return { value, done: false };
  }
}

// 4. Итератор по страницам
function pagesIterator(pages) {
  return {
    *[Symbol.iterator]() {
      for (const page of pages) yield* page;
    },
  };
}
```

</details>

---

## 11. Mediator (Посредник)

**Что это:** центральный объект, который управляет взаимодействием между компонентами. Компоненты общаются **только** с посредником, а не друг с другом напрямую.

**Когда применять:** сложные UI-формы (поля взаимозависимы: страна → город → индекс), чат, координация виджетов на дашборде.

```js
class CheckoutMediator {
  constructor() {
    this.country = null;
    this.city = null;
  }

  onCountryChange(country, cityField) {
    this.country = country;
    cityField.reset(); // Посредник сам знает, какие поля сбросить
    cityField.loadCities(country);
  }
}
```

**Плюсы:** уменьшает количество связей между компонентами (с `N²` до `N`), централизует бизнес-правила.
**Минусы:** сам посредник может разрастись в «божественный объект» (God Object), который знает обо всём.

**Как спрашивают на собеседовании:**
- Чем Mediator отличается от Pub/Sub? *(Mediator управляет логикой взаимодействия и содержит правила, Pub/Sub просто маршрутизирует сообщения без логики).*
- Является ли Redux Mediator? *(Отчасти: компоненты диспатчат экшены в единый store, а store координирует изменение состояния).*

### Задачи по паттерну Mediator
1. **Форма адреса:** реализуйте посредника, который при смене страны сбрасывает город и индекс, а при смене города обновляет индекс.
2. **Чат-комната:** создайте `ChatRoom` (Mediator), через который пользователи отправляют сообщения друг другу, не зная списка участников.
3. **Дашборд виджетов:** координируйте виджет фильтра и два графика через общий посредник.
4. **Посредник для модалок:** реализуйте менеджер модальных окон, гарантирующий, что одновременно открыта только одна модалка.

<details>
<summary>✅ Краткие решения задач (Mediator)</summary>

```js
// 1. Форма адреса
class AddressMediator {
  constructor(countrySelect, citySelect, zipInput) {
    countrySelect.onChange = (country) => {
      citySelect.reset();
      zipInput.value = '';
      citySelect.load(country);
    };
    citySelect.onChange = (city) => {
      zipInput.value = city ? '101000' : '';
    };
  }
}

// 2. Чат-комната
class ChatRoom {
  #users = new Set();
  join(user) { this.#users.add(user); user.room = this; }
  send(message, sender) {
    for (const u of this.#users) {
      if (u !== sender) u.receive(message, sender.name);
    }
  }
}

// 3. Дашборд
class DashboardMediator {
  constructor(filter, chart1, chart2) {
    filter.onFilter = (criteria) => {
      chart1.update(criteria);
      chart2.update(criteria);
    };
  }
}

// 4. Менеджер модалок
class ModalManager {
  #active = null;
  open(modal) {
    this.#active?.close();
    this.#active = modal;
    modal.open();
  }
}
```

</details>

---

## Сводная таблица: как не перепутать паттерны на собеседовании

| Паттерн | Главная цель | Ключевое слово |
| :--- | :--- | :--- |
| **Module** | Скрыть реализацию и состояние | Инкапсуляция |
| **Singleton** | Один экземпляр на приложение | Единственный |
| **Factory** | Создать нужный объект по параметру | Создание |
| **Observer** | Уведомить подписчиков об изменении Subject | Подписка на объект |
| **Pub/Sub** | Обмен событиями через шину без знания друг о друге | Каналы/события |
| **Strategy** | Выбрать алгоритм во время выполнения | Взаимозаменяемые алгоритмы |
| **Decorator** | Добавить поведение обёрткой | Обёртка |
| **Proxy** | Контролировать доступ к объекту | Посредник-дублёр |
| **Command** | Инкапсулировать действие для Undo/Redo/очереди | Действие |
| **Iterator** | Обходить коллекцию без знания её структуры | Перебор |
| **Mediator** | Централизовать сложное взаимодействие компонентов | Координатор |

---

[← Часть 4. Юзкейсы](../08-use-cases/README.md) | [К содержанию](../README.md) | [Общий трекер](../tracker.md) | [Часть 6. React →](../10-react/README.md)
