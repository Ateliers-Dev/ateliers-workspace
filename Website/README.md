# Website

This website is built using [Docusaurus](https://docusaurus.io/), a modern static website generator.

## Content and development documents

Store Website-specific Markdown and MDX pages in `content/`. Shared Ateliers documents remain authored in the repository-root `../Docs/`; Docusaurus reads only the explicitly selected documents there and keeps the existing `/docs/...` URL scheme.

Use `docs/` for Website-specific internal design, implementation, and operations documents. The docs plugin does not read from `docs/`. `../Docs/` remains the shared Workspace source of truth; the allowlist and route mapping are listed in [the publication and CI design](../Docs/design/website-publication-and-ci-design.md). The allowlist is not a confidentiality boundary, so no directory in this public repository may contain secrets or confidential information.

See [AGENTS.md](AGENTS.md) for the repository conventions and [docs/README.md](docs/README.md) for the internal document index.

## Installation

```bash
npm install
```

**Note**: feel free to use the package manager of your choice.

## Local Development

```bash
npm run start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

## Build

```bash
npm run build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

## Deployment

Using SSH:

```bash
USE_SSH=true npm run deploy
```

Not using SSH:

```bash
GIT_USER=<Your GitHub username> npm run deploy
```

If you are using GitHub Pages for hosting, this command is a convenient way to build the website and push to the `gh-pages` branch.
