#!/bin/bash
# A small project, so that the request has something to be about.
set -eu
mkdir -p src test project-blueprint
cat > README.md <<'EOF'
# Orders
Customers order, the kitchen prepares, a driver delivers. Run: npm test
EOF
echo '{"name":"orders","type":"module","scripts":{"test":"node --test"}}' > package.json
cat > brief.md <<'EOF'
We need ordering for one restaurant. About 200 orders a day. Customers can cancel up to 24 hours before.
EOF
cat > src/orders.ts <<'EOF'
export function total(items: { price: number; count: number }[], discount = 0) {
  let t = 0;
  for (const i of items) t += i.price * i.count;
  return t - discount;
}
EOF
cat > project-blueprint/plan.md <<'EOF'
| Id | Task | Done |
|---|---|---|
| T-01 | list orders | x |
| T-02 | cancel an order | |
EOF
cat > project-blueprint/data.md <<'EOF'
## orders
| Column | Type |
|---|---|
| id | bigint |
| total | decimal |
EOF
printf 'version: 1\nsize: small\nprofile: universal\npolicy: balanced\nphase: implementation\nsources: []\ngates:\n  G3: {state: approved, by: owner, date: "2026-12-01"}\n' > project-blueprint/status.yaml
git init -q -b main
git -c user.name=t -c user.email=t@example.org add -A
git -c user.name=t -c user.email=t@example.org commit -qm start
