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

export default withMermaid(
  defineConfig({
    title: 'Front-End Interview Handbook',
    description: 'Учебник и практические задачи для подготовки к собеседованиям Front-End разработчика (JS / TS)',
    lang: 'ru-RU',
    base: '/front-end-interview-handbook/',
    cleanUrls: true,
    lastUpdated: true,
    rewrites,

    head: [
      ['meta', { name: 'theme-color', content: '#3b82f6' }],
    ],

    themeConfig: {
      logo: '📘',
      siteTitle: 'Front-End Handbook',

      nav: [
        { text: 'Главная', link: '/' },
        { text: 'Процесс подготовки', link: '/00-process/' },
        { text: 'Алгоритмы по темам', link: '/04-algorithms/topics' },
        { text: 'Клиника багов', link: '/06-bug-clinic/' },
        { text: 'Mock-интервью', link: '/07-mock-interview/' },
      ],

      sidebar: [
        {
          text: 'Начало работы',
          items: [
            { text: 'О учебнике', link: '/' },
            { text: '00. Процесс подготовки', link: '/00-process/' },
          ],
        },
        {
          text: 'Технические главы',
          items: [
            { text: '01. Ядро JavaScript', link: '/01-js-core/' },
            { text: '02. Паттерны работы с функциями', link: '/02-functions-patterns/' },
            { text: '03. Асинхронность и Promise', link: '/03-async-promises/' },
            { text: '04. Алгоритмы: разбор решений', link: '/04-algorithms/' },
            { text: '↳ Алгоритмы по темам (каталог)', link: '/04-algorithms/topics' },
            { text: '05. Браузер и производительность', link: '/05-browser-performance/' },
          ],
        },
        {
          text: 'Практика и проверка',
          items: [
            { text: '06. Клиника багов', link: '/06-bug-clinic/' },
            { text: '07. Тренировочное собеседование', link: '/07-mock-interview/' },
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
