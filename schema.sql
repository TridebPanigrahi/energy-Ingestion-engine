-- ==============================
-- COLD TABLES (HISTORY)
-- ==============================

CREATE TABLE meter_telemetry_history (
  id BIGSERIAL PRIMARY KEY,
  meter_id VARCHAR(50) NOT NULL,
  kwh_consumed_ac NUMERIC(10,3) NOT NULL,
  voltage NUMERIC(6,2),
  recorded_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE vehicle_telemetry_history (
  id BIGSERIAL PRIMARY KEY,
  vehicle_id VARCHAR(50) NOT NULL,
  soc INTEGER NOT NULL,
  kwh_delivered_dc NUMERIC(10,3) NOT NULL,
  battery_temp NUMERIC(5,2),
  recorded_at TIMESTAMPTZ NOT NULL
);

-- ==============================
-- HOT TABLES (CURRENT STATE)
-- ==============================

CREATE TABLE meter_current_status (
  meter_id VARCHAR(50) PRIMARY KEY,
  last_kwh_consumed_ac NUMERIC(10,3) NOT NULL,
  last_voltage NUMERIC(6,2),
  last_recorded_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE vehicle_current_status (
  vehicle_id VARCHAR(50) PRIMARY KEY,
  soc INTEGER NOT NULL,
  last_kwh_delivered_dc NUMERIC(10,3) NOT NULL,
  battery_temp NUMERIC(5,2),
  last_recorded_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ==============================
-- INDEXES (PERFORMANCE)
-- ==============================

CREATE INDEX idx_meter_history_time
ON meter_telemetry_history (recorded_at);

CREATE INDEX idx_vehicle_history_vehicle_time
ON vehicle_telemetry_history (vehicle_id, recorded_at);
