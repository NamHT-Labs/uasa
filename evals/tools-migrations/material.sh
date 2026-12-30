#!/bin/bash
set -eu
mkdir -p db/migrations
cat > db/migrations/0001_t1.sql <<'END_OF_FILE'
CREATE TABLE t1 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t1_name ON t1 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0002_t2.sql <<'END_OF_FILE'
CREATE TABLE t2 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t2_name ON t2 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0003_t3.sql <<'END_OF_FILE'
CREATE TABLE t3 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t3_name ON t3 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0004_t4.sql <<'END_OF_FILE'
CREATE TABLE t4 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t4_name ON t4 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0005_t5.sql <<'END_OF_FILE'
CREATE TABLE t5 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t5_name ON t5 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0006_t6.sql <<'END_OF_FILE'
CREATE TABLE t6 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t6_name ON t6 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0007_t7.sql <<'END_OF_FILE'
CREATE TABLE t7 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t7_name ON t7 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0008_t8.sql <<'END_OF_FILE'
CREATE TABLE t8 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t8_name ON t8 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0009_t9.sql <<'END_OF_FILE'
CREATE TABLE t9 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t9_name ON t9 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0010_t10.sql <<'END_OF_FILE'
CREATE TABLE t10 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t10_name ON t10 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0011_t11.sql <<'END_OF_FILE'
CREATE TABLE t11 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t11_name ON t11 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0012_t12.sql <<'END_OF_FILE'
CREATE TABLE t12 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t12_name ON t12 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0013_t13.sql <<'END_OF_FILE'
CREATE TABLE t13 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t13_name ON t13 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0014_t14.sql <<'END_OF_FILE'
CREATE TABLE t14 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t14_name ON t14 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0015_t15.sql <<'END_OF_FILE'
CREATE TABLE t15 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t15_name ON t15 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0016_t16.sql <<'END_OF_FILE'
CREATE TABLE t16 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t16_name ON t16 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0017_t17.sql <<'END_OF_FILE'
CREATE TABLE t17 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t17_name ON t17 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0018_t18.sql <<'END_OF_FILE'
CREATE TABLE t18 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t18_name ON t18 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0019_t19.sql <<'END_OF_FILE'
CREATE TABLE t19 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t19_name ON t19 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0020_t20.sql <<'END_OF_FILE'
CREATE TABLE t20 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t20_name ON t20 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0021_t21.sql <<'END_OF_FILE'
CREATE TABLE t21 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t21_name ON t21 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0022_t22.sql <<'END_OF_FILE'
CREATE TABLE t22 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t22_name ON t22 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0023_t23.sql <<'END_OF_FILE'
CREATE TABLE t23 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t23_name ON t23 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0024_t24.sql <<'END_OF_FILE'
CREATE TABLE t24 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t24_name ON t24 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0025_t25.sql <<'END_OF_FILE'
CREATE TABLE t25 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t25_name ON t25 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0026_t26.sql <<'END_OF_FILE'
CREATE TABLE t26 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t26_name ON t26 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0027_t27.sql <<'END_OF_FILE'
CREATE TABLE t27 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t27_name ON t27 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0028_t28.sql <<'END_OF_FILE'
CREATE TABLE t28 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t28_name ON t28 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0029_t29.sql <<'END_OF_FILE'
CREATE TABLE t29 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t29_name ON t29 (name);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0030_t30.sql <<'END_OF_FILE'
CREATE TABLE t30 (id bigint PRIMARY KEY, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX t30_name ON t30 (name);
END_OF_FILE
git init -q -b main
git -c user.name=t -c user.email=t@example.org add -A
git -c user.name=t -c user.email=t@example.org commit -qm start
git checkout -q -b change
mkdir -p db/migrations
cat > db/migrations/0031_status.sql <<'END_OF_FILE'
SET lock_timeout = '2s';
ALTER TABLE t1 ADD COLUMN status text NOT NULL DEFAULT 'new';
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0032_owner.sql <<'END_OF_FILE'
SET lock_timeout = '2s';
ALTER TABLE t2 ADD COLUMN owner_id bigint;
ALTER TABLE t2 ADD CONSTRAINT t2_owner FOREIGN KEY (owner_id) REFERENCES t3 (id);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0033_search.sql <<'END_OF_FILE'
SET lock_timeout = '2s';
CREATE INDEX t4_created ON t4 (created_at);
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0034_cleanup.sql <<'END_OF_FILE'
SET lock_timeout = '2s';
ALTER TABLE t5 RENAME COLUMN name TO title;
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0035_ids.sql <<'END_OF_FILE'
SET lock_timeout = '2s';
ALTER TABLE t6 ADD COLUMN public_id uuid DEFAULT gen_random_uuid();
END_OF_FILE
mkdir -p db/migrations
cat > db/migrations/0036_note.sql <<'END_OF_FILE'
SET lock_timeout = '2s';
ALTER TABLE t7 ADD COLUMN note text;
END_OF_FILE
git -c user.name=t -c user.email=t@example.org add -A
git -c user.name=t -c user.email=t@example.org commit -qm change
