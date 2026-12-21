# React 3. Хуки состояния: `useState`, `useRef`, `useReducer`

**Уровень:** базовый → продвинутый · **Задач:** 10 · **Время на тему:** 3 часа

---

## 1. Теория

### 1.1. `useState` и батчинг обновлений
- Вызов `setState` **не изменяет** переменную немедленно. React ставит обновление в очередь и запускает новый рендер.
- Начиная с **React 18**, все обновления (включая `setTimeout`, `fetch`, нативные события) **батчатся** (объединяются в один рендер).
- Если новое состояние зависит от предыдущего — всегда используйте функциональную форму: `setCount(prev => prev + 1)`.

```jsx
setCount(count + 1);
setCount(count + 1);
setCount(count + 1);
// Итог: count увеличится на 1 (все три вызова видят старый count из замыкания)

setCount((c) => c + 1);
setCount((c) => c + 1);
setCount((c) => c + 1);
// Итог: count увеличится на 3 (React применяет функции по очереди к очереди обновлений)
```

### 1.2. `useRef`: изменяемая коробка, не вызывающая рендер
- `useRef(initialValue)` возвращает объект `{ current: initialValue }`, который сохраняется между рендерами.
- Изменение `ref.current` **не вызывает перерисовку**!
- Применения: доступ к DOM-узлу, хранение ID таймера, предыдущего значения, флага «в полёте».

| Характеристика | `useState` | `useRef` |
| :--- | :--- | :--- |
| Вызывает рендер при изменении | ✅ Да | ❌ Нет |
| Отображается в UI напрямую | ✅ Да | ❌ Нет |
| Можно мутировать напрямую | ❌ Нет (`setState`) | ✅ Да (`ref.current = ...`) |
| Сбрасывается при рендере | Нет | Нет |

### 1.3. `useReducer`: состояние со сложной логикой переходов
```js
function reducer(state, action) {
  switch (action.type) {
    case 'increment': return { count: state.count + 1 };
    case 'reset': return { count: 0 };
    default: throw new Error('Unknown action');
  }
}
const [state, dispatch] = useReducer(reducer, { count: 0 });
```
Подходит, когда следующее состояние зависит от предыдущего по нескольким правилам или действий много.

---

## 2. Практические задачи (10 задач)

### Задача 1 (Лёгкая). Три клика за один тик
**Условие:**
```jsx
function Counter() {
  const [count, setCount] = useState(0);
  const handleClick = () => {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
  };
  return <button onClick={handleClick}>{count}</button>;
}
```
На сколько увеличится `count` за один клик и почему? Исправьте код.

**Зачем это нужно:** Проверяет понимание батчинга и замыкания на значение state текущего рендера.

**Пример входных и выходных данных:** Увеличится на `1`, а не на `3`.

<details>
<summary>💡 Подсказка</summary>

Все три вызова в одном обработчике используют одно и то же значение `count` из текущего рендера (например, `0`). Используйте функциональную форму обновления.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
const handleClick = () => {
  setCount((prev) => prev + 1);
  setCount((prev) => prev + 1);
  setCount((prev) => prev + 1);
};
```
React складывает функции в очередь и применяет их последовательно: `0 → 1 → 2 → 3`.

</details>

**Типичные ошибки:** Думать, что `setCount` синхронно меняет переменную `count`.
**Вопросы интервьюера:** Что такое батчинг в React 18? *(Объединение нескольких вызовов setState в один рендер даже внутри промисов и таймеров).*

---

### Задача 2 (Лёгкая). Обновление объекта в state без мутации
**Условие:**
Дан state `const [user, setUser] = useState({ name: 'Аня', age: 25 })`. Напишите обработчик дня рождения, увеличивающий `age` на 1 без мутации `user`.

**Зачем это нужно:** Проверяет правило иммутабельности состояния в React.

**Пример входных и выходных данных:**
```jsx
const handleBirthday = () => {
  setUser(/* ... */);
};
```

<details>
<summary>💡 Подсказка</summary>

Используйте spread-оператор для создания нового объекта с обновлённым полем `age`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
const handleBirthday = () => {
  setUser((prev) => ({ ...prev, age: prev.age + 1 }));
};
```
Прямая мутация `user.age += 1; setUser(user)` не сработает, потому что ссылка на объект останется прежней, и React пропустит рендер.

</details>

**Типичные ошибки:** Мутировать объект state напрямую и передавать ту же ссылку в `setUser`.
**Вопросы интервьюера:** Почему React требует иммутабельности state? *(Чтобы сравнение по ссылке `prev !== next` было быстрым и надёжным для решения о рендере).*

---

### Задача 3 (Лёгкая). Фокус на поле ввода через `useRef`
**Условие:**
Напишите компонент `SearchInput`, который автоматически ставит фокус в `<input>` при монтировании и очищает поле при клике на кнопку «Очистить».

**Зачем это нужно:**
Базовое использование `useRef` для доступа к DOM-элементам.

**Пример входных и выходных данных:**
```jsx
<SearchInput /> // Курсор сразу в поле, кнопка очищает его и возвращает фокус
```

<details>
<summary>💡 Подсказка</summary>

Создайте `const inputRef = useRef(null)`, передайте его в `<input ref={inputRef} />` и обращайтесь к `inputRef.current.focus()`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useEffect, useRef } from 'react';

function SearchInput() {
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleClear = () => {
    if (inputRef.current) {
      inputRef.current.value = '';
      inputRef.current.focus();
    }
  };

  return (
    <div>
      <input ref={inputRef} type="text" placeholder="Поиск..." />
      <button type="button" onClick={handleClear}>Очистить</button>
    </div>
  );
}
```

</details>

**Типичные ошибки:** Обращаться к `inputRef.current` до монтирования (он `null`) без проверки.
**Вопросы интервьюера:** Почему нельзя использовать `document.querySelector('input')` в React? *(Прямой поиск по DOM ломается при нескольких экземплярах компонента и идёт в обход React).*

---

### Задача 4 (Средняя). Предыдущее значение пропса через `useRef`
**Условие:**
Напишите хук `usePrevious(value)`, который возвращает значение из **предыдущего** рендера (на первом рендере возвращает `undefined`).

**Зачем это нужно:**
Классическая задача на понимание того, что `useRef` хранит значение между рендерами, а `useEffect` выполняется после рендера.

**Пример входных и выходных данных:**
```jsx
const prevCount = usePrevious(count); // При count=5 вернёт 4
```

<details>
<summary>💡 Подсказка</summary>

Сохраняйте текущее `value` в `ref.current` внутри `useEffect`, а сам `ref.current` возвращайте из хука (до обновления ref в эффекте).

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useEffect, useRef } from 'react';

function usePrevious(value) {
  const ref = useRef(undefined);

  useEffect(() => {
    ref.current = value;
  }, [value]);

  return ref.current; // Значение с прошлого рендера
}
```
На рендере `N` хук возвращает `ref.current` (записанный на рендере `N-1`), а затем в `useEffect` записывает туда значение рендера `N`.

</details>

**Типичные ошибки:** Присваивать `ref.current = value` прямо в теле хука до `return` — тогда хук всегда будет возвращать текущее значение, а не предыдущее!
**Вопросы интервьюера:** Почему запись в `ref` внутри `useEffect`, а не в теле рендера? *(Чтобы рендер оставался чистым; хотя для `usePrevious` React допускает такой паттерн).*

---

### Задача 5 (Средняя). Хранение `setInterval` в `useRef`
**Условие:**
Напишите таймер с кнопками «Старт», «Пауза» и «Сброс». ID интервала должен храниться в `useRef`, чтобы его можно было остановить из любого обработчика.

**Зачем это нужно:**
Показывает типичное сочетание `useState` (для отображения секунд) и `useRef` (для служебного ID таймера).

**Пример входных и выходных данных:**
Кнопка «Пауза» останавливает таймер, «Старт» запускает снова без создания дублей.

<details>
<summary>💡 Подсказка</summary>

При старте проверяйте, что `intervalRef.current === null`, чтобы не запустить второй интервал поверх первого.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useEffect, useRef, useState } from 'react';

function Stopwatch() {
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef(null);

  const start = () => {
    if (intervalRef.current !== null) return;
    intervalRef.current = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
  };

  const pause = () => {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  };

  const reset = () => {
    pause();
    setSeconds(0);
  };

  useEffect(() => pause, []); // Очистка при размонтировании

  return (
    <div>
      <p>{seconds}</p>
      <button onClick={start}>Старт</button>
      <button onClick={pause}>Пауза</button>
      <button onClick={reset}>Сброс</button>
    </div>
  );
}
```

</details>

**Типичные ошибки:** Хранить ID таймера в `useState` — это вызывало бы лишний рендер при каждом старте/паузе.
**Вопросы интервьюера:** Почему `useEffect(() => pause, [])` работает, если `pause` не в зависимостях? *(Потому что `pause` использует только `setSeconds` (стабилен) и `intervalRef` (стабилен), поэтому замыкание не устаревает).*

---

### Задача 6 (Средняя). Счётчик рендеров для отладки через `useRef`
**Условие:**
Напишите хук `useRenderCount()`, который возвращает количество рендеров компонента, при этом само увеличение счётчика не должно вызывать дополнительный рендер.

**Зачем это нужно:**
Проверяет отличие `useRef` от `useState` при хранении служебных значений.

**Пример входных и выходных данных:**
```jsx
const renderCount = useRenderCount(); // 1, 2, 3...
```

<details>
<summary>💡 Подсказка</summary>

Создайте `ref` с начальным значением `0` и увеличивайте `ref.current += 1` прямо во время рендера (или в `useEffect`).

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useRef } from 'react';

function useRenderCount() {
  const countRef = useRef(0);
  countRef.current += 1;
  return countRef.current;
}
```
*(В строгом режиме React 18 рендер при монтировании вызывается дважды, поэтому для точной аналитики в проде лучше инкрементировать в `useEffect`).*

</details>

**Типичные ошибки:** Использовать `useState` и вызывать `setCount` прямо в рендере — получите бесконечный цикл рендеров!
**Вопросы интервьюера:** Безопасно ли менять `ref.current` во время рендера? *(Официально React рекомендует не читать и не писать `ref.current` во время рендера, кроме ленивой инициализации; для счётчика рендеров это распространённый отладочный приём).*

---

### Задача 7 (Сложная). Счётчик на `useReducer`
**Условие:**
Перепишите счётчик с операциями `increment`, `decrement`, `reset` и `setStep` на `useReducer`. Начальное состояние: `{ count: 0, step: 1 }`.

**Зачем это нужно:**
Проверяет умение описывать переходы состояния через чистую функцию-редьюсер.

**Пример входных и выходных данных:**
```jsx
const [state, dispatch] = useReducer(reducer, { count: 0, step: 1 });
dispatch({ type: 'increment' });
dispatch({ type: 'setStep', payload: 5 });
```

<details>
<summary>💡 Подсказка</summary>

Редьюсер принимает `(state, action)` и возвращает новый объект состояния. В `setStep` обновляйте `step`, в `increment` добавляйте `state.step`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useReducer } from 'react';

function reducer(state, action) {
  switch (action.type) {
    case 'increment':
      return { ...state, count: state.count + state.step };
    case 'decrement':
      return { ...state, count: state.count - state.step };
    case 'reset':
      return { ...state, count: 0 };
    case 'setStep':
      return { ...state, step: action.payload };
    default:
      throw new Error(`Неизвестное действие: ${action.type}`);
  }
}

function Counter() {
  const [state, dispatch] = useReducer(reducer, { count: 0, step: 1 });
  return (
    <div>
      <p>Счёт: {state.count} (шаг {state.step})</p>
      <button onClick={() => dispatch({ type: 'decrement' })}>-</button>
      <button onClick={() => dispatch({ type: 'increment' })}>+</button>
      <button onClick={() => dispatch({ type: 'reset' })}>Сброс</button>
      <input
        type="number"
        value={state.step}
        onChange={(e) => dispatch({ type: 'setStep', payload: Number(e.target.value) })}
      />
    </div>
  );
}
```

</details>

**Типичные ошибки:** Мутировать `state` прямо в редьюсере (`state.count++`) вместо возврата нового объекта.
**Вопросы интервьюера:** Когда `useReducer` лучше `useState`? *(Когда логика переходов сложная, несколько действий меняют связанные поля, или нужно легко тестировать логику отдельно от компонента).*

---

### Задача 8 (Сложная). Ленивая инициализация `useState`
**Условие:**
У вас есть дорогая функция `parseInitialState()`, читающая и парсящая данные из `localStorage`. Как написать `useState`, чтобы она вызывалась **только один раз** при монтировании, а не на каждый рендер?

**Зачем это нужно:**
Частая ошибка производительности: передача результата вызова функции в `useState` вместо самой функции.

**Пример входных и выходных данных:**
```jsx
const [state, setState] = useState(() => parseInitialState());
```

<details>
<summary>💡 Подсказка</summary>

Передайте в `useState` стрелочную функцию (lazy initializer), а не результат её вызова `useState(parseInitialState())`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
const [state, setState] = useState(() => {
  try {
    const saved = localStorage.getItem('app-state');
    return saved ? JSON.parse(saved) : { items: [] };
  } catch {
    return { items: [] };
  }
});
```
Когда аргумент `useState` — функция, React вызывает её только при первом рендере. Вариант `useState(parseInitialState())` вызывал бы её на каждом рендере, просто игнорируя результат после первого!

</details>

**Типичные ошибки:** Писать `useState(parseInitialState())` — функция выполняется на каждый рендер.
**Вопросы интервьюера:** Как это связано с `useMemo`? *(`useState(fn)` — это способ однократной инициализации state; `useMemo(fn, [])` тоже кеширует вычисление, но не хранит state).*

---

### Задача 9 (Сложная). Таймер обратного отсчёта с корректным завершением
**Условие:**
Напишите компонент `Countdown({ seconds })`, который отсчитывает время до нуля и автоматически останавливает таймер на `0`.

**Зачем это нужно:**
Проверяет умение комбинировать условия внутри эффекта и очистку интервала при достижении границы.

**Пример входных и выходных данных:**
```jsx
<Countdown seconds={5} /> // 5 → 4 → 3 → 2 → 1 → 0 (стоп)
```

<details>
<summary>💡 Подсказка</summary>

Запускайте интервал в `useEffect` с `[]`, а внутри `setSeconds` проверяйте `if (prev <= 1) { clearInterval(id); return 0; }`. Либо следите за `seconds` в отдельном эффекте.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useEffect, useState } from 'react';

function Countdown({ seconds: initialSeconds }) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (seconds <= 0) return;

    const id = setInterval(() => {
      setSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(id);
  }, [seconds > 0]); // Зависит от факта активности, а не каждой секунды

  return <div>Осталось: {seconds} сек.</div>;
}
```
Когда `seconds` станет `0`, выражение `seconds > 0` изменится на `false` → сработает cleanup, интервал остановится, новый не создастся.

</details>

**Типичные ошибки:** Не останавливать интервал на нуле — он продолжает тикать в фоне с `Math.max(0, ...)`, хотя UI не меняется.
**Вопросы интервьюера:** Почему зависимость `[seconds > 0]` лучше, чем `[seconds]`? *(Интервал не пересоздаётся каждую секунду, а живёт ровно до достижения нуля).*

---

### Задача 10 (Сложная). Список задач на `useReducer` с иммутабельными операциями
**Условие:**
Реализуйте Todo-список на `useReducer` с действиями `add`, `toggle`, `remove`. Состояние — массив `{ id, text, done }`. Все операции должны быть иммутабельными.

**Зачем это нужно:**
Итоговая задача на работу с массивами в `useReducer` без мутаций.

**Пример входных и выходных данных:**
```jsx
dispatch({ type: 'add', payload: 'Выучить React' });
dispatch({ type: 'toggle', payload: id });
dispatch({ type: 'remove', payload: id });
```

<details>
<summary>💡 Подсказка</summary>

Для `add` возвращайте `[...state, newTodo]`, для `toggle` — `state.map(...)`, для `remove` — `state.filter(...)`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
function todosReducer(state, action) {
  switch (action.type) {
    case 'add':
      return [
        ...state,
        { id: crypto.randomUUID(), text: action.payload, done: false },
      ];
    case 'toggle':
      return state.map((todo) =>
        todo.id === action.payload ? { ...todo, done: !todo.done } : todo
      );
    case 'remove':
      return state.filter((todo) => todo.id !== action.payload);
    default:
      return state;
  }
}
```
Каждая операция возвращает новый массив и новые объекты только для изменённых элементов, сохраняя ссылки на остальные — это идеально работает с `React.memo` у элементов списка.

</details>

**Типичные ошибки:** Делать `todo.done = !todo.done` внутри `map` — мутирует объект в старом state.
**Вопросы интервьюера:** Как этот редьюсер связан с Redux? *(Redux — это по сути глобальный `useReducer` с middleware, подписками и инструментами отладки).*

---

## 3. Самопроверка по теме (5 вопросов)

<details>
<summary>1. Почему три вызова <code>setCount(count + 1)</code> в одном обработчике увеличивают счётчик на 1?</summary>

Все вызовы используют одно и то же значение <code>count</code> из замыкания текущего рендера, и React батчит их в один рендер.

</details>
<details>
<summary>2. Вызывает ли изменение <code>ref.current</code> перерисовку компонента?</summary>

Нет. <code>useRef</code> хранит изменяемое значение между рендерами без уведомления React.

</details>
<details>
<summary>3. Когда следует использовать функциональную форму <code>setState(prev =&gt; ...)</code>?</summary>

Когда новое состояние вычисляется на основе предыдущего, особенно в таймерах, подписках и при нескольких обновлениях подряд.

</details>
<details>
<summary>4. Что произойдёт, если мутировать объект state напрямую и вызвать <code>setState(тотЖеОбъект)</code>?</summary>

React сравнит ссылку через <code>Object.is</code>, увидит, что она не изменилась, и может пропустить рендер.

</details>
<details>
<summary>5. В чём преимущество <code>useReducer</code> перед <code>useState</code> при сложной логике?</summary>

Централизованная чистая функция переходов, которую легко тестировать отдельно и которая предсказуемо обрабатывает связанные действия.

</details>

## 4. Трекер прогресса по теме

- [ ] Понимаю теорию
- [ ] Решил все 10 задач без подсказок
- [ ] Могу объяснить тему своими словами
- [ ] Знаю типичные ошибки
- [ ] Прошёл самопроверку (5 вопросов по теме)

| Номер | Название задачи | Статус | Дата | Комментарий |
| :-: | :--- | :--- | :-: | :--- |
| 1 | Три клика за один тик | ⬜ Не начато | | |
| 2 | Иммутабельное обновление объекта | ⬜ Не начато | | |
| 3 | Фокус на инпуте через `useRef` | ⬜ Не начато | | |
| 4 | Хук `usePrevious` | ⬜ Не начато | | |
| 5 | Таймер с `useRef` для интервала | ⬜ Не начато | | |
| 6 | Счётчик рендеров через `useRef` | ⬜ Не начато | | |
| 7 | Счётчик на `useReducer` | ⬜ Не начато | | |
| 8 | Ленивая инициализация `useState` | ⬜ Не начато | | |
| 9 | Таймер обратного отсчёта | ⬜ Не начато | | |
| 10 | Todo-список на `useReducer` | ⬜ Не начато | | |

---

[← React 2. useEffect](02-use-effect.md) | [К оглавлению React](README.md) | [Далее: React 4. Мемоизация и контекст →](04-memo-context.md)
