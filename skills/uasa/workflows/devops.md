# The way to production

**Goal:** a change reaches production the same way every time, can be taken back, and the way itself cannot be used against you.
**Not this page:** releasing one version or an outage → [operate.md](operate.md). How reliable it must be → [sre.md](sre.md).

## 1. What is there?

Read the workflows, container files, manifests, infrastructure code and the last releases. Then let the tool count what can be counted:

```sh
node <UASA home>/tools/delivery-check.mjs <project>
```

It reads lines, not meaning. Open every finding. Say what it cannot see: cloud permissions, branch rules, what runs by hand.

## 2. What hurts?

Ask before building: how long from a merged change to users, how often do you release, how often does a release fail, how long to recover, how much is rework? These are the [five measures of DORA](https://dora.dev/guides/dora-metrics-four-keys/). Use them to choose the next step, never as a target for people. Smaller changes help speed and safety at once.

Change **one** thing at a time, in the order that pays: one command that checks everything → the same in CI → one build that moves through environments → a tried way back → infrastructure as code.

## 3. Rules that hold everywhere

**Pipeline** ([GitHub's guide](https://docs.github.com/en/actions/reference/security/secure-use); the same ideas in other systems)
- The token reads only; a job that needs more says so.
- Actions and images of others are fixed to a commit or digest.
- Titles, branch names and comments never become part of a script.
- Cloud access with short-lived identity (OIDC), not stored keys. Production needs a reviewer.

**Container** ([Docker](https://docs.docker.com/build/building/best-practices/))
- Several stages, a small base with a fixed version, a user that is not root, a `.dockerignore`.
- Never a secret in `ENV`, `ARG` or a copied file: layers keep it.

**Kubernetes** ([probes](https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/))
- Readiness decides about traffic. Liveness restarts: use it with care, a wrong one turns load into a chain of restarts. A startup probe for slow starts.

**Terraform** ([style guide](https://developer.hashicorp.com/terraform/language/style))
- `fmt` and `validate` before commit, versions of providers and modules fixed, the lock file in Git.
- State holds secrets in plain text: remote, locked, not in Git.

**Proof where it was built:** signed provenance, see [SLSA](https://slsa.dev/spec/) levels.

## 4. What needs a yes

Writing pipeline files is work like any other. Running `apply`, deploying, changing permissions, creating cloud resources that cost money, rotating a secret: each is gate G5, with the exact command, the plan's output, the way back and a yes for that step. Read the plan of `terraform apply` for what it **destroys or replaces**.

## 5. Prove it

A pipeline is proven when it has been red once for the right reason and green again. A way back is proven when it was taken. Report what ran, what did not, and what stays manual.
