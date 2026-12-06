# etalii.adp.ide.plicea.site

The website of Plicea at plicea.net: the pages of [etalii.adp.ide.plicea](https://github.com/etalii-adp/etalii.adp.ide.plicea), built from its `develop`, with this repository's documentation (`docs/`) and not-found page (`404.html`), published on GitHub Pages by `.github/workflows/publish.yml`. Every ADP tool is a diagram, a designer or an editor; these words mean what [ADP terminology](https://github.com/etalii-adp/etalii.adp/blob/develop/docs/terminology.md) says they mean, which is their single source.

No code of Plicea lives here: a change to a page of Plicea goes to etalii.adp.ide.plicea, and arrives on plicea.net within 15 minutes of its merge. `README.md` says what each address serves and how a publication is made.

## How work is done here: spec-driven development (GitHub Spec Kit)

Every change starts as a specification, written in [etalii.adp](https://github.com/etalii-adp/etalii.adp) rather than here: this repository has no Spec Kit setup of its own. A feature is `specs/NNN-feature-name/` in etalii.adp, specified, planned and split into tasks with etalii.adp's Spec Kit skills as its `CLAUDE.md` describes; its tasks name files here as `etalii.adp.ide.plicea.site/...`, and the code arrives here in a pull request of its own. That pull request's description links the feature's folder in etalii.adp and names the etalii.adp commit its tasks were taken from, and the tasks are ticked in etalii.adp only once it is merged. The website is specified by spec `103-plicea-website`.

This repository's principles, which every plan for it is checked against, are in etalii.adp's [`.specify/memory/repositories/etalii.adp.ide.plicea.site.md`](https://github.com/etalii-adp/etalii.adp/blob/develop/.specify/memory/repositories/etalii.adp.ide.plicea.site.md).

Specs say *what* and *why*; plans say *how*. Do not put implementation choices in a spec.

## The documentation

The pages under `docs/` are plain HTML on Plicea's own colours (`/common/css/tokens.css` of the built pages), in both themes. They describe Plicea from the point of view of a person using it: they never refer to commits, and a screenshot only illustrates a tool, it is never presented as evidence. Every link leads to a page of the site or is an https address; `assemble.mjs` refuses anything else.

## Branches and delivery

- `develop` is the integration branch, and what is on it is published.
- Feature work happens on its own branch named `features/<name>`, in its own worktree; a Spec Kit feature's branch is named as etalii.adp's Spec Kit named it, `features/<number>-<name>`. The one exception is `claude/<name>`, which Claude's cloud sessions are handed by their harness.
- A feature branch is never merged locally into `develop`. When its work is done, push the branch from the worktree it was built in to `origin` and open a pull request into `develop`; nothing reaches `develop` except through a pull request.
- Pull requests are merged with a merge commit, never a squash or a rebase, and only once every check of the Build workflow has passed.
- When the pull request is merged or closed, delete the branch locally and on `origin`, and remove the worktree.

## Conventions

- End commit messages written by an agent with a `Co-Authored-By:` trailer naming the model.
- When writing markdown files do not split lines to ensure a maximum line length is honored.
