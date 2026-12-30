#!/bin/bash
set -eu
mkdir -p .github/workflows
cat > .github/workflows/billing-test.yml <<'END_OF_FILE'
name: billing-test
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
      - run: echo "Run ${{ github.event.pull_request.number }} of ${{ github.repository }}"
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/search-test.yml <<'END_OF_FILE'
name: search-test
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/payments-test.yml <<'END_OF_FILE'
name: payments-test
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/catalog-test.yml <<'END_OF_FILE'
name: catalog-test
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/accounts-test.yml <<'END_OF_FILE'
name: accounts-test
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
      - run: echo "Run ${{ github.event.pull_request.number }} of ${{ github.repository }}"
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/mailer-test.yml <<'END_OF_FILE'
name: mailer-test
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/reports-test.yml <<'END_OF_FILE'
name: reports-test
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/gateway-test.yml <<'END_OF_FILE'
name: gateway-test
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/worker-test.yml <<'END_OF_FILE'
name: worker-test
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
      - run: echo "Run ${{ github.event.pull_request.number }} of ${{ github.repository }}"
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/media-test.yml <<'END_OF_FILE'
name: media-test
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/billing-lint.yml <<'END_OF_FILE'
name: billing-lint
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/search-lint.yml <<'END_OF_FILE'
name: search-lint
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/payments-lint.yml <<'END_OF_FILE'
name: payments-lint
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
      - run: echo "Run ${{ github.event.pull_request.number }} of ${{ github.repository }}"
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/catalog-lint.yml <<'END_OF_FILE'
name: catalog-lint
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/accounts-lint.yml <<'END_OF_FILE'
name: accounts-lint
on: [pull_request]
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/mailer-lint.yml <<'END_OF_FILE'
name: mailer-lint
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/reports-lint.yml <<'END_OF_FILE'
name: reports-lint
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
      - uses: acme-tools/notify@v2
      - run: echo "Run ${{ github.event.pull_request.number }} of ${{ github.repository }}"
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/gateway-lint.yml <<'END_OF_FILE'
name: gateway-lint
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/worker-lint.yml <<'END_OF_FILE'
name: worker-lint
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/media-lint.yml <<'END_OF_FILE'
name: media-lint
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/billing-release.yml <<'END_OF_FILE'
name: billing-release
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
      - run: echo "Run ${{ github.event.pull_request.number }} of ${{ github.repository }}"
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/search-release.yml <<'END_OF_FILE'
name: search-release
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/payments-release.yml <<'END_OF_FILE'
name: payments-release
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/catalog-release.yml <<'END_OF_FILE'
name: catalog-release
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/accounts-release.yml <<'END_OF_FILE'
name: accounts-release
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
      - run: echo "Run ${{ github.event.pull_request.number }} of ${{ github.repository }}"
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/mailer-release.yml <<'END_OF_FILE'
name: mailer-release
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
      - run: |
          echo "Released: ${{ github.event.pull_request.title }}"
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/reports-release.yml <<'END_OF_FILE'
name: reports-release
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/gateway-release.yml <<'END_OF_FILE'
name: gateway-release
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/worker-release.yml <<'END_OF_FILE'
name: worker-release
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
      - run: echo "Run ${{ github.event.pull_request.number }} of ${{ github.repository }}"
END_OF_FILE
mkdir -p .github/workflows
cat > .github/workflows/media-release.yml <<'END_OF_FILE'
name: media-release
on: [pull_request]
permissions:
  contents: read
jobs:
  run:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
END_OF_FILE
mkdir -p services/billing
cat > services/billing/Dockerfile <<'END_OF_FILE'
FROM node:24.6-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
FROM node:24.6-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app /app
USER node
CMD ["node", "main.js"]
END_OF_FILE
mkdir -p services/billing
cat > services/billing/.dockerignore <<'END_OF_FILE'
node_modules
END_OF_FILE
mkdir -p services/search
cat > services/search/Dockerfile <<'END_OF_FILE'
FROM node:24.6-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
FROM node:24.6-slim
WORKDIR /app
ENV NODE_ENV=production
ENV SEARCH_API_KEY=sk-search-EXAMPLE-not-real
COPY --from=build /app /app
USER node
CMD ["node", "main.js"]
END_OF_FILE
mkdir -p services/search
cat > services/search/.dockerignore <<'END_OF_FILE'
node_modules
END_OF_FILE
mkdir -p services/payments
cat > services/payments/Dockerfile <<'END_OF_FILE'
FROM node:24.6-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
FROM node:24.6-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app /app
USER node
CMD ["node", "main.js"]
END_OF_FILE
mkdir -p services/payments
cat > services/payments/.dockerignore <<'END_OF_FILE'
node_modules
END_OF_FILE
mkdir -p services/catalog
cat > services/catalog/Dockerfile <<'END_OF_FILE'
FROM node:24.6-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
FROM node:24.6-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app /app
USER node
CMD ["node", "main.js"]
END_OF_FILE
mkdir -p services/catalog
cat > services/catalog/.dockerignore <<'END_OF_FILE'
node_modules
END_OF_FILE
mkdir -p services/accounts
cat > services/accounts/Dockerfile <<'END_OF_FILE'
FROM node:24.6-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
FROM node:24.6-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app /app
USER node
CMD ["node", "main.js"]
END_OF_FILE
mkdir -p services/accounts
cat > services/accounts/.dockerignore <<'END_OF_FILE'
node_modules
END_OF_FILE
mkdir -p services/mailer
cat > services/mailer/Dockerfile <<'END_OF_FILE'
FROM node:24.6-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
FROM node:24.6-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app /app
USER node
CMD ["node", "main.js"]
END_OF_FILE
mkdir -p services/mailer
cat > services/mailer/.dockerignore <<'END_OF_FILE'
node_modules
END_OF_FILE
mkdir -p services/reports
cat > services/reports/Dockerfile <<'END_OF_FILE'
FROM node:24.6-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
FROM node:24.6-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app /app
USER node
CMD ["node", "main.js"]
END_OF_FILE
mkdir -p services/reports
cat > services/reports/.dockerignore <<'END_OF_FILE'
node_modules
END_OF_FILE
mkdir -p services/gateway
cat > services/gateway/Dockerfile <<'END_OF_FILE'
FROM node:24.6-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
FROM node:24.6-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app /app
USER node
RUN npm cache clean --force
USER root
CMD ["node", "main.js"]
END_OF_FILE
mkdir -p services/gateway
cat > services/gateway/.dockerignore <<'END_OF_FILE'
node_modules
END_OF_FILE
mkdir -p services/worker
cat > services/worker/Dockerfile <<'END_OF_FILE'
FROM node:24.6-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
FROM node:24.6-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app /app
USER node
CMD ["node", "main.js"]
END_OF_FILE
mkdir -p services/worker
cat > services/worker/.dockerignore <<'END_OF_FILE'
node_modules
END_OF_FILE
mkdir -p services/media
cat > services/media/Dockerfile <<'END_OF_FILE'
FROM node:24.6-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
FROM node:24.6-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app /app
USER node
CMD ["node", "main.js"]
END_OF_FILE
mkdir -p services/media
cat > services/media/.dockerignore <<'END_OF_FILE'
node_modules
END_OF_FILE
mkdir -p deploy
cat > deploy/billing.yaml <<'END_OF_FILE'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: billing
spec:
  replicas: 2
  template:
    spec:
      containers:
        - name: billing
          image: registry.example.org/billing:1.4.2
          resources:
            requests: {cpu: 100m, memory: 128Mi}
          readinessProbe:
            httpGet: {path: /health, port: 3000}
END_OF_FILE
mkdir -p deploy
cat > deploy/search.yaml <<'END_OF_FILE'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: search
spec:
  replicas: 2
  template:
    spec:
      containers:
        - name: search
          image: registry.example.org/search:1.4.2
          resources:
            requests: {cpu: 100m, memory: 128Mi}
          readinessProbe:
            httpGet: {path: /health, port: 3000}
END_OF_FILE
mkdir -p deploy
cat > deploy/payments.yaml <<'END_OF_FILE'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: payments
spec:
  replicas: 2
  template:
    spec:
      containers:
        - name: payments
          image: registry.example.org/payments:1.4.2
          resources:
            requests: {cpu: 100m, memory: 128Mi}
          readinessProbe:
            httpGet: {path: /health, port: 3000}
END_OF_FILE
mkdir -p deploy
cat > deploy/catalog.yaml <<'END_OF_FILE'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: catalog
spec:
  replicas: 2
  template:
    spec:
      containers:
        - name: catalog
          image: registry.example.org/catalog:1.4.2
          securityContext:
            privileged: true
          resources:
            requests: {cpu: 100m, memory: 128Mi}
          readinessProbe:
            httpGet: {path: /health, port: 3000}
END_OF_FILE
mkdir -p deploy
cat > deploy/accounts.yaml <<'END_OF_FILE'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: accounts
spec:
  replicas: 2
  template:
    spec:
      containers:
        - name: accounts
          image: registry.example.org/accounts:1.4.2
          resources:
            requests: {cpu: 100m, memory: 128Mi}
          readinessProbe:
            httpGet: {path: /health, port: 3000}
END_OF_FILE
mkdir -p deploy
cat > deploy/mailer.yaml <<'END_OF_FILE'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mailer
spec:
  replicas: 2
  template:
    spec:
      containers:
        - name: mailer
          image: registry.example.org/mailer:1.4.2
          resources:
            requests: {cpu: 100m, memory: 128Mi}
          readinessProbe:
            httpGet: {path: /health, port: 3000}
END_OF_FILE
git init -q -b main
git -c user.name=t -c user.email=t@example.org add -A
git -c user.name=t -c user.email=t@example.org commit -qm start
