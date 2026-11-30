---
status: accepted
date: 2026-11-28
decision-makers: J Garcia
---

# Host issues and PRs on GitHub and push git data to Codeberg as well

## Context and Problem Statement

The repo is published on both Codeberg and GitHub. Git data can be mirrored between forges, but issues and pull requests cannot. Which forge hosts issues and PRs, and how does the other receive commits?

## Decision Drivers

* Issues and PRs must live in exactly one place.
* A mirror must never overwrite work merged on the other forge.
* As little server-side setup and as few stored secrets as possible.

## Considered Options

* Two remotes, pushed to both, with issues and PRs on GitHub
* Codeberg canonical with a Forgejo push mirror to GitHub
* GitHub canonical with a GitHub Action pushing to Codeberg

## Decision Outcome

Chosen option: "Two remotes, pushed to both, with issues and PRs on GitHub", because it needs no stored secrets and keeps issues and PRs in one place.

* The repo has one remote per forge. Every push goes to both.
* Issues and PRs are opened on GitHub only. They are disabled on Codeberg.
* A PR merged on GitHub is pulled locally and pushed to Codeberg.

### Consequences

* Good, because neither forge holds a token for the other.
* Bad, because Codeberg lags behind GitHub until the next local push after a PR merge.
* Bad, because Codeberg users cannot file issues there.

### Confirmation

`git remote -v` lists both forges, and both show the same `main` commit after a push.

## Pros and Cons of the Options

### Two remotes, pushed to both, with issues and PRs on GitHub

* Good, because it needs no server setup.
* Bad, because syncing depends on someone pushing.

### Codeberg canonical with a Forgejo push mirror to GitHub

* Good, because syncing is automatic.
* Bad, because the mirror force-pushes, so PRs merged on GitHub would be overwritten.
* Bad, because Codeberg must store a GitHub token.

### GitHub canonical with a GitHub Action pushing to Codeberg

* Good, because PRs merged on GitHub reach Codeberg without a local push.
* Bad, because GitHub must store a Codeberg credential.

## More Information

* Codeberg disabled new pull mirrors in 2020 and recommends pushing to several remotes: https://docs.codeberg.org/getting-started/faq/
* Forgejo push mirrors: https://forgejo.org/docs/latest/user/repo-mirror/
