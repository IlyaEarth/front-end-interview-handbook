# React 5. Кастомные хуки

**Уровень:** средний → продвинутый · **Задач:** 10 · **Время на тему:** 3 часа

Кастомные хуки — главный инструмент переиспользования **стейтфул-логики** в React (в отличие от HOC и Render Props, которые переиспользуют разметку/обёртки).

---

## 1. Теория

**Кастомный хук** — это обычная функция, имя которой начинается с `use`, внутри которой вызываются другие хуки.

```text
Без кастомного хука:                С кастомным хуком:
Component A (30 строк useEffect)    Component A → const { data } = useFetch(url)
Component B (те же 30 строк)        Component B → const { data } = useFetch(url)
Component C (те же 30 строк)        useFetch → инкапсулирует state + effect + cleanup
```

**Правила:**
1. Название начинается с `use` (иначе ESLint не сможет проверить правила хуков).
2. Хук — это **не** общий глобальный state: каждый вызов `useFetch()` создаёт **независимое** локальное состояние внутри компонента.
3. Хуки можно компоновать друг с другом (`useDebounce` внутри `useSearch`).

---

## 2. Практические задачи (10 задач)

### Задача 1 (Лёгкая). Хук `useToggle`
**Условие:**
Напишите хук `useToggle(initialValue = false)`, возвращающий `[value, toggle, setValue]`. `toggle` инвертирует булево значение.

**Зачем это нужно:**
Простейший кастомный хук — идеальный старт для понимания синтаксиса.

**Пример входных и выходных данных:**
```jsx
const [isOpen, toggleOpen] = useToggle(false);
<button onClick={toggleOpen}>{isOpen ? 'Закрыть' : 'Открыть'}</button>
```

<details>
<summary>💡 Подсказка</summary>

Оберните `useState` и передайте в `setValue` функцию `prev => !prev` внутри `useCallback` (или обычной функции).

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useCallback, useState } from 'react';

function useToggle(initialValue = false) {
  const [value, setValue] = useState(initialValue);
  const toggle = useCallback(() => setValue((prev) => !prev), []);
  return [value, toggle, setValue];
}
```

</details>

**Типичные ошибки:** Написать `setValue(!value)` без `useCallback` — тогда `toggle` будет меняться на каждый рендер.
**Вопросы интервьюера:** Является ли состояние в `useToggle` общим для всех компонентов, которые его вызвали? *(Нет, каждый вызов создаёт независимый `useState`).*

---

### Задача 2 (Лёгкая). Хук `useCounter`
**Условие:**
Напишите хук `useCounter({ initial = 0, min, max, step = 1 })`, возвращающий `{ count, increment, decrement, reset }` с ограничением значения рамками `[min, max]`.

**Зачем это нужно:**
Проверяет инкапсуляцию логики с несколькими параметрами и ограничениями.

**Пример входных и выходных данных:**
```jsx
const { count, increment } = useCounter({ initial: 1, max: 3 });
// increment() → 2 → 3 → 3 (не больше max)
```

<details>
<summary>💡 Подсказка</summary>

Используйте `useCallback` для `increment`, `decrement`, `reset` и ограничивайте значение через `Math.min`/`Math.max` внутри функционального обновления.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useCallback, useState } from 'react';

function useCounter({ initial = 0, min = -Infinity, max = Infinity, step = 1 } = {}) {
  const [count, setCount] = useState(initial);

  const increment = useCallback(() => {
    setCount((c) => Math.min(max, c + step));
  }, [max, step]);

  const decrement = useCallback(() => {
    setCount((c) => Math.max(min, c - step));
  }, [min, step]);

  const reset = useCallback(() => setCount(initial), [initial]);

  return { count, increment, decrement, reset };
}
```

</details>

**Типичные ошибки:** Забыть `step` в зависимостях `useCallback` — шаг не обновится при изменении пропса.
**Вопросы интервьюера:** Почему удобно возвращать объект, а не массив, когда значений больше трёх? *(Именованные поля `{ count, increment }` не зависят от порядка деструктуризации).*

---

### Задача 3 (Лёгкая). Хук `useDocumentTitle`
**Условие:**
Вынесите логику установки заголовка вкладки в хук `useDocumentTitle(title)`.

**Зачем это нужно:**
Показывает, как кастомный хук прячет побочный эффект и не возвращает никакого значения (side-effect hook).

**Пример входных и выходных данных:**
```jsx
function ProfilePage() {
  useDocumentTitle('Профиль пользователя');
  return <div>...</div>;
}
```

<details>
<summary>💡 Подсказка</summary>

Внутри хука вызовите `useEffect`, зависящий от `title`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useEffect } from 'react';

function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
```

</details>

**Типичные ошибки:** Вызывать `document.title = title` прямо в теле хука без `useEffect` — побочный эффект во время рендера.
**Вопросы интервьюера:** Почему хук должен называться с префикса `use`, если он ничего не возвращает? *(Чтобы React и ESLint понимали, что внутри него соблюдаются правила вызова хуков).*

---

### Задача 4 (Средняя). Хук `useDebounce(value, delay)`
**Условие:**
Напишите хук `useDebounce(value, delay = 300)`, который возвращает «отложенное» значение: оно обновляется только если `value` не менялось в течение `delay` мс.

**Зачем это нужно:**
Один из самых популярных кастомных хуков на собеседованиях (используется в поиске, автосохранении, валидации).

**Пример входных и выходных данных:**
```jsx
const [query, setQuery] = useState('');
const debouncedQuery = useDebounce(query, 300);
// debouncedQuery обновится через 300 мс после остановки ввода
```

<details>
<summary>💡 Подсказка</summary>

Храните `debouncedValue` в `useState(value)`. В `useEffect` по изменению `[value, delay]` ставьте `setTimeout(() => setDebouncedValue(value), delay)` и возвращайте `clearTimeout`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useEffect, useState } from 'react';

function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // При каждом новом value предыдущий таймер отменяется
    return () => clearTimeout(timerId);
  }, [value, delay]);

  return debouncedValue;
}
```
При быстром вводе каждый новый рендер запускает cleanup предыдущего эффекта и отменяет старый таймер — обновится только последнее значение после паузы.

</details>

**Типичные ошибки:** Забыть вернуть `clearTimeout` — тогда `setDebouncedValue` будет вызываться на каждый символ, и дебаунса не будет.
**Вопросы интервьюера:** Чем этот хук отличается от обёртывания `fetch` в `debounce`? *(Хук задерживает обновление значения в React-state, что удобно использовать в других хуках и зависимостях `useEffect`).*

---

### Задача 5 (Средняя). Хук `useLocalStorage(key, initialValue)`
**Условие:**
Напишите хук `useLocalStorage(key, initialValue)`, который работает как `useState`, но автоматически сохраняет значение в `localStorage` и восстанавливает его при монтировании.

**Зачем это нужно:**
Популярнейший вопрос на практическую разработку хуков: синхронизация React-state с браузерным API.

**Пример входных и выходных данных:**
```jsx
const [theme, setTheme] = useLocalStorage('theme', 'light');
// После перезагрузки страницы theme сохранит последнее значение
```

<details>
<summary>💡 Подсказка</summary>

Используйте ленивую инициализацию `useState(() => ...)` для чтения из `localStorage` и `useEffect` для записи при изменении `value` или `key`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useEffect, useState } from 'react';

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = window.localStorage.getItem(key);
      return saved !== null ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Ошибка записи в localStorage:', error);
    }
  }, [key, value]);

  return [value, setValue];
}
```

</details>

**Типичные ошибки:** Читать `localStorage.getItem` прямо в `useState(localStorage.getItem(...))` — парсинг будет выполняться на каждый рендер.
**Вопросы интервьюера:** Как синхронизировать состояние между двумя вкладками браузера? *(Подписаться на событие `window.addEventListener('storage', ...)` в `useEffect`).*

---

### Задача 6 (Средняя). Хук `useFetch(url)` с отменой запроса
**Условие:**
Напишите хук `useFetch(url)`, возвращающий `{ data, isLoading, error }`. При смене `url` или размонтировании компонента предыдущий запрос должен отменяться через `AbortController`.

**Зачем это нужно:**
Один из самых частых вопросов на собеседованиях по React: «Напишите свой useFetch». Проверяет комплексное владение `useState`, `useEffect` и `AbortController`.

**Пример входных и выходных данных:**
```jsx
const { data, isLoading, error } = useFetch(`/api/users/${id}`);
```

<details>
<summary>💡 Подсказка</summary>

Создавайте `AbortController` внутри `useEffect`, передавайте его `signal` в `fetch`, проверяйте `res.ok`, а в `catch` игнорируйте `AbortError`. В `finally` сбрасывайте `isLoading`, если запрос не отменён.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useEffect, useState } from 'react';

function useFetch(url) {
  const [state, setState] = useState({ data: null, isLoading: true, error: null });

  useEffect(() => {
    if (!url) return;

    const controller = new AbortController();
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setState({ data, isLoading: false, error: null });
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setState({ data: null, isLoading: false, error: err.message });
      });

    return () => controller.abort();
  }, [url]);

  return state;
}
```

</details>

**Типичные ошибки:**
- Не проверять `err.name === 'AbortError'` — при каждой смене `url` в state записывалась бы ошибка отмены!
- Устанавливать `isLoading = false` после отменённого запроса, перетирая состояние нового запроса.
**Вопросы интервьюера:** Почему в реальных проектах часто берут TanStack Query вместо самописного `useFetch`? *(Кеширование, дедупликация, фоновое обновление, retry, пагинация и мутации из коробки).*

---

### Задача 7 (Сложная). Хук `useClickOutside(ref, handler)`
**Условие:**
Напишите хук `useClickOutside(ref, handler)`, который вызывает `handler`, когда пользователь кликает **вне** элемента `ref`. Хук должен корректно работать при смене `handler` без переподписки слушателя на каждый рендер.

**Зачем это нужно:**
Популярная задача на закрытие выпадающих меню и модалок. Проверяет работу с `ref`, DOM-событиями и стабильностью колбэка.

**Пример входных и выходных данных:**
```jsx
const menuRef = useRef(null);
useClickOutside(menuRef, () => setIsOpen(false));
```

<details>
<summary>💡 Подсказка</summary>

Проверяйте `if (ref.current && !ref.current.contains(event.target)) handler(event)`. Чтобы не переподписываться при каждом рендере, храните `handler` в `useRef` (паттерн latest ref).

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useEffect, useRef } from 'react';

function useClickOutside(ref, handler) {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    const listener = (event) => {
      const el = ref.current;
      if (!el || el.contains(event.target)) return;
      handlerRef.current(event);
    };

    document.addEventListener('mousedown', listener);
    return () => document.removeEventListener('mousedown', listener);
  }, [ref]); // Подписка только один раз
}
```

</details>

**Типичные ошибки:**
- Не проверять `!el`, если элемент ещё не смонтирован или уже размонтирован.
- Добавлять `handler` в зависимости эффекта без `useCallback` в родителе — слушатель будет сниматься и вешаться на каждый рендер.
**Вопросы интервьюера:** Почему выбрано событие `mousedown`, а не `click`? *(Чтобы меню закрывалось сразу при нажатии кнопки мыши, даже если пользователь перетащил курсор перед отпусканием).*

---

### Задача 8 (Сложная). Хук `usePrevious` и сравнение пропсов
**Условие:**
Напишите хук `useWhyDidYouUpdate(name, props)`, который выводит в консоль, какие именно пропсы изменились между рендерами (старое и новое значение). Полезен для отладки лишних рендеров!

**Зачем это нужно:**
Продвинутая задача на сочетание `useRef`, `useEffect` и сравнения объектов.

**Пример входных и выходных данных:**
```jsx
useWhyDidYouUpdate('UserCard', { name, age, onClick });
// В консоли: UserCard: age changed 25 -> 26
```

<details>
<summary>💡 Подсказка</summary>

Храните предыдущие `props` в `ref`. В `useEffect` без массива зависимостей (после каждого рендера) сравните ключи текущих и предыдущих пропсов и обновите `ref.current`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useEffect, useRef } from 'react';

function useWhyDidYouUpdate(name, props) {
  const prevProps = useRef({});

  useEffect(() => {
    const allKeys = new Set([...Object.keys(prevProps.current), ...Object.keys(props)]);

    for (const key of allKeys) {
      if (prevProps.current[key] !== props[key]) {
        console.log(`[${name}] изменился "${key}":`, prevProps.current[key], '→', props[key]);
      }
    }

    prevProps.current = props;
  });
}
```

</details>

**Типичные ошибки:** Сравнивать только текущие ключи и пропустить удалённые пропсы — поэтому берём объединение ключей через `Set`.
**Вопросы интервьюера:** Какие ограничения у этого хука? *(Сравнивает только первый уровень пропсов, поэтому вложенные мутации не отследит).*

---

### Задача 9 (Сложная). Композиция хуков: `useSearch`
**Условие:**
Объедините `useDebounce` и `useFetch` в хук `useSearch(minLength = 2)`, который принимает строку запроса и возвращает `{ results, isLoading, error }`. Запрос не отправляется, пока длина запроса меньше `minLength`.

**Зачем это нужно:**
Демонстрирует главную суперсилу хуков — композицию маленьких хуков в более крупные без дублирования кода.

**Пример входных и выходных данных:**
```jsx
const { results, isLoading } = useSearch(query);
// Пока query.length < 2 -> results = [], запросов нет
// Когда query.length >= 2 и debounce прошёл -> запрос
```

<details>
<summary>💡 Подсказка</summary>

Вызовите `const debouncedQuery = useDebounce(query, 300)`, затем вычислите `url = debouncedQuery.length >= minLength ? ... : null` и передайте его в `useFetch(url)` (который умеет игнорировать `null`).

</details>

<details>
<summary>✅ Решение</summary>

```jsx
function useSearch(query, minLength = 2) {
  const debouncedQuery = useDebounce(query.trim(), 300);

  const url =
    debouncedQuery.length >= minLength
      ? `/api/search?q=${encodeURIComponent(debouncedQuery)}`
      : null;

  const { data, isLoading, error } = useFetch(url);

  return {
    results: data ?? [],
    isLoading: Boolean(url) && isLoading,
    error,
  };
}
```

</details>

**Типичные ошибки:** Дублировать логику `useFetch` внутри `useSearch` вместо композиции существующих хуков.
**Вопросы интервьюера:** Почему нельзя вызвать `useDebounce` внутри `if (query.length >= 2)`? *(Нарушение правила хуков: количество вызванных хуков между рендерами изменится!).*

---

### Задача 10 (Сложная). Хук `useMediaQuery(query)`
**Условие:**
Напишите хук `useMediaQuery(query)`, который возвращает `boolean` — соответствует ли текущий экран медиазапросу (например, `'(max-width: 768px)'`). Реализуйте его через `window.matchMedia` и современный хук `useSyncExternalStore` (или `useEffect`).

**Зачем это нужно:**
Показывает, как правильно подписываться на внешние браузерные API, и знакомит с современным хуком `useSyncExternalStore`.

**Пример входных и выходных данных:**
```jsx
const isMobile = useMediaQuery('(max-width: 768px)');
```

<details>
<summary>💡 Подсказка</summary>

Через `useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)` передайте функцию подписки на `mediaQueryList.addEventListener('change', ...)` и функцию чтения `mediaQueryList.matches`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useSyncExternalStore } from 'react';

function useMediaQuery(query) {
  return useSyncExternalStore(
    (onStoreChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onStoreChange);
      return () => mql.removeEventListener('change', onStoreChange);
    },
    () => window.matchMedia(query).matches, // Клиентский снимок
    () => false // Снимок для SSR
  );
}
```
В классическом варианте через `useState` + `useEffect` легко получить « tearing» (рассинхронизацию при параллельном рендере), а `useSyncExternalStore` гарантирует консистентность.

</details>

**Типичные ошибки:** Забыть отписаться от `mql` в cleanup — утечка слушателей при каждом рендере.
**Вопросы интервьюера:** Для чего в React 18 добавили `useSyncExternalStore`? *(Чтобы внешние сторы могли безопасно подписываться на изменения в эпоху Concurrent Rendering без «рваных» (tearing) кадров).*

---

## 3. Самопроверка по теме (5 вопросов)

<details>
<summary>1. Как устроен кастомный хук и какое правило именования он должен соблюдать?</summary>

Это функция, имя которой начинается с <code>use</code>, внутри которой вызываются другие хуки React или кастомные хуки.

</details>
<details>
<summary>2. Является ли state внутри кастомного хука общим для всех компонентов, которые его вызывают?</summary>

Нет. Каждый вызов хука в компоненте создаёт изолированный экземпляр state, привязанный к этому компоненту.

</details>
<details>
<summary>3. Как устроен хук <code>useDebounce</code> изнутри?</summary>

Через <code>useState</code> для отложенного значения и <code>useEffect</code> с <code>setTimeout</code> и очисткой <code>clearTimeout</code> при каждом изменении входного значения.

</details>
<details>
<summary>4. Как избежать переподписки обработчика события в кастомном хуке при каждом рендере?</summary>

Хранить обработчик в <code>useRef</code> (обновляя его в отдельном эффекте), а подписку выполнять один раз в эффекте с пустыми зависимостями.

</details>
<details>
<summary>5. Зачем нужен <code>useSyncExternalStore</code>?</summary>

Для безопасной подписки на внешние источники данных (стторы, <code>matchMedia</code>) с гарантией консистентности при Concurrent Rendering и поддержкой SSR.

</details>

## 4. Трекер прогресса по теме

- [ ] Понимаю теорию
- [ ] Решил все 10 задач без подсказок
- [ ] Могу объяснить тему своими словами
- [ ] Знаю типичные ошибки
- [ ] Прошёл самопроверку (5 вопросов по теме)

| Номер | Название задачи | Статус | Дата | Комментарий |
| :-: | :--- | :--- | :-: | :--- |
| 1 | Хук `useToggle` | ⬜ Не начато | | |
| 2 | Хук `useCounter` с границами | ⬜ Не начато | | |
| 3 | Хук `useDocumentTitle` | ⬜ Не начато | | |
| 4 | Хук `useDebounce` | ⬜ Не начато | | |
| 5 | Хук `useLocalStorage` | ⬜ Не начато | | |
| 6 | Хук `useFetch` с `AbortController` | ⬜ Не начато | | |
| 7 | Хук `useClickOutside` | ⬜ Не начато | | |
| 8 | Хук `useWhyDidYouUpdate` | ⬜ Не начато | | |
| 9 | Композиция хуков `useSearch` | ⬜ Не начато | | |
| 10 | Хук `useMediaQuery` на `useSyncExternalStore` | ⬜ Не начато | | |

---

[← React 4. Мемоизация и контекст](04-memo-context.md) | [К оглавлению React](README.md) | [Далее: React 6. Формы и списки →](06-forms-lists.md)
