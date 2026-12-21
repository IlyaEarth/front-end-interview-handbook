# React 4. `useMemo`, `useCallback`, `useContext` и `React.memo`

**Уровень:** средний → продвинутый · **Задач:** 10 · **Время на тему:** 3–4 часа

---

## 1. Теория

### 1.1. `useMemo` и `useCallback`
- **`useMemo(fn, deps)`** — кеширует **результат вызова** функции (любое значение: число, объект, массив, JSX).
- **`useCallback(fn, deps)`** — кеширует **саму функцию** (это просто `useMemo(() => fn, deps)`).

**Зачем это нужно:** чтобы при ререндере родителя ссылки на объекты/функции оставались прежними и не ломали `React.memo` у дочерних компонентов или массивы зависимостей в `useEffect`.

### 1.2. `React.memo`
`React.memo(Component)` — HOC, который пропускает рендер дочернего компонента, если его props **не изменились** по поверхностному сравнению (`Object.is` по каждому ключу).

```text
Родитель ререндерился
        │
        ▼
React.memo(Child): сравнивает старые и новые props
        │
   ┌────┴────┐
Равны?     Не равны?
   │          │
Пропуск    Рендер
рендера    Child
```

### 1.3. `useContext`
Позволяет читать значение контекста без «prop drilling».
**Важная ловушка:** когда значение `Provider` (`value={...}`) меняется, **все** компоненты, вызвавшие `useContext`, перерендериваются, даже если они обёрнуты в `React.memo`! И если <code v-pre>value={{ user }}</code> передаётся новым объектом на каждый рендер родителя — контекст будет «стрелять» лишними рендерами.

---

## 2. Практические задачи (10 задач)

### Задача 1 (Лёгкая). Мемоизация дорогого вычисления `useMemo`
**Условие:**
В компоненте есть массив `items` (10 000 товаров), строка поиска `query` и счётчик `likes`. Отфильтрованный список пересчитывается на каждый лайк, даже когда `items` и `query` не менялись. Исправьте это.

**Зачем это нужно:**
Базовое применение `useMemo` для кеширования результата фильтрации.

**Пример входных и выходных данных:**
```jsx
const filteredItems = useMemo(
  () => items.filter((item) => item.name.includes(query)),
  [items, query]
);
```

<details>
<summary>💡 Подсказка</summary>

Оберните вычисление фильтра в `useMemo` с зависимостями `[items, query]`. При изменении `likes` фильтр не будет пересчитываться.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useMemo, useState } from 'react';

function ProductList({ items }) {
  const [query, setQuery] = useState('');
  const [likes, setLikes] = useState(0);

  const filteredItems = useMemo(() => {
    const q = query.toLowerCase();
    return items.filter((item) => item.name.toLowerCase().includes(q));
  }, [items, query]);

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <button onClick={() => setLikes((l) => l + 1)}>Лайки: {likes}</button>
      <ul>{filteredItems.map((i) => <li key={i.id}>{i.name}</li>)}</ul>
    </div>
  );
}
```

</details>

**Типичные ошибки:** Использовать `useMemo` для каждого примитива (`useMemo(() => a + b, [a, b])`) — накладные расходы на хук больше пользы.
**Вопросы интервьюера:** Гарантирует ли React, что `useMemo` никогда не пересчитает значение? *(Нет, это оптимизация, а не семантическая гарантия — React может сбросить кеш, например, при приостановке рендера).*

---

### Задача 2 (Лёгкая). Почему `React.memo` не сработал
**Условие:**
Дочерний компонент обёрнут в `React.memo`, но всё равно перерендеривается при каждом клике в родителе:
```jsx
const Child = React.memo(function Child({ onClick }) {
  console.log('Child render');
  return <button onClick={onClick}>Нажми</button>;
});

function Parent() {
  const [count, setCount] = useState(0);
  return <Child onClick={() => setCount(count + 1)} />;
}
```
Почему так происходит и как исправить?

**Зачем это нужно:**
Проверяет понимание того, что `React.memo` делает shallow-compare props, а стрелочная функция создаётся заново на каждом рендере.

**Пример входных и выходных данных:**
После исправления при клике меняется `count` в родителе, а `'Child render'` не выводится.

<details>
<summary>💡 Подсказка</summary>

Каждый рендер `Parent` создаёт новую ссылку на функцию `onClick`. Стабилизируйте её через `useCallback`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
function Parent() {
  const [count, setCount] = useState(0);
  const handleClick = useCallback(() => {
    setCount((prev) => prev + 1);
  }, []); // Нет зависимостей, потому что используем функциональное обновление

  return (
    <>
      <p>Родитель: {count}</p>
      <Child onClick={handleClick} />
    </>
  );
}
```

</details>

**Типичные ошибки:** Оборачивать компонент в `React.memo`, но передавать ему свежие стрелки/объекты в props.
**Вопросы интервьюера:** Как работает `useCallback(fn, deps)`? *(Возвращает мемоизированную версию функции, которая меняется только при изменении `deps`).*

---

### Задача 3 (Лёгкая). Мемоизация объекта-пропса
**Условие:**
`Parent` передаёт в `Child` объект стилей <code v-pre>style={{ color: 'red' }}</code> и объект <code v-pre>config={{ theme: 'dark' }}</code>. `Child` обёрнут в `React.memo`. Почему он ререндерится и как это исправить?

**Зачем это нужно:**
Проверяет, что правило ссылочного равенства касается не только функций, но и любых объектов (включая inline-стили).

**Пример входных и выходных данных:**
После исправления `Child` не ререндерится при изменении несвязанного state родителя.

<details>
<summary>💡 Подсказка</summary>

Вынесите константные объекты за пределы компонента или оберните в `useMemo` с пустым массивом зависимостей.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
const CONFIG = { theme: 'dark' }; // Константа вне компонента

function Parent() {
  const [tick, setTick] = useState(0);
  const style = useMemo(() => ({ color: 'red' }), []);

  return <Child config={CONFIG} style={style} />;
}
```

</details>

**Типичные ошибки:** Думать, что `React.memo` сравнивает объекты по содержимому.
**Вопросы интервьюера:** Можно ли передать вторым аргументом в `React.memo` свою функцию сравнения? *(Да: `React.memo(Child, (prev, next) => prev.id === next.id)`, но писать глубокое сравнение на каждый рендер часто дороже самого рендера).*

---

### Задача 4 (Средняя). Когда `useCallback` НЕ нужен
**Условие:**
Нужно ли оборачивать в `useCallback` обработчик `onChange` у обычного `<input>` внутри формы, если он не передаётся в мемоизированные дочерние компоненты?

**Зачем это нужно:**
Защита от «преждевременной оптимизации». `useCallback` имеет свою стоимость (память + сравнение зависимостей).

**Пример входных и выходных данных:**
Обоснованный ответ с пояснением.

<details>
<summary>💡 Подсказка</summary>

Стандартный DOM-элемент `<input>` не обёрнут в `React.memo`, поэтому новая ссылка на обработчик ничего не ломает и не вызывает лишних рендеров.

</details>

<details>
<summary>✅ Решение</summary>

**Нет, не нужен.** В этом случае `useCallback` бесполезен:
1. Обычный `<input>` — это хост-элемент React, он не делает мемоизированного сравнения пропсов.
2. Сам `useCallback` — это вызов хука, сравнение массива зависимостей и хранение старой функции в памяти.
3. Оборачивать функции в `useCallback` стоит в двух случаях:
   - они передаются в компонент, обёрнутый в `React.memo`;
   - они используются внутри других хуков (`useEffect`, `useMemo`) в качестве зависимости.

</details>

**Типичные ошибки:** Обертывать все функции в компоненте в `useCallback` «на всякий случай».
**Вопросы интервьюера:** Почему `useCallback` без `React.memo` у ребёнка бессмысленен для производительности? *(Потому что ребёнок всё равно ререндерится вместе с родителем, независимо от ссылок на его пропсы).*

---

### Задача 5 (Средняя). Проблема лишних рендеров через `useContext`
**Условие:**
```jsx
function App() {
  const [user, setUser] = useState({ name: 'Аня' });
  const [count, setCount] = useState(0);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      <Sidebar /> {/* Использует useContext(UserContext) */}
    </UserContext.Provider>
  );
}
```
При каждом клике, меняющем `count`, `Sidebar` перерендеривается, хотя `user` не менялся. Почему и как исправить?

**Зачем это нужно:**
Классическая проблема производительности Context API: нестабильная ссылка на `value`.

**Пример входных и выходных данных:**
После исправления изменение `count` не перерендеривает `Sidebar`.

<details>
<summary>💡 Подсказка</summary>

На каждом рендере `App` создаётся новый объект `{ user, setUser }`. Оберните его в `useMemo` с зависимостью `[user]`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
function App() {
  const [user, setUser] = useState({ name: 'Аня' });
  const [count, setCount] = useState(0);

  // Ссылка на value меняется только когда меняется user
  const contextValue = useMemo(() => ({ user, setUser }), [user]);

  return (
    <UserContext.Provider value={contextValue}>
      <Sidebar />
    </UserContext.Provider>
  );
}
```

</details>

**Типичные ошибки:** Думать, что `React.memo(Sidebar)` спасёт от обновления контекста — **нет**, потребители контекста перерендериваются при смене `value` всегда!
**Вопросы интервьюера:** Как разделить быстро меняющиеся и редко меняющиеся данные в Context? *(Разбить на два отдельных контекста или использовать селекторы в Zustand/Redux).*

---

### Задача 6 (Средняя). Тёмная тема через `createContext` и кастомный хук
**Условие:**
Создайте `ThemeContext`, провайдер `ThemeProvider` с переключателем `toggleTheme()` и хук `useTheme()`, который бросает понятную ошибку, если вызван вне провайдера.

**Зачем это нужно:**
Стандартный шаблон организации контекста в React-приложениях.

**Пример входных и выходных данных:**
```jsx
const { theme, toggleTheme } = useTheme();
```

<details>
<summary>💡 Подсказка</summary>

Создайте контекст со значением по умолчанию `null`. В `useTheme` проверяйте `if (ctx === null) throw new Error(...)`. Мемоизируйте `value` провайдера.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { createContext, useContext, useMemo, useState } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');

  const value = useMemo(
    () => ({
      theme,
      toggleTheme: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')),
    }),
    [theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (ctx === null) {
    throw new Error('useTheme должен использоваться внутри ThemeProvider');
  }
  return ctx;
}
```

</details>

**Типичные ошибки:** Забыть `useMemo` для `value` — любой рендер `ThemeProvider` будет дёргать всё дерево.
**Вопросы интервьюера:** Почему `toggleTheme` не нужно оборачивать в `useCallback` отдельно? *(Потому что вся функция `value` уже мемоизирована через `useMemo`, и `toggleTheme` пересоздаётся только вместе с `theme`).*

---

### Задача 7 (Сложная). Цепочка зависимостей в `useCallback`
**Условие:**
```jsx
function Search({ query, onSearch }) {
  const [filters, setFilters] = useState({ sort: 'asc' });

  const handleSearch = useCallback(() => {
    onSearch(query, filters);
  }, [query]); // Забыли filters!

  useEffect(() => {
    handleSearch();
  }, [handleSearch]);
}
```
Найдите две ошибки в коде и исправьте их.

**Зачем это нужно:**
Проверяет взаимодействие `useCallback` и `useEffect`: неполный список зависимостей в `useCallback` приводит к stale closure внутри `useEffect`.

**Пример входных и выходных данных:**
После исправления поиск запускается и при смене `query`, и при смене `filters` (или `onSearch`).

<details>
<summary>💡 Подсказка</summary>

В `useCallback` нужно добавить `filters` и `onSearch` в зависимости. Если `onSearch` приходит от родителя без `useCallback`, эффект всё равно будет стрелять на каждый рендер.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
const handleSearch = useCallback(() => {
  onSearch(query, filters);
}, [query, filters, onSearch]);

useEffect(() => {
  handleSearch();
}, [handleSearch]);
```
Если `filters` — объект, который меняется редко, можно хранить его поля отдельно (`[query, filters.sort, onSearch]`), чтобы избежать лишних срабатываний при создании нового объекта с тем же `sort`.

</details>

**Типичные ошибки:** Игнорировать предупреждения `react-hooks/exhaustive-deps` — они почти всегда указывают на реальный баг.
**Вопросы интервьюера:** Как избежать пересоздания `handleSearch` при каждом рендере родителя? *(Попросить родителя обернуть `onSearch` в `useCallback` или хранить последний `onSearch` в `useRef`).*

---

### Задача 8 (Сложная). Хук `useEvent` / стабильная функция без зависимостей
**Условие:**
Вам нужно вызвать `onSubmit` внутри `setTimeout` через 3 секунды после клика, причём таймер **не должен** перезапускаться при смене пропса `onSubmit`, но при этом должен вызваться **самый свежий** `onSubmit`. Реализуйте это через `useRef`.

**Зачем это нужно:**
Продвинутый паттерн «последней ссылки» (latest ref), который решает проблему stale closure без перезапуска эффектов.

**Пример входных и выходных данных:**
Таймер запускается один раз по клику, а колбэк вызывает актуальную версию `onSubmit`.

<details>
<summary>💡 Подсказка</summary>

Сохраните `onSubmit` в `ref`, обновляйте `ref.current` в `useEffect` (или `useLayoutEffect`) при каждом рендере, а в `setTimeout` вызывайте `ref.current()`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useEffect, useRef } from 'react';

function DelayedSubmit({ onSubmit, delay = 3000 }) {
  const savedCallback = useRef(onSubmit);

  useEffect(() => {
    savedCallback.current = onSubmit;
  }, [onSubmit]);

  const schedule = () => {
    setTimeout(() => {
      savedCallback.current(); // Всегда свежая функция!
    }, delay);
  };

  return <button onClick={schedule}>Отправить через 3 сек</button>;
}
```
Именно так устроен предлагаемый хук `useEffectEvent` в новых версиях React.

</details>

**Типичные ошибки:** Добавлять `onSubmit` в зависимости `useEffect`, из-за чего таймер сбрасывается при каждом рендере родителя.
**Вопросы интервьюера:** Почему нельзя просто обновлять `savedCallback.current = onSubmit` прямо в теле рендера? *(При Concurrent Rendering рендер может быть прерван, и ref будет указывать на незакоммиченную версию пропсов).*

---

### Задача 9 (Сложная). Мемоизация списка элементов
**Условие:**
В компоненте рендерится список из 1000 элементов `<Row key={item.id} item={item} onSelect={...} />`. Каждый `Row` обёрнут в `React.memo`, но при клике на один элемент ререндерятся все 1000 строк. Почему и как это исправить?

**Зачем это нужно:**
Реальный кейс оптимизации больших списков: нестабильный колбэк и неправильный выбор `selectedItem` в пропсах.

**Пример входных и выходных данных:**
При выборе строки ререндерятся только старая выбранная строка и новая выбранная строка.

<details>
<summary>💡 Подсказка</summary>

1) Стабилизируйте `onSelect` через `useCallback` с функциональным обновлением. 2) Передавайте в `Row` не весь объект `selectedItem`, а примитивный булев флаг `isSelected={selectedId === item.id}`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
const Row = React.memo(function Row({ item, isSelected, onSelect }) {
  console.log('Render row', item.id);
  return (
    <div style={{ background: isSelected ? '#eef' : 'transparent' }} onClick={() => onSelect(item.id)}>
      {item.name}
    </div>
  );
});

function List({ items }) {
  const [selectedId, setSelectedId] = useState(null);

  const handleSelect = useCallback((id) => {
    setSelectedId(id); // Стабильная функция
  }, []);

  return items.map((item) => (
    <Row
      key={item.id}
      item={item}
      isSelected={selectedId === item.id} // Примитивный boolean!
      onSelect={handleSelect}
    />
  ));
}
```
При смене `selectedId` у 998 строк все пропсы (`item`, `isSelected`, `onSelect`) остаются равными по ссылке/значению — `React.memo` пропускает их рендер.

</details>

**Типичные ошибки:** Передавать в `Row` индекс `index` и колбэк `() => onSelect(index)` — новая стрелка на каждой строке при каждом рендере ломает `React.memo` у всего списка!
**Вопросы интервьюера:** Что делать, если нужно передать дополнительные данные в колбэк строки? *(Передавать `id` аргументом в обработчик: `onSelect(item.id)`, чтобы сама функция `onSelect` оставалась единой и стабильной).*

---

### Задача 10 (Сложная). Сравнение `useMemo`, `useCallback` и `React.memo`
**Условие:**
Заполните таблицу соответствий:
1. Кеширует функцию между рендерами → ?
2. Пропускает рендер компонента при неизменных пропсах → ?
3. Кеширует результат вычисления (объект, массив, число) → ?
4. Позволяет читать глобальные данные без передачи через пропсы → ?

**Зачем это нужно:**
Финальная проверка того, что кандидат не путает назначение четырёх ключевых API.

**Пример входных и выходных данных:**
Четыре правильных сопоставления.

<details>
<summary>💡 Подсказка</summary>

Вспомните, что возвращает каждый инструмент: значение, функцию, обёрнутый компонент или значение из провайдера.

</details>

<details>
<summary>✅ Решение</summary>

| Задача | Инструмент |
| :--- | :--- |
| 1. Кеширует функцию | `useCallback` |
| 2. Пропускает рендер по пропсам | `React.memo` |
| 3. Кеширует результат вычисления | `useMemo` |
| 4. Читает данные из провайдера | `useContext` |

`useCallback(fn, deps)` === `useMemo(() => fn, deps)`.

</details>

**Типичные ошибки:** Пытаться заменить `React.memo` на `useMemo(() => <Child />, [prop])` для всего дерева — это работает локально, но хуже читается и не является стандартным подходом.
**Вопросы интервьюера:** Можно ли использовать `useMemo` для мемоизации JSX? *(Да, например `const content = useMemo(() => <HeavyTree />, [data])`, но для целых компонентов лучше `React.memo`).*

---

## 3. Самопроверка по теме (5 вопросов)

<details>
<summary>1. В чём разница между <code>useMemo</code> и <code>useCallback</code>?</summary>

<code>useMemo</code> кеширует результат вызова функции (любое значение), а <code>useCallback</code> — саму функцию.

</details>
<details>
<summary>2. Почему <code>React.memo</code> не предотвращает рендер, если родитель передаёт inline-стрелку в пропсах?</summary>

Стрелка создаётся заново при каждом рендере родителя, и shallow-сравнение пропсов видит новую ссылку.

</details>
<details>
<summary>3. Спасает ли <code>React.memo</code> от перерендера при изменении значения <code>Context.Provider</code>?</summary>

Нет. Все компоненты, подписанные на контекст через <code>useContext</code>, перерендериваются при смене <code>value</code> независимо от <code>React.memo</code>.

</details>
<details>
<summary>4. Когда НЕ стоит использовать <code>useCallback</code>?</summary>

Когда функция не передаётся в мемоизированные компоненты и не является зависимостью других хуков.

</details>
<details>
<summary>5. Как сравнивает пропсы <code>React.memo</code> по умолчанию?</summary>

Поверхностно (shallow compare) по каждому ключу через <code>Object.is</code>.

</details>

## 4. Трекер прогресса по теме

- [ ] Понимаю теорию
- [ ] Решил все 10 задач без подсказок
- [ ] Могу объяснить тему своими словами
- [ ] Знаю типичные ошибки
- [ ] Прошёл самопроверку (5 вопросов по теме)

| Номер | Название задачи | Статус | Дата | Комментарий |
| :-: | :--- | :--- | :-: | :--- |
| 1 | Мемоизация фильтрации через `useMemo` | ⬜ Не начато | | |
| 2 | Почему не сработал `React.memo` с функцией | ⬜ Не начато | | |
| 3 | Мемоизация объекта-пропса | ⬜ Не начато | | |
| 4 | Когда `useCallback` не нужен | ⬜ Не начато | | |
| 5 | Лишние рендеры через `useContext` | ⬜ Не начато | | |
| 6 | `ThemeContext` и хук `useTheme` | ⬜ Не начато | | |
| 7 | Цепочка зависимостей в `useCallback` | ⬜ Не начато | | |
| 8 | Паттерн «последней ссылки» (`useRef`) | ⬜ Не начато | | |
| 9 | Мемоизация строк большого списка | ⬜ Не начато | | |
| 10 | Сравнение `useMemo`, `useCallback`, `React.memo` | ⬜ Не начато | | |

---

[← React 3. Хуки состояния](03-state-hooks.md) | [К оглавлению React](README.md) | [Далее: React 5. Кастомные хуки →](05-custom-hooks.md)
