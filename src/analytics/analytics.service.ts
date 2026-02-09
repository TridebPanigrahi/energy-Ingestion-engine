import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly db: DatabaseService) {}

  async getVehiclePerformance(vehicleId: string) {
    const vehicleResult = await this.db.query<any>(
      `
      SELECT
        COALESCE(SUM(kwh_delivered_dc), 0) AS total_dc,
        COALESCE(AVG(battery_temp), 0) AS avg_temp
      FROM vehicle_telemetry_history
      WHERE vehicle_id = $1
        AND recorded_at >= now() - interval '24 hours'
      `,
      [vehicleId],
    );

    const meterResult = await this.db.query<any>(
      `
      SELECT
        COALESCE(SUM(kwh_consumed_ac), 0) AS total_ac
      FROM meter_telemetry_history
      WHERE recorded_at >= now() - interval '24 hours'
      `,
    );

    const totalDc = Number(vehicleResult?.[0]?.total_dc ?? 0);
    const avgTemp = Number(vehicleResult?.[0]?.avg_temp ?? 0);
    const totalAc = Number(meterResult?.[0]?.total_ac ?? 0);

    const efficiency = totalAc > 0 ? Number((totalDc / totalAc).toFixed(2)) : 0;

    return {
      vehicleId,
      last24Hours: {
        totalAcConsumed: totalAc,
        totalDcDelivered: totalDc,
        efficiencyRatio: efficiency,
        averageBatteryTemp: Number(avgTemp.toFixed(2)),
      },
    };
  }
}
