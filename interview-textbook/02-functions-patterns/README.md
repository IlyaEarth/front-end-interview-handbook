# 02. Паттерны работы с функциями

**Файлы репозитория:** `debounce.ts`, `throttle.ts`, `MY/debounce.ts`, `MY/throttle.ts`, `MY/memo.ts`, `MY/f.ts`, `firstStep/tasks1.ts` (задача 4), `firstStep/tasks7.ts` (задача 2), `test.ts` (`spy`, `sum`, `curry`, `debounce`, `throttle`).

Задачи «напиши debounce / throttle / memoize» — обязательная классика собеседований. На них проверяют замыкания, работу с `this` и аргументами, таймеры и умение обрабатывать граничные случаи.

---

## 1. Debounce (Дебаунс)

**Суть:** функция выполняется **только после того, как прошло `delay` мс с момента последнего вызова**. Все промежуточные вызовы сбрасывают таймер.

**Где применяется:** поиск по мере ввода в строку поиска (запрос уходит, когда пользователь перестал печатать).

### Базовая реализация (`MY/debounce.ts`)
```ts
function debounce<T extends (...args: any[]) => void>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;

  return function (this: ThisParameterType<T>, ...args: Parameters<T>) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}
```
- **Почему стрелочная функция внутри `setTimeout`:** она наследует `this` и `args` из внешней функции `wrapper`, поэтому контекст и аргументы последнего вызова корректно передаются в `fn`.
- **Сложность:** O(1) по памяти (храним один таймер и последние аргументы).

### Продвинутая реализация с `leading` и `trailing` (`debounce.ts`)
В корневом файле `debounce.ts` реализованы три режима:
1. **`{ leading: false, trailing: true }` (по умолчанию)** — выполнение в конце серии вызовов (поиск).
2. **`{ leading: true, trailing: false }`** — выполнение сразу при первом вызове, защита от двойного клика по кнопке Submit. Повторные вызовы в течение `delay` игнорируются.
3. **`{ leading: true, trailing: true }`** — выполнение сразу на первом вызове + финальное выполнение через `delay` после последнего вызова.

```ts
interface DebounceOptions {
  leading?: boolean;
  trailing?: boolean;
}

function debounce<T extends (...args: any[]) => void>(
  fn: T,
  delay = 300,
  options: DebounceOptions = {}
) {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  const { leading = false, trailing = true } = options;

  return function (this: ThisParameterType<T>, ...args: Parameters<T>) {
    const shouldCallLeading = leading && timeoutId === null;

    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }

    if (shouldCallLeading) {
      fn.apply(this, args);
    }

    timeoutId = setTimeout(() => {
      timeoutId = null;
      if (trailing) {
        fn.apply(this, args);
      }
    }, delay);
  };
}
```
> **Вопрос интервьюера:** «Если включить `leading: true, trailing: true`, не вызовется ли функция дважды при одиночном клике?»
> В реализации выше — да: сразу (`leading`) и через `delay` (`trailing`). Если нужно избежать двойного вызова при одиночном событии, добавляют флаг `isInvoked` (как в Lodash), чтобы `trailing` срабатывал, только если после `leading` были новые вызовы. Обязательно уточните это требование у интервьюера!

---

## 2. Throttle (Троттлинг)

**Суть:** функция выполняется **не чаще одного раза в `delay` мс**, даже если её вызывают непрерывно. В отличие от debounce, гарантирует регулярное выполнение во время активности.

**Где применяется:** обработчики `scroll`, `resize`, `mousemove`, отслеживание прогресса.

### Простейший вариант (только `leading`, как в `MY/throttle.ts`)
```ts
function throttleSimple<T extends (...args: any[]) => void>(fn: T, delay: number) {
  let isWaiting = false;

  return function (this: ThisParameterType<T>, ...args: Parameters<T>) {
    if (isWaiting) return;
    fn.apply(this, args);
    isWaiting = true;
    setTimeout(() => {
      isWaiting = false;
    }, delay);
  };
}
```

### Полный вариант с `leading` и `trailing` (`throttle.ts`)
```ts
interface ThrottleOptions {
  leading?: boolean;
  trailing?: boolean;
}

function throttle<T extends (...args: any[]) => void>(
  fn: T,
  delay = 300,
  options: ThrottleOptions = {}
) {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: Parameters<T> | null = null;
  let lastThis: ThisParameterType<T> | null = null;
  const { leading = true, trailing = true } = options;

  const timeoutHandler = () => {
    timeoutId = null;
    if (trailing && lastArgs) {
      fn.apply(lastThis!, lastArgs);
      lastArgs = null;
      lastThis = null;
      timeoutId = setTimeout(timeoutHandler, delay);
    } else {
      lastArgs = null;
      lastThis = null;
    }
  };

  return function (this: ThisParameterType<T>, ...args: Parameters<T>) {
    if (timeoutId === null) {
      if (leading) {
        fn.apply(this, args);
      } else if (trailing) {
        lastArgs = args;
        lastThis = this;
      }
      timeoutId = setTimeout(timeoutHandler, delay);
      return;
    }

    if (trailing) {
      lastArgs = args;
      lastThis = this;
    }
  };
}
```

### Сравнение Debounce и Throttle

| Характеристика | Debounce | Throttle |
| :--- | :--- | :--- |
| **Когда срабатывает** | После паузы в вызовах | Регулярно, не чаще `1 / delay` |
| **При непрерывном скролле 2 сек** | 0 вызовов во время скролла, 1 вызов в конце | ~4–6 вызовов через равные интервалы |
| **Ключевые переменные** | `timeoutId` (очищается при каждом вызове) | Флаг/таймер блокировки + `lastArgs` для `trailing` |

---

## 3. Мемоизация (Memoization) и TTL-кеш

**Суть:** сохранение результата функции по ключу аргументов, чтобы при повторном вызове с теми же аргументами не пересчитывать значение.

### 3.1. Классическая мемоизация (`MY/memo.ts`)
```ts
export function memoize<T extends (...args: any[]) => any>(fn: T) {
  const cache = new Map<string, ReturnType<T>>();

  return (...args: Parameters<T>): ReturnType<T> => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key)!;
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
}
```
**Ограничения `JSON.stringify(args)` (частый вопрос):**
- Объекты с разным порядком ключей (`{a:1, b:2}` vs `{b:2, a:1}`) дадут разные ключи.
- Функции и `undefined` внутри массива превращаются в `null`.
- Циклические ссылки вызывают ошибку.
- **Альтернатива:** использовать треевидный `Map` (trie) по ссылкам аргументов или `WeakMap` для объектов.

### 3.2. Мемоизация асинхронной функции с TTL (`MY/f.ts` и `firstStep/tasks1.ts`)
Задача: функция возвращает `Promise`, результат нужно кешировать на `time` миллисекунд, а при ошибке — сбрасывать кеш, чтобы можно было повторить запрос.

**Правильная эталонная реализация:**
```ts
function memoizeAsync<T>(fn: () => Promise<T>, ttl: number) {
  let cachedPromise: Promise<T> | null = null;
  let expiresAt = 0;

  return function (): Promise<T> {
    const now = Date.now();

    // Кеш валиден, пока промис существует и срок жизни не истёк
    if (cachedPromise && now < expiresAt) {
      return cachedPromise;
    }

    // Блокируем повторные вызовы, пока запрос в полёте (защита от race condition)
    expiresAt = Infinity;

    // Оборачиваем вызов в async-функцию: если fn бросит исключение синхронно
    // (до возврата промиса), оно станет rejected-промисом, и обработчики
    // .then гарантированно выполнятся. Иначе кеш остался бы испорченным:
    // expiresAt === Infinity, а cachedPromise — старое значение.
    const promise: Promise<T> = (async () => fn())().then(
      (value) => {
        // Проверка принадлежности: обновляем состояние только если этот
        // промис всё ещё актуален (защита от гонки при сбросе)
        if (cachedPromise === promise) {
          expiresAt = Date.now() + ttl;
        }
        return value;
      },
      (error) => {
        if (cachedPromise === promise) {
          cachedPromise = null;
          expiresAt = 0;
        }
        throw error;
      }
    );

    cachedPromise = promise;
    return promise;
  };
}
```
**Ключевые моменты для объяснения:**
1. Мы кешируем **сам `Promise`**, а не только итоговое значение. Пока запрос в полёте (`expiresAt = Infinity`), параллельные вызовы получают один и тот же промис — дублей запросов нет, а TTL отсчитывается от получения значения, а не от старта запроса.
2. Обёртка `(async () => fn())()` решает проблему **синхронного исключения**: если `fn` бросит ошибку до возврата промиса (возможно в JS-варианте без `async`), обработчики `.then` не выполнились бы, и кеш остался бы в сломанном состоянии — `expiresAt === Infinity`, а `cachedPromise` сохранил бы прежнее значение. Async-обёртка превращает такой бросок в rejected-промис, и состояние гарантированно очищается. Сама `fn` при этом вызывается немедленно.
3. Проверка `cachedPromise === promise` в обработчиках — защита от гонки при сбросе: если этот запрос уже устарел и актуален другой, обработчик не тронет чужое состояние.
4. При ошибке кеш очищается (`cachedPromise = null`), иначе навсегда закешировался бы `rejected`-промис, и повторить запрос стало бы невозможно.

---

## 4. Каррирование (Currying) и частичное применение

**Каррирование** — преобразование функции от `N` аргументов в цепочку функций от одного аргумента: `f(a, b, c)` → `f(a)(b)(c)`.

### Реализация из `test.ts`
```ts
function curry<T extends (...args: any[]) => any>(fn: T) {
  return function curried(this: unknown, ...args: unknown[]): any {
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    }
    return function (this: unknown, ...nextArgs: unknown[]) {
      return curried.apply(this, [...args, ...nextArgs]);
    };
  };
}
```
- **`fn.length`** — количество параметров функции, объявленных до первого параметра со значением по умолчанию или rest-оператора (`...args`).
- **Чем curry отличается от `bind` / partial:** `bind` сразу фиксирует часть аргументов и возвращает функцию, которую можно вызвать с оставшимися аргументами за один раз (`bound(3, 4)`). `curry` позволяет дробить вызов на любые порции (`curried(1)(2)(3)` или `curried(1, 2)(3)`).

---

## 5. Декораторы и обёртки: `spy`, `sum`, `callLimit`

### 5.1. Шпион `spy` (`test.ts`)
Запоминает все аргументы вызовов в массиве `calls`:
```ts
function spy<T extends (...args: any[]) => any>(fn: T) {
  function wrapper(this: ThisParameterType<T>, ...args: Parameters<T>) {
    wrapper.calls.push(args);
    return fn.apply(this, args);
  }
  wrapper.calls = [] as Parameters<T>[];
  return wrapper;
}
```
**Зачем спрашивают:** проверяют, что вы не забудете пробросить `this` и вернуть результат `fn`, а также сохраните массив `calls` именно на возвращаемой обёртке.

### 5.2. Сумма текущего и предыдущего аргумента (`test.ts`)
```ts
function sum(value: number) {
  let saved = value;
  return function next(arg: number): typeof next {
    const current = saved + arg;
    saved = arg;
    console.log(current);
    return next;
  };
}
sum(1)(2)(3)(7); // выведет 1 (или сразу 3), 3, 5, 10
```
*(В исходнике `sum(1)` сразу печатает `1`, затем `3`, `5`, `10` — уточните формат вывода первого числа).*

### 5.3. Ограничение числа вызовов `callLimit` (`firstStep/tasks7.ts`)
Функция вызывается максимум `count` раз, после чего срабатывает `callback`, а метод `.reset()` сбрасывает счётчик:
```ts
function callLimit<T extends (...args: any[]) => void>(
  fn: T,
  count: number,
  onFinish?: () => void
) {
  let remaining = count;

  function wrapper(this: ThisParameterType<T>, ...args: Parameters<T>) {
    if (remaining <= 0) return;

    remaining--;
    fn.apply(this, args);

    if (remaining === 0 && typeof onFinish === 'function') {
      onFinish();
    }
  }

  wrapper.reset = () => {
    remaining = count;
  };

  return wrapper;
}
```

---

## Вопросы на самопроверку

<details>
<summary>Как сделать debounce, который срабатывает сразу при первом вызове (например, для кнопки «Отправить»)?</summary>

Передать опцию `{ leading: true, trailing: false }`: проверять, что активного таймера нет (`timeoutId === null`), вызывать функцию синхронно и запускать таймер блокировки на `delay` мс. Повторные клики до истечения таймера будут проигнорированы.

</details>

<details>
<summary>Что хранить в кеше асинхронной функции с TTL: результат или промис? Почему?</summary>

Промис. Если закешировать только результат в `.then`, то два параллельных вызова, сделанных до завершения первого запроса, оба увидят пустой кеш и отправят два одинаковых HTTP-запроса (race condition). Кеширование промиса решает эту проблему.

</details>

<details>
<summary>Как работает <code>func.length</code> в каррировании и в чём его подвох?</summary>

Свойство `length` возвращает число формальных параметров до первого параметра со значением по умолчанию или rest-параметра. Для `function f(a, b = 1, ...rest)` `f.length === 1`. Поэтому для функций с дефолтными параметрами каррирование по `fn.length` может сработать раньше времени.

</details>

---

[← 01. Ядро JavaScript](../01-js-core/README.md) | [Содержание](../README.md) | [Далее: 03. Асинхронность и Promise →](../03-async-promises/README.md)
