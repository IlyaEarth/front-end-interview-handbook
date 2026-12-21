# React 10. Паттерны: HOC, Render Props, Compound Components

**Уровень:** средний → продвинутый · **Задач:** 10 · **Время на тему:** 3 часа

---

## 1. Теория

### 1.1. HOC (Higher-Order Component — Компонент высшего порядка)
Функция, которая принимает компонент и возвращает **новый компонент** с расширенным поведением.

```jsx
function withAuth(WrappedComponent) {
  return function WithAuth(props) {
    const user = useContext(UserContext);
    if (!user) return <p>Доступ запрещён</p>;
    return <WrappedComponent {...props} user={user} />;
  };
}
const ProtectedDashboard = withAuth(Dashboard);
```
**Минусы:** «обёрточный ад» (wrapper hell) в дереве DevTools, конфликты имён пропсов, проблемы со статическими методами. Сегодня часто заменяется кастомными хуками.

### 1.2. Render Props
Паттерн, при котором компонент принимает **функцию** в качестве пропса (или `children`) и вызывает её, передавая туда данные, чтобы потребитель сам решил, как отрендерить UI.

```jsx
<DataFetcher url="/api/user">
  {({ data, isLoading }) => (isLoading ? <p>Загрузка...</p> : <div>{data.name}</div>)}
</DataFetcher>
```

### 1.3. Compound Components (Составные компоненты)
Паттерн, при котором несколько компонентов работают вместе как единое целое и делят неявное состояние через Context (как `<select>` и `<option>` в HTML).

```jsx
<Tabs defaultValue="a">
  <Tabs.List>
    <Tabs.Tab value="a">Вкладка A</Tabs.Tab>
    <Tabs.Tab value="b">Вкладка B</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel value="a">Содержимое A</Tabs.Panel>
  <Tabs.Panel value="b">Содержимое B</Tabs.Panel>
</Tabs>
```

---

## 2. Практические задачи (10 задач)

### Задача 1 (Лёгкая). HOC `withLoading`
**Условие:**
Напишите HOC `withLoading(WrappedComponent)`, который принимает пропс `isLoading`. Если `isLoading === true`, показывает `<p>Загрузка...</p>`, иначе рендерит обёрнутый компонент со всеми пропсами.

**Зачем это нужно:**
Простейший HOC — проверяет понимание композиции компонентов и проброса пропсов.

**Пример входных и выходных данных:**
```jsx
const UserListWithLoading = withLoading(UserList);
<UserListWithLoading isLoading={true} users={[]} /> // <p>Загрузка...</p>
```

<details>
<summary>💡 Подсказка</summary>

Верните функциональный компонент, который деструктурирует `isLoading` и остальные `...props`, а затем рендерит `<WrappedComponent {...props} />`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
function withLoading(WrappedComponent) {
  function WithLoading({ isLoading, ...props }) {
    if (isLoading) {
      return <p>Загрузка...</p>;
    }
    return <WrappedComponent {...props} />;
  }

  // Задаём понятное имя для React DevTools
  WithLoading.displayName = `withLoading(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;
  return WithLoading;
}
```

</details>

**Типичные ошибки:** Потерять остальные пропсы, не сделав `{...props}`.
**Вопросы интервьюера:** Зачем задавать `displayName` у HOC? *(Чтобы в React DevTools компонент назывался `withLoading(UserList)`, а не просто `WithLoading` или `Anonymous`).*

---

### Задача 2 (Лёгкая). Render Props через `children`
**Условие:**
Напишите компонент `MouseTracker`, который отслеживает координаты курсора `{ x, y }` внутри окна и передаёт их в функцию `children`.

**Зачем это нужно:**
Классическая задача на Render Props: логика в компоненте, а разметка полностью контролируется снаружи.

**Пример входных и выходных данных:**
```jsx
<MouseTracker>
  {({ x, y }) => <p>Курсор: {x}, {y}</p>}
</MouseTracker>
```

<details>
<summary>💡 Подсказка</summary>

Храните `{ x, y }` в `useState`, подписывайтесь на `mousemove` в `useEffect` и вызывайте `children({ x, y })` в рендере.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useEffect, useState } from 'react';

function MouseTracker({ children }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (e) => setPosition({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return children(position); // Вызываем функцию, передавая состояние
}
```

</details>

**Типичные ошибки:** Вернуть `children` как элемент вместо вызова `children(position)` — будет ошибка «Objects are not valid as a React child» или ничего не отрендерится.
**Вопросы интервьюера:** Чем Render Props отличается от обычного `children`? *(Обычный `children` — это готовый React-узел, а Render Props — функция, которую родитель вызывает с аргументами).*

---

### Задача 3 (Лёгкая). Проблема «обёрточного ада» (Wrapper Hell)
**Условие:**
Покажите, как выглядит дерево компонентов при трёх вложенных HOC (`withAuth(withTheme(withLoading(Component)))`), и объясните, как кастомные хуки решают эту проблему.

**Зачем это нужно:**
Проверяет понимание того, почему экосистема React перешла от HOC к хукам.

**Пример входных и выходных данных:**
Сравнение вложенных обёрток и плоской композиции хуков.

<details>
<summary>💡 Подсказка</summary>

В HOC каждая обёртка добавляет уровень в дерево и может перетереть пропсы. Хуки вызываются плоско внутри одного компонента.

</details>

<details>
<summary>✅ Решение</summary>

**HOC (Wrapper Hell):**
```jsx
export default withAuth(withTheme(withLoading(UserProfile)));
// В DevTools: WithAuth → WithTheme → WithLoading → UserProfile
// Проблемы: непонятно, какой HOC передал какой проп, конфликты имён.
```

**Кастомные хуки (плоско и явно):**
```jsx
function UserProfile() {
  const { user } = useAuth();
  const theme = useTheme();
  const { isLoading } = useLoading();

  if (isLoading) return <Spinner />;
  return <div className={theme}>{user.name}</div>;
}
```
Данные явно видны в коде, нет лишних уровней в DevTools и нет магии проброса пропсов.

</details>

**Типичные ошибки:** Использовать HOC для передачи данных, которые проще получить через хук.
**Вопросы интервьюера:** Где HOC всё ещё уместны? *(Когда нужно перехватить сам рендер компонента или обернуть сторонний классовый компонент, внутрь которого нельзя добавить хук).*

---

### Задача 4 (Средняя). Compound Components для аккордеона
**Условие:**
Создайте составной компонент `Accordion` с подкомпонентами `Accordion.Item`, `Accordion.Header` и `Accordion.Body`. При клике на заголовок открывается соответствующее тело, остальные закрываются.

**Зачем это нужно:**
Практическая реализация Compound Components через Context — очень популярный вопрос на позицию Middle+.

**Пример входных и выходных данных:**
```jsx
<Accordion>
  <Accordion.Item id="1">
    <Accordion.Header>Раздел 1</Accordion.Header>
    <Accordion.Body>Текст 1</Accordion.Body>
  </Accordion.Item>
</Accordion>
```

<details>
<summary>💡 Подсказка</summary>

Создайте `AccordionContext` для хранения `openId` и `toggle(id)`. В `Item` предоставьте свой `id` через вложенный `ItemContext`. В `Header` и `Body` читайте оба контекста.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { createContext, useContext, useState } from 'react';

const AccordionContext = createContext(null);
const ItemContext = createContext(null);

function Accordion({ children }) {
  const [openId, setOpenId] = useState(null);
  const toggle = (id) => setOpenId((prev) => (prev === id ? null : id));

  return (
    <AccordionContext.Provider value={{ openId, toggle }}>
      <div className="accordion">{children}</div>
    </AccordionContext.Provider>
  );
}

function Item({ id, children }) {
  return <ItemContext.Provider value={id}><div>{children}</div></ItemContext.Provider>;
}

function Header({ children }) {
  const { openId, toggle } = useContext(AccordionContext);
  const id = useContext(ItemContext);
  return (
    <button type="button" onClick={() => toggle(id)} aria-expanded={openId === id}>
      {children}
    </button>
  );
}

function Body({ children }) {
  const { openId } = useContext(AccordionContext);
  const id = useContext(ItemContext);
  if (openId !== id) return null;
  return <div>{children}</div>;
}

Accordion.Item = Item;
Accordion.Header = Header;
Accordion.Body = Body;
```

</details>

**Типичные ошибки:** Пытаться передать `isOpen` в каждый `Header` и `Body` вручную — теряется весь смысл Compound Components.
**Вопросы интервьюера:** Как работают статические свойства `Accordion.Item = Item` в TypeScript? *(Через пересечение типов `typeof Accordion & { Item: typeof Item; ... }`).*

---

### Задача 5 (Средняя). Составные компоненты `Select` и `Option`
**Условие:**
Реализуйте кастомный выпадающий список `Select` / `Select.Option` с состоянием `isOpen`, выбранным значением и закрытием при выборе опции.

**Зачем это нужно:**
Ещё одна классическая задача на Compound Components (как в библиотеках Radix UI / Headless UI).

**Пример входных и выходных данных:**
```jsx
<Select value={city} onChange={setCity}>
  <Select.Option value="msk">Москва</Select.Option>
  <Select.Option value="spb">Питер</Select.Option>
</Select>
```

<details>
<summary>💡 Подсказка</summary>

В `Select` храните `isOpen` и передавайте через Context `{ value, isOpen, setIsOpen, onChange }`. В `Option` вызывайте `onChange(optionValue)` и закрывайте список.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { createContext, useContext, useState } from 'react';

const SelectContext = createContext(null);

function Select({ value, onChange, children }) {
  const [isOpen, setIsOpen] = useState(false);

  const selectOption = (val) => {
    onChange(val);
    setIsOpen(false);
  };

  return (
    <SelectContext.Provider value={{ value, isOpen, setIsOpen, selectOption }}>
      <div className="select">{children}</div>
    </SelectContext.Provider>
  );
}

function Option({ value, children }) {
  const { value: selected, selectOption } = useContext(SelectContext);
  return (
    <div
      role="option"
      aria-selected={selected === value}
      onClick={() => selectOption(value)}
      style={{ fontWeight: selected === value ? 'bold' : 'normal' }}
    >
      {children}
    </div>
  );
}

Select.Option = Option;
```

</details>

**Типичные ошибки:** Не закрывать выпадающий список после выбора опции.
**Вопросы интервьюера:** Какие ARIA-атрибуты нужны кастомному `Select` для доступности? *(`role="listbox"` / `role="combobox"`, `aria-expanded`, `aria-selected`, навигация стрелками клавиатуры).*

---

### Задача 6 (Средняя). HOC `withErrorBoundary`
**Условие:**
Напишите HOC `withErrorBoundary(WrappedComponent, fallback)`, который автоматически оборачивает компонент в классовый `ErrorBoundary` и показывает `fallback` при ошибке.

**Зачем это нужно:**
Показывает, как HOC удобно применять для перехвата рендера (то, что не умеют хуки).

**Пример входных и выходных данных:**
```jsx
const SafeWidget = withErrorBoundary(Widget, <p>Ошибка виджета</p>);
```

<details>
<summary>💡 Подсказка</summary>

Создайте классовый `ErrorBoundary` и верните функциональный компонент, который рендерит `<ErrorBoundary><WrappedComponent {...props} /></ErrorBoundary>`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
function withErrorBoundary(WrappedComponent, fallback = <p>Что-то пошло не так</p>) {
  return function WithErrorBoundary(props) {
    return (
      <ErrorBoundary fallback={fallback}>
        <WrappedComponent {...props} />
      </ErrorBoundary>
    );
  };
}
```

</details>

**Типичные ошибки:** Пытаться реализовать перехват ошибок рендера через хук — невозможно.
**Вопросы интервьюера:** Почему здесь HOC подходит лучше кастомного хука? *(Потому что Error Boundary ловит ошибки именно дочерних компонентов при их рендере, а не ошибки хуков внутри текущего компонента).*

---

### Задача 7 (Сложная). Render Props для формы (`FormField`)
**Условие:**
Напишите компонент `Field`, который принимает `name`, `validate(value)` и `children` (Render Prop). Он хранит `value`, `error`, `touched` и передаёт их в `children` вместе с обработчиками `onChange` и `onBlur`.

**Зачем это нужно:**
Показывает, как строились формы до React Hook Form (паттерн Formik / Field).

**Пример входных и выходных данных:**
```jsx
<Field name="email" validate={(v) => (v.includes('@') ? '' : 'Ошибка email')}>
  {({ value, error, onChange, onBlur }) => (
    <div>
      <input value={value} onChange={onChange} onBlur={onBlur} />
      {error && <span>{error}</span>}
    </div>
  )}
</Field>
```

<details>
<summary>💡 Подсказка</summary>

Храните `{ value, error, touched }` в state. В `onBlur` ставьте `touched = true` и запускайте `validate(value)`. Показывайте ошибку только если `touched === true`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useState } from 'react';

function Field({ validate, children }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);

  const handleChange = (e) => {
    const nextValue = e.target.value;
    setValue(nextValue);
    if (touched) setError(validate(nextValue));
  };

  const handleBlur = () => {
    setTouched(true);
    setError(validate(value));
  };

  return children({
    value,
    error: touched ? error : '',
    onChange: handleChange,
    onBlur: handleBlur,
  });
}
```

</details>

**Типичные ошибки:** Показывать ошибку до того, как пользователь покинул поле (`onBlur`), — плохой UX.
**Вопросы интервьюера:** Какой недостаток у Render Props по сравнению с кастомным хуком `useField`? *(Вложенность колбэков в JSX и обязательное создание новой функции на каждый рендер).*

---

### Задача 8 (Сложная). Переписывание Render Props на кастомный хук
**Условие:**
Перепишите `MouseTracker` из задачи 2 на кастомный хук `useMousePosition()`. Сравните читаемость обоих подходов.

**Зачем это нужно:**
Проверяет умение выбирать современный инструмент вместо устаревшего паттерна.

**Пример входных и выходных данных:**
```jsx
function CursorLabel() {
  const { x, y } = useMousePosition();
  return <p>Курсор: {x}, {y}</p>;
}
```

<details>
<summary>💡 Подсказка</summary>

Перенесите `useState` и `useEffect` из `MouseTracker` в функцию `useMousePosition()` и верните объект `{ x, y }`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useEffect, useState } from 'react';

function useMousePosition() {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (e) => setPosition({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return position;
}

function CursorLabel() {
  const { x, y } = useMousePosition();
  return <p>Курсор: {x}, {y}</p>;
}
```
Код стал плоским, без вложенных колбэков, и хук можно легко комбинировать с другими хуками в одном компоненте.

</details>

**Типичные ошибки:** Думать, что Render Props полностью устарели и бесполезны — они всё ещё полезны, когда логика связана с рендером разметки (например, виртуализация списков).
**Вопросы интервьюера:** В каких случаях Render Props лучше хуков? *(Когда компонент управляет структурой DOM или нужно встроить поведение в библиотеку, где потребитель не хочет вызывать хук сам).*

---

### Задача 9 (Сложная). Гибкий Compound Component `Toggle` с Render Prop
**Условие:**
Создайте `Toggle`, который управляет состоянием `on` и предоставляет:
- `Toggle.Button` — кнопку переключения;
- `Toggle.On` — рендерит детей только когда `on === true`;
- `Toggle.Off` — рендерит детей только когда `on === false`.

**Зачем это нужно:**
Популярная задача с собеседований (по мотивам библиотеки Kent C. Dodds), соединяющая Compound Components и условный рендеринг.

**Пример входных и выходных данных:**
```jsx
<Toggle>
  <Toggle.Button>Включить/Выключить</Toggle.Button>
  <Toggle.On>Лампочка горит!</Toggle.On>
  <Toggle.Off>Лампочка выключена</Toggle.Off>
</Toggle>
```

<details>
<summary>💡 Подсказка</summary>

Создайте `ToggleContext` со значением `{ on, toggle }`. В `On` и `Off` читайте `on` из контекста и возвращайте `children` или `null`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { createContext, useContext, useState } from 'react';

const ToggleContext = createContext(null);

function Toggle({ children }) {
  const [on, setOn] = useState(false);
  const toggle = () => setOn((prev) => !prev);

  return (
    <ToggleContext.Provider value={{ on, toggle }}>
      {children}
    </ToggleContext.Provider>
  );
}

function ToggleButton({ children }) {
  const { on, toggle } = useContext(ToggleContext);
  return (
    <button type="button" onClick={toggle} aria-pressed={on}>
      {children}
    </button>
  );
}

function On({ children }) {
  const { on } = useContext(ToggleContext);
  return on ? children : null;
}

function Off({ children }) {
  const { on } = useContext(ToggleContext);
  return on ? null : children;
}

Toggle.Button = ToggleButton;
Toggle.On = On;
Toggle.Off = Off;
```

</details>

**Типичные ошибки:** Забыть проверку контекста на `null`, если кто-то использует `Toggle.On` вне `Toggle`.
**Вопросы интервьюера:** Как сделать `Toggle` управляемым извне (controlled)? *(Принимать опциональные пропсы `on` и `onChange`, а внутри использовать паттерн «controlled или uncontrolled»).*

---

### Задача 10 (Сложная). Полиморфный компонент `as` / `asChild`
**Условие:**
Реализуйте компонент `Button`, который по умолчанию рендерит `<button>`, но через пропс `as` может отрендерить `<a>` или любой другой компонент, пробросив все подходящие пропсы (`href`, `onClick`, `className`).

**Зачем это нужно:**
Паттерн полиморфных компонентов — стандарт в современных UI-библиотеках (Chakra UI, Radix `asChild`).

**Пример входных и выходных данных:**
```jsx
<Button as="a" href="/dashboard">Перейти</Button> // <a href="/dashboard">...</a>
<Button>Нажать</Button>                          // <button>...</button>
```

<details>
<summary>💡 Подсказка</summary>

Деструктурируйте `as: Component = 'button'` и остальные `...props`, затем верните `<Component {...props} />`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
function Button({ as: Component = 'button', className = '', children, ...props }) {
  return (
    <Component className={`btn ${className}`} {...props}>
      {children}
    </Component>
  );
}
```
Если `Component === 'button'` и не передан `type`, хорошим тоном будет подставить `type="button"` по умолчанию, чтобы кнопка не отправляла формы случайно.

</details>

**Типичные ошибки:** Забыть пробросить `...props` — потеряются `href`, `onClick`, `aria-*` атрибуты.
**Вопросы интервьюера:** Как типизировать полиморфный компонент в TypeScript? *(Через дженерик `C extends React.ElementType` и `React.ComponentPropsWithoutRef<C>`, чтобы для `as="a"` автодополнение подсказывало `href`).*

---

## 3. Самопроверка по теме (5 вопросов)

<details>
<summary>1. Что такое HOC (Higher-Order Component)?</summary>

Функция, которая принимает компонент и возвращает новый компонент с расширенным поведением или дополнительными пропсами.

</details>
<details>
<summary>2. Чем Render Props отличается от передачи обычного <code>children</code>?</summary>

При Render Props в <code>children</code> (или другой пропс) передаётся функция, которую родитель вызывает с данными состояния, а не готовый React-элемент.

</details>
<details>
<summary>3. Как устроены Compound Components?</summary>

Группа компонентов, работающих вместе через общий Context (например, <code>Tabs</code>, <code>Tabs.Tab</code>, <code>Tabs.Panel</code>), без необходимости вручную прокидывать состояние между ними.

</details>
<details>
<summary>4. Почему кастомные хуки часто заменяют HOC и Render Props?</summary>

Они позволяют переиспользовать логику без лишних уровней обёрток в дереве, вложенных колбэков и конфликтов имён пропсов.

</details>
<details>
<summary>5. Что делает паттерн полиморфного компонента (<code>as</code> / <code>asChild</code>)?</summary>

Позволяет изменять корневой HTML-тег или компонент, который рендерится внутри, сохраняя его стили и поведение.

</details>

## 4. Трекер прогресса по теме

- [ ] Понимаю теорию
- [ ] Решил все 10 задач без подсказок
- [ ] Могу объяснить тему своими словами
- [ ] Знаю типичные ошибки
- [ ] Прошёл самопроверку (5 вопросов по теме)

| Номер | Название задачи | Статус | Дата | Комментарий |
| :-: | :--- | :--- | :-: | :--- |
| 1 | HOC `withLoading` | ⬜ Не начато | | |
| 2 | Render Props `MouseTracker` | ⬜ Не начато | | |
| 3 | Проблема Wrapper Hell и переход на хуки | ⬜ Не начато | | |
| 4 | Compound Components `Accordion` | ⬜ Не начато | | |
| 5 | Compound Components `Select` / `Option` | ⬜ Не начато | | |
| 6 | HOC `withErrorBoundary` | ⬜ Не начато | | |
| 7 | Render Props `Field` для формы | ⬜ Не начато | | |
| 8 | Переписывание Render Props на хук | ⬜ Не начато | | |
| 9 | Гибкий `Toggle` с `On` / `Off` | ⬜ Не начато | | |
| 10 | Полиморфный компонент `Button` с `as` | ⬜ Не начато | | |

---

[← React 9. Error Boundaries и Suspense](09-error-suspense.md) | [К оглавлению React](README.md) | [Далее: React 11. Юзкейсы →](11-use-cases.md)
