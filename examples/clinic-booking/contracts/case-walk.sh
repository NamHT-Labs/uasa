#!/usr/bin/env bash
# Runs the case walk of project-blueprint/data.md against a real, empty MySQL 8.4 in a throwaway container.
# Needs Docker. Usage: bash case-walk.sh
set -euo pipefail
cd "$(dirname "$0")"

db="case-walk-$$"
docker run -d --rm --name "$db" -e MYSQL_ROOT_PASSWORD=x -e MYSQL_DATABASE=t mysql:8.4 >/dev/null
trap 'docker stop "$db" >/dev/null' EXIT
sql() { docker exec -i "$db" mysql -h127.0.0.1 -uroot -px -N t 2>&1 | grep -v 'Using a password' || true; }
until [ "$(echo 'SELECT 1' | sql)" = 1 ]; do sleep 1; done

failed=0
expect() { # name, expected, actual
  if [ "$3" = "$2" ]; then echo "ok    $1"; else echo "FAIL  $1: expected \"$2\", got \"$3\""; failed=1; fi
}
refused() { # name, constraint that has to stop it, output of MySQL
  if [[ "$3" == ERROR*"$2"* ]]; then echo "ok    $1"; else echo "FAIL  $1: expected an error from $2, got \"$3\""; failed=1; fi
}

# What the application does to book: lock the doctor, look for an overlap, write. $5 replaces the lock.
book() { # doctor, start, end, seconds to hold the transaction, [lock]
  local lock="${5-SELECT id FROM doctors WHERE id = $1 FOR UPDATE;}"
  sql <<SQL
START TRANSACTION;
$lock
SELECT COUNT(*) INTO @taken FROM appointments
 WHERE doctor_id = $1 AND status = 'booked' AND slot_start < '2026-03-02 $3' AND slot_end > '2026-03-02 $2';
DO SLEEP($4);
INSERT INTO appointments (booking_reference, clinic_id, doctor_id, patient_id, slot_start, slot_end, reason_for_visit, created_by)
SELECT REPLACE(UUID(), '-', ''), 1, $1, 1, '2026-03-02 $2', '2026-03-02 $3', 'x', 'patient' FROM DUAL WHERE @taken = 0;
COMMIT;
SQL
}
booked() { echo "SELECT COUNT(*) FROM appointments WHERE doctor_id = $1 AND status = 'booked'" | sql; }
cancel="status = 'cancelled', cancelled_at = NOW(), cancelled_by = 'patient'"

expect 'migration up' '' "$(sql < migrations/0001_create_booking.up.sql)"
expect 'migration down' '' "$(sql < migrations/0001_create_booking.down.sql)"
expect 'after down nothing is left' 0 "$(echo "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 't'" | sql)"
expect 'migration up again' '' "$(sql < migrations/0001_create_booking.up.sql)"
sql >/dev/null <<'SQL'
INSERT INTO clinics (id, name, time_zone) VALUES (1, 'North', 'Europe/Berlin'), (2, 'South', 'Europe/Berlin');
INSERT INTO doctors (id, clinic_id, name, slot_minutes) VALUES (1,1,'A',30),(2,1,'B',30),(3,1,'C',30),(4,1,'D',30),(5,1,'E',30),(6,2,'F',30);
INSERT INTO patients VALUES (1, 'P', '1', '1990-01-01');
SQL

echo; echo 'No double booking (FR-02)'
book 1 09:00 09:30 0 >/dev/null
expect 'booked once' 1 "$(booked 1)"
book 1 09:00 09:30 0 >/dev/null
expect 'the same time again is refused' 1 "$(booked 1)"
book 1 09:15 09:45 0 >/dev/null
expect 'an overlapping time is refused' 1 "$(booked 1)"
book 1 09:30 10:00 0 >/dev/null
expect 'directly afterwards is allowed' 2 "$(booked 1)"
echo "UPDATE appointments SET $cancel WHERE doctor_id = 1 AND slot_start = '2026-03-02 09:00'" | sql
book 1 09:00 09:30 0 >/dev/null
expect 'cancelled, then booked again' 2 "$(booked 1)"
refused 'moving onto a taken time hits the second guard' uq_active_slot \
  "$(echo "UPDATE appointments SET slot_start = '2026-03-02 09:30', slot_end = '2026-03-02 10:00' WHERE doctor_id = 1 AND status = 'booked' AND slot_start = '2026-03-02 09:00'" | sql)"

echo; echo 'In the same moment'
book 2 09:00 09:30 1 >/dev/null & book 2 09:00 09:30 1 >/dev/null & wait %1 %2 || true
expect 'two equal times: one is stored' 1 "$(booked 2)"
book 3 09:00 09:30 1 >/dev/null & book 3 09:15 09:45 1 >/dev/null & wait || true
expect 'two overlapping times: one is stored' 1 "$(booked 3)"
book 4 09:00 09:30 1 '' >/dev/null & book 4 09:15 09:45 1 '' >/dev/null & wait || true
expect 'the same WITHOUT the lock is broken, so the test proves something' 2 "$(booked 4)"
book 5 09:00 09:30 0 >/dev/null
echo "START TRANSACTION; SELECT id FROM doctors WHERE id = 5 FOR UPDATE; UPDATE appointments SET $cancel WHERE doctor_id = 5; DO SLEEP(1); COMMIT;" | sql >/dev/null &
sleep 0.4; book 5 09:00 09:30 0 >/dev/null; wait || true
expect 'cancelling and booking: one booked row' 1 "$(booked 5)"

echo; echo 'Cutoff (FR-04): 24 hours before an appointment at 09:00 the next day'
allowed() { echo "SELECT '$1' <= '2026-03-02 09:00:00' - INTERVAL cutoff_minutes MINUTE FROM clinics WHERE id = 1" | sql; }
expect 'exactly at the limit is allowed' 1 "$(allowed '2026-03-01 09:00:00')"
expect 'one second later is refused' 0 "$(allowed '2026-03-01 09:00:01')"

echo; echo 'Rows that must be impossible'
row() { echo "INSERT INTO appointments (booking_reference, clinic_id, doctor_id, patient_id, slot_start, slot_end, status, reason_for_visit, created_by) VALUES (REPLACE(UUID(),'-',''), $1, $2, 1, '2026-03-03 $3', '2026-03-03 $4', '$5', 'x', '$6')" | sql; }
refused 'an appointment in another clinic than its doctor' fk_appointment_doctor "$(row 1 6 09:00 09:30 booked patient)"
refused 'an end before the start' ck_appointment_order "$(row 1 1 09:30 09:00 booked patient)"
refused 'cancelled without a time and a person' ck_appointment_cancelled "$(row 1 1 09:00 09:30 cancelled patient)"
refused 'made by staff, but by nobody' ck_appointment_staff "$(row 1 1 09:00 09:30 booked staff)"

echo; [ $failed = 0 ] && echo 'All cases hold.' || { echo 'Some cases do not hold.'; exit 1; }
