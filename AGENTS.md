# AGENTS.md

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
- Keep tests close to the code they cover or in `test/`/`tests/`, following the convention introduced by the project tooling.
- Do not modify `.git/`, `.agents/`, `.aws/`, or `.codex/` unless a task explicitly requires it.

## Development guidelines

- Before implementing, modifying, or reviewing any feature, read and follow `docs/mvp-spec.md` as the authoritative product specification; treat it as the source of truth and ask for clarification before deviating from it.
- Prefer small, focused changes that match the existing project style.
- Use modern JavaScript unless the project later specifies another runtime or language level.
- Avoid adding dependencies when the standard library or existing tooling is sufficient.
- Keep scheduling logic deterministic and explicit about time zones, date formats, and daylight-saving behavior.
- Add or update tests for behavior changes, especially around date boundaries, recurring schedules, and invalid input.

## Validation

No package manager, build command, lint command, or test runner is configured yet. Once `package.json` and tooling are added, document the canonical commands here and run the relevant checks before handing off changes.

## Git and generated files

- Do not commit secrets, credentials, local environment files, or generated build artifacts.
- Keep commits focused and avoid unrelated formatting or cleanup.
- Inspect the diff before completing a task.
