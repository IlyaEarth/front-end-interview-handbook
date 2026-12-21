# React 7. Управление состоянием: Lifting State Up, Context, Redux, Zustand

**Уровень:** средний → продвинутый · **Задач:** 10 · **Время на тему:** 3 часа

---

## 1. Теория

### 1.1. Где должно жить состояние
1. **Локальное состояние (`useState`)** — если нужно только одному компоненту (открыт/закрыт дропдаун).
2. **Поднятие состояния вверх (Lifting State Up)** — если состояние нужно двум компонентам: поднимаем его в ближайшего общего родителя и передаём вниз через props.
3. **Context API** — для редко меняющихся глобальных данных (тема, язык, текущий пользователь).
4. **Сторы (Redux Toolkit, Zustand, Jotai)** — для часто меняющегося глобального состояния с селекторами, middleware и DevTools.

### 1.2. Сравнение инструментов

| Инструмент | Когда выбирать | Плюсы | Минусы |
| :--- | :--- | :--- | :--- |
| **`useState` + lifting** | Состояние 2–3 соседних компонентов | Нет зависимостей, просто | Prop drilling при глубоком дереве |
| **Context API** | Тема, auth, редкие обновления | Встроен в React | Перерендер всех потребителей при смене `value`, нет селекторов |
| **Redux Toolkit (RTK)** | Большие команды, сложные потоки данных, строгие соглашения | DevTools, middleware (RTK Query), предсказуемость | Больше кода и концепций |
| **Zustand** | Нужен лёгкий глобальный стор без boilerplate | Маленький API, селекторы из коробки, нет провайдеров | Меньше встроенных соглашений, чем в Redux |

```js
// Zustand в 10 строк:
import { create } from 'zustand';

const useCartStore = create((set) => ({
  items: [],
  addItem: (item) => set((state) => ({ items: [...state.items, item] })),
  clear: () => set({ items: [] }),
}));

// В компоненте (подписка только на items):
const items = useCartStore((state) => state.items);
```

---

## 2. Практические задачи (10 задач)

### Задача 1 (Лёгкая). Поднятие состояния (Lifting State Up)
**Условие:**
Компонент `TemperatureInput` (ввод градусов) и `TemperatureDisplay` (показ в Фаренгейтах) должны быть синхронизированы. Оба сейчас имеют свой `useState` и рассинхронизированы. Перепишите код через поднятие состояния.

**Зачем это нужно:**
Базовый принцип React: единый источник правды (single source of truth) в общем родителе.

**Пример входных и выходных данных:**
Ввод `25` в `TemperatureInput` мгновенно показывает `77°F` в `TemperatureDisplay`.

<details>
<summary>💡 Подсказка</summary>

Поднимите `celsius` и `setCelsius` в компонент `Converter`, а детям передайте значение и колбэк изменения.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useState } from 'react';

function TemperatureInput({ value, onChange }) {
  return <input type="number" value={value} onChange={(e) => onChange(e.target.value)} />;
}

function TemperatureDisplay({ celsius }) {
  return <p>По Фаренгейту: {(Number(celsius) * 1.8 + 32).toFixed(1)}°F</p>;
}

function Converter() {
  const [celsius, setCelsius] = useState('');

  return (
    <div>
      <TemperatureInput value={celsius} onChange={setCelsius} />
      <TemperatureDisplay celsius={celsius} />
    </div>
  );
}
```
Теперь `celsius` хранится в одном месте — в `Converter`.

</details>

**Типичные ошибки:** Синхронизировать два независимых state через `useEffect` у обоих компонентов — получается цикл обновлений.
**Вопросы интервьюера:** Какой минус у поднятия состояния слишком высоко? *(Ререндер всего поддерева родителя и передача пропсов через много промежуточных уровней).*

---

### Задача 2 (Лёгкая). Проблема Prop Drilling
**Условие:**
Дан код:
```jsx
<App user={user}>
  <Layout user={user}>
    <Sidebar user={user}>
      <UserBadge user={user} />
    </Sidebar>
  </Layout>
</App>
```
`Layout` и `Sidebar` не используют `user`, а только прокидывают его вниз. Как решить эту проблему двумя способами без сторонних библиотек?

**Зачем это нужно:**
Проверяет понимание prop drilling и способов борьбы с ним (композиция и Context).

**Пример входных и выходных данных:**
`Layout` и `Sidebar` больше не принимают `user` в пропсах.

<details>
<summary>💡 Подсказка</summary>

Способ 1: передавать `<UserBadge />` как `children` (композиция). Способ 2: `UserContext.Provider` + `useContext` внутри `UserBadge`.

</details>

<details>
<summary>✅ Решение</summary>

**Способ 1: Композиция через `children`**
```jsx
function App() {
  const [user] = useState({ name: 'Аня' });
  return (
    <Layout>
      <Sidebar>
        <UserBadge user={user} /> {/* Передаём готовый элемент вниз! */}
      </Sidebar>
    </Layout>
  );
}
function Layout({ children }) { return <div className="layout">{children}</div>; }
function Sidebar({ children }) { return <aside>{children}</aside>; }
```

**Способ 2: Context**
```jsx
const UserContext = createContext(null);
// В App: <UserContext.Provider value={user}>...</UserContext.Provider>
// В UserBadge: const user = useContext(UserContext);
```

</details>

**Типичные ошибки:** Сразу тянуть Redux для проблемы, которую решает композиция за 5 строк.
**Вопросы интервьюера:** Почему композиция через `children` не вызывает ререндер `UserBadge` при ререндере `Layout`? *(Потому что элемент `<UserBadge />` создаётся в `App`, а `Layout` просто отображает ту же ссылку на React-элемент).*

---

### Задача 3 (Лёгкая). Селекторы в Zustand
**Условие:**
В сторе Zustand хранятся `{ user, notifications, theme }`. Компонент `Avatar` подписан на весь стор: `const store = useStore()`. Почему он ререндерится при добавлении уведомления, и как исправить?

**Зачем это нужно:**
Проверяет понимание селекторов — главного инструмента производительности в Zustand и Redux.

**Пример входных и выходных данных:**
После исправления `Avatar` ререндерится только при изменении `user`.

<details>
<summary>💡 Подсказка</summary>

Передайте в `useStore` функцию-селектор, возвращающую только нужный кусок: `(state) => state.user`.

</details>

<details>
<summary>✅ Решение</summary>

```js
// ❌ Подписка на весь стор — ререндер при любом изменении
const store = useStore();

// ✅ Подписка только на user
const user = useStore((state) => state.user);
const isAuthenticated = useStore((state) => Boolean(state.user));
```
Zustand сравнивает результат селектора через `Object.is` и пропускает рендер, если выбранный кусок не изменился.

</details>

**Типичные ошибки:** Возвращать из селектора новый объект на каждый вызов: `(state) => ({ name: state.user.name })` — это создаёт новую ссылку и ререндерит на каждый чих (нужен `useShallow` из `zustand/react/shallow`).
**Вопросы интервьюера:** Как подписаться сразу на два поля в Zustand без лишних рендеров? *(Через `useShallow((state) => ({ user: state.user, theme: state.theme }))`).*

---

### Задача 4 (Средняя). Мини-стор на `useSyncExternalStore` + `EventEmitter`
**Условие:**
У вас есть класс ванильного стора `VanillaStore` с методами `getState()`, `setState(partial)` и `subscribe(listener)`. Напишите React-хук `useStore(store, selector)`, который подключает этот стор к React через `useSyncExternalStore`.

**Зачем это нужно:**
Показывает, как работают под капотом все библиотеки управления состоянием (Redux, Zustand).

**Пример входных и выходных данных:**
```jsx
const count = useStore(counterStore, (s) => s.count);
```

<details>
<summary>💡 Подсказка</summary>

Передайте в `useSyncExternalStore` три аргумента: `store.subscribe.bind(store)`, функцию чтения снимка `() => selector(store.getState())` и серверный снимок.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useSyncExternalStore } from 'react';

function useStore(store, selector) {
  return useSyncExternalStore(
    (callback) => store.subscribe(callback),
    () => selector(store.getState()),
    () => selector(store.getInitialState())
  );
}
```
Главное требование: `getSnapshot` должен возвращать **стабильную ссылку**, если данные не изменились (иначе React уйдёт в бесконечный цикл).

</details>

**Типичные ошибки:** Возвращать из `getSnapshot` новый объект `{ ...store.getState() }` — React выдаст ошибку `Maximum update depth exceeded`!
**Вопросы интервьюера:** Почему нельзя просто написать `useEffect(() => store.subscribe(() => forceUpdate()), [])`? *(При Concurrent Rendering возможен tearing между чтением стора и подпиской).*

---

### Задача 5 (Средняя). Базовый слайс Redux Toolkit (`createSlice`)
**Условие:**
Напишите slice корзины на Redux Toolkit (`createSlice`) с редьюсерами `addItem`, `removeItem` и `clearCart`. Объясните, почему в RTK можно писать `state.items.push(item)` без нарушения иммутабельности.

**Зачем это нужно:**
RTK — стандарт индустрии для Redux. Вопрос про `push` внутри `createSlice` встречается на каждом втором собеседовании!

**Пример входных и выходных данных:**
```js
dispatch(addItem({ id: 1, title: 'Книга', price: 500 }));
```

<details>
<summary>💡 Подсказка</summary>

Внутри RTK используется библиотека Immer: она оборачивает state в Proxy-«черновик» (draft), отслеживает мутации и строит новый иммутабельный объект автоматически.

</details>

<details>
<summary>✅ Решение</summary>

```js
import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    addItem(state, action) {
      // Это НЕ мутирует реальный state! Immer перехватывает изменение черновика
      state.items.push(action.payload);
    },
    removeItem(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const { addItem, removeItem, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
```

</details>

**Типичные ошибки:** Пытаться и мутировать `state`, и одновременно `return` новый объект в одном редьюсере RTK — Immer выбросит ошибку!
**Вопросы интервьюера:** Что такое Immer? *(Библиотека для работы с иммутабельными структурами через «мутирующий» синтаксис на основе Proxy).*

---

### Задача 6 (Средняя). Асинхронность в Redux Toolkit (`createAsyncThunk`)
**Условие:**
Напишите thunk `fetchUserById(id)` через `createAsyncThunk` и обработайте состояния `pending`, `fulfilled`, `rejected` в слайсе через `extraReducers` (`builder`).

**Зачем это нужно:**
Проверяет умение работать с асинхронными запросами в экосистеме Redux.

**Пример входных и выходных данных:**
```js
dispatch(fetchUserById(42));
// status: 'idle' → 'loading' → 'succeeded' / 'failed'
```

<details>
<summary>💡 Подсказка</summary>

Создайте thunk через `createAsyncThunk('user/fetchById', async (id) => ...)`. В `extraReducers` добавьте обработчики `builder.addCase(fetchUserById.pending, ...)` и т.д.

</details>

<details>
<summary>✅ Решение</summary>

```js
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export const fetchUserById = createAsyncThunk(
  'user/fetchById',
  async (id, { signal }) => {
    const res = await fetch(`/api/users/${id}`, { signal });
    if (!res.ok) throw new Error('Ошибка загрузки');
    return res.json();
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState: { data: null, status: 'idle', error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserById.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.data = action.payload;
      })
      .addCase(fetchUserById.rejected, (state, action) => {
        if (action.error.name === 'AbortError') return;
        state.status = 'failed';
        state.error = action.error.message;
      });
  },
});
```

</details>

**Типичные ошибки:** Писать асинхронную логику прямо внутри редьюсера слайса — редьюсеры должны быть чистыми и синхронными!
**Вопросы интервьюера:** Как в RTK Query сделать то же самое декларативно? *(`createApi` с `endpoints: (builder) => ({ getUser: builder.query({ query: (id) => \`/users/\${id}\` }) })` — кеширование и хуки генерируются автоматически).*

---

### Задача 7 (Сложная). Нормализация состояния в сторе
**Условие:**
В сторе посты хранятся вложенными комментариями:
```js
posts = [
  { id: 'p1', title: 'Пост 1', comments: [{ id: 'c1', text: '...' }, { id: 'c2', text: '...' }] },
];
```
При обновлении комментария `c2` приходится пересоздавать весь пост `p1`. Как нормализовать состояние, чтобы обновление комментария было дешёвым?

**Зачем это нужно:**
Принцип нормализации состояния (как в базах данных) — ключевой навык для больших Redux/Zustand-сторов.

**Пример входных и выходных данных:**
```js
{
  posts: { byId: { p1: { id: 'p1', title: 'Пост 1', commentIds: ['c1', 'c2'] } }, allIds: ['p1'] },
  comments: { byId: { c1: {...}, c2: {...} }, allIds: ['c1', 'c2'] }
}
```

<details>
<summary>💡 Подсказка</summary>

Разделите сущности по отдельным словарям `byId` + массивам `allIds` и замените вложенные объекты на массивы их `id`.

</details>

<details>
<summary>✅ Решение</summary>

```js
const normalizedState = {
  posts: {
    byId: {
      p1: { id: 'p1', title: 'Пост 1', commentIds: ['c1', 'c2'] },
    },
    allIds: ['p1'],
  },
  comments: {
    byId: {
      c1: { id: 'c1', postId: 'p1', text: 'Первый' },
      c2: { id: 'c2', postId: 'p1', text: 'Второй' },
    },
    allIds: ['c1', 'c2'],
  },
};

// Обновление комментария c2 трогает ТОЛЬКО comments.byId.c2, пост p1 не меняется:
function updateComment(state, id, text) {
  return {
    ...state,
    comments: {
      ...state.comments,
      byId: {
        ...state.comments.byId,
        [id]: { ...state.comments.byId[id], text },
      },
    },
  };
}
```

</details>

**Типичные ошибки:** Хранить глубоко вложенные дублирующиеся сущности — любое изменение вложенного элемента вызывает каскадное копирование родителей.
**Вопросы интервьюера:** Какой минус у нормализации? *(Нужно писать селекторы для сборки связанных данных при чтении).*

---

### Задача 8 (Сложная). Разделение серверного и клиентского состояния
**Условие:**
В компоненте смешаны в один `useState`: список товаров с сервера, выбранная категория и открытая модалка. Объясните, как правильно разделить это состояние в современном приложении.

**Зачем это нужно:**
Архитектурный вопрос: **server state** (кешируемый, асинхронный, принадлежит серверу) и **client state** (UI, принадлежит браузеру) требуют разных инструментов.

**Пример входных и выходных данных:**
Правильная архитектура распределения трёх кусков состояния.

<details>
<summary>💡 Подсказка</summary>

Товары с сервера — это server state (TanStack Query / RTK Query / SWR). Категория и модалка — client state (локальный `useState` или URL search params для категории).

</details>

<details>
<summary>✅ Решение</summary>

```jsx
// 1. Server State — TanStack Query управляет кешем, загрузкой, ошибками и обновлением
const { data: products, isLoading } = useQuery({
  queryKey: ['products', category],
  queryFn: () => fetchProducts(category),
});

// 2. Client State (UI) — локальный useState
const [isModalOpen, setIsModalOpen] = useState(false);

// 3. Фильтр/категория — отлично живёт в URL (шарится ссылкой и работает кнопка "Назад")
const [searchParams, setSearchParams] = useSearchParams();
const category = searchParams.get('category') ?? 'all';
```
Хранить серверные данные в глобальном Redux вручную — устаревший подход, который заставляет писать тонны кода для кеширования и инвалидации.

</details>

**Типичные ошибки:** Дублировать серверные данные в глобальном клиентском сторе без стратегии инвалидации кеша.
**Вопросы интервьюера:** Почему TanStack Query называют не стейт-менеджером, а библиотекой для работы с server state? *(Она решает специфические проблемы асинхронных данных: кеш, stale-while-revalidate, фоновые обновления, retry).*

---

### Задача 9 (Сложная). Промежуточное ПО (Middleware) для логирования действий
**Условие:**
Напишите мини-middleware для Redux в виде каррированной функции `loggerMiddleware`, которая логирует `action.type`, предыдущее состояние и новое состояние после выполнения действия.

**Зачем это нужно:**
Проверяет понимание каррирования и цепочки middleware в Redux (`store => next => action => ...`).

**Пример входных и выходных данных:**
При каждом `dispatch` в консоль выводятся тип действия и diff состояния.

<details>
<summary>💡 Подсказка</summary>

Возвращайте три вложенные функции: `({ getState }) => (next) => (action) => { ... }`. Вызовите `next(action)`, чтобы передать действие дальше по цепочке.

</details>

<details>
<summary>✅ Решение</summary>

```js
const loggerMiddleware = ({ getState }) => (next) => (action) => {
  console.group(`Action: ${action.type}`);
  console.log('Prev state:', getState());
  const result = next(action); // Передаём действие следующему middleware / редьюсеру
  console.log('Next state:', getState());
  console.groupEnd();
  return result;
};
```
Обратите внимание на сигнатуру `next(action)` — если забыть её вызвать или вернуть результат, действие не дойдёт до редьюсера!

</details>

**Типичные ошибки:** Не вызвать `next(action)` — приложение перестанет реагировать на `dispatch`.
**Вопросы интервьюера:** Какой знакомый вам паттерн проектирования здесь используется? *(Цепочка обязанностей / Decorator / функциональная композиция каррированных функций).*

---

### Задача 10 (Сложная). Миграция с Context на Zustand без изменения компонентов
**Условие:**
У вас есть `CounterContext` с `{ count, increment }`. Создайте Zustand-стор `useCounterStore` с тем же интерфейсом и покажите, как переписать хук `useCounter()` так, чтобы компоненты-потребители не пришлось менять вообще!

**Зачем это нужно:**
Практическая задача на адаптер: сохранение публичного API при смене внутренней реализации.

**Пример входных и выходных данных:**
Компоненты продолжают вызывать `const { count, increment } = useCounter()`.

<details>
<summary>💡 Подсказка</summary>

Создайте стор Zustand, а внутри `useCounter()` вызовите селекторы `useCounterStore((s) => s.count)` и `useCounterStore((s) => s.increment)` и верните объект в прежнем формате.

</details>

<details>
<summary>✅ Решение</summary>

```js
import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

const useCounterStore = create((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
}));

// Адаптер: старый хук теперь читает из Zustand!
export function useCounter() {
  return useCounterStore(
    useShallow((state) => ({ count: state.count, increment: state.increment }))
  );
}
```
Теперь `CounterProvider` больше не нужен, компоненты не зависят от дерева провайдеров, а ререндерятся только при изменении `count`.

</details>

**Типичные ошибки:** Возвращать новый объект из селектора без `useShallow` — вызовет бесконечные ререндеры.
**Вопросы интервьюера:** Какой принцип проектирования здесь продемонстрирован? *(Адаптер / инкапсуляция деталей реализации за стабильным интерфейсом).*

---

## 3. Самопроверка по теме (5 вопросов)

<details>
<summary>1. Что такое Lifting State Up и зачем он нужен?</summary>

Поднятие общего состояния в ближайшего родителя двух компонентов, чтобы оба получали одни и те же данные и колбэки из единого источника правды.

</details>
<details>
<summary>2. В чём главный недостаток Context API для часто меняющегося состояния?</summary>

Любое изменение <code>value</code> перерендеривает всех потребителей контекста, даже если им нужна лишь малая часть данных (нет селекторов).

</details>
<details>
<summary>3. Почему в Redux Toolkit можно мутировать <code>state</code> внутри редьюсера?</summary>

Потому что RTK использует Immer, который оборачивает состояние в Proxy-черновик и сам создаёт иммутабельную копию изменённых веток.

</details>
<details>
<summary>4. Чем Zustand отличается от Redux по способу подписки компонентов?</summary>

В Zustand селектор передаётся прямо в хук <code>useStore(state =&gt; state.x)</code> с сравнением через <code>Object.is</code> без провайдеров и connect-обёрток.

</details>
<details>
<summary>5. Чем server state отличается от client state?</summary>

Server state принадлежит серверу, асинхронен и кешируется (TanStack Query / RTK Query), а client state описывает UI и живёт локально (useState, URL, лёгкие сторы).

</details>

## 4. Трекер прогресса по теме

- [ ] Понимаю теорию
- [ ] Решил все 10 задач без подсказок
- [ ] Могу объяснить тему своими словами
- [ ] Знаю типичные ошибки
- [ ] Прошёл самопроверку (5 вопросов по теме)

| Номер | Название задачи | Статус | Дата | Комментарий |
| :-: | :--- | :--- | :-: | :--- |
| 1 | Поднятие состояния конвертера температур | ⬜ Не начато | | |
| 2 | Решение Prop Drilling двумя способами | ⬜ Не начато | | |
| 3 | Селекторы в Zustand | ⬜ Не начато | | |
| 4 | Мини-стор на `useSyncExternalStore` | ⬜ Не начато | | |
| 5 | Slice корзины на Redux Toolkit | ⬜ Не начато | | |
| 6 | Асинхронность через `createAsyncThunk` | ⬜ Не начато | | |
| 7 | Нормализация состояния в сторе | ⬜ Не начато | | |
| 8 | Разделение server state и client state | ⬜ Не начато | | |
| 9 | Middleware для логирования в Redux | ⬜ Не начато | | |
| 10 | Миграция с Context на Zustand через адаптер | ⬜ Не начато | | |

---

[← React 6. Формы и списки](06-forms-lists.md) | [К оглавлению React](README.md) | [Далее: React 8. Производительность →](08-performance.md)
