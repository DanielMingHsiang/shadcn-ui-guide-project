# Installation

How to install dependencies and structure your app.

> **Note:** **Recommended for new projects:** Use [shadcn/create](https://ui.shadcn.com/create) (online) to build your preset visually and generate the right setup command for your framework.

Choose the setup that matches your starting point.

<div className="mt-6 grid gap-4 sm:grid-cols-3 sm:gap-6">
  - [Use shadcn/create Build your preset visually and generate a setup command.](#use-create)
  - [Use the CLI Scaffold a supported template directly from the terminal.](#use-cli)
  - [Existing Project Add shadcn/ui to an app you already created.](#existing-project)
</div>

<div id="use-create" className="scroll-mt-24" />
## Use shadcn/create

Build your preset visually, preview your choices, and generate a framework-specific setup command.

[Open shadcn/create](https://ui.shadcn.com/create) (online)

Available for Next.js, Vite, Laravel, React Router, Astro, and TanStack Start.

<div id="use-cli" className="scroll-mt-24" />
## Use the CLI

Use the CLI to scaffold a new project directly from the terminal:

```bash
npx shadcn@latest init -t [framework]
```

Supported templates: `next`, `vite`, `start`, `react-router`, and `astro`.

For Laravel, create the app first with `laravel new`, then run `npx shadcn@latest init`.

<div id="existing-project" className="scroll-mt-24" />
## Existing Project

Each framework guide includes an `Existing Project` section with the manual setup steps for that framework.

Pick your framework below and follow that path.

## Choose Your Framework

For Laravel, start with `laravel new` before using `shadcn/create` or `shadcn init`.

<div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-6">
  - [Next.js Next.js](next.official.md)
  - [Vite Vite](vite.official.md)

- [TanStack Start](tanstack.official.md)
- [Laravel](laravel.official.md)
- [React Router](react-router.official.md)
- [Astro Astro](astro.official.md)
  - [React Manual](manual.official.md)
</div>
