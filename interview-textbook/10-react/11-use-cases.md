# React 11. Практические юзкейсы в React

**Кейсов:** 3 · **Формат:** проблема → способы решения → итоговый код → типичные ошибки

Эти три задачи — абсолютные фавориты на практических секциях собеседований по React (live coding). Здесь важно не просто написать работающий код, а учесть утечки памяти, гонки запросов и размонтирование компонента.

---

## Кейс 1. Защита от двойного клика на кнопке в React

### Проблема
Пользователь кликает по кнопке «Купить» дважды, пока идёт запрос на сервер. Отправляется два запроса.

### Почему это возникает
Асинхронная функция в `onClick` не блокирует повторные вызовы сама по себе. Если просто написать `setIsLoading(true)`, то между кликами может пройти время до ререндера, либо кнопка остаётся кликабельной при быстром даблклике.

### Способы решения
1. **Состояние `isLoading` + атрибут `disabled` на кнопке.**
   Стандартный способ: блокирует кнопку и показывает спиннер.
2. **Дополнительный `useRef` как синхронный замок.**
   Защищает от двух кликов в один тик (до того, как React успел применить `disabled`) и от программных вызовов функции.
3. **Кастомный хук `useMutation` (TanStack Query) с проверкой `isPending`.**
   Инкапсулирует состояние отправки и ошибки.
4. **Почему НЕ подходит один лишь `debounce`?**
   Если `debounce` с `trailing: true` — кнопка сработает с задержкой после последнего клика (плохой отклик). Если с `leading: true` — блокирует повторные клики только на время таймера, а не до конца реального запроса.

### Итоговый код (надёжная защита)

```jsx
import { useRef, useState } from 'react';

function BuyButton({ onBuy }) {
  const [isLoading, setIsLoading] = useState(false);
  const lockRef = useRef(false); // Синхронный замок (не ждёт рендера!)

  const handleClick = async () => {
    // Проверяем ref синхронно: даже два клика в одну миллисекунду не пройдут
    if (lockRef.current) return;

    lockRef.current = true;
    setIsLoading(true);

    try {
      await onBuy();
    } catch (error) {
      console.error('Ошибка покупки:', error);
    } finally {
      lockRef.current = false;
      setIsLoading(false);
    }
  };

  return (
    <button type="button" onClick={handleClick} disabled={isLoading} aria-busy={isLoading}>
      {isLoading ? 'Оформляем...' : 'Купить'}
    </button>
  );
}
```

**Типичные ошибки кандидатов:**
- Забыть `finally` — после ошибки сети кнопка навсегда останется заблокированной.
- Полагаться только на `debounce` вместо блокировки на время жизни запроса.
- Забыть `type="button"` у кнопки внутри формы — она неявно отправит форму!

---

## Кейс 2. Debounce в поле поиска в React

### Проблема
Поле поиска отправляет запрос на каждый введённый символ. Нужно отправлять запрос только после паузы в 300–500 мс, не теряя символы и не отправляя запросы после размонтирования компонента.

### Способы решения
1. **Хук `useDebounce(value, delay)` + `useEffect` по отложенному значению.**
   Самый «реактовый» способ: поиск подписан на отложенное значение.
2. **Мемоизированная функция `debounce` внутри `useMemo` + очистка в `useEffect`.**
   Полезно, если нужны `.cancel()` / `.flush()`.
3. **Комбинация с `AbortController`.**
   Обязательна, если пользователь начал новый ввод, пока предыдущий запрос ещё летит.

### Итоговый код

```jsx
import { useEffect, useState } from 'react';

function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}

function SearchBox() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 400);

  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);

    fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setResults(data))
      .catch((err) => {
        if (err.name !== 'AbortError') console.error(err);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    // Отменяем запрос при новом вводе или размонтировании
    return () => controller.abort();
  }, [debouncedQuery]);

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Введите минимум 2 символа..."
      />
      {isLoading && <span>Ищем...</span>}
      <ul>
        {results.map((item) => <li key={item.id}>{item.title}</li>)}
      </ul>
    </div>
  );
}
```

**Типичные ошибки кандидатов:**
- Делать `debounce` прямо в `onChange` через `setTimeout` без `clearTimeout` — таймеры срабатывают все подряд!
- Не очищать таймер/запрос при размонтировании — `setState` на размонтированном компоненте и утечка.
- Создавать новую функцию `debounce(...)` прямо в теле рендера без `useMemo` — при каждом рендере создаётся новый таймер, и дебаунс не работает!

---

## Кейс 3. Отмена запроса в `useEffect`

### Проблема
Компонент загружает данные в `useEffect`. Пользователь быстро переключает элементы списка (`id` меняется от `1` к `2`), и ответ для `1` приходит **позже** ответа для `2`, перезаписывая экран устаревшими данными (Race Condition). Либо пользователь уходит со страницы, а запрос продолжает висеть.

### Почему это возникает
`fetch` сам по себе не отменяется при повторном запуске эффекта. Каждый эффект имеет свой `.then`, который обновляет один и тот же state.

### Способы решения
1. **`AbortController` внутри `useEffect` + `return () => controller.abort()`.**
   Самый правильный способ: браузер физически обрывает HTTP-соединение.
2. **Флаг `ignore` в замыкании эффекта (классический подход из документации React).**
   Подходит, если API не поддерживает `AbortSignal`: в `cleanup` ставим `ignore = true`, и старый `.then` игнорирует результат.
3. **Готовая библиотека данных (TanStack Query / SWR / RTK Query).**
   Автоматически отменяет устаревшие запросы и кеширует ответы по ключу.

### Итоговый код

```jsx
import { useEffect, useState } from 'react';

function UserCard({ userId }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    setUser(null);
    setError(null);

    fetch(`/api/users/${userId}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setUser(data))
      .catch((err) => {
        // AbortError — это нормальная отмена при смене userId, а не сбой!
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      });

    // Этот cleanup срабатывает ПЕРЕД новым эффектом и при размонтировании
    return () => {
      controller.abort();
    };
  }, [userId]);

  if (error) return <p>Ошибка: {error}</p>;
  if (!user) return <p>Загрузка...</p>;
  return <h2>{user.name}</h2>;
}
```

### Вариант с флагом `ignore` (если нет `AbortController`)

```jsx
useEffect(() => {
  let ignore = false;

  fetchUser(userId).then((data) => {
    if (!ignore) {
      setUser(data);
    }
  });

  return () => {
    ignore = true; // Старый запрос всё ещё дойдёт, но его результат будет проигнорирован
  };
}, [userId]);
```

**Типичные ошибки кандидатов:**
- Показывать ошибку пользователю при `AbortError` — отмена предыдущего запроса является штатным поведением, а не сбоем!
- Объявлять `AbortController` **снаружи** `useEffect` (на уровне компонента без `useRef`) — тогда отмена может не сработать корректно при нескольких экземплярах или Strict Mode.
- Не проверять `response.ok` — считать HTTP 500 успешным ответом.

---

[← React 10. Паттерны](10-patterns.md) | [К оглавлению React](README.md) | [К содержанию учебника](../README.md) | [Часть 7. Частые вопросы →](../11-faq/README.md)
