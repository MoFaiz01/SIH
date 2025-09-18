# Admin Portal Theme Guide

This guide explains how the Admin Portal styling system works and how to use the available themes and density modes. All changes are CSS-only and do not alter component logic or data flow.

## Where styles live

- Global theme and Ant Design refinements: `src/App.css`
- Base tokens, fonts, utilities: `src/index.css`
- Login page styles: `src/pages/auth/LoginPage.css`

## Design tokens

We use CSS variables to define a consistent design system.

- Brand and accent colors: `--color-primary`, `--color-saffron`, `--color-turmeric`, `--color-peacock-blue`
- Grays and text: `--color-text-primary`, `--color-text-secondary`, `--color-gray-*`
- Status colors: `--color-success`, `--color-warning`, `--color-error`
- Radii: `--border-radius-sm`, `--border-radius-md`, `--border-radius-lg`, `--border-radius-full`
- Spacing: `--spacing-*`
- Shadows: `--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--shadow-xl`
- Transitions: `--transition-fast`, `--transition-base`

Tokens are declared in `src/App.css` (and complementary tokens exist in `src/index.css`). Use these variables in new CSS to stay consistent.

## Dark theme

- The portal supports dark theme via a body class:
  - Add `dark-theme` (or `dark-mode`) to the `<body>` to enable dark mode overrides.
- Example toggle (pseudo-code):
  - `document.body.classList.add('dark-theme')`
  - `document.body.classList.remove('dark-theme')`

Dark theme overrides redefine core variables (backgrounds, text, grays) so components inherit the correct colors automatically.

## Compact density mode

A compact density mode reduces paddings and control heights for data-heavy pages.

- Toggle by adding the `compact` class to `<body>`:
  - Enable: `document.body.classList.add('compact')`
  - Disable: `document.body.classList.remove('compact')`

What it does (CSS-only, defined in `src/App.css`):
- Smaller card paddings and table row paddings
- Reduced form item spacing
- Compact control heights for inputs/selects/buttons (32px)
- Smaller description/table/list paddings

This is safe to use across the app without code changes.

## Ant Design refinements (non-invasive)

The following global refinements are included in `src/App.css`:
- Buttons: subtle hover elevation and pressed states
- Tables: rounded corners, improved header background, subtle row hover
- Modals/Drawers: rounded corners and soft shadows
- Inputs/Selects/Pickers: consistent focus ring and border color
- Tags and Breadcrumbs: modernized visuals
- Pagination: primary-colored active state
- Custom scrollbar: minimal light/dark variants

These changes are purely visual and apply across the app automatically.

## Login page theme

`src/pages/auth/LoginPage.css` provides a modern hero-style background and refined form styling:
- Hero ribbons (blurred gradients), vignette and noise overlay
- Glassmorphism card with subtle hover elevation
- Input underline animation and icon highlight on focus
- Large primary call-to-action with hover/active focus states
- Mobile-friendly layout without changing component logic

No changes were made to `LoginPage.tsx` markup; all enhancements are CSS-based.

## Styling conventions

- Prefer CSS variables over hard-coded colors and sizes.
- Keep component logic out of styles—theme and density modes are toggled via body classes.
- When adding new pages, reuse tokens from `:root` and utility classes where possible.

## Troubleshooting

- If styles don’t appear, ensure `src/App.css` and page-level CSS files are imported.
- After significant CSS changes, perform a hard refresh (Ctrl+F5) to bypass cache.
- For dark mode or compact mode, verify the `<body>` class is applied correctly.

## Questions

For further improvements or brand alignment, adjust variables in `src/App.css` and keep `src/index.css` as the base. This allows cohesive, app-wide visual changes without touching component code.
