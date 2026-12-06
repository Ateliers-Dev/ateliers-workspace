# Website

This website is built using [Docusaurus](https://docusaurus.io/), a modern static website generator.

## Content and development documents

Store Markdown and MDX pages published by Docusaurus in `content/`. The docs plugin reads from that directory and keeps the existing `/docs/...` URLs.

Use `docs/` for internal development, design, implementation, and operations documents. The docs plugin does not read from `docs/`. Both directories are part of this public repository and must not contain secrets or other confidential information.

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
