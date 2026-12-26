# Senura Waidyarathna

[Visit my portfolio](https://senurawaidyarathna.github.io/) · [Selected work](https://senurawaidyarathna.github.io/#work) · [LinkedIn](https://www.linkedin.com/in/senura-waidyarathna/)

My portfolio brings together personal software projects, coursework and selected team contributions at ORAYEN. Open a project to read about a design decision, the trade-offs and how to check the result.

## How the animation works

Twelve simulated cursors build the interface in pairs. One draws a selection and the other follows the text as it appears. The animation measures the rendered characters so the cursor can follow the words across line breaks. The cursors run locally in the browser.

The controls let visitors pause the cursors or replay the introduction. Visitors who prefer reduced motion see the complete page immediately.

## Run locally

Use Node.js 22.12+ or 24 and npm.

```sh
npm ci
npm run dev
```

## Test and publish

```sh
npm test
npm run build
npm run preview
```

Vite builds the static site into `docs/`. GitHub Pages serves that directory from `main`. Commit the source changes and the regenerated directory together. The site needs no server, API keys or environment variables.

## Source guide

- `src/content.ts` holds projects, public links, skills and education.
- `src/App.tsx` and `src/style.css` define the sections and responsive layout.
- `src/Agents.tsx`, `src/motion.ts` and `src/typing.ts` coordinate the cursor animation.
- `src/*.test.ts` checks project attribution, links, counters and motion.

The test counts displayed on the site refer to the linked project test suites. The project covers are illustrations. The hero is an AI-assisted edit of my portrait.
