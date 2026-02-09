import { Injectable, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class IngestionService {
  constructor(private readonly db: DatabaseService) {}

  async handleIngestion(payload: any) {
    if (payload.meterId) {
      return this.handleMeterTelemetry(payload);
    }

    if (payload.vehicleId) {
      return this.handleVehicleTelemetry(payload);
    }

    throw new BadRequestException('Unknown telemetry payload');
  }

  // -----------------------------
  // METER TELEMETRY
  // -----------------------------
  private async handleMeterTelemetry(payload: any) {
    const { meterId, kwhConsumedAc, voltage, timestamp } = payload;

    // 1. INSERT into history table
    await this.db.query(
      `
      INSERT INTO meter_telemetry_history
      (meter_id, kwh_consumed_ac, voltage, recorded_at)
      VALUES ($1, $2, $3, $4)
      `,
      [meterId, kwhConsumedAc, voltage, timestamp],
    );

    // 2. UPSERT into current status table
    await this.db.query(
      `
      INSERT INTO meter_current_status
      (meter_id, last_kwh_consumed_ac, last_voltage, last_recorded_at)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (meter_id)
      DO UPDATE SET
        last_kwh_consumed_ac = EXCLUDED.last_kwh_consumed_ac,
        last_voltage = EXCLUDED.last_voltage,
        last_recorded_at = EXCLUDED.last_recorded_at,
        updated_at = now()
      `,
      [meterId, kwhConsumedAc, voltage, timestamp],
    );

    return { status: 'meter telemetry ingested' };
  }

  // -----------------------------
  // VEHICLE TELEMETRY
  // -----------------------------
  private async handleVehicleTelemetry(payload: any) {
    const { vehicleId, soc, kwhDeliveredDc, batteryTemp, timestamp } = payload;

    // 1. INSERT into history table
    await this.db.query(
      `
      INSERT INTO vehicle_telemetry_history
      (vehicle_id, soc, kwh_delivered_dc, battery_temp, recorded_at)
      VALUES ($1, $2, $3, $4, $5)
      `,
      [vehicleId, soc, kwhDeliveredDc, batteryTemp, timestamp],
    );

    // 2. UPSERT into current status table
    await this.db.query(
      `
      INSERT INTO vehicle_current_status
      (vehicle_id, soc, last_kwh_delivered_dc, battery_temp, last_recorded_at)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (vehicle_id)
      DO UPDATE SET
        soc = EXCLUDED.soc,
        last_kwh_delivered_dc = EXCLUDED.last_kwh_delivered_dc,
        battery_temp = EXCLUDED.battery_temp,
        last_recorded_at = EXCLUDED.last_recorded_at,
        updated_at = now()
      `,
      [vehicleId, soc, kwhDeliveredDc, batteryTemp, timestamp],
    );

    return { status: 'vehicle telemetry ingested' };
  }
}
