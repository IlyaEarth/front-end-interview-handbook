# React 9. Error Boundaries, `Suspense` и ленивая загрузка

**Уровень:** средний → продвинутый · **Задач:** 10 · **Время на тему:** 2–3 часа

---

## 1. Теория

### 1.1. Error Boundaries (Границы ошибок)
Error Boundary — компонент, который ловит ошибки **во время рендеринга** в своём дочернем дереве и показывает запасной UI (fallback), вместо того чтобы ронять всё приложение в белый экран.

**Что ловит Error Boundary:**
- Ошибки в рендере дочерних компонентов;
- ошибки в `constructor` и хуках жизненного цикла;
- ошибки в конструкторах дочерних компонентов.

**Что НЕ ловит Error Boundary:**
- Ошибки в **обработчиках событий** (`onClick` — там используйте обычный `try/catch`!);
- асинхронный код (`setTimeout`, `fetch` без передачи ошибки в рендер/state);
- ошибки в самом Error Boundary;
- серверный рендеринг (SSR).

До React 19 Error Boundary можно было создать только через **классовый компонент** (`getDerivedStateFromError` + `componentDidCatch`). В React 19 появился хук/утилита для функциональных границ, но классовый паттерн остаётся фундаментальным для собеседований.

### 1.2. `Suspense` и `React.lazy`
`<Suspense fallback={...}>` показывает `fallback`, пока его дочерние компоненты «приостановлены» (ожидают загрузки ленивого чанка или данных через поддерживаемые фреймворки/библиотеки вроде TanStack Query).

---

## 2. Практические задачи (10 задач)

### Задача 1 (Лёгкая). Написание классового Error Boundary
**Условие:**
Напишите компонент `ErrorBoundary`, который при ошибке в детях показывает `<h2>Что-то пошло не так</h2>` и логирует ошибку в консоль.

**Зачем это нужно:**
Базовая реализация границы ошибок — обязательный минимум для собеседования.

**Пример входных и выходных данных:**
```jsx
<ErrorBoundary>
  <BuggyComponent />
</ErrorBoundary>
```

<details>
<summary>💡 Подсказка</summary>

Унаследуйтесь от `React.Component`, инициализируйте `state = { hasError: false }`, реализуйте `static getDerivedStateFromError` и `componentDidCatch`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { Component } from 'react';

class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError(error) {
    // Обновляет state, чтобы при следующем рендере показать fallback
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Логирование ошибки (например, в Sentry)
    console.error('Поймана ошибка:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <h2>Что-то пошло не так</h2>;
    }
    return this.props.children;
  }
}
```

</details>

**Типичные ошибки:** Пытаться написать Error Boundary на `useEffect` — хуки не ловят ошибки рендера детей!
**Вопросы интервьюера:** Зачем нужны два метода: `getDerivedStateFromError` и `componentDidCatch`? *(Первый — чистый, для переключения UI в fallback; второй — для побочных эффектов вроде отправки лога в систему мониторинга).*

---

### Задача 2 (Лёгкая). Ловит ли Error Boundary ошибки в `onClick`?
**Условие:**
Внутри компонента, обёрнутого в `ErrorBoundary`, есть кнопка:
```jsx
<button onClick={() => { throw new Error('Ошибка клика'); }}>Клик</button>
```
Покажет ли `ErrorBoundary` свой fallback при клике? Если нет — как обработать эту ошибку?

**Зачем это нужно:**
Самый частый вопрос на собеседованиях про границы ошибок: многие думают, что `ErrorBoundary` ловит вообще все ошибки в приложении.

**Пример входных и выходных данных:**
Fallback **не покажется**. Ошибку нужно ловить через `try/catch` прямо в обработчике и сохранять в state.

<details>
<summary>💡 Подсказка</summary>

Error Boundary работает только на этапе рендеринга (и жизненного цикла), когда React строит дерево. Обработчики событий выполняются вне этого процесса.

</details>

<details>
<summary>✅ Решение</summary>

Нет, `ErrorBoundary` **не поймает** ошибку в обработчике события. Правильный способ:
```jsx
function ClickButton() {
  const [error, setError] = useState(null);

  const handleClick = () => {
    try {
      riskyOperation();
    } catch (err) {
      setError(err.message); // Передаём ошибку в state -> отобразится при рендере
    }
  };

  if (error) return <p>Ошибка: {error}</p>;
  return <button onClick={handleClick}>Выполнить</button>;
}
```
Если передать ошибку в state и выбросить её при рендере — тогда её поймает Error Boundary, но для событий проще показать ошибку напрямую.

</details>

**Типичные ошибки:** Полагаться на `ErrorBoundary` для обработки ошибок `fetch` или `onClick`.
**Вопросы интервьюера:** Что происходит с ошибкой в `onClick`, если её нигде не поймать? *(Она попадает в глобальный `window.onerror`, а React оставляет дерево в текущем состоянии).*

---

### Задача 3 (Лёгкая). Кнопка «Попробовать снова» в Error Boundary
**Условие:**
Добавьте в `ErrorBoundary` кнопку «Сбросить», которая сбрасывает состояние ошибки и даёт дочернему дереву шанс отрендериться заново.

**Зачем это нужно:**
Практический штрих: без сброса пользователь застрянет на экране ошибки навсегда.

**Пример входных и выходных данных:**
```jsx
<ErrorBoundary fallbackRender={({ reset }) => <button onClick={reset}>Повторить</button>}>
  <Widget />
</ErrorBoundary>
```

<details>
<summary>💡 Подсказка</summary>

Добавьте метод `handleReset = () => this.setState({ hasError: false })` и передайте его в кнопку внутри fallback-разметки.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div>
          <p>Произошла ошибка</p>
          <button onClick={this.handleReset}>Попробовать снова</button>
        </div>
      );
    }
    return this.props.children;
  }
}
```

</details>

**Типичные ошибки:** Сбрасывать `hasError`, не исправив причину ошибки (например, невалидные данные в state), — компонент тут же упадёт снова.
**Вопросы интервьюера:** Как сбросить Error Boundary при смене маршрута (route change)? *(Передавать ключ маршрута `key={location.key}` на `ErrorBoundary` — при смене маршрута он пересоздастся с чистым state).*

---

### Задача 4 (Средняя). Гранулярность Error Boundaries (несколько независимых виджетов)
**Условие:**
На дашборде три виджета: «Погода», «Курс валют», «Новости». Если упал один виджет, не должны падать остальные два. Покажите правильную структуру обёртывания.

**Зачем это нужно:**
Архитектурный вопрос: где размещать границы ошибок в реальном приложении.

**Пример входных и выходных данных:**
При ошибке в «Погоде» на её месте появляется заглушка, а «Валюты» и «Новости» продолжают работать.

<details>
<summary>💡 Подсказка</summary>

Оберните **каждый** виджет в собственный `ErrorBoundary`, а не всю страницу целиком.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
function Dashboard() {
  return (
    <div className="dashboard">
      <ErrorBoundary fallback={<WidgetError name="Погода" />}>
        <WeatherWidget />
      </ErrorBoundary>

      <ErrorBoundary fallback={<WidgetError name="Валюты" />}>
        <CurrencyWidget />
      </ErrorBoundary>

      <ErrorBoundary fallback={<WidgetError name="Новости" />}>
        <NewsWidget />
      </ErrorBoundary>
    </div>
  );
}
```
Также полезно иметь один общий `ErrorBoundary` на верхнем уровне приложения для критических ошибок layout.

</details>

**Типичные ошибки:** Вешать только один `ErrorBoundary` на всё приложение — любая мелкая ошибка в виджете будет скрывать весь сайт.
**Вопросы интервьюера:** Почему нельзя поместить `ErrorBoundary` внутрь самого виджета вокруг его собственного рендера? *(Error Boundary не ловит ошибки в самом себе — он должен быть родителем проблемного компонента).*

---

### Задача 5 (Средняя). Ленивая загрузка маршрутов через `React.lazy` и `Suspense`
**Условие:**
Настройте ленивую загрузку трёх страниц (`Home`, `Profile`, `Settings`) так, чтобы при переходе между ними показывался индикатор загрузки `<PageSpinner />`.

**Зачем это нужно:**
Стандартная настройка code splitting по маршрутам в SPA.

**Пример входных и выходных данных:**
При первом переходе на `/settings` скачивается чанк настроек и показывается спиннер.

<details>
<summary>💡 Подсказка</summary>

Объявите три `lazy(() => import(...))` на верхнем уровне и оберните блок маршрутов (или каждый маршрут) в `<Suspense fallback={<PageSpinner />}>`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

const Home = lazy(() => import('./pages/Home'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));

function AppRoutes() {
  return (
    <Suspense fallback={<PageSpinner />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Suspense>
  );
}
```

</details>

**Типичные ошибки:** Забыть обёртку `Suspense` — React выбросит ошибку `A component suspended while responding to synchronous input` или зависнет без fallback.
**Вопросы интервьюера:** Как избежать мигания спиннера при очень быстрой загрузке чанка (50 мс)? *(Добавить задержку появления спиннера на 150–200 мс внутри `PageSpinner` через CSS-анимацию).*

---

### Задача 6 (Средняя). Обработка ошибки загрузки ленивого чанка
**Условие:**
При деплое новой версии приложения пользователь кликает на старую ссылку, браузер пытается скачать уже удалённый чанк `chunk-abc123.js` и получает 404. Как обработать ошибку динамического `import()`, чтобы приложение не упало молча?

**Зачем это нужно:**
Очень частый продакшен-баг SPA после деплоя. Соединяет `React.lazy`, Error Boundary и логику перезагрузки.

**Пример входных и выходных данных:**
Оберните `import()` в функцию с `catch`, которая при ошибке сети/404 предлагает обновить страницу.

<details>
<summary>💡 Подсказка</summary>

Создайте хелпер `lazyWithRetry(importFn)`, который ловит ошибку в `.catch()`, проверяет флаг в `sessionStorage` (чтобы не было бесконечной перезагрузки) и делает `window.location.reload()` один раз.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
import { lazy } from 'react';

function lazyWithReload(importFn) {
  return lazy(async () => {
    try {
      return await importFn();
    } catch (error) {
      const hasReloaded = sessionStorage.getItem('chunk-reloaded');

      if (!hasReloaded) {
        // Первый раз — перезагружаем страницу, чтобы получить свежий index.html
        sessionStorage.setItem('chunk-reloaded', 'true');
        window.location.reload();
        // Возвращаем «вечный» промис, пока страница перезагружается
        return new Promise(() => {});
      }

      // Если уже перезагружали — пробрасываем ошибку в ErrorBoundary
      sessionStorage.removeItem('chunk-reloaded');
      throw error;
    }
  });
}

const Profile = lazyWithReload(() => import('./pages/Profile'));
```

</details>

**Типичные ошибки:** Делать безусловный `window.location.reload()` в `catch` — при реальной ошибке в коде чанка вкладка уйдёт в бесконечный цикл перезагрузок!
**Вопросы интервьюера:** Почему важно очистить флаг в `sessionStorage` после успешной загрузки или финальной ошибки? *(Чтобы при следующем сбое защита снова могла сработать).*

---

### Задача 7 (Сложная). Вложенные границы `Suspense`
**Условие:**
На странице есть шапка (загружается мгновенно), боковое меню (200 мс) и основной контент (1000 мс). Покажите, как с помощью вложенных `<Suspense>` сначала показать шапку, затем меню со скелетоном контента, и только потом сам контент (стриминг UI).

**Зачем это нужно:**
Проверяет понимание того, что каждый уровень `<Suspense>` показывает свой fallback независимо от остальных.

**Пример входных и выходных данных:**
Пользователь видит осмысленный UI прогрессивно, а не один общий спиннер на весь экран.

<details>
<summary>💡 Подсказка</summary>

Оберните всю страницу в `<Suspense fallback={<ShellSkeleton />}>`, а тяжёлый контент внутри — в отдельный `<Suspense fallback={<ContentSkeleton />}>`, а меню — в свой.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
function DashboardPage() {
  return (
    <Suspense fallback={<FullPageSkeleton />}>
      <Header /> {/* Грузится быстро */}
      <div className="layout">
        <Suspense fallback={<SidebarSkeleton />}>
          <Sidebar /> {/* 200 мс */}
        </Suspense>

        <main>
          <Suspense fallback={<ContentSkeleton />}>
            <HeavyDashboard /> {/* 1000 мс */}
          </Suspense>
        </main>
      </div>
    </Suspense>
  );
}
```
Как только `Sidebar` загрузится, React покажет его, не дожидаясь `HeavyDashboard`, потому что у них разные ближайшие границы `Suspense`.

</details>

**Типичные ошибки:** Оборачивать всё в один общий `Suspense` — страница будет белой до загрузки самого медленного компонента.
**Вопросы интервьюера:** Как React 18+ улучшил работу `Suspense` при серверном рендеринге? *(Потоковый SSR (Streaming SSR) отправляет HTML частями по мере готовности каждой границы Suspense).*

---

### Задача 8 (Сложная). Предотвращение мигания контента при переключении (`Suspense` в Transition)
**Условие:**
При переключении вкладки уже загруженный контент заменяется на новый, который подгружается. React показывает `fallback` («Загрузка...»), из-за чего экран мигает. Как с помощью `useTransition` сохранить **старый** контент на экране, пока новый не загрузится?

**Зачем это нужно:**
Показывает тонкую интеграцию `startTransition` и `Suspense` в React 18+ (предотвращение нежелательных fallback при обновлениях).

**Пример входных и выходных данных:**
Старый контент остаётся видимым (можно слегка приглушить), пока новый готовится, без смены на спиннер.

<details>
<summary>💡 Подсказка</summary>

Оберните обновление состояния, вызывающего приостановку, в `startTransition`. React удержит предыдущий UI на экране вместо показа fallback.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
function TabContainer() {
  const [tab, setTab] = useState('a');
  const [isPending, startTransition] = useTransition();

  const handleTabChange = (nextTab) => {
    startTransition(() => {
      setTab(nextTab);
    });
  };

  return (
    <div>
      <button onClick={() => handleTabChange('b')}>Вкладка B</button>
      <div style={{ opacity: isPending ? 0.6 : 1 }}>
        <Suspense fallback={<p>Загрузка...</p>}>
          {tab === 'a' ? <TabA /> : <SuspendingTabB />}
        </Suspense>
      </div>
    </div>
  );
}
```
При обновлении через `startTransition` React старается избегать показа `fallback` для уже существующего контента (паттерн «avoiding waterfalls / preventing layout thrashing»).

</details>

**Типичные ошибки:** Ожидать, что `startTransition` отменит сетевой запрос — нет, он управляет тем, когда коммитить новый рендер.
**Вопросы интервьюера:** Что произойдёт, если пользователь кликнет на третью вкладку, пока вторая ещё грузится? *(React прервёт незавершённый рендер второй вкладки и переключится на третью).*

---

### Задача 9 (Сложная). Логирование ошибок в Error Boundary с отправкой на сервер
**Условие:**
Доработайте `ErrorBoundary` так, чтобы при ошибке он отправлял на `/api/logs` информацию: сообщение ошибки, `componentStack` и `userId` текущего пользователя (полученный из пропсов).

**Зачем это нужно:**
Практическая задача на использование `componentDidCatch` для мониторинга ошибок в продакшене.

**Пример входных и выходных данных:**
При падении компонента на сервер уходит POST-запрос с деталями ошибки.

<details>
<summary>💡 Подсказка</summary>

Второй аргумент `componentDidCatch(error, errorInfo)` содержит `errorInfo.componentStack`. Используйте `fetch` внутри `componentDidCatch`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    fetch('/api/logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        userId: this.props.userId,
        url: window.location.href,
      }),
    }).catch((logError) => console.error('Не удалось отправить лог:', logError));
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
```

</details>

**Типичные ошибки:** Не обрабатывать ошибку самого `fetch` внутри `componentDidCatch` — если сервер логов недоступен, получите непойманную ошибку поверх основной.
**Вопросы интервьюера:** Почему нельзя делать `fetch` внутри `getDerivedStateFromError`? *(Этот метод должен быть чистой функцией — React может вызвать его несколько раз, и побочные эффекты там запрещены).*

---

### Задача 10 (Сложная). Сброс `Suspense` и перезагрузка данных при смене ключа
**Условие:**
Вы используете библиотеку данных, интегрированную с `Suspense` (например, TanStack Query с `useSuspenseQuery`). Как заставить `<Suspense>` показать fallback при переключении на новый элемент списка, если данные для него ещё не загружены, и при этом не размонтировать всю страницу?

**Зачем это нужно:**
Проверяет понимание связи `key`, кеша данных и границ `Suspense`.

**Пример входных и выходных данных:**
При выборе нового пользователя вокруг карточки показывается скелетон только карточки, а не всей страницы.

<details>
<summary>💡 Подсказка</summary>

Оберните детальную карточку в собственный `<Suspense fallback={<CardSkeleton />}>` и передайте `userId` в `queryKey` хука `useSuspenseQuery`. При смене `userId` запрос приостановится, и сработает ближайший `Suspense`.

</details>

<details>
<summary>✅ Решение</summary>

```jsx
function UserDetails({ userId }) {
  // При смене userId новый queryKey ещё не в кеше -> компонент приостанавливается
  const { data } = useSuspenseQuery({
    queryKey: ['user', userId],
    queryFn: () => fetchUser(userId),
  });

  return <div>{data.name}</div>;
}

function UserPage({ selectedUserId }) {
  return (
    <div>
      <UserList />
      <Suspense fallback={<CardSkeleton />}>
        <UserDetails userId={selectedUserId} />
      </Suspense>
    </div>
  );
}
```
При смене `selectedUserId` приостановится только `UserDetails`, и `<CardSkeleton />` заменит карточку, пока данные не загрузятся.

</details>

**Типичные ошибки:** Использовать обычный `useQuery` внутри `Suspense` — он не выбрасывает промис (не suspends), поэтому fallback не покажется.
**Вопросы интервьюера:** Что такое `preloadQuery` / `queryClient.ensureQueryData` при наведении на элемент списка? *(Способ заранее положить данные в кеш до рендера компонента, чтобы `useSuspenseQuery` отрендерился мгновенно без fallback).*

---

## 3. Самопроверка по теме (5 вопросов)

<details>
<summary>1. Какие ошибки НЕ ловит Error Boundary?</summary>

Ошибки в обработчиках событий, асинхронном коде (таймеры, промисы), SSR и ошибки в самом Error Boundary.

</details>
<details>
<summary>2. Какие два метода жизненного цикла реализует классовый Error Boundary?</summary>

<code>static getDerivedStateFromError(error)</code> (для показа fallback UI) и <code>componentDidCatch(error, errorInfo)</code> (для логирования).

</details>
<details>
<summary>3. Как сбросить состояние ошибки в Error Boundary при смене страницы?</summary>

Изменить пропс <code>key</code> у Error Boundary (например, на <code>location.pathname</code>) или вызвать <code>setState({ hasError: false })</code> по кнопке.

</details>
<details>
<summary>4. Что поддерживает <code>React.lazy</code> по умолчанию?</summary>

Динамический импорт модуля с экспортом <code>export default</code> компонента. Именованные экспорты нужно оборачивать в <code>.then(m =&gt; ({ default: m.Name }))</code>.

</details>
<details>
<summary>5. Зачем в React 18 использовать <code>startTransition</code> вместе со <code>Suspense</code> при переключении вкладок?</summary>

Чтобы React удерживал старый контент на экране вместо немедленного показа fallback и избегал мигания интерфейса.

</details>

## 4. Трекер прогресса по теме

- [ ] Понимаю теорию
- [ ] Решил все 10 задач без подсказок
- [ ] Могу объяснить тему своими словами
- [ ] Знаю типичные ошибки
- [ ] Прошёл самопроверку (5 вопросов по теме)

| Номер | Название задачи | Статус | Дата | Комментарий |
| :-: | :--- | :--- | :-: | :--- |
| 1 | Классовый Error Boundary | ⬜ Не начато | | |
| 2 | Ошибки в обработчиках событий | ⬜ Не начато | | |
| 3 | Кнопка сброса ошибки | ⬜ Не начато | | |
| 4 | Независимые границы ошибок для виджетов | ⬜ Не начато | | |
| 5 | Ленивые маршруты с `Suspense` | ⬜ Не начато | | |
| 6 | Обработка устаревшего чанка после деплоя | ⬜ Не начато | | |
| 7 | Вложенные границы `Suspense` | ⬜ Не начато | | |
| 8 | Предотвращение мигания через `useTransition` | ⬜ Не начато | | |
| 9 | Отправка логов ошибок на сервер | ⬜ Не начато | | |
| 10 | `Suspense` при смене ключа запроса | ⬜ Не начато | | |

---

[← React 8. Производительность](08-performance.md) | [К оглавлению React](README.md) | [Далее: React 10. Паттерны →](10-patterns.md)
