# 05. Браузер, производительность и ES-next

**Файлы репозитория:** `processAll.ts`, `createRange.ts`, `example.ts`, `firstStep/tasks8.ts` (задача 1).

Этот раздел отличает фронтенд-разработчика от просто «знающего JS»: работа с DOM, отзывчивость интерфейса (60 FPS), протоколы итерации и типизация.

---

## 1. События DOM и делегирование (`firstStep/tasks8.ts`)

**Задача:** при клике на любой `<div>` внутри `#root` выводить его `id`.

```html
<div id="root">
  root
  <div id="id2">
    id2
    <div id="id3">id3</div>
  </div>
</div>
```

### Решение «в лоб» (как в исходнике)
```js
document.querySelectorAll('div').forEach((div) => {
  div.addEventListener('click', (e) => {
    e.stopPropagation();
    console.log(e.target.id);
  });
});
```
**Минусы:**
1. Вешается `N` обработчиков на каждый элемент (память).
2. Если динамически добавить новый `<div>`, у него не будет обработчика.
3. Нужен `e.stopPropagation()`, чтобы не сработали обработчики родительских `div`.

### Правильное решение: делегирование событий
События всплывают (`bubble`) от целевого элемента вверх к предкам. Вешаем **один** обработчик на общего родителя `#root`:
```js
const root = document.getElementById('root');

root.addEventListener('click', (event) => {
  const div = event.target.closest('div');

  // Проверяем, что клик был внутри root (на случай вложенных вызовов)
  if (div && root.contains(div)) {
    console.log(div.id);
  }
});
```
- **`event.target`** — элемент, по которому реально кликнули.
- **`event.currentTarget`** — элемент, на котором висит обработчик (`root`).
- **`Element.closest('div')`** — ищет ближайший `div` среди самого элемента и его предков.
- **Сложность:** `O(1)` обработчиков независимо от числа `div`, работает для динамически добавленных элементов.

---

## 2. Дробление долгих задач (`processAll.ts`)

**Проблема:** браузер отрисовывает кадр примерно каждые **16.6 мс** (при 60 Гц). Если синхронный цикл обрабатывает 10 000 элементов за 200 мс, главный поток заблокирован — страница «фризит», не реагирует на клики и скролл.

**Решение (`processAll.ts`):** обрабатывать массив порциями (chunks) с ограничением по времени (`timeBudget = 8` мс), а между порциями отдавать управление Event Loop через `setTimeout(..., 0)` (или `scheduler.yield()` в современных браузерах).

```ts
function processAll<T>(
  items: T[],
  processor: (item: T, index: number) => void,
  timeBudget = 8 // мс на один чанк; 8 мс оставляет запас до 16.6 мс на рендер
): Promise<void> {
  return new Promise((resolve, reject) => {
    let index = 0;

    function runChunk() {
      const startTime = performance.now();

      try {
        while (
          index < items.length &&
          performance.now() - startTime < timeBudget
        ) {
          processor(items[index], index);
          index++;
        }
      } catch (error) {
        reject(error);
        return;
      }

      if (index < items.length) {
        // Отдаём поток браузеру для отрисовки кадра и обработки событий
        setTimeout(runChunk, 0);
      } else {
        resolve();
      }
    }

    runChunk();
  });
}
```

**Вопросы интервьюера на понимание:**
1. **«Почему `8` мс, а не `16`?»** — Кадр длится ~16.6 мс, но помимо нашего цикла браузеру нужно время на style recalculation, layout, paint и обработку других задач.
2. **«Почему `performance.now()`, а не `Date.now()`?»** — `performance.now()` имеет микросекундную точность (дробная часть миллисекунды) и монотонен (не зависит от перевода системных часов пользователем).
3. **«Чем `setTimeout` отличается от `requestAnimationFrame` здесь?»** — `requestAnimationFrame` вызывается *перед* отрисовкой кадра; для фоновой обработки данных лучше `setTimeout` / `MessageChannel` / `scheduler.postTask`, чтобы не конкурировать с рендером.

---

## 3. Итераторы и генераторы (`createRange.ts`)

Любой объект, реализующий метод `[Symbol.iterator]`, можно перебирать в `for...of`, а также использовать с оператором spread (`[...range]`), деструктуризацией и `Promise.all`.

### 3.1. Кастомный итератор через `Symbol.iterator` (`createRange.ts`)
```ts
function createRange(from: number, to: number): Iterable<number> {
  return {
    [Symbol.iterator](): Iterator<number> {
      let current = from;

      return {
        next(): IteratorResult<number> {
          if (current <= to) {
            return { value: current++, done: false };
          }
          return { value: undefined, done: true };
        },
      };
    },
  };
}

// [...createRange(1, 4)] -> [1, 2, 3, 4]
```
**Зачем возвращать именно объект с `next()`?** Контракт протокола итерации: каждый вызов `next()` возвращает `{ value, done }`. Когда `done: true`, цикл `for...of` завершается.

### 3.2. Генератор — синтаксический сахар (`createRange.ts`)
```ts
function* createRange2(from: number, to: number): Generator<number, void, unknown> {
  for (let current = from; current <= to; current++) {
    yield current;
  }
}
```
**Что происходит под капотом:**
- Вызов `createRange2(1, 3)` **не выполняет тело функции**, а возвращает объект-генератор (который является и `Iterable`, и `Iterator`).
- При первом вызове `.next()` выполнение начинается до первого `yield`, возвращается `{ value: 1, done: false }`, и выполнение **приостанавливается**.
- При следующем `.next()` выполнение возобновляется с места остановки.

**Три типа параметров `Generator<Yield, Return, Next>`:**
1. `number` — тип значения, которое отдаёт `yield`.
2. `void` — тип значения при завершении (`return`).
3. `unknown` — тип значения, которое можно передать *внутрь* генератора через `gen.next(value)`.

---

## 4. TypeScript на собеседовании (`example.ts`, все `.ts` файлы)

Даже если вакансия на чистом JS, в кодовой базе почти все задачи написаны на TypeScript. Минимум, который стоит показать:

### 4.1. Пользовательские type guards (`example.ts`)
```ts
function isNonNullObject(value: unknown): value is Record<PropertyKey, unknown> {
  return value !== null && typeof value === 'object';
}
```
Конструкция `value is ...` сужает тип переменной внутри `if (isNonNullObject(data)) { ... }` без использования `as`.

### 4.2. Типизация функций с сохранением контекста и аргументов (`debounce.ts`, `throttle.ts`)
```ts
function debounce<T extends (...args: any[]) => void>(fn: T, delay = 300) {
  let timer: ReturnType<typeof setTimeout>;

  // Возвращаем функцию с тем же `this` и кортежем параметров Parameters<T>
  return function (this: ThisParameterType<T>, ...args: Parameters<T>) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}
```
- **`Parameters<T>`** — извлекает типы аргументов функции в виде кортежа.
- **`ThisParameterType<T>`** — извлекает тип `this` (или `unknown`, если не указан).
- **`ReturnType<typeof setTimeout>`** — кроссплатформенный тип таймера (`number` в браузере, `NodeJS.Timeout` в Node.js).

### 4.3. Обобщённые типы для асинхронных утилит (`createRequestCache.ts`, `runWithLimit.ts`)
Использование дженериков `<K, V>` и `<T>` позволяет писать переиспользуемые утилиты без потери типов:
- `runWithLimit<string>(tasks)` → возвращает `Promise<string[]>`.
- `createRequestCache<string, User>(fetchUserById)` → принимает `string`, возвращает `Promise<User>`.

---

## Вопросы на самопроверку

<details>
<summary>Что такое делегирование событий и какие два свойства события нужно различать?</summary>

Назначение одного обработчика на родительский элемент вместо обработчиков на каждом дочернем элементе, используя всплытие событий. <code>event.target</code> — элемент, на котором событие возникло; <code>event.currentTarget</code> — элемент, на котором зарегистрирован обработчик.

</details>

<details>
<summary>Зачем дробить обработку большого массива через <code>setTimeout</code> в <code>processAll</code>?</summary>

Чтобы не блокировать главный поток надолго. Между порциями браузер получает возможность обработать пользовательский ввод (клики, скролл) и отрисовать кадр, сохраняя интерфейс отзывчивым (~60 FPS).

</details>

<details>
<summary>Что вернёт вызов генераторной функции <code>createRange2(1, 3)</code>?</summary>

Объект-генератор, реализующий протоколы Iterator и Iterable. Тело функции при этом ещё не начнёт выполняться — оно запустится при первом вызове <code>.next()</code>.

</details>

---

[← 04. Алгоритмы и структуры данных](../04-algorithms/README.md) | [Содержание](../README.md) | [Далее: 06. Клиника багов →](../06-bug-clinic/README.md)
