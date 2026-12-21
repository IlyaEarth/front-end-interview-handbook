# React 6. Формы, списки, управляемые и неуправляемые компоненты

**Уровень:** базовый → средний · **Задач:** 10 · **Время на тему:** 2–3 часа

---

## 1. Теория

### 1.1. Управляемые (Controlled) vs Неуправляемые (Uncontrolled)

| Характеристика | Управляемый (Controlled) | Неуправляемый (Uncontrolled) |
| :--- | :--- | :--- |
| Где хранится значение | В state React (`value={state}`) | В самом DOM-элементе (`defaultValue`) |
| Как читать значение | Из переменной state | Через `ref.current.value` или `new FormData(form)` |
| Валидация при вводе | Легко (контролируем каждый символ) | Сложнее (обычно при submit) |
| Производительность на больших формах | Рендер на каждый ввод | Меньше рендеров |
| Интеграция с библиотеками | React Hook Form / Formik упрощают | Отлично подходит для простых форм и React Hook Form |

### 1.2. Списки и формы
- В списках всегда используйте стабильный `key` (id), а не индекс (см. [React 1](01-jsx-reconciliation.md)).
- Для форм используйте семантический тег `<form onSubmit={...}>` с `event.preventDefault()`.
- `FormData` позволяет собрать все поля формы одним махом без десятков `useState`.

---

## 2. Практические задачи (10 задач)

### Задача 1 (Лёгкая). Контролируемое поле ввода
**Условие:**
Напишите компонент `NameField`, где `<input>` управляется state React, а под ним выводится текст «Привет, {name}» в реальном времени.

**Зачем это нужно:**
Базовая проверка связки `value` + `onChange` в React.

**Пример входных и выходных данных:**
```jsx
<input value={name} onChange={(e) => setName(e.target.value)} />
```

<details>
<summary>💡 Подсказка</summary>

Создайте `const [name, setName] = useState('')` и передайте `value={name}` и `onChange` в инпут.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useState } from 'react';

function NameField() {
  const [name, setName] = useState('');

  return (
    <div>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Ваше имя"
      />
      <p>Привет, {name || 'гость'}!</p>
    </div>
  );
}
```

</details>

**Типичные ошибки:** Передать `value={name}` без `onChange` — инпут станет «только для чтения», вводить текст будет невозможно!
**Вопросы интервьюера:** Что будет, если `value` иногда становится `undefined` вместо строки? *(React выдаст warning о переходе от controlled к uncontrolled компоненту. Всегда используйте `value ?? ''`).*

---

### Задача 2 (Лёгкая). Неуправляемая форма через `FormData`
**Условие:**
Напишите форму входа (`email`, `password`) **без** `useState` для полей. При отправке соберите данные через `new FormData(event.currentTarget)`.

**Зачем это нужно:**
Показывает современный идиоматичный способ работы с простыми формами без лишнего boilerplate.

**Пример входных и выходных данных:**
```js
{ email: 'anya@example.com', password: '123456' }
```

<details>
<summary>💡 Подсказка</summary>

Добавьте атрибут `name` каждому инпуту. В `onSubmit` вызовите `event.preventDefault()` и преобразуйте `FormData` в объект через `Object.fromEntries`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
function LoginForm({ onLogin }) {
  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries());
    onLogin(data);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="email" name="email" required placeholder="Email" />
      <input type="password" name="password" required placeholder="Пароль" />
      <button type="submit">Войти</button>
    </form>
  );
}
```

</details>

**Типичные ошибки:** Забыть `name` у инпутов — `FormData` будет пустой!
**Вопросы интервьюера:** Чем `defaultValue` отличается от `value` в React? *(`defaultValue` задаёт начальное значение только при монтировании и дальше не контролирует инпут; `value` полностью контролирует его).*

---

### Задача 3 (Лёгкая). Чекбокс и выпадающий список (select)
**Условие:**
Создайте форму с чекбоксом «Согласен с условиями» (`agree`) и выбором роли (`role`: `'user'` / `'admin'`), управляемыми через один объект state `form`.

**Зачем это нужно:**
Проверяет, что вы знаете про `checked` у чекбокса (а не `value`) и универсальный обработчик изменений.

**Пример входных и выходных данных:**
```js
{ agree: true, role: 'admin' }
```

<details>
<summary>💡 Подсказка</summary>

Для чекбокса используйте `e.target.checked`, для `select` — `e.target.value`. Обновляйте state через computed property `[e.target.name]`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useState } from 'react';

function PreferencesForm() {
  const [form, setForm] = useState({ agree: false, role: 'user' });

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  return (
    <form>
      <label>
        <input type="checkbox" name="agree" checked={form.agree} onChange={handleChange} />
        Согласен с условиями
      </label>
      <select name="role" value={form.role} onChange={handleChange}>
        <option value="user">Пользователь</option>
        <option value="admin">Администратор</option>
      </select>
    </form>
  );
}
```

</details>

**Типичные ошибки:** Читать `e.target.value` у чекбокса — он вернёт строку `'on'`, а не `boolean`!
**Вопросы интервьюера:** Почему удобно хранить все поля формы в одном объекте state? *(Один обработчик `handleChange` на всю форму вместо пяти отдельных `useState`).*

---

### Задача 4 (Средняя). Валидация формы при отправке
**Условие:**
Добавьте к форме регистрации (`email`, `password`) валидацию при `submit`:
- `email` обязателен и должен содержать `@`;
- `password` — минимум 8 символов.
Выводите ошибки под полями и не отправляйте форму при ошибках.

**Зачем это нужно:**
Проверяет умение управлять состоянием ошибок и условным рендерингом сообщений.

**Пример входных и выходных данных:**
```js
errors = { email: 'Введите корректный email', password: 'Минимум 8 символов' }
```

<details>
<summary>💡 Подсказка</summary>

Создайте state `errors = {}`. В `handleSubmit` заполните объект ошибок; если `Object.keys(errors).length > 0` — вызовите `setErrors(errors)` и сделайте `return`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useState } from 'react';

function RegisterForm({ onSubmit }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const nextErrors = {};
    if (!form.email.includes('@')) nextErrors.email = 'Введите корректный email';
    if (form.password.length < 8) nextErrors.password = 'Минимум 8 символов';
    return nextErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      {errors.email && <p role="alert">{errors.email}</p>}

      <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      {errors.password && <p role="alert">{errors.password}</p>}

      <button type="submit">Зарегистрироваться</button>
    </form>
  );
}
```
Атрибут `noValidate` на `<form>` отключает встроенные всплывающие подсказки браузера, чтобы показывать свои кастомные ошибки.

</details>

**Типичные ошибки:** Не ставить `role="alert"` или `aria-invalid` — скринридеры не озвучат ошибку.
**Вопросы интервьюера:** В чём плюсы библиотеки Zod + React Hook Form для больших форм? *(Типобезопасная схема валидации, режимы onBlur/onChange, минимум ререндеров).*

---

### Задача 5 (Средняя). Динамический список полей ввода
**Условие:**
Напишите компонент `PhoneList`, где можно добавлять и удалять поля ввода телефонов кнопками «Добавить телефон» и «Удалить». Используйте правильные `key`.

**Зачем это нужно:**
Классическая задача на списки с состоянием: при удалении элемента из середины индексные ключи перепутают введённые номера.

**Пример входных и выходных данных:**
```js
phones = [{ id: 'p1', number: '+7...' }, { id: 'p2', number: '+7...' }]
```

<details>
<summary>💡 Подсказка</summary>

Храните каждый телефон как объект с уникальным `id` (`crypto.randomUUID()`). При удалении фильтруйте по `id`, а в `map` передавайте `key={phone.id}`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useState } from 'react';

function PhoneList() {
  const [phones, setPhones] = useState([{ id: crypto.randomUUID(), number: '' }]);

  const addPhone = () => {
    setPhones((prev) => [...prev, { id: crypto.randomUUID(), number: '' }]);
  };

  const updatePhone = (id, number) => {
    setPhones((prev) => prev.map((p) => (p.id === id ? { ...p, number } : p)));
  };

  const removePhone = (id) => {
    setPhones((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div>
      {phones.map((phone) => (
        <div key={phone.id}>
          <input
            value={phone.number}
            onChange={(e) => updatePhone(phone.id, e.target.value)}
          />
          <button type="button" onClick={() => removePhone(phone.id)}>Удалить</button>
        </div>
      ))}
      <button type="button" onClick={addPhone}>Добавить телефон</button>
    </div>
  );
}
```

</details>

**Типичные ошибки:** Использовать `key={index}` — после удаления первого телефона второй получит значение первого!
**Вопросы интервьюера:** Где взять уникальный ID на клиенте? *(`crypto.randomUUID()`, библиотека `nanoid`, или ID с сервера).*

---

### Задача 6 (Средняя). Поиск и фильтрация списка без лишнего state
**Условие:**
Дан массив `products`. Реализуйте поиск по названию и фильтр по категории. Не храните отфильтрованный список в `useState`!

**Зачем это нужно:**
Закрепляет правило: храним только исходные данные и параметры фильтрации, а результат вычисляем при рендере.

**Пример входных и выходных данных:**
Ввод в поиск или смена категории мгновенно обновляет список.

<details>
<summary>💡 Подсказка</summary>

Храните в state только `query` и `category`. Вычисляйте `visibleProducts = products.filter(...)` прямо в теле компонента.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useState } from 'react';

function ProductFilter({ products, categories }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const visibleProducts = products.filter((p) => {
    const matchesQuery = p.title.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === 'all' || p.category === category;
    return matchesQuery && matchesCategory;
  });

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Поиск..." />
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="all">Все категории</option>
        {categories.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>

      <ul>
        {visibleProducts.map((p) => <li key={p.id}>{p.title}</li>)}
      </ul>
    </div>
  );
}
```

</details>

**Типичные ошибки:** Хранить `filteredProducts` в `useState` и синхронизировать через `useEffect` — лишний код и двойной рендер.
**Вопросы интервьюера:** Когда всё-таки понадобится `useMemo` здесь? *(Если `products` содержит 50 000 элементов и фильтрация занимает заметное время на каждый ввод символа).*

---

### Задача 7 (Сложная). Сброс формы после успешной отправки
**Условие:**
У вас есть неуправляемая форма с `defaultValue`. После успешной отправки на сервер нужно очистить все поля. Как это сделать без перезагрузки страницы?

**Зачем это нужно:**
Проверяет знание метода `form.reset()` для неуправляемых форм.

**Пример входных и выходных данных:**
После `await onSubmit(data)` все поля формы очищаются.

<details>
<summary>💡 Подсказка</summary>

У `event.currentTarget` (элемента `<form>`) есть нативный метод `.reset()`. Вызовите его после успешного ответа сервера.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
async function handleSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget; // Сохраняем ссылку ДО await!
  const data = Object.fromEntries(new FormData(form));

  try {
    await onSubmit(data);
    form.reset(); // Очищает все неуправляемые поля
  } catch (error) {
    console.error(error);
  }
}
```
Важно сохранить `const form = event.currentTarget` **до** `await`, потому что после асинхронной паузы `event.currentTarget` может стать `null` (объект события переиспользуется/очищается в некоторых средах).

</details>

**Типичные ошибки:** Обращаться к `event.currentTarget.reset()` после `await` — получить `TypeError: Cannot read properties of null`.
**Вопросы интервьюера:** Как сбросить **управляемую** форму? *(Вызвать `setForm(initialValues)` для сброса state).*

---

### Задача 8 (Сложная). Предотвращение потери несохранённых данных при уходе со страницы
**Условие:**
Пользователь заполнил форму, но не нажал «Сохранить» и пытается закрыть вкладку или обновить страницу. Напишите хук `useWarnUnsavedChanges(isDirty)`, который показывает системное предупреждение браузера.

**Зачем это нужно:**
Практическая задача на работу с событиями браузера и очисткой слушателей в `useEffect`.

**Пример входных и выходных данных:**
При `isDirty === true` закрытие вкладки вызывает диалог «Вы уверены, что хотите уйти?».

<details>
<summary>💡 Подсказка</summary>

Подпишитесь на событие `beforeunload` в `useEffect`, когда `isDirty === true`, и вызывайте `event.preventDefault()` внутри обработчика.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useEffect } from 'react';

function useWarnUnsavedChanges(isDirty) {
  useEffect(() => {
    if (!isDirty) return;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      // Для старых браузеров:
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);
}
```
Обратите внимание: текст диалога браузер подставляет сам из соображений безопасности — кастомный текст в современных браузерах не отображается.

</details>

**Типичные ошибки:** Не снимать слушатель при `isDirty === false` — предупреждение будет всплывать даже после сохранения формы.
**Вопросы интервьюера:** Как перехватить переход по внутренней ссылке SPA (без перезагрузки)? *(Браузерное `beforeunload` на это не сработает — нужен блокировщик навигации роутера, например `useBlocker` в React Router).*

---

### Задача 9 (Сложная). Загрузка файла с превью изображения
**Условие:**
Реализуйте компонент `AvatarUpload`: при выборе файла в `<input type="file">` показывайте превью изображения через `URL.createObjectURL`. Не забудьте освободить память при смене файла и размонтировании!

**Зачем это нужно:**
Комбинирует работу с неуправляемым `input[type=file]`, state и очистку ресурсов браузера.

**Пример входных и выходных данных:**
Выбрал картинку → появилось превью; выбрал другую → старая ссылка освобождена через `URL.revokeObjectURL`.

<details>
<summary>💡 Подсказка</summary>

Храните `previewUrl` в state. В `useEffect` по изменению `file` создавайте URL и возвращайте очистку `URL.revokeObjectURL(url)`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { useEffect, useState } from 'react';

function AvatarUpload() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    // Освобождаем память при смене файла и размонтировании
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />
      {previewUrl && <img src={previewUrl} alt="Превью" width={120} />}
    </div>
  );
}
```

</details>

**Типичные ошибки:** Не вызывать `URL.revokeObjectURL` — браузер будет хранить бинарные данные картинок в памяти до закрытия вкладки.
**Вопросы интервьюера:** Почему `input[type=file]` обычно делают неуправляемым? *(Из соображений безопасности браузер запрещает программно задавать `value` у файлового инпута, кроме пустой строки `''`).*

---

### Задача 10 (Сложная). Доступная форма входа по шаблону (Accessible Form)
**Условие:**
Сверстайте форму входа так, чтобы она была полностью доступна с клавиатуры и для скринридеров:
- У каждого поля есть связанный `<label>`.
- Ошибки связаны с полем через `aria-describedby`.
- Состояние ошибки помечено `aria-invalid`.
- Кнопка показывает состояние отправки через `disabled`.

**Зачем это нужно:**
A11y (доступность) — частый дополнительный вопрос на собеседованиях в продуктовые компании.

**Пример входных и выходных данных:**
Работающая разметка формы с корректными ARIA-атрибутами.

<details>
<summary>💡 Подсказка</summary>

Свяжите `<label htmlFor="email">` и `<input id="email">`. Для ошибки создайте `<p id="email-error">` и укажите `aria-describedby="email-error"` у инпута.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
function AccessibleLogin({ isSubmitting, errors, onSubmit }) {
  return (
    <form onSubmit={onSubmit} noValidate>
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'email-error' : undefined}
        />
        {errors.email && <p id="email-error" role="alert">{errors.email}</p>}
      </div>

      <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting ? 'Входим...' : 'Войти'}
      </button>
    </form>
  );
}
```

</details>

**Типичные ошибки:** Использовать `placeholder` вместо `<label>` — placeholder исчезает при вводе и плохо читается скринридерами.
**Вопросы интервьюера:** Зачем нужен атрибут `aria-live` для динамических уведомлений? *(Чтобы скринридер автоматически зачитывал появившийся текст, например «Сохранено»).*

---

## 3. Самопроверка по теме (5 вопросов)

<details>
<summary>1. Чем управляемый компонент отличается от неуправляемого?</summary>

У управляемого значение хранится в state React и передаётся через <code>value</code> + <code>onChange</code>. У неуправляемого значение живёт в DOM, задаётся через <code>defaultValue</code> и читается через <code>ref</code> или <code>FormData</code>.

</details>
<details>
<summary>2. Почему для чекбокса используют <code>checked</code>, а не <code>value</code>?</summary>

Потому что состояние чекбокса — это булево «отмечен/не отмечен», а атрибут <code>value</code> у чекбокса всегда строковый.

</details>
<details>
<summary>3. Как собрать данные всех полей формы без десятков <code>useState</code>?</summary>

Использовать неуправляемые инпуты с атрибутами <code>name</code> и <code>new FormData(event.currentTarget)</code> в обработчике <code>onSubmit</code>.

</details>
<details>
<summary>4. Почему в динамических списках полей ввода нельзя использовать индекс как <code>key</code>?</summary>

При удалении или перестановке элементов состояние инпутов останется на старых индексах и привяжется к другим данным.

</details>
<details>
<summary>5. Как освободить память, занятую ссылкой из <code>URL.createObjectURL</code>?</summary>

Вызвать <code>URL.revokeObjectURL(url)</code> в функции очистки <code>useEffect</code> при смене файла и размонтировании.

</details>

## 4. Трекер прогресса по теме

- [ ] Понимаю теорию
- [ ] Решил все 10 задач без подсказок
- [ ] Могу объяснить тему своими словами
- [ ] Знаю типичные ошибки
- [ ] Прошёл самопроверку (5 вопросов по теме)

| Номер | Название задачи | Статус | Дата | Комментарий |
| :-: | :--- | :--- | :-: | :--- |
| 1 | Контролируемое поле ввода | ⬜ Не начато | | |
| 2 | Неуправляемая форма через `FormData` | ⬜ Не начато | | |
| 3 | Чекбокс и `select` в одном state | ⬜ Не начато | | |
| 4 | Валидация формы при отправке | ⬜ Не начато | | |
| 5 | Динамический список телефонов | ⬜ Не начато | | |
| 6 | Поиск и фильтрация без лишнего state | ⬜ Не начато | | |
| 7 | Сброс неуправляемой формы после `await` | ⬜ Не начато | | |
| 8 | Предупреждение о несохранённых данных | ⬜ Не начато | | |
| 9 | Превью файла с очисткой `ObjectURL` | ⬜ Не начато | | |
| 10 | Доступная форма входа (A11y) | ⬜ Не начато | | |

---

[← React 5. Кастомные хуки](05-custom-hooks.md) | [К оглавлению React](README.md) | [Далее: React 7. Управление состоянием →](07-state-management.md)
