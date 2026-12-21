import { defineConfig } from 'vitepress';
import { withMermaid } from 'vitepress-plugin-mermaid';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function findReadmes(dir: string, base = dir): string[] {
  const result: string[] = [];
  for (const entry of fs.readdirSync(dir)) {
    if (entry === 'node_modules' || entry.startsWith('.')) continue;
    const full = path.join(dir, entry);
    if (fs.statSync(full).isDirectory()) {
      result.push(...findReadmes(full, base));
    } else if (entry === 'README.md') {
      result.push(path.relative(base, full).split(path.sep).join('/'));
    }
  }
  return result;
}

const rewrites: Record<string, string> = {};
for (const file of findReadmes(rootDir)) {
  rewrites[file] = file.replace(/README\.md$/, 'index.md');
}

const config = withMermaid(
  defineConfig({
    title: 'Front-End Interview Handbook',
    description: 'Учебник и практические задачи для подготовки к собеседованиям Front-End разработчика (JS / TS)',
    lang: 'ru-RU',
    base: '/front-end-interview-handbook/',
    cleanUrls: true,
    lastUpdated: true,
    rewrites,

    vite: {
      optimizeDeps: {
        include: [
          'fastdom',
          'fastdom/extensions/fastdom-promised.js',
          'cytoscape-fcose',
        ],
      },
      ssr: {
        noExternal: ['fastdom'],
      },
    },

    head: [
      ['meta', { name: 'theme-color', content: '#3b82f6' }],
    ],

    themeConfig: {
      logo: '📘',
      siteTitle: 'Front-End Handbook',

      nav: [
        { text: 'Оглавление и планы', link: '/' },
        { text: 'Общий трекер', link: '/tracker' },
        { text: 'Алгоритмы по темам', link: '/04-algorithms/topics' },
        { text: 'Клиника багов', link: '/06-bug-clinic/' },
        { text: 'Mock-интервью', link: '/07-mock-interview/' },
      ],

      sidebar: [
        {
          text: 'Начало работы',
          items: [
            { text: 'Оглавление и планы (2/4/8 нед.)', link: '/' },
            { text: 'Общий трекер прогресса', link: '/tracker' },
            { text: '00. Процесс подготовки', link: '/00-process/' },
          ],
        },
        {
          text: 'Часть 1. Ядро JS и функции',
          collapsed: true,
          items: [
            { text: '1. Замыкания и области видимости', link: '/01-js-core/closures' },
            { text: '2. Контекст this, call, apply, bind', link: '/01-js-core/this' },
            { text: '3. Прототипы и наследование', link: '/01-js-core/prototypes' },
            { text: '4. Event Loop и микрозадачи', link: '/01-js-core/event-loop' },
            { text: '5. Промисы и async/await', link: '/03-async-promises/promises-practice' },
            { text: '6. debounce и throttle', link: '/02-functions-patterns/debounce-throttle-practice' },
            { text: '7. Каррирование и полифиллы', link: '/02-functions-patterns/hof-polyfills' },
          ],
        },
        {
          text: 'Часть 2. Объекты, память, браузер',
          collapsed: true,
          items: [
            { text: '8. Глубокое копирование и сравнение', link: '/05-browser-performance/deep-clone' },
            { text: '9. Итераторы, генераторы и Symbol', link: '/05-browser-performance/iterators-generators' },
            { text: '10. Proxy и Reflect', link: '/05-browser-performance/proxy-reflect' },
            { text: '11. WeakMap, WeakSet и утечки памяти', link: '/05-browser-performance/weakmap-memory' },
            { text: '12. DOM: события и делегирование', link: '/05-browser-performance/dom-events' },
            { text: '13. Модули: ESM и CommonJS', link: '/05-browser-performance/modules' },
            { text: '14. Производительность и большие данные', link: '/05-browser-performance/performance-big-data' },
          ],
        },
        {
          text: 'Часть 3. Алгоритмы (практика)',
          collapsed: true,
          items: [
            { text: '15. Массивы и хеш-таблицы', link: '/04-algorithms/arrays-hash-practice' },
            { text: '16. Два указателя и скользящее окно', link: '/04-algorithms/pointers-window-practice' },
            { text: '17. Строки, стек и вложенность', link: '/04-algorithms/strings-stack-practice' },
            { text: '18. Сортировки и динамическое программирование', link: '/04-algorithms/sorting-dp-practice' },
          ],
        },
        {
          text: 'Часть 4–5. Практика и архитектура',
          collapsed: false,
          items: [
            { text: 'Часть 4. Юзкейсы и приёмы (9 кейсов)', link: '/08-use-cases/' },
            { text: 'Часть 5. Паттерны проектирования (11 паттернов)', link: '/09-design-patterns/' },
          ],
        },
        {
          text: 'Часть 6. React',
          collapsed: true,
          items: [
            { text: 'Оглавление части React', link: '/10-react/' },
            { text: '1. JSX, Virtual DOM и key', link: '/10-react/01-jsx-reconciliation' },
            { text: '2. Жизненный цикл и useEffect', link: '/10-react/02-use-effect' },
            { text: '3. useState, useRef, useReducer', link: '/10-react/03-state-hooks' },
            { text: '4. useMemo, useCallback, useContext, memo', link: '/10-react/04-memo-context' },
            { text: '5. Кастомные хуки', link: '/10-react/05-custom-hooks' },
            { text: '6. Формы и списки', link: '/10-react/06-forms-lists' },
            { text: '7. Управление состоянием (Redux, Zustand)', link: '/10-react/07-state-management' },
            { text: '8. Оптимизация производительности', link: '/10-react/08-performance' },
            { text: '9. Error Boundaries и Suspense', link: '/10-react/09-error-suspense' },
            { text: '10. Паттерны React', link: '/10-react/10-patterns' },
            { text: '11. React-юзкейсы', link: '/10-react/11-use-cases' },
          ],
        },
        {
          text: 'Часть 7. Проверка и базовый курс',
          collapsed: true,
          items: [
            { text: 'Частые вопросы и самопроверка (44 вопроса)', link: '/11-faq/' },
            { text: '07. Тренировочное собеседование', link: '/07-mock-interview/' },
            { text: '06. Клиника багов', link: '/06-bug-clinic/' },
            { text: 'База 01. Ядро JavaScript', link: '/01-js-core/' },
            { text: 'База 02. Паттерны функций', link: '/02-functions-patterns/' },
            { text: 'База 03. Асинхронность и Promise', link: '/03-async-promises/' },
            { text: 'База 04. Алгоритмы: разбор', link: '/04-algorithms/' },
            { text: 'База 04. Каталог алгоритмов', link: '/04-algorithms/topics' },
            { text: 'База 05. Браузер и ES-next', link: '/05-browser-performance/' },
          ],
        },
      ],

      search: {
        provider: 'local',
        options: {
          translations: {
            button: { buttonText: 'Поиск', buttonAriaLabel: 'Поиск' },
            modal: {
              noResultsText: 'Ничего не найдено',
              resetButtonTitle: 'Сбросить поиск',
              footer: { selectText: 'выбрать', navigateText: 'перейти', closeText: 'закрыть' },
            },
          },
        },
      },

      outline: {
        label: 'На этой странице',
        level: [2, 3],
      },

      docFooter: {
        prev: 'Предыдущая глава',
        next: 'Следующая глава',
      },

      lastUpdated: {
        text: 'Обновлено',
        formatOptions: { dateStyle: 'medium', timeStyle: 'short' },
      },

      darkModeSwitchLabel: 'Тёмная тема',
      sidebarMenuLabel: 'Меню',
      returnToTopLabel: 'Наверх',

      socialLinks: [
        { icon: 'github', link: 'https://github.com/IlyaEarth/front-end-interview-handbook' },
      ],

      editLink: {
        pattern: 'https://github.com/IlyaEarth/front-end-interview-handbook/edit/main/interview-textbook/:path',
        text: 'Редактировать страницу на GitHub',
      },
    },

    mermaid: {
      theme: 'default',
    },
  })
);

// vitepress-plugin-mermaid добавляет 'debug' в optimizeDeps.include,
// хотя в mermaid v11 этот пакет удалён. Из-за него оптимизатор Vite падает,
// и CommonJS-модуль fastdom не преобразуется в ESM.
if (config.vite?.optimizeDeps?.include) {
  config.vite.optimizeDeps.include = config.vite.optimizeDeps.include.filter(
    (dep) => dep !== 'debug'
  );
}

export default config;
