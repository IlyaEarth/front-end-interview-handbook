# Часть 4. Юзкейсы и практические приёмы

**Кейсов:** 9 · **Формат:** проблема → причина → способы решения → сравнение → итоговая рекомендация с кодом

Эти задачи отличаются от алгоритмических: здесь нет одного «правильного ответа», как в `twoSum`. Интервьюер смотрит, понимаете ли вы контекст, краевые случаи и trade-offs реальных браузерных приложений.

---

## Кейс 1. Защита от двойного клика (второй клик не должен срабатывать)

### Проблема
Пользователь кликает по кнопке «Оплатить» дважды (или трижды, потому что интернет медленный, а кнопка не показывает загрузку). На сервер уходят два одинаковых запроса → создаётся два заказа или списываются деньги дважды.

### Почему это возникает
- Сетевой запрос асинхронен, а UI остаётся активным, пока ждёт ответа.
- Событие `click` срабатывает на каждое нажатие, и обработчик запускает новый асинхронный процесс, не проверяя, идёт ли уже предыдущий.

### Способы решения

1. **Блокировка кнопки (`disabled = true`) на время запроса.**
   Самый надёжный UI-способ: кнопка визуально неактивна, пока запрос не завершится.
2. **Флаг-блокировка в замыкании (`isLocked`).**
   Защищает логику даже если клик пришёл программно (`button.click()`) или по `Enter` на форме, минуя `disabled`.
3. **`debounce` с `leading: true, trailing: false` / `throttle`.**
   Пропускает только первый клик в серии, но **снимает блокировку по таймеру**, а не по факту завершения запроса! Если сервер отвечает 5 секунд, а `delay` — 500 мс, то на 600-й мс повторный клик снова пройдёт!
4. **`{ once: true }` в `addEventListener`.**
   Срабатывает один раз **навсегда** (пока слушатель не повесить заново). Подходит для одноразовых действий, но не для кнопки «Сохранить», которой нужно пользоваться повторно после завершения запроса.
5. **`AbortController`.**
   Отменяет предыдущий запрос при новом клике — подходит для поиска/фильтров, но **опасен для платежей**: отмена запроса на клиенте не гарантирует, что сервер не успел обработать платёж!

### Сравнение подходов

| Способ | Когда разблокируется | Защищает от программных кликов | Подходит для платежей |
| :--- | :--- | :--- | :--- |
| `button.disabled` | По завершении запроса (`finally`) | Нет (нужен дополнительный флаг) | ✅ В связке с флагом |
| Флаг `isLocked` | По завершении запроса (`finally`) | ✅ Да | ✅ Да (+ idempotency key на сервере) |
| `debounce(throttle)` | По таймеру `delay` | ✅ Да | ⚠️ Ненадёжно при долгом запросе |
| `{ once: true }` | Никогда (одноразово) | ✅ Да | ⚠️ Только для одноразовых акций |
| `AbortController` | Отменяет старый запрос | ✅ Да | ❌ Нет (гонка на сервере) |

### Итоговая рекомендация
Для мутаций (оплата, создание заказа): **флаг в замыкании + `disabled` + обязательный `finally`**, чтобы разблокировать кнопку и при ошибке сети. Плюс idempotency-ключ на сервере.

```js
function setupSubmitButton(button, onSubmit) {
  let isSubmitting = false; // Флаг в замыкании

  button.addEventListener('click', async () => {
    if (isSubmitting) return; // Игнорируем повторные клики (в т.ч. программные)

    isSubmitting = true;
    button.disabled = true;
    button.textContent = 'Отправка...';

    try {
      await onSubmit();
      button.textContent = 'Готово!';
    } catch (error) {
      console.error('Ошибка отправки:', error);
      // При ошибке разрешаем повторить попытку
      isSubmitting = false;
      button.disabled = false;
      button.textContent = 'Повторить';
    }
  });
}
```

---

## Кейс 2. Защита от повторной отправки формы

### Проблема
Пользователь заполняет форму и нажимает `Enter` дважды или кликает по кнопке submit несколько раз. Браузер отправляет форму несколько раз (или перезагружает страницу, если не отменено стандартное поведение).

### Почему это возникает
- Событие `submit` формы может быть вызвано как кликом по кнопке, так и клавишей `Enter` в любом поле ввода.
- Без `event.preventDefault()` браузер выполняет полную перезагрузку страницы.
- При медленной сети нет индикации того, что отправка уже идёт.

### Способы решения
1. **Обработка `submit` на `<form>`, а не `click` на кнопке.**
   Событие `submit` ловит и клик по кнопке, и нажатие `Enter`. Это критично для доступности!
2. **`form.requestSubmit()` вместо `form.submit()`.**
   `requestSubmit()` триггерит событие `submit` и валидацию, а `form.submit()` обходит их.
3. **Состояние `isSubmitting` на уровне формы + `aria-busy`.**
   Блокирует повторный вход в обработчик и показывает спиннер.
4. **Валидация до отправки.**
   Не блокировать кнопку навсегда, если форма невалидна — иначе пользователь не сможет исправить ошибку.

### Сравнение подходов

| Подход | Ловит `Enter` | Проходит HTML5-валидацию | Рекомендуется |
| :--- | :-: | :-: | :-: |
| Слушать `click` на кнопке | ❌ | ❌ (без ручного `checkValidity`) | Нет |
| Слушать `submit` на `<form>` + `preventDefault()` | ✅ | ✅ | ✅ Да |
| `form.submit()` из JS | ❌ (обходит `submit`-событие) | ❌ | Опасно |

### Итоговая рекомендация
Вешать обработчик на `submit` формы, вызывать `preventDefault()`, проверять флаг отправки и снимать его в `finally` (или при ошибке).

```js
function setupForm(form, submitData) {
  let isSubmitting = false;

  form.addEventListener('submit', async (event) => {
    event.preventDefault(); // Отменяем перезагрузку страницы

    if (isSubmitting) return; // Защита от повторного Enter/клика

    // Встроенная валидация полей (required, type="email" и т.д.)
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    isSubmitting = true;
    form.setAttribute('aria-busy', 'true');
    const submitBtn = form.querySelector('[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const formData = new FormData(form);
      await submitData(Object.fromEntries(formData));
      form.reset();
    } catch (error) {
      console.error('Ошибка формы:', error);
      isSubmitting = false; // Даём исправить и отправить снова
    } finally {
      form.removeAttribute('aria-busy');
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}
```

---

## Кейс 3. Отмена устаревших запросов и гонка запросов (Race Condition)

### Проблема
Пользователь вводит в поиск `react`, затем быстро стирает и вводит `vue`. Запрос для `react` ушёл первым, но сервер обработал его медленно (800 мс), а для `vue` ответил быстро (100 мс). В итоге на экране отображаются результаты для `react`, хотя в поле ввода написано `vue`!

### Почему это возникает
- Промисы не гарантируют порядок завершения — сеть непредсказуема.
- Каждый новый ввод запускает новый асинхронный обработчик, который по завершении перезаписывает общий state/DOM.

### Способы решения
1. **`AbortController` (отмена предыдущего запроса).**
   При новом запросе вызываем `controller.abort()` у предыдущего. Браузер обрывает соединение, и старый промис отклоняется с `AbortError`.
2. **Счётчик запросов / ID последнего запроса (Ignore Stale Responses).**
   Если отмена невозможна (старый API без `AbortSignal`), запоминаем `requestId`. В `.then` обновляем UI, только если `requestId === latestRequestId`.
3. **Блокировка ввода до завершения запроса.**
   Плохой UX для поиска — не рекомендуется.

### Сравнение подходов

| Подход | Экономит трафик | Требует поддержки API | Сложность |
| :--- | :-: | :-: | :-: |
| `AbortController` | ✅ Да (обрывает HTTP) | Да (Fetch/XHR) | Низкая |
| Счётчик `latestRequestId` | ❌ Нет (запросы доходят, но игнорируются) | Нет, работает с любыми промисами | Низкая |

### Итоговая рекомендация
Использовать `AbortController` + проверку `AbortError` в `catch`, чтобы не показывать ошибку при штатной отмене. В `finally` очищать ссылку на контроллер, только если она всё ещё указывает на текущий запрос.

```js
function createSearchLoader(searchApi) {
  let activeController = null;
  let requestSeq = 0;

  return async function loadResults(query) {
    // Отменяем предыдущий запрос
    activeController?.abort();

    const controller = new AbortController();
    activeController = controller;
    const currentSeq = ++requestSeq;

    try {
      const data = await searchApi(query, { signal: controller.signal });

      // Двойная защита: проверяем, что это всё ещё последний запрос
      if (currentSeq === requestSeq) {
        renderResults(data);
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        return; // Штатная отмена — не ошибка
      }
      if (currentSeq === requestSeq) {
        showError(error.message);
      }
    } finally {
      if (activeController === controller) {
        activeController = null;
      }
    }
  };
}
```

---

## Кейс 4. Поиск с задержкой при вводе (Debounce Search)

### Проблема
Поле поиска отправляет запрос на сервер при каждом нажатии клавиши. При вводе слова из 10 букв уходит 10 запросов, сервер перегружается, а UI мерцает от постоянных обновлений.

### Почему это возникает
Событие `input` срабатывает на каждое изменение значения. Без задержки каждое промежуточное состояние строки инициирует сетевой вызов.

### Способы решения
1. **`debounce` на событии `input` (trailing, 300–500 мс).**
   Запрос уходит только когда пользователь перестал печатать.
2. **`AbortController` внутри debounced-функции.**
   Debounce уменьшает число запросов, но не отменяет уже улетевший запрос, если пользователь начал печатать снова! Поэтому их комбинируют.
3. **Минимальная длина запроса (`minLength >= 2`).**
   Не искать по одной букве.
4. **Кеширование последних результатов по строке запроса.**
   Если пользователь стёр и снова ввёл то же слово — берём из кеша.

### Сравнение подходов

| Подход | Уменьшает число запросов | Отменяет устаревшие ответы | Задержка отклика |
| :--- | :-: | :-: | :-: |
| Только `debounce` | ✅ Да | ❌ Нет | 300 мс после паузы |
| Только `throttle` | ⚠️ Частично (каждые 300 мс) | ❌ Нет | 0 мс на первый символ |
| **`debounce` + `AbortController`** | ✅ Да | ✅ Да | 300 мс после паузы |
| Кнопка «Найти» (без debounce) | ✅ Минимум запросов | Нужен AbortController | По клику |

### Итоговая рекомендация
Связка `debounce` (300 мс) + `AbortController` + кеш результатов + минимальная длина 2 символа.

```js
function createSearchBox(input, { onResults, minLength = 2, delay = 300 }) {
  let controller = null;
  let timerId = null;
  const cache = new Map();

  async function performSearch(query) {
    if (query.length < minLength) {
      onResults([]);
      return;
    }

    if (cache.has(query)) {
      onResults(cache.get(query));
      return;
    }

    controller?.abort();
    controller = new AbortController();

    try {
      const results = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
        signal: controller.signal,
      }).then((r) => r.json());

      cache.set(query, results);
      onResults(results);
    } catch (error) {
      if (error.name !== 'AbortError') console.error(error);
    }
  }

  input.addEventListener('input', (event) => {
    const query = event.target.value.trim();
    clearTimeout(timerId);
    timerId = setTimeout(() => performSearch(query), delay);
  });
}
```

---

## Кейс 5. Ленивая загрузка и бесконечный скролл

### Проблема
Страница каталога товаров содержит 5000 элементов. Рендерить их все сразу долго, а скачивать все данные — тяжело. Нужно подгружать товары порциями по мере прокрутки.

### Почему это возникает
- Рендер тысяч DOM-узлов блокирует главный поток.
- Событие `scroll` срабатывает очень часто и может вызвать дублирующие запросы следующей страницы.

### Способы решения
1. **Обработчик `scroll` + проверка позиции + `throttle`.**
   Работает везде, но требует ручного расчёта координат и троттлинга.
2. **`IntersectionObserver` на «маркере» (sentinel) внизу списка.**
   Современный стандарт: браузер сам асинхронно сообщает, когда нижний маркер попал в зону видимости.
3. **Виртуализация списка (Windowing).**
   Если элементов десятки тысяч и все они уже загружены — рендерим только видимые строки (см. Тему 14).
4. **Пагинация кнопкой «Показать ещё».**
   Проще для доступности и SEO, чем бесконечный скролл.

### Сравнение подходов

| Подход | Производительность | Поддержка динамической высоты | Сложность |
| :--- | :--- | :--- | :--- |
| `scroll` + `throttle` | Средняя (частые события) | Средняя | Низкая |
| **`IntersectionObserver`** | **Высокая** (нативный) | **Высокая** | **Низкая** |
| Виртуализация | Максимальная для DOM | Требует расчёта высот | Высокая |

### Итоговая рекомендация
`IntersectionObserver` на sentinel-элементе + флаг `isLoading` + защита от загрузки после последней страницы (`hasMore = false`).

```js
function setupInfiniteScroll({ sentinel, loadPage, hasMore }) {
  let isLoading = false;

  const observer = new IntersectionObserver(async (entries) => {
    const entry = entries[0];
    if (!entry.isIntersecting || isLoading || !hasMore()) {
      return;
    }

    isLoading = true;
    try {
      await loadPage(); // Догружает следующую порцию и обновляет hasMore
    } catch (error) {
      console.error('Ошибка подгрузки:', error);
    } finally {
      isLoading = false;
    }
  }, {
    root: null,        // Относительно viewport
    rootMargin: '200px', // Начинаем грузить за 200px до появления маркера
    threshold: 0,
  });

  observer.observe(sentinel);
  return () => observer.disconnect(); // Очистка при размонтировании
}
```

---

## Кейс 6. Кеширование результатов (Мемоизация)

### Проблема
Дорогая функция (парсинг, вычисление, сетевой запрос пользователя по ID) вызывается много раз с одними и теми же аргументами.

### Почему это возникает
Функция не сохраняет результаты прошлых вызовов и каждый раз выполняет одну и ту же работу.

### Способы решения
1. **Простая мемоизация в `Map` по `JSON.stringify(args)`.**
   Подходит для примитивов и простых объектов.
2. **Мемоизация с резолвером ключа (`user.id`).**
   Быстрый ключ без сериализации всего объекта.
3. **Кеширование промиса с TTL (время жизни кеша).**
   Для асинхронных функций: кешируем сам промис, чтобы параллельные вызовы не создавали дубли запросов.
4. **LRU-кеш (ограничение размера).**
   Чтобы кеш не рос бесконечно.

### Сравнение подходов

| Подход | Скорость ключа | Защита от дублей в полёте | Риск утечки памяти |
| :--- | :--- | :--- | :--- |
| `JSON.stringify(args)` + `Map` | Низкая | Нет (для sync) | Высокий без лимита |
| Резолвер ключа + `Map` | Высокая | Нет | Средний |
| Кеширование `Promise` + TTL | Высокая | ✅ Да | Низкий (TTL) |

### Итоговая рекомендация
Для асинхронных данных — кешировать промис, сбрасывать запись при ошибке и устанавливать TTL (см. [главу 02](../02-functions-patterns/README.md)). Для синхронных вычислений с объектными аргументами — `WeakMap`.

```js
function createLRUCache(limit = 100) {
  const cache = new Map();

  return {
    get(key) {
      if (!cache.has(key)) return undefined;
      const value = cache.get(key);
      cache.delete(key);
      cache.set(key, value); // Перемещаем в конец как самый свежий
      return value;
    },
    set(key, value) {
      if (cache.has(key)) cache.delete(key);
      cache.set(key, value);
      if (cache.size > limit) {
        const oldest = cache.keys().next().value;
        cache.delete(oldest);
      }
    },
  };
}
```

---

## Кейс 7. Повторные попытки запроса (Retry с задержкой)

### Проблема
Временный сбой сети или ошибка `503 Service Unavailable` приводит к ошибке у пользователя, хотя через секунду сервер бы ответил.

### Почему это возникает
Сети ненадёжны. Мгновенный повторный запрос в цикле (`while`) может добить и без того перегруженный сервер (thundering herd).

### Способы решения
1. **Мгновенный retry (`fetchWithAutoRetry`).**
   Подходит только для локальных сбоев парсинга, вреден при перегрузке сервера.
2. **Retry с фиксированной задержкой (`delay`).**
   Простой таймер между попытками.
3. **Exponential Backoff + Jitter (рекомендуется).**
   Задержка растёт экспоненциально (`1s, 2s, 4s, 8s`) + случайная добавка (jitter), чтобы клиенты не повторяли запросы одновременно.
4. **Retry только для идемпотентных операций (GET) и определённых статусов (408, 429, 5xx).**
   Не повторять `400 Bad Request` или `401 Unauthorized` — они не исправятся сами!

### Сравнение подходов

| Стратегия | Нагрузка на сервер | Вероятность успеха при сбое | Сложность |
| :--- | :--- | :--- | :--- |
| Без retry | Минимальная | Низкая | — |
| Мгновенный retry | Высокая (пиковая) | Средняя | Низкая |
| Фиксированная пауза | Средняя | Средняя | Низкая |
| **Exponential Backoff + Jitter** | **Низкая, сглаженная** | **Высокая** | **Средняя** |

### Итоговая рекомендация
Exponential backoff + jitter + ограничение по числу попыток + поддержка `AbortSignal`.

```js
const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    }, { once: true });
  });

async function fetchWithRetry(url, { retries = 3, baseDelay = 500, signal } = {}) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { signal });

      // Повторяем только при временных серверных ошибках и rate limit
      const isRetryable = res.status === 429 || res.status >= 500;
      if (res.ok || !isRetryable || attempt === retries) {
        return res;
      }
    } catch (error) {
      if (error.name === 'AbortError' || attempt === retries) {
        throw error;
      }
    }

    // Экспоненциальная задержка + случайный jitter до 250 мс
    const backoff = baseDelay * 2 ** attempt + Math.random() * 250;
    await sleep(backoff, signal);
  }
}
```

---

## Кейс 8. Ограничение числа параллельных запросов

### Проблема
На странице 50 изображений/запросов. Если запустить все `fetch` одновременно, браузер упрётся в лимит соединений на домен (обычно 6 в HTTP/1.1), а сервер получит пиковую нагрузку.

### Почему это возникает
`Promise.all(urls.map(fetch))` запускает все промисы синхронно в один миг.

### Способы решения
1. **Батчинг (`Promise.all` по группам).**
   Ждёт самый медленный запрос в группе, прежде чем начать следующую — простаивает слоты.
2. **Пул воркеров (`runWithLimit`).**
   `N` воркеров непрерывно берут следующий элемент по мере освобождения.
3. **Готовые библиотеки (`p-limit`, `p-queue`).**
   Удобный API с приоритетами и паузой очереди.

### Сравнение подходов

| Подход | Утилизация слотов | Сохранение порядка результатов | Сложность |
| :--- | :--- | :--- | :--- |
| `Promise.all` (без лимита) | Перегрузка | Да | Низкая |
| Батчи по `limit` | Средняя (простой на медленных) | Да | Низкая |
| **Пул воркеров** | **Максимальная** | **Да** | **Средняя** |

### Итоговая рекомендация
Пул воркеров с атомарным инкрементом индекса до `await` (см. [главу 03](../03-async-promises/README.md)).

```js
async function runPool(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;

  async function runWorker() {
    while (cursor < items.length) {
      const index = cursor++; // Синхронно захватываем задачу
      results[index] = await worker(items[index], index);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, runWorker)
  );
  return results;
}
```

---

## Кейс 9. Простой Event Emitter / Pub-Sub

### Проблема
Нужно связать независимые части приложения (например, форму логина и виджет уведомлений), не создавая прямых зависимостей между ними.

### Почему это возникает
Прямые вызовы `notificationWidget.show()` из `authForm` создают жёсткую связанность (tight coupling): при изменении виджета придётся менять форму.

### Способы решения
1. **Прямые вызовы колбэков в props/опциях.**
   Хорошо для 1–2 связей, плохо масштабируется на «один ко многим».
2. **DOM `CustomEvent`.**
   Встроенный Pub-Sub в браузере (см. Тему 12).
3. **Собственный `EventEmitter` (`on`, `off`, `emit`, `once`).**
   Работает в любой среде (Node.js, воркеры, чистая логика).
4. **Реактивные сторы (RxJS Subject, Zustand).**
   Для сложных потоков данных с операторами.

### Сравнение подходов

| Подход | Отвязка компонентов | Удобство отписки | Область применения |
| :--- | :--- | :--- | :--- |
| Прямые колбэки | Низкая | Высокая | Родитель ↔ ребёнок |
| `CustomEvent` | Высокая | Средняя (`AbortSignal`) | Браузерный DOM |
| **`EventEmitter`** | **Высокая** | **Высокая (функция `off`)** | **Любая бизнес-логика** |
| RxJS / Zustand | Высокая | Высокая | Сложное состояние |

### Итоговая рекомендация
Написать компактный `EventEmitter` на `Map<string, Set<Function>>`, возвращать из `on` функцию отписки, а в `emit` копировать `Set` перед обходом (на случай, если слушатель отпишется прямо во время вызова!).

```js
class EventEmitter {
  #listeners = new Map(); // event -> Set<handler>

  on(event, handler) {
    if (!this.#listeners.has(event)) {
      this.#listeners.set(event, new Set());
    }
    this.#listeners.get(event).add(handler);

    // Возвращаем функцию отписки
    return () => this.off(event, handler);
  }

  once(event, handler) {
    const off = this.on(event, (...args) => {
      off();
      handler(...args);
    });
    return off;
  }

  off(event, handler) {
    const set = this.#listeners.get(event);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) this.#listeners.delete(event);
  }

  emit(event, ...args) {
    const set = this.#listeners.get(event);
    if (!set) return;

    // Копия Set защищает от изменений во время итерации
    for (const handler of [...set]) {
      handler(...args);
    }
  }

  clear() {
    this.#listeners.clear();
  }
}
```

**Частые ошибки в `EventEmitter` на собеседовании:**
- Не возвращать функцию отписки из `on` (тогда слушатели текут в памяти).
- Не копировать `Set` в `emit` — если `once`-обработчик удалит себя во время `for (const h of set)`, итератор может пропустить следующий обработчик!
- Не удалять пустые `Set` из `Map` — реестр событий будет расти.

---

[← К содержанию](../README.md) | [Общий трекер](../tracker.md) | [Часть 5. Паттерны проектирования →](../09-design-patterns/README.md)
