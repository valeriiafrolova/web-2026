# Syntax — Online IT Courses Catalog

Навчальний проєкт з дисципліни «Веб-технології та веб-дизайн».
**Тема №5 — Online IT Courses Catalog.** Збірка: **Vite**. Дані для ЛР 4: `json-server` (`/topic5/...`).

## ЛР 3 — SCSS, адаптив, архітектура 7-1

Візуальне оформлення макета з ЛР 1 (Figma-дизайн: десктоп 1440 px та мобільна розкладка 360 px) засобами SCSS. Вихідні файли — `src/styles/`, підключаються в `src/js/main.js` (`import "../styles/main.scss"`). Розмітка з ЛР 2 не змінювалась: стилі написані під її BEM-класи.

### Структура стилів

```
src/styles/
├── main.scss              лише @use, жодного правила
├── abstracts/             нічого не компілюється в CSS самостійно
│   ├── _index.scss        @forward variables / icons / functions / mixins
│   ├── _variables.scss    токени з Figma: кольори, шрифти, брейкпоінти, spacing, radius, тіні, motion
│   ├── _icons.scss        набір іконок макета (Lucide, 1.75px) як SVG-фрагменти
│   ├── _functions.scss    rem(), tint(), shade(), alpha(), space(), fs(), radius(), icon()
│   └── _mixins.scss       media-up, container, flex, grid, text-style, row/col, brand-gradient, glow-surface, icon, ...
├── base/                  fonts (Inter), reset, typography, animations, utilities, print
├── components/            button, badge, input, course-card, filters, pricing, ... (по партіалу на блок)
├── layout/                page, grid, header, nav, hero, footer
├── pages/                 home, courses, details, enrollment (лише розкладка секцій сторінки)
├── themes/                _default.scss (світла тема)
└── vendors/               порожньо: сторонніх стилів немає
```

### Токени з макета

- Кольори: фон `#f8fafc`, текст `#0f172a`, бренд-градієнт індиго → синій, м'які поверхні `#eef0fe`, лілово-блакитне «сяйво» hero та футера. Значення знято з макета (`DESIGN/*.png`), а там, де макет не проходив контраст 4.5:1, трохи затемнено (кінець градієнта кнопок `#2b6edf` замість `#4e90f4`).
- Шрифт — Inter (variable, латиниця + кирилиця), підключений локально через `@font-face` у `base/_fonts.scss`; файли у `src/assets/fonts/`.
- Іконки з Components / Icons: 31 іконка набору у `abstracts/_icons.scss`; функція `icon('name')` збирає `data:image/svg+xml` для `mask-image`, тому іконка бере колір з `currentColor` (міксин `icon`). Для іконок усередині `input` — `icon-color()` (`background-image`). Додаткових HTTP-запитів немає.
- Зображення курсів і логотип — з ЛР 2 (ті самі файли макета), без змін.

### Що виконано

**Обов'язкова частина (6 б.)**
- 7-1: усі сім папок + `main.scss` з одними `@use`; `@use` / `@forward`, без `@import`.
- BEM: селектори плоскі, у жодному немає двох класів (перевірено по скомпільованому CSS); вкладеність через `&__elem` / `&--mod`.
- Змінні: у `components`, `layout`, `pages` немає літеральних HEX-кодів і «магічних» відступів — лише токени (`space(4)`, `$color-primary`, `radius(md)`).
- Міксини: `media-up`, `container`, `flex`, `grid`, `text-style`, `section-y`, `card-surface`, `brand-gradient`, `glow-surface`, `focus-ring`, `icon`. Функції: `rem`, `tint`, `shade` (через `color.mix`), `alpha`, `icon`.
- Адаптив mobile first (лише `min-width`): базові правила для 360 px (мобільний макет), `768px` (`md`), `1280px` (`lg`, десктоп 1440 px). Перевірено на 360 / 768 / 1440 px: горизонтального скролу немає.
- Responsive images: розмітка `picture` + webp + `srcset` з ЛР 2; у CSS зафіксовані пропорції (`aspect-ratio` + `object-fit`), тому зсуву макета немає.
- Доступність: видимий `:focus-visible` на всіх інтерактивних елементах, `prefers-reduced-motion`, контраст тексту ≥ 4.5:1 (перевірено для пар токенів).

**Додаткова частина (до 10 б.)**
- Utility-класи (`base/_utilities.scss`): `mt-*`, `mb-*`, `p-*` зі шкали spacing, `is-hidden`, `u-visually-hidden`, `u-hide-md-up`, `u-hide-lg-up`.
- Print-стилі (`base/_print.scss`): ховаються шапка, підвал, фільтри, пагінація; URL посилань виводяться після тексту.
- Система анімацій (`base/_animations.scss`): `@keyframes fade-in`, `slide-up`, `slide-in`; класи `is-appearing`, `is-fading`, `is-sliding`; міксини `transition` і `animate`. Анімуються `opacity` і `transform` (плюс колір фону та тінь інтерактивних елементів).

**Бонус (до 12 б.)**
- Власний грід-міксин `row($gutter)` / `col($span, $total, $gutter)` з підтримкою gutters (`abstracts/_mixins.scss`). Використовується в `layout/_grid.scss` (`.card-list`) та в `pages/_home.scss` (категорії, відгуки).

> Бургер-меню, випадна панель фільтрів і слайдер відгуків (точки) потребують JS — це ЛР 4. До того часу на мобільному меню показано рядком під логотипом, панель фільтрів завжди відкрита, а кнопки-перемикачі приховані через CSS. Відгуки на мобільному гортаються свайпом (`scroll-snap`).

### Перевірка

```bash
npm run lint          # ESLint + stylelint (stylelint-config-standard-scss + stylelint-order)
npm run lint:styles   # лише stylelint
npm run build:css     # компіляція main.scss -> dist/main.css (стиснутий)
```

## ЛР 2 — HTML-розмітка та семантика

| Сторінка | Файл | Шаблон EJS |
|---|---|---|
| Home | `src/index.html` | `src/views/pages/index.ejs` |
| Courses (каталог) | `src/courses.html` | `src/views/pages/courses.ejs` |
| Course details | `src/course-details.html` | `src/views/pages/course-details.ejs` |
| Enrollment (форма) | `src/enrollment.html` | `src/views/pages/enrollment.ejs` |

> `src/*.html` **генеруються** з EJS-шаблонів командою `npm run build:html`.
> Редагувати треба `src/views/**` та `src/data/*.json`, а не готові `.html`.

### Що виконано

**Обов'язкова частина (6 б.)**
- Семантичні теги: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`; таблиці (`table` + `caption` + `th scope`) — уроки модуля та розподіл оцінок; форми — пошук, фільтри, промокод, запис на курс.
- Один `h1` на сторінку, рівні заголовків без пропусків.
- Навігація — список посилань, активний пункт має `aria-current="page"`; breadcrumbs — `nav` + `ol`.
- Responsive images: `picture` + `source type="image/webp"` + `srcset` (172w / 344w / 688w) + `sizes`, фолбек PNG, `width`/`height` на кожному `img`.
- `alt` за змістом: логотип — `alt="Syntax — Home"`, картки курсів — `alt=""` (назва вже є текстом поруч).
- `aria-label` лише на кнопках/посиланнях без тексту (бургер, закрити фільтри, пагінація).
- Усі переходи — відносні посилання (`index.html`, `courses.html`, `course-details.html?id=1`, `enrollment.html?course=1`).
- Форми: кожне поле має `label for`, групи в `fieldset` + `legend`, `type` / `name` / `autocomplete` / `required` / `pattern` проставлені; кнопки мають `type`.

**Додаткова частина (до 10 б.)**
- **EJS-шаблонізатор** для повторюваних блоків: `src/views/partials/` — `head`, `header`, `footer`, `logo`, `social-links`, `breadcrumbs`, `course-card`, `topic-image`, `testimonial`, `help-box`. Картки рендеряться циклом з `src/data/courses.json`. Збирає сторінки скрипт `scripts/build-html.js`.
- **schema.org**: JSON-LD типу `Course` (з `Offer`, `AggregateRating`, `CourseInstance`, `Person`) у `<head>` сторінки `course-details.html`. Перевірка: <https://validator.schema.org>.

**Бонус (до 12 б.) — підготовка до i18n**
- Усі текстові вузли мають `data-i18n="ключ"`, а текстові атрибути — `data-i18n-placeholder`, `data-i18n-aria-label`, `data-i18n-alt`, `data-i18n-title`, `data-i18n-content` (meta description).
- Для рядків із числами та іменами — плейсхолдери `{count}` у словнику і `data-i18n-vars='{"count":24}'` в розмітці.
- Словник окремо: `src/i18n/en.json` (~200 ключів: шапка, підвал, навігація, заголовки, підписи форм, aria-label, alt, title/description сторінок).
- Словник — єдине джерело тексту: EJS-хелпери `t()`, `i18n()`, `i18nAttr()` (див. `scripts/build-html.js`) беруть рядки з `en.json`, тож розмітка й словник не розходяться; відсутній ключ зупиняє збірку.
- `npm run check:i18n` (`scripts/check-i18n.js`) знаходить у згенерованому HTML рядки без ключа; запускається в `build:vite` і `build:pages`.
- Заготовка клієнтського модуля `src/js/core/i18n.js` (`t`, `applyTranslations`, `setLanguage`) — перемикач мови не реалізовано, як і вимагає завдання.
- Не перекладаються дані з набору (курси, категорії, рівні, відгуки, модулі й уроки): у ЛР 4 вони приходять з json-server. Також не перекладаються бренди, e-mail і символи-глифи.

Інлайнових стилів немає, класи — за BEM. Службові класи: `u-visually-hidden` (приховано візуально, доступно скрінрідеру), `skip-link`.

## Структура

```
api/                    json-server (db.json, routes.json)
scripts/build-html.js   EJS → src/*.html
src/
  index.html, courses.html, course-details.html, enrollment.html   (згенеровані)
  views/
    pages/              4 шаблони сторінок
    partials/           шапка, підвал, картка курсу, ...
  data/                 site.json, courses.json, content.json — дані для шаблонів
  i18n/en.json          словник UI-рядків (ключі з data-i18n)
  assets/img/
    topics/             ілюстрації курсів: *.png + *.webp, 172/344/688 px
    logo/               логотип 1x/2x (png + webp)
    social/             іконки соцмереж
  js/                   main.js + api/ core/ (для ЛР 4)
  styles/               SCSS 7-1 (ЛР 3)
eslint.config.js, .stylelintrc.json, .editorconfig, vite.config.js
```

## Команди

```bash
npm install
npm run dev:vite      # генерує HTML, стежить за шаблонами, запускає Vite + json-server
npm run build:html    # лише EJS → HTML
npm run lint          # ESLint
npm run check:i18n    # усі UI-рядки в HTML мають ключ i18n
npm run build:vite    # lint + HTML + збірка в dist/
npm run build:pages   # те саме, але в docs/ — для GitHub Pages
```

## Preview (GitHub Pages)

1. `npm run build:pages` — збірка потрапляє в `docs/`.
2. Закомітити `docs/` і запушити.
3. GitHub → **Settings → Pages** → Source: *Deploy from a branch*, Branch: `main`, folder `/docs`.

`base: "./"` у `vite.config.js` робить усі шляхи відносними, тому зображення та посилання працюють і з підкаталогу репозиторію.

## Академічна доброчесність
Див. `DEVLOG.md` та `Prompts.md`.
