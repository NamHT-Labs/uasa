-- From project-blueprint/data.md. MySQL 8.4, InnoDB. All moments are UTC; the clinic knows its time zone.

CREATE TABLE clinics (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(120) NOT NULL,
  time_zone      VARCHAR(64)  NOT NULL COMMENT 'IANA name; working hours are written in it',
  cutoff_minutes INT UNSIGNED NOT NULL DEFAULT 1440 COMMENT 'FR-04, Q-01, ADR-0003',
  UNIQUE KEY uq_clinic_name (name)
);

CREATE TABLE doctors (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  clinic_id    BIGINT UNSIGNED NOT NULL COMMENT 'one clinic for each doctor, Q-04',
  name         VARCHAR(120) NOT NULL,
  slot_minutes SMALLINT UNSIGNED NOT NULL,
  UNIQUE KEY uq_doctor_clinic (id, clinic_id),
  KEY ix_doctor_clinic (clinic_id),
  CONSTRAINT fk_doctor_clinic FOREIGN KEY (clinic_id) REFERENCES clinics (id),
  CONSTRAINT ck_doctor_slot CHECK (slot_minutes BETWEEN 5 AND 480)
);

CREATE TABLE doctor_working_hours (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  doctor_id  BIGINT UNSIGNED NOT NULL,
  weekday    TINYINT UNSIGNED NOT NULL COMMENT '0 is Monday',
  start_time TIME NOT NULL,
  end_time   TIME NOT NULL,
  UNIQUE KEY uq_hours_start (doctor_id, weekday, start_time),
  CONSTRAINT fk_hours_doctor FOREIGN KEY (doctor_id) REFERENCES doctors (id) ON DELETE CASCADE,
  CONSTRAINT ck_hours_weekday CHECK (weekday <= 6),
  CONSTRAINT ck_hours_order CHECK (start_time < end_time)
);

CREATE TABLE doctor_schedule_exceptions (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  doctor_id  BIGINT UNSIGNED NOT NULL,
  date       DATE NOT NULL,
  kind       ENUM ('day_off', 'modified_hours') NOT NULL,
  start_time TIME NULL,
  end_time   TIME NULL,
  KEY ix_exception_day (doctor_id, date),
  CONSTRAINT fk_exception_doctor FOREIGN KEY (doctor_id) REFERENCES doctors (id) ON DELETE CASCADE,
  CONSTRAINT ck_exception_times CHECK (
    (kind = 'day_off' AND start_time IS NULL AND end_time IS NULL)
    OR (kind = 'modified_hours' AND start_time IS NOT NULL AND end_time IS NOT NULL AND start_time < end_time)
  )
);

CREATE TABLE patients (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(120) NOT NULL,
  phone         VARCHAR(32)  NOT NULL,
  date_of_birth DATE NOT NULL,
  KEY ix_patient_phone (phone)
);

CREATE TABLE staff_users (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  clinic_id     BIGINT UNSIGNED NOT NULL COMMENT 'one clinic for each account, Q-07',
  doctor_id     BIGINT UNSIGNED NULL,
  role          ENUM ('front_desk', 'doctor', 'clinic_manager', 'admin') NOT NULL,
  name          VARCHAR(120) NOT NULL,
  email         VARCHAR(254) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  UNIQUE KEY uq_staff_email (email),
  CONSTRAINT fk_staff_clinic FOREIGN KEY (clinic_id) REFERENCES clinics (id),
  -- a doctor's account belongs to the clinic of that doctor
  CONSTRAINT fk_staff_doctor FOREIGN KEY (doctor_id, clinic_id) REFERENCES doctors (id, clinic_id),
  CONSTRAINT ck_staff_doctor CHECK ((role = 'doctor') = (doctor_id IS NOT NULL))
);

CREATE TABLE appointments (
  id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  booking_reference   CHAR(32) CHARACTER SET ascii NOT NULL,
  clinic_id           BIGINT UNSIGNED NOT NULL,
  doctor_id           BIGINT UNSIGNED NOT NULL,
  patient_id          BIGINT UNSIGNED NOT NULL,
  slot_start          DATETIME NOT NULL,
  slot_end            DATETIME NOT NULL,
  status              ENUM ('booked', 'cancelled', 'completed', 'no_show') NOT NULL DEFAULT 'booked',
  reason_for_visit    VARCHAR(500) NOT NULL COMMENT 'sensitive, never in logs: QR-03',
  created_by          ENUM ('patient', 'staff') NOT NULL,
  created_by_staff_id BIGINT UNSIGNED NULL,
  idempotency_token   CHAR(32) CHARACTER SET ascii NULL,
  previous_slot_start DATETIME NULL,
  reminder_sent_at    DATETIME NULL,
  cancelled_at        DATETIME NULL,
  cancelled_by        ENUM ('patient', 'staff') NULL,
  created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  -- Second guard for FR-02: only booked rows compete for a start. The first guard is the lock on the doctor.
  active_slot_key     VARCHAR(48) GENERATED ALWAYS AS (IF(status = 'booked', CONCAT(doctor_id, '-', slot_start), NULL)) STORED,
  UNIQUE KEY uq_active_slot (active_slot_key),
  UNIQUE KEY uq_booking_reference (booking_reference),
  UNIQUE KEY uq_idempotency_token (idempotency_token),
  KEY ix_doctor_day (doctor_id, slot_start),
  KEY ix_clinic_day (clinic_id, slot_start),
  KEY ix_patient (patient_id),
  KEY ix_reminder (status, reminder_sent_at, slot_start),
  -- the clinic of an appointment is the clinic of its doctor
  CONSTRAINT fk_appointment_doctor FOREIGN KEY (doctor_id, clinic_id) REFERENCES doctors (id, clinic_id),
  CONSTRAINT fk_appointment_patient FOREIGN KEY (patient_id) REFERENCES patients (id),
  CONSTRAINT fk_appointment_staff FOREIGN KEY (created_by_staff_id) REFERENCES staff_users (id),
  CONSTRAINT ck_appointment_order CHECK (slot_start < slot_end),
  CONSTRAINT ck_appointment_staff CHECK ((created_by = 'staff') = (created_by_staff_id IS NOT NULL)),
  CONSTRAINT ck_appointment_cancelled CHECK ((status = 'cancelled') = (cancelled_at IS NOT NULL AND cancelled_by IS NOT NULL))
);
