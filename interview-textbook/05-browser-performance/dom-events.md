# Тема 12. DOM: события, всплытие, перехват и делегирование

**Уровень:** базовый → продвинутый · **Задач:** 10 новых · **Время на тему:** 3 часа

События DOM — фундамент фронтенда. Даже если вы пишете на React/Vue, под капотом синтетические события используют делегирование и фазы всплытия. На собеседованиях дают задачи на порядок фаз, разницу `stopPropagation`/`preventDefault` и реализацию делегирования.

---

## 1. Теория: жизненный цикл события

### 1.1. Три фазы распространения события

```text
window ──► document ──► body ──► div#parent ──► button#child (ЦЕЛЬ)
  │                                                              ▲
  │  1. Фаза перехвата (Capture: true)                           │ 2. Цель (Target)
  │  Идёт СВЕРХУ ВНИЗ от window к цели                           │
  │                                                              │
  │  3. Фаза всплытия (Bubble: false — по умолчанию)             │
  └──────────────────────────────────────────────────────────────┘
  Идёт СНИЗУ ВВЕРХ от цели к window
```

```js
// Перехват (capture): срабатывает на пути ВНИЗ
parent.addEventListener('click', handler, { capture: true });
// Всплытие (bubble): срабатывает на пути ВВЕРХ (по умолчанию)
parent.addEventListener('click', handler, { capture: false });
```

### 1.2. Важные свойства и методы события

| Свойство / Метод | Что делает |
| :--- | :--- |
| `event.target` | Элемент, на котором событие **возникло** (не меняется при всплытии) |
| `event.currentTarget` | Элемент, на котором **сейчас** выполняется обработчик |
| `event.stopPropagation()` | Останавливает дальнейшее распространение события по дереву (но другие обработчики на **этом же** элементе ещё выполнятся) |
| `event.stopImmediatePropagation()` | Останавливает и распространение, и остальные обработчики на **этом же** элементе |
| `event.preventDefault()` | Отменяет **действие браузера по умолчанию** (переход по ссылке, отправку формы, контекстное меню). Не влияет на всплытие! |
| `event.composedPath()` | Массив элементов, через которые проходит событие (учитывает Shadow DOM) |

### 1.3. Делегирование событий

Вместо `N` обработчиков на дочерних элементах вешаем **один** на родителя и проверяем `event.target.closest(selector)`.

```text
Без делегирования:                С делегированием:
ul ──► 1000 <li> с обработчиками  ul ──► 1 обработчик click
(память, утечки, новые <li>       (работает и для новых <li>,
 не имеют обработчиков)            поиск цели через closest)
```

### 1.4. Опции `addEventListener` (современный стандарт)
- `once: true` — слушатель сработает один раз и автоматически удалится.
- `passive: true` — обещание не вызывать `preventDefault()` (критично для плавного скролла).
- `signal: abortController.signal` — автоматическое удаление слушателя при `abort()`.

---

## 2. Практические задачи (10 новых задач)

### Задача 1 (Лёгкая). Порядок фаз перехвата и всплытия

**Условие:**
Дан HTML:
```html
<div id="outer"><div id="inner"><button id="btn">Клик</button></div></div>
```
И JS:
```js
const outer = document.getElementById('outer');
const inner = document.getElementById('inner');
const btn = document.getElementById('btn');

outer.addEventListener('click', () => console.log('outer bubble'));
outer.addEventListener('click', () => console.log('outer capture'), true);
inner.addEventListener('click', () => console.log('inner bubble'));
btn.addEventListener('click', () => console.log('btn'));
```

**Условие:** Напишите точный порядок вывода при клике по кнопке.

**Зачем это нужно:**
Базовая проверка понимания фаз событий. Многие думают, что обработчик родителя всегда срабатывает после дочернего — это верно только для всплытия.

**Пример входных и выходных данных:**
Четыре строки в консоль.

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Событие сначала идёт сверху вниз (`capture: true`), затем достигает цели, затем всплывает снизу вверх.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

**Вывод:**
```text
outer capture
btn
inner bubble
outer bubble
```

**По шагам:**
1. Фаза перехвата: `outer` с `{ capture: true }` срабатывает первым на пути вниз.
2. Цель: `btn`.
3. Фаза всплытия: `inner` (bubble), затем `outer` (bubble).

</details>

**Типичные ошибки кандидатов:**
- Ставить `outer bubble` перед `btn`.
- Думать, что на самом `btn` событие делится на capture и bubble (на цели обработчики вызываются в порядке регистрации, независимо от флага capture, если цель — сам элемент).

**Возможные уточняющие вопросы интервьюера:**
- В какой фазе срабатывают обработчики на самом `event.target`, если у него есть и capture, и bubble слушатели? *(Согласно DOM-спецификации, на самой цели они вызываются в порядке их регистрации).*

---

### Задача 2 (Лёгкая). Делегирование кликов по таблице

**Условие:**
В таблице 100 строк. В каждой строке есть кнопка `<button class="delete-btn" data-id="42">Удалить</button>`. Напишите один обработчик на `<table>`, который при клике по кнопке удаления выводит `data-id` строки, а клики по остальным ячейкам игнорирует.

**Зачем это нужно:**
Классическое делегирование: экономия памяти и поддержка динамически добавляемых строк.

**Пример входных и выходных данных:**
```js
table.addEventListener('click', (e) => { /* ваш код */ });
// Клик по кнопке с data-id="42" -> console.log(42)
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Используйте `e.target.closest('.delete-btn')`. Проверьте, что найденная кнопка действительно находится внутри текущей таблицы (`table.contains(btn)`).

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
table.addEventListener('click', (event) => {
  const btn = event.target.closest('.delete-btn');

  // Игнорируем клики мимо кнопок и клики по вложенным таблицам (если есть)
  if (!btn || !table.contains(btn)) {
    return;
  }

  const id = Number(btn.dataset.id);
  console.log('Удаляем строку:', id);
});
```

**По шагам:**
1. `event.target` — конкретный элемент, по которому кликнули (может быть иконкой `<svg>` внутри кнопки!).
2. `.closest('.delete-btn')` поднимается от `target` вверх и находит кнопку.
3. Проверка `table.contains(btn)` защищает от вложенных таблиц.
4. `btn.dataset.id` читает `data-id`.

</details>

**Типичные ошибки кандидатов:**
- Проверять `event.target.classList.contains('delete-btn')` — сломается при клике по иконке внутри кнопки!
- Вешать `stopPropagation` на каждую кнопку вместо делегирования.

**Возможные уточняющие вопросы интервьюера:**
- Что вернёт `closest('.delete-btn')`, если кликнули по пустой ячейке? *(`null`).*

---

### Задача 3 (Лёгкая). `preventDefault` vs `stopPropagation`

**Условие:**
Есть карточка `<div class="card">` с обработчиком клика, открывающим карточку, и внутри неё ссылка `<a href="/profile">Профиль</a>`. Нужно:
1. При клике на ссылку перейти по ней, **не** открывая карточку.
2. При клике на другую ссылку с классом `.disabled-link` **не** переходить по ней, но событие должно всплыть к карточке.
Объясните, какой метод где применить.

**Зачем это нужно:**
Проверяет, не путаете ли вы остановку распространения события и отмену стандартного поведения браузера.

**Пример входных и выходных данных:**
Код двух обработчиков с комментариями.

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Чтобы событие не дошло до карточки — `stopPropagation()`. Чтобы браузер не выполнил действие по умолчанию — `preventDefault()`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
document.querySelector('.card').addEventListener('click', () => {
  console.log('Открываем карточку');
});

// 1. Ссылка профиля: отменяем всплытие, но НЕ отменяем переход по href
document.querySelector('.card a[href="/profile"]').addEventListener('click', (e) => {
  e.stopPropagation(); // Карточка не откроется, переход произойдёт
});

// 2. Неактивная ссылка: отменяем переход, но позволяем событию всплыть к карточке
document.querySelector('.disabled-link').addEventListener('click', (e) => {
  e.preventDefault(); // Перехода не будет, а карточка откроется
});
```

**По шагам:**
1. `stopPropagation()` влияет только на дерево DOM-событий.
2. `preventDefault()` влияет только на встроенное действие браузера (навигация, submit формы).

</details>

**Типичные ошибки кандидатов:**
- Думать, что `return false` в `addEventListener` делает и то, и другое (в отличие от inline-обработчиков `onclick="return false"`).
- Вызывать `preventDefault()` на всех событиях подряд — это ломает доступность и скролл.

**Возможные уточняющие вопросы интервьюера:**
- Как программно отменить отправку формы при валидации? *(`e.preventDefault()` в обработчике `submit` формы).*

---

### Задача 4 (Средняя). `stopPropagation` vs `stopImmediatePropagation`

**Условие:**
На одной кнопке зарегистрировано два обработчика `click`:
```js
btn.addEventListener('click', (e) => {
  console.log('Первый');
  e.stopPropagation();
});
btn.addEventListener('click', () => {
  console.log('Второй');
});
```
Выведется ли `'Второй'`? Как изменить первый обработчик, чтобы `'Второй'` не вывелся?

**Зачем это нужно:**
Тонкий вопрос о том, что `stopPropagation` останавливает переход к **другим элементам**, но не отменяет остальные слушатели на текущем элементе.

**Пример входных и выходных данных:**
Объяснение + однострочное исправление.

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Вспомните про `stopImmediatePropagation()` — он останавливает очередь вызовов на самом текущем элементе.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

Да, `'Второй'` выведется, потому что `stopPropagation()` не мешает другим обработчикам на том же `btn`.

Чтобы остановить и `'Второй'`, замените вызов:
```js
btn.addEventListener('click', (e) => {
  console.log('Первый');
  e.stopImmediatePropagation(); // Останавливает и всплытие, и остальные слушатели на btn
});
```

**По шагам:**
1. Событие дошло до `btn`, запустился первый слушатель.
2. `stopImmediatePropagation()` удаляет оставшиеся слушатели из очереди на текущем этапе и останавливает распространение дальше.

</details>

**Типичные ошибки кандидатов:**
- Использовать `stopImmediatePropagation()` без необходимости — это может сломать сторонние библиотеки (например, аналитику или делегирование фреймворка на том же узле).

**Возможные уточняющие вопросы интервьюера:**
- Как работает делегирование в React 17+? *(React вешает слушатели на корневой контейнер приложения, и если вызвать нативный `e.stopPropagation()` внутри, событие не дойдёт до корня React).*

---

### Задача 5 (Средняя). Динамический список задач через делегирование

**Условие:**
Напишите логику для списка `<ul id="todo">`:
- Кнопка «Добавить» добавляет `<li data-id="..."><span>Текст</span><button class="toggle">✓</button><button class="remove">✕</button></li>`.
- Клик по `.toggle` переключает класс `.done` у родительского `<li>`.
- Клик по `.remove` удаляет `<li>`.
Все клики по списку должны обрабатываться **одним** обработчиком на `<ul>`.

**Зачем это нужно:**
Практическая задача на работу с динамическим DOM и делегированием нескольких действий в одном списке.

**Пример входных и выходных данных:**
Работающий JS-код без единого обработчика на самих `<li>`.

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Внутри одного слушателя `click` на `ul` используйте `event.target.closest('button')` и проверяйте `matches('.toggle')` / `matches('.remove')`. Родительский `<li>` найдите через `button.closest('li')`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
const list = document.getElementById('todo');
let nextId = 1;

document.getElementById('add-btn').addEventListener('click', () => {
  const li = document.createElement('li');
  li.dataset.id = String(nextId++);
  li.innerHTML = `
    <span>Задача #${li.dataset.id}</span>
    <button class="toggle" type="button">✓</button>
    <button class="remove" type="button">✕</button>
  `;
  list.append(li);
});

list.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || !list.contains(button)) return;

  const li = button.closest('li');

  if (button.matches('.toggle')) {
    li.classList.toggle('done');
  } else if (button.matches('.remove')) {
    li.remove();
  }
});
```

**По шагам:**
1. Один слушатель на `ul` ловит все клики по текущим и будущим кнопкам.
2. `matches('.toggle')` определяет тип действия.
3. `li.remove()` удаляет элемент из DOM (обработчик на `ul` при этом продолжает работать).

</details>

**Типичные ошибки кандидатов:**
- Вешать обработчики на каждый новый `<li>` внутри `add-btn` — лишний код и расход памяти.
- Использовать `event.target.tagName === 'BUTTON'` без `closest` — сломается при клике на вложенный `<span>` внутри кнопки.

**Возможные уточняющие вопросы интервьюера:**
- Как сделать то же самое для события `input` у полей ввода внутри списка? *(`input` тоже всплывает, поэтому делегирование на `ul` сработает и для него).*

---

### Задача 6 (Средняя). Кастомные события `CustomEvent` с `detail`

**Условие:**
Создайте независимый модуль корзины (`cartButton`), который при клике отправляет всплывающее кастомное событие `'cart:add'` с данными товара `{ id, price }`. Напишите родительский обработчик на `document`, который ловит это событие и выводит сумму добавленного товара.

**Зачем это нужно:**
Показывает, как строить слабосвязанные (decoupled) компоненты без прямых импортов друг друга — стандартный приём в Web Components и микрофронтендах.

**Пример входных и выходных данных:**
```js
// Клик по кнопке -> в консоли родителя: 'Добавлен товар #5 на сумму 300'
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Используйте `new CustomEvent('cart:add', { detail: { id, price }, bubbles: true })` и `element.dispatchEvent(event)`. На родителе читайте `event.detail`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
// Модуль кнопки товара (ничего не знает о корзине)
function setupProductButton(button, product) {
  button.addEventListener('click', () => {
    const event = new CustomEvent('cart:add', {
      detail: { id: product.id, price: product.price },
      bubbles: true, // Обязательно, чтобы событие дошло до document
    });
    button.dispatchEvent(event);
  });
}

// Модуль корзины (слушает на уровне документа)
document.addEventListener('cart:add', (event) => {
  const { id, price } = event.detail;
  console.log(`Добавлен товар #${id} на сумму ${price}`);
});
```

**По шагам:**
1. `CustomEvent` принимает имя события и опции.
2. `detail` переносит произвольную полезную нагрузку.
3. `bubbles: true` заставляет событие всплывать от кнопки до `document`, где его ловит делегированный слушатель.

</details>

**Типичные ошибки кандидатов:**
- Забыть `bubbles: true` — событие останется только на самой кнопке, и `document` его не увидит.
- Использовать `new Event(...)` и пытаться записать `event.detail` напрямую (лучше `CustomEvent`).

**Возможные уточняющие вопросы интервьюера:**
- Как программно создать и отправить обычное событие `click`? *(`element.click()` или `element.dispatchEvent(new MouseEvent('click', { bubbles: true }))`).*

---

### Задача 7 (Сложная). Управление слушателями через `AbortController`

**Условие:**
Напишите класс `Dropdown`, который вешает три слушателя: клик по кнопке (открыть), клик по `document` (закрыть, если клик вне дропдауна) и `keydown` на `Escape`. При вызове `destroy()` все три слушателя должны удалиться **одной строкой кода** без хранения ссылок на каждую функцию.

**Зачем это нужно:**
Современный стандарт (ES2022+) очистки событий. Избавляет от громоздких `removeEventListener` и предотвращает утечки памяти.

**Пример входных и выходных данных:**
```js
const dropdown = new Dropdown(button, menu);
dropdown.destroy(); // Все слушатели сняты одним abort()
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Создайте `this.controller = new AbortController()` и передайте `{ signal: this.controller.signal }` в опции каждого `addEventListener`. В `destroy()` вызовите `this.controller.abort()`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
class Dropdown {
  #controller = new AbortController();

  constructor(button, menu) {
    const { signal } = this.#controller;

    button.addEventListener('click', () => menu.classList.toggle('open'), { signal });

    document.addEventListener('click', (e) => {
      if (!button.contains(e.target) && !menu.contains(e.target)) {
        menu.classList.remove('open');
      }
    }, { signal });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') menu.classList.remove('open');
    }, { signal });
  }

  destroy() {
    this.#controller.abort(); // Снимает ВСЕ слушатели с этим signal
  }
}
```

**По шагам:**
1. Все три `addEventListener` получают один и тот же `signal`.
2. При `abort()` браузер автоматически удаляет все слушатели, привязанные к этому сигналу.
3. Замыкания на `menu` и `button` освобождаются.

</details>

**Типичные ошибки кандидатов:**
- Пытаться вызвать `removeEventListener` с новой стрелочной функцией — не работает.
- Забыть отписать `document`-слушатели — они живут дольше всего и текут сильнее всего.

**Возможные уточняющие вопросы интервьюера:**
- Можно ли использовать один `AbortSignal` для отмены и `fetch`, и слушателей? *(Да, один сигнал можно передать и в `fetch`, и в `addEventListener`).*

---

### Задача 8 (Сложная). Модальное окно: закрытие по оверлею и ловушка фокуса

**Условие:**
Реализуйте логику модального окна:
1. Клик по тёмному фону (оверлею) закрывает окно, а клик **внутри** белой карточки модалки — нет (без `stopPropagation` на карточке!).
2. При нажатии `Tab` фокус циклически перемещается только между фокусируемыми элементами внутри модалки (Focus Trap).

**Зачем это нужно:**
Реальная задача на доступность (a11y) и точное понимание `event.target` vs `event.currentTarget`.

**Пример входных и выходных данных:**
Код обработчиков `click` на оверлее и `keydown` на `Tab`.

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Для оверлея проверьте `if (event.target === overlay)`. Для фокуса найдите все фокусируемые элементы внутри модалки и перехватывайте `Tab` / `Shift+Tab` на первом и последнем элементе.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function setupModal(overlay, modal) {
  // 1. Закрытие только при клике именно по фону
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) {
      overlay.hidden = true;
    }
  });

  // 2. Ловушка фокуса
  modal.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;

    const focusable = [...modal.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
    )].filter((el) => el.offsetParent !== null); // Только видимые

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}
```

**По шагам:**
1. Если клик был по карточке или её содержимому, `event.target` будет карточкой/кнопкой, а не `overlay` — условие не сработает, и `stopPropagation` не нужен!
2. Для `Tab` находим видимые фокусируемые элементы.
3. На крайних элементах отменяем стандартный переход фокуса и вручную фокусируем противоположный конец списка.

</details>

**Типичные ошибки кандидатов:**
- Вешать `@click.stop` на модалку вместо проверки `event.target === overlay` — ломает всплытие других событий.
- Не фильтровать скрытые элементы (`display: none`) при поиске фокусируемых.

**Возможные уточняющие вопросы интервьюера:**
- Зачем возвращать фокус на кнопку, открывшую модалку, после её закрытия? *(Для доступности с клавиатуры и скринридеров).*

---

### Задача 9 (Сложная). Layout Thrashing в обработчике `resize`/`scroll`

**Условие:**
Найдите проблему производительности в коде и исправьте её:
```js
const boxes = document.querySelectorAll('.box');
window.addEventListener('scroll', () => {
  boxes.forEach((box) => {
    const width = box.offsetWidth; // Чтение layout
    box.style.width = `${width + 1}px`; // Запись (инвалидация layout)
  });
});
```
Объясните, почему этот код тормозит даже на 100 элементах, и перепишите его с батчингом чтений/записей и `requestAnimationFrame`.

**Зачем это нужно:**
Классическая проблема производительности DOM (forced synchronous layout / layout thrashing). Интервьюеры любят её за связь браузерного рендеринга и JS.

**Пример входных и выходных данных:**
Объяснение + оптимизированный обработчик.

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Каждое чтение `offsetWidth` после изменения `style` заставляет браузер синхронно пересчитать весь layout заново! Вынесите все чтения в один массив до цикла записей.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
const boxes = [...document.querySelectorAll('.box')];
let ticking = false;

window.addEventListener('scroll', () => {
  if (ticking) return; // Не чаще одного раза за кадр
  ticking = true;

  requestAnimationFrame(() => {
    // 1. Фаза ЧТЕНИЯ: один пересчёт layout на все элементы
    const widths = boxes.map((box) => box.offsetWidth);

    // 2. Фаза ЗАПИСИ: браузер применит изменения один раз перед отрисовкой
    boxes.forEach((box, i) => {
      box.style.width = `${widths[i] + 1}px`;
    });

    ticking = false;
  });
}, { passive: true });
```

**По шагам:**
1. В исходном коде цикл чередовал чтение (`offsetWidth`) и запись (`style.width`), заставляя браузер делать `N` синхронных пересчётов layout.
2. Разделение на два цикла (сначала все чтения, потом все записи) сокращает пересчёты до одного.
3. `requestAnimationFrame` + флаг `ticking` ограничивают работу частотой кадров экрана.
4. `{ passive: true }` гарантирует, что слушатель не заблокирует скролл.

</details>

**Типичные ошибки кандидатов:**
- Читать `getBoundingClientRect()` после изменения классов в том же цикле.
- Вешать тяжёлый код прямо в `scroll` без `rAF`.

**Возможные уточняющие вопросы интервьюера:**
- Что покажет вкладка Performance в DevTools при layout thrashing? *(Чередование фиолетовых блоков Recalculate Style / Layout между каждым вызовом JS).*

---

### Задача 10 (Сложная). Утилита делегирования `delegate`

**Условие:**
Реализуйте функцию `delegate(root, eventType, selector, handler)`:
- Вешает один слушатель на `root`.
- При срабатывании события на элементе, подходящем под `selector` (или его потомке), вызывает `handler(event)` с `this`, равным найденному элементу.
- Возвращает функцию `off()` для отписки.

**Зачем это нужно:**
Итоговая задача на тему событий: собрать собственную мини-библиотеку (как внутри jQuery `$(root).on(event, selector, handler)`).

**Пример входных и выходных данных:**
```js
const off = delegate(document, 'click', '.btn', function (e) {
  console.log(this.textContent); // this — кнопка .btn
});
off(); // Отписка
```

<details>
<summary>💡 Подсказка (не раскрывает решение)</summary>

Внутри слушателя найдите `const target = event.target.closest(selector)`. Проверьте `target && root.contains(target)`. Вызовите `handler.call(target, event)`.

</details>

<details>
<summary>✅ Решение и пошаговое объяснение</summary>

```js
function delegate(root, eventType, selector, handler) {
  const listener = (event) => {
    // Учитываем текстовые узлы (у них нет closest) и Shadow DOM
    const origin = event.target instanceof Element
      ? event.target
      : event.target?.parentElement;

    const matched = origin?.closest(selector);

    if (matched && root.contains(matched)) {
      handler.call(matched, event);
    }
  };

  root.addEventListener(eventType, listener);
  return () => root.removeEventListener(eventType, listener);
}
```

**По шагам:**
1. Сохраняем ссылку на именованный `listener`, чтобы `off()` могла его удалить.
2. Находим ближайший элемент по `selector`, начиная от реальной цели события.
3. Проверяем, что найденный элемент принадлежит `root`.
4. Вызываем `handler` с `this = matched`.

</details>

**Типичные ошибки кандидатов:**
- Забыть вернуть функцию отписки — слушатель останется навсегда.
- Не учесть `root === matched` (если `root` сам подходит под селектор — `root.contains(root)` вернёт `true`, что корректно).
- Не проверить `origin` на `null`, если `event.target` — не Element.

**Возможные уточняющие вопросы интервьюера:**
- Как расширить `delegate` поддержкой событий, которые НЕ всплывают (например, `focus`)? *(Использовать фазу перехвата `{ capture: true }` или их всплывающие аналоги `focusin`/`focusout`).*

---

## 3. Самопроверка по теме (5 вопросов)

<details>
<summary>1. В каком порядке проходят фазы события от <code>window</code> до цели и обратно?</summary>

Сначала фаза перехвата (capture) от <code>window</code> вниз к цели, затем цель (target), затем фаза всплытия (bubble) от цели вверх к <code>window</code>.

</details>

<details>
<summary>2. Чем <code>event.target</code> отличается от <code>event.currentTarget</code>?</summary>

<code>target</code> — элемент, на котором событие возникло изначально (не меняется). <code>currentTarget</code> — элемент, на котором в данный момент выполняется обработчик.

</details>

<details>
<summary>3. Отменяет ли <code>event.stopPropagation()</code> переход по ссылке <code>&lt;a href&gt;</code>?</summary>

Нет. Он останавливает только распространение события по DOM. Для отмены перехода по ссылке используется <code>event.preventDefault()</code>.

</details>

<details>
<summary>4. Почему <code>stopPropagation()</code> не останавливает второй обработчик на том же элементе?</summary>

Он запрещает переход события к другим узлам, но все слушатели текущего узла продолжают выполняться. Для их остановки нужен <code>stopImmediatePropagation()</code>.

</details>

<details>
<summary>5. Зачем нужен флаг <code>{ passive: true }</code> для слушателей <code>touchstart</code> и <code>scroll</code>?</summary>

Он сообщает браузеру, что обработчик не вызовет <code>preventDefault()</code>, поэтому браузер может начать прокрутку/зум немедленно, не дожидаясь выполнения JS-кода.

</details>

---

## 4. Трекер прогресса по теме

- [ ] Понимаю теорию
- [ ] Решил все 10 задач без подсказок
- [ ] Могу объяснить тему своими словами
- [ ] Знаю типичные ошибки
- [ ] Прошёл самопроверку (5 вопросов по теме)

| Номер | Название задачи | Статус | Дата | Комментарий |
| :-: | :--- | :--- | :-: | :--- |
| 1 | Порядок фаз перехвата и всплытия | ⬜ Не начато | | |
| 2 | Делегирование кликов по таблице | ⬜ Не начато | | |
| 3 | `preventDefault` vs `stopPropagation` | ⬜ Не начато | | |
| 4 | `stopImmediatePropagation` | ⬜ Не начато | | |
| 5 | Динамический список задач через делегирование | ⬜ Не начато | | |
| 6 | `CustomEvent` с `detail` и `bubbles` | ⬜ Не начато | | |
| 7 | Слушатели через `AbortController` | ⬜ Не начато | | |
| 8 | Модальное окно: оверлей и Focus Trap | ⬜ Не начато | | |
| 9 | Устранение Layout Thrashing на `scroll` | ⬜ Не начато | | |
| 10 | Утилита делегирования `delegate` | ⬜ Не начато | | |

---

[← Базовая глава 05](README.md) | [На главную](../README.md) | [Общий трекер](../tracker.md)
