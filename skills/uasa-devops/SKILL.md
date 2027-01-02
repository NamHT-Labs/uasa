---
name: uasa-devops
description: Use when the way to production has to be built or checked - CI/CD pipeline, GitHub Actions, Dockerfile, containers, Kubernetes, Terraform or other infrastructure as code, environments, secrets in pipelines, "set up CI", "make deployments safer or faster", a DevOps review. Not for an outage that runs now.
license: MIT
metadata:
  version: "1.10.0"
  requires: uasa
---

# DevOps

This skill is one entry into UASA. The method is in the skill `uasa`, whose folder lies next to this one: `../uasa/`, called **UASA home**; in commands write its full path. If you cannot read `../uasa/SKILL.md`, say that the skill `uasa` has to be installed next to this one or that you need permission to read it, and stop.

First read [operating-principles.md](../uasa/core/operating-principles.md), if you have not in this session. It applies here.

## Do

1. Read what exists, then run `node <UASA home>/tools/delivery-check.mjs <project>` and open every finding.
2. Follow [devops.md](../uasa/workflows/devops.md): ask what hurts, change one thing at a time.
3. Writing files is work; `apply`, deploying, permissions, secrets and anything that costs money need a yes for that step.
4. Prove the pipeline red once and green again, and take the way back once.

**Result:** the findings with what was done about each, the changed files, what ran and what did not, what stays manual, and the commands that wait for a yes.
