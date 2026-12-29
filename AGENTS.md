# AGENTS.md

## Learning goals and workflow

The user has a working scheduler in Google Sheets and Apps Script and is new to JavaScript. Use this rebuild to teach JavaScript and React alongside how to guide Codex, review its work, and verify the results.

- Work on one small, reviewable step at a time. Split larger features in the MVP spec across several lessons.
- Before editing, explain the goal, the main concept, and how to tell whether the change works.
- Keep the change focused on that goal. Explain unfamiliar syntax in plain language and connect it to the existing Sheets workflow when helpful.
- After editing, walk through the important parts of the diff, point out assumptions, and show how to check the result. Include a practical Codex tip, such as how to narrow a prompt or challenge an assumption.
- Stop after the current step so the user can review it and ask questions. Wait for the user to continue before starting the next step.

## Project overview

This repository is a JavaScript web application. The required stack is:

- React for the frontend.
- Tailwind CSS for styling.
- JavaScript only; do not introduce TypeScript or TypeScript configuration.
- Lucide Icons for interface icons.
- Recharts for charts and data visualizations.
- Supabase for database needs.
- FastAPI for a backend when frontend-only code is insufficient.

Update this file as the application structure, tooling, and conventions are established.

## Stack-specific rules

- Use React fully for the frontend: build the UI from reusable components, use props and composition for shared behavior, and use hooks for stateful or side-effect logic.
- Split React code into focused files and components so files remain reasonably short, readable, and easy to test. Avoid large monolithic page components.
- Separate presentation, stateful behavior, data access, and utility logic when that improves clarity. Keep reusable components and hooks in appropriate shared directories.
- Keep frontend code in React and use Tailwind utility classes for styling.
- Use Lucide Icons instead of creating ad hoc SVG icons or adding another icon library.
- Use Recharts for charting and data visualization instead of introducing another charting library.
- Do not add `.ts` or `.tsx` files, TypeScript dependencies, or TypeScript configuration.
- Before integrating Supabase, ask the user to create the Supabase project in the Supabase web console. The user will create and provide the required environment files; do not invent credentials, commit secrets, or create a project through code.
- Use FastAPI only when a backend is needed, and keep the API boundary explicit between the React frontend and Python service.

## Repository layout

- Keep application source code in a clearly named directory such as `src/`.
- Keep tests in `tests/` and mirror the directory structure of the source they cover.
- Do not modify `.git/`, `.agents/`, `.aws/`, or `.codex/` unless a task explicitly requires it.

## Development guidelines

- Before implementing, modifying, or reviewing any feature, read and follow `docs/mvp-spec.md` as the authoritative product specification; treat it as the source of truth and ask for clarification before deviating from it.
- Prefer small, focused changes that match the existing project style.
- Use modern JavaScript unless the project later specifies another runtime or language level.
- Avoid adding dependencies when the standard library or existing tooling is sufficient.
- Keep scheduling logic deterministic and explicit about time zones, date formats, and daylight-saving behavior.
- Add or update tests for behavior changes, especially around date boundaries, recurring schedules, and invalid input.

## Validation

Use Node.js 20.19+ on the 20.x line or 22.12+ on newer lines.

- Run `npm ci` to install the dependencies in `package-lock.json`.
- Run `npm run dev` to start the Vite development server.
- Run `npm test` to run the Node.js tests.
- Run `npm run build` to create the production build in `dist/`.

## Git and generated files

- Do not commit secrets, credentials, local environment files, or generated build artifacts.
- Keep commits focused and avoid unrelated formatting or cleanup.
- Inspect the diff before completing a task.


## Code readability

- Make sure to focus on readability of code by having straightforward variable names and leaving empty lines between chunks of code. 
- An example could be leaving a gap between two parent divs to be able to easily distinguish the two separate elements.

## Project skill conventions

- These project conventions take precedence over conflicting recommendations from the installed skills, within the applicable instruction hierarchy.
- Apply React Best Practices only where compatible with the installed React version and framework. Do not introduce Next.js-specific APIs into this Vite project or upgrade dependencies just to satisfy a skill.
- Use Web Design Guidelines for UI and accessibility reviews.
- Use Unslop only when explicitly requested. Do not introduce unrelated redesigns during feature implementation or bug fixes.
- Use sentence case for interface labels and headings.
- Preserve meaningful assignment colors and the schedule grid's useful information density.
- Preserve scheduling behavior, staff ordering, headcount rules, and saved data unless the task explicitly changes them.
- Follow the repository's existing validation commands and test conventions.
