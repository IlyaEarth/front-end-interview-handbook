# 03. Асинхронность и Promise

**Файлы репозитория:** `getPromiseAll.ts`, `getPromiseAllSettled.ts`, `getPromiseAny.ts`, `runWithLimit.ts`, `createRequestCache.ts`, `fetchData.ts`, `MY/retry.ts`, `MY/promise.ts`, `MY/promises.ts`, `firstStep/tasks1.ts` (задача 3), `firstStep/tasks2.ts` (задачи 3–4), `firstStep/tasks3.ts` (задача 2), `firstStep/tasks4.ts` (задача 2), `firstStep/tasks5.ts` (задача 7), `firstStep/tasks9.ts` (задача 1), `twoStep/task3.ts`.

Асинхронность — самый важный практический раздел для фронтендера. От полифиллов `Promise.all` до отмены устаревших HTTP-запросов через `AbortController`.

---

## 1. Состояния промиса и цепочки `.then / .catch`

Промис находится в одном из трёх состояний: `pending` → `fulfilled` (успех) или `rejected` (ошибка). Переход необратим.

### Как работает обработка ошибок (`firstStep/tasks1.ts`, `firstStep/tasks4.ts`, `MY/promises.ts`)
```js
Promise.resolve(1)
  .then((x) => x + 1)                // 2
  .then((x) => { throw new Error(x); }) // бросает ошибку -> ближайший .catch
  .then((x) => console.log(x))       // ПРОПУСКАЕТСЯ
  .catch((err) => {                  // ловит ошибку
    console.log(err.message);        // '2'
    return 100;                      // возвращает ВАЛИДНОЕ значение!
  })
  .then((x) => console.log(x))       // 100 — цепочка восстановлена!
  .catch(console.error);             // не сработает
```

**Правила, которые нужно знать наизусть:**
1. Если в `.then` возвращается обычное значение, следующий `.then` получит его в качестве аргумента.
2. Если возвращается другой промис, цепочка **ждёт** его завершения и принимает его состояние.
3. Если в `.then` выбрасывается ошибка или возвращается `rejected`-промис, управление передаётся в ближайший `.catch` (пропуская промежуточные `.then`).
4. Если `.catch` возвращает значение (не бросая новую ошибку), цепочка снова становится `fulfilled`, и выполнение идёт в следующий `.then`.

### Чем отличается `promise.then(a).then(b)` от `promise.then(a); promise.then(b)` (`firstStep/tasks1.ts`)
- **Первая запись:** `b` получит **результат выполнения `a`**, и выполнится *после* `a`.
- **Вторая запись:** оба колбэка независимо получат **исходный результат `promise`**, и `b` не будет ждать завершения `a`.

### Ловушка с синхронным `JSON.parse` (`firstStep/tasks9.ts`)
```js
function parseJson(str) {
  return new Promise((res, rej) => {
    res(JSON.parse(str)); // а где try/catch?!
  });
}
```
**Вопрос:** упадёт ли приложение при `parseJson('{bad json')`?
**Ответ:** нет! Конструктор `Promise` автоматически оборачивает выполнение функции-исполнителя (executor) в `try/catch`. Если внутри executor возникает синхронное исключение, промис автоматически переходит в `rejected` с этой ошибкой, и её поймает `.catch(console.error)`.

---

## 2. Полифиллы статических методов Promise

### 2.1. `Promise.all` (`getPromiseAll.ts`)
Возвращает массив результатов **в порядке входного массива**. При первой же ошибке сразу отклоняется (`reject`). Пустой массив → сразу `resolve([])`.

```ts
function getPromiseAll<T>(tasks: Array<T | PromiseLike<T>>): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const results: T[] = new Array(tasks.length);
    let count = 0;

    if (tasks.length === 0) {
      resolve(results);
      return;
    }

    tasks.forEach((task, index) => {
      // Promise.resolve оборачивает обычные значения и thenable-объекты в настоящий Promise
      Promise.resolve(task)
        .then((value) => {
          results[index] = value; // сохраняем по индексу, а не push!
          count++;
          if (count === tasks.length) {
            resolve(results);
          }
        })
        .catch(reject);
    });
  });
}
```
> **Замечание по исходнику `getPromiseAll.ts`:** в строке `let сount = 0;` первая буква `с` — **кириллическая** (код символа 1089). Код работает, пока вы везде используете одинаковую кириллическую `с`, но при ручном наборе латинской `count` в `.then` получится `ReferenceError`. Всегда следите за раскладкой клавиатуры!

### 2.2. `Promise.allSettled` (`getPromiseAllSettled.ts`)
Никогда не отклоняется. Дожидается завершения **всех** промисов и возвращает массив объектов `{ status: 'fulfilled', value }` или `{ status: 'rejected', reason }`.

```ts
type SettledResult<T> =
  | { status: 'fulfilled'; value: T }
  | { status: 'rejected'; reason: unknown };

function getPromiseAllSettled<T>(
  tasks: Array<T | PromiseLike<T>>
): Promise<Array<SettledResult<T>>> {
  return new Promise((resolve) => {
    const results: Array<SettledResult<T>> = new Array(tasks.length);
    let count = 0;

    if (tasks.length === 0) {
      resolve(results);
      return;
    }

    const complete = () => {
      count++;
      if (count === tasks.length) resolve(results);
    };

    tasks.forEach((task, index) => {
      Promise.resolve(task)
        .then((value) => {
          results[index] = { status: 'fulfilled', value };
        })
        .catch((reason) => {
          results[index] = { status: 'rejected', reason };
        })
        .finally(complete); // вызывается и при успехе, и при ошибке
    });
  });
}
```
**Где применять:** загрузка виджетов дашборда, где часть данных некритична и страница должна отрисоваться даже при падении одного из запросов.

### 2.3. `Promise.any` (`getPromiseAny.ts`)
Возвращает результат **первого успешного** (`fulfilled`) промиса. Если **все** промисы отклонились (или массив пуст), отклоняется с ошибкой `AggregateError`, содержащей массив всех причин в `error.errors`.

```ts
function getPromiseAny<T>(tasks: Array<T | PromiseLike<T>>): Promise<T> {
  return new Promise((resolve, reject) => {
    const errors: unknown[] = new Array(tasks.length);
    let rejectedCount = 0;

    if (tasks.length === 0) {
      reject(new AggregateError([], 'All promises were rejected'));
      return;
    }

    tasks.forEach((task, index) => {
      Promise.resolve(task)
        .then(resolve) // повторные вызовы resolve после первого игнорируются самим Promise
        .catch((error) => {
          errors[index] = error; // сохраняем по индексу для порядка как во входном массиве
          rejectedCount++;
          if (rejectedCount === tasks.length) {
            reject(new AggregateError(errors, 'All promises were rejected'));
          }
        });
    });
  });
}
```
**Где применять:** обращение к нескольким зеркалам CDN — берём ответ от того сервера, который ответил первым.

### Сравнительная таблица методов Promise

| Метод | Успех, когда... | Ошибка, когда... | Результат |
| :--- | :--- | :--- | :--- |
| `Promise.all` | Все fulfilled | **Хотя бы один** rejected | Массив значений |
| `Promise.allSettled` | Все завершены (любой статус) | Никогда (кроме пустого/невалидного итератора) | Массив `{status, value/reason}` |
| `Promise.any` | **Хотя бы один** fulfilled | Все rejected | Одно значение или `AggregateError` |
| `Promise.race` | Первый завершённый settled | Первый завершённый rejected | Значение/ошибка первого завершившегося |

---

## 3. Повтор запросов при ошибке (Retry)

Задача из `MY/retry.ts` и `firstStep/tasks2.ts` (`getUrl`). Нужно выполнить запрос, а при ошибке повторить его до `count` раз, прежде чем окончательно выбросить ошибку.

### Эталонная реализация через `async/await` + цикл
```ts
async function fetchWithAutoRetry<T>(
  fetcher: () => Promise<T>,
  retries: number
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fetcher();
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
}
```
**Почему цикл `for` лучше рекурсии в `catch`:**
1. В рекурсивном варианте (`firstStep/tasks2.ts`) легко забыть `return` перед рекурсивным вызовом — и промис никогда не зарезолвится с данными.
2. Цикл не растёт по стеку вызовов.
3. Легко добавить экспоненциальную задержку (exponential backoff) и jitter: `await new Promise(r => setTimeout(r, 2 ** attempt * 100))`.

---

## 4. Критичные и некритичные запросы (`firstStep/tasks3.ts`, `MY/tasks3.ts`)

**Условие:** получить токен (`getAuth` — критично), затем параллельно запросить данные пользователя, заказ и промо (некритично). Если критичный запрос упал — вернуть ошибку. Если упал некритичный — вернуть остальные данные без него.

```ts
async function getData() {
  // 1. Критичный запрос — ошибка автоматически прервёт выполнение функции
  const { token } = await getAuth();

  // 2. Некритичные запросы запускаем ПАРАЛЛЕЛЬНО
  const [userRes, promoRes] = await Promise.allSettled([
    getUser(token),
    getPromo(token),
  ]);

  const userId = userRes.status === 'fulfilled' ? userRes.value : undefined;
  const promo = promoRes.status === 'fulfilled' ? promoRes.value : undefined;

  // Заказ зависит от userId — запрашиваем только если пользователь получен
  let order;
  if (userId) {
    try {
      order = await getOrder(token, userId);
    } catch {
      order = undefined; // некритичная ошибка
    }
  }

  return { token, userId, order, promo };
}
```
**Что здесь оценивает интервьюер:** вы не стали делать последовательные `await` для независимых запросов (`getUser`, `getPromo`), а использовали `Promise.allSettled` для экономии времени и устойчивости к частичным сбоям.

---

## 5. Ограничение параллелизма (Concurrency Limiter)

Дан массив из 20 URL и лимит `limit = 2`. Нужно выполнять не более 2 запросов одновременно, сохраняя порядок результатов и запуская следующий запрос **сразу**, как только освободился любой слот (а не дожидаясь всей пачки).

### Эталон: пул воркеров (`runWithLimit.ts`)
```ts
async function runWithLimit<T>(
  tasks: Array<() => Promise<T>>,
  limit = 2
): Promise<T[]> {
  const results: T[] = new Array(tasks.length);
  let index = 0;

  async function worker() {
    while (index < tasks.length) {
      const current = index++; // синхронный инкремент до await — гонки нет!

      const result = await tasks[current]();
      results[current] = result;
    }
  }

  const workers = Array.from(
    { length: Math.min(limit, tasks.length) },
    () => worker()
  );

  await Promise.all(workers);
  return results;
}
```
**Как это работает:**
- Запускается `min(limit, tasks.length)` воркеров.
- Каждый воркер синхронно забирает очередной `index` (`index++` атомарен в однопоточном JS до `await`) и ждёт свой промис.
- Как только быстрый воркер завершил запрос, он тут же берёт следующий `index`, не дожидаясь медленного соседа.

> **В чём ошибка батч-подхода (`batchRequest` в `twoStep/task3.ts`)?**
> Если разбить URL на группы по 2 и делать `await Promise.all(batch)`, то при завершении одного быстрого запроса из пачки слот простаивает, пока не завершится медленный запрос этой же пачки. Требование «как только любой завершился — сразу следующий» не выполняется.

**С мемоизацией (бонус из `twoStep/task3.ts`):** перед постановкой в очередь проверяем `Map<url, Promise>`, чтобы одинаковые URL не запрашивались дважды (объединяем с `createRequestCache`).

---

## 6. Дедупликация и кеширование запросов (`createRequestCache.ts`)

Задача: не отправлять повторный запрос, если данные уже в кеше **или** запрос с таким ключом прямо сейчас находится в процессе выполнения (`pending`).

```ts
function createRequestCache<K, V>(loader: (key: K) => Promise<V>) {
  const values = new Map<K, V>();          // завершённые результаты
  const pending = new Map<K, Promise<V>>(); // активные запросы

  return (key: K): Promise<V> => {
    if (values.has(key)) {
      return Promise.resolve(values.get(key)!);
    }

    const existing = pending.get(key);
    if (existing) {
      return existing; // переиспользуем летящий промис
    }

    const promise = loader(key)
      .then((value) => {
        values.set(key, value);
        pending.delete(key);
        return value;
      })
      .catch((error) => {
        pending.delete(key); // при ошибке НЕ кешируем, даём шанс повторить
        throw error;
      });

    pending.set(key, promise);
    return promise;
  };
}
```
**Что спросит интервьюер:** «Чем эта утилита отличается от `memoizeAsync` из главы 2?» — Здесь есть **инвалидация по ключу**, раздельные хранилища для готовых данных и летящих промисов, а также возможность добавить метод `invalidate(key)` для сброса кеша после мутаций (POST/PUT).

---

## 7. Отмена запроса и Race Condition (`fetchData.ts`)

**Проблема:** пользователь быстро вводит `1`, затем `2`. Запрос для `1` может завершиться *позже* запроса для `2`, перезаписав свежие данные старыми.

**Решение:** при новом вызове отменять предыдущий запрос через `AbortController`.

```ts
let controller: AbortController | null = null;

async function fetchData(id: string) {
  controller?.abort(); // отменяем предыдущий активный запрос

  const currentController = new AbortController();
  controller = currentController;

  try {
    const response = await fetch(`/api/${id}`, {
      signal: currentController.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return null; // отмена — штатная ситуация, не логируем как ошибку
    }
    throw error;
  } finally {
    // Очищаем ссылку, только если она всё ещё указывает на НАШ контроллер,
    // иначе старый запрос затрёт контроллер нового запроса!
    if (controller === currentController) {
      controller = null;
    }
  }
}
```
**Ключевая деталь:** проверка `if (controller === currentController)` в `finally` обязательна — без неё завершение старого (отменённого) запроса могло бы обнулить `controller` уже нового запроса.

---

## Вопросы на самопроверку

<details>
<summary>Чем <code>Promise.all</code> отличается от <code>Promise.allSettled</code> при ошибке в одном из промисов?</summary>

`Promise.all` немедленно отклоняется с ошибкой первого упавшего промиса (остальные продолжают выполняться в фоне, но их результаты игнорируются). `Promise.allSettled` ждёт завершения всех промисов и возвращает массив объектов с их статусами и значениями/ошибками.

</details>

<details>
<summary>Что такое <code>AggregateError</code> и где он используется?</summary>

Встроенный класс ошибки, содержащий массив ошибок в свойстве `.errors`. Используется в `Promise.any`, когда все входные промисы завершились с ошибкой.

</details>

<details>
<summary>Почему в <code>runWithLimit</code> не возникает race condition при <code>const current = index++</code> внутри асинхронных воркеров?</summary>

Потому что до первого `await` код воркера выполняется синхронно и атомарно в рамках одного потока JS. Воркер увеличивает `index` и сохраняет значение в `current` ещё до того, как управление передастся другому воркеру.

</details>

<details>
<summary>Что произойдёт, если не удалять ключ из <code>pending</code> при ошибке в <code>createRequestCache</code>?</summary>

В `pending` навсегда останется отклонённый промис. Все последующие вызовы с этим ключом будут получать ту же ошибку из кеша и никогда не смогут повторить запрос, даже если сервер восстановился.

</details>

---

[← 02. Паттерны работы с функциями](../02-functions-patterns/README.md) | [Содержание](../README.md) | [Далее: 04. Алгоритмы и структуры данных →](../04-algorithms/README.md)
