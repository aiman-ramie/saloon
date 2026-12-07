# React JSX Page Standards

These standards apply to every existing and new React JSX page in this project.

- Keep each page's complete HTML-like structure directly in its page file. Write fixed headings, sections, cards, buttons, form fields, table columns, and action layouts explicitly in JSX.
- Keep forms explicit: labels linked to IDs, and input type, name, placeholder, and relevant attributes visible in JSX. Do not generate simple fields from configuration arrays or generic field renderers.
- Keep detail layouts and dashboard/card structures static. Use objects or variables for actual record values, counts, amounts, statuses, and other dynamic content.
- Write table headings and columns directly in JSX. Use `.map()` for repeated body records, not for fixed table columns.
- Use simple conditional rendering and event handlers. Do not hide fixed button definitions or actions in configuration objects.
- Use `.map()` for actual repeated content such as records and lists. Avoid it for small, fixed UI structures.
- Keep genuinely complex shared layouts, such as Sidebar, Topbar, MainLayout, and AuthLayout, in their existing layout files. Avoid generic components for basic HTML elements and do not add unnecessary project directories.
- Keep all CSS in `src/assets/css/style.css`. Preserve existing functionality and structure unless a requested change requires otherwise.
