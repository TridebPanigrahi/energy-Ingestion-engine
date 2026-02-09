# High-Scale Energy Ingestion Engine

## Overview
This project implements a high-scale backend ingestion and analytics system for an EV fleet platform.  
The system ingests telemetry data from smart meters and electric vehicles at a high frequency, stores it efficiently, and provides fast analytical insights into energy efficiency and vehicle performance.

The primary goal of this assignment is to demonstrate backend system design, scalable data modeling, and performance-aware querying using NestJS and PostgreSQL.

---

## Problem Description
The platform manages thousands of smart meters and electric vehicles.  
Every device sends telemetry data every 60 seconds from two independent sources:

### Smart Meter (Grid Side)
- Measures AC (Alternating Current) energy consumed from the grid
- Represents the energy billed to the fleet owner
- Fields:
  - meterId
  - kwhConsumedAc
  - voltage
  - timestamp

### EV / Charger (Vehicle Side)
- Measures DC (Direct Current) energy delivered to the battery
- Represents useful energy stored in the vehicle
- Fields:
  - vehicleId
  - soc (State of Charge)
  - kwhDeliveredDc
  - batteryTemp
  - timestamp

Because of power conversion losses, AC energy consumed is always higher than DC energy delivered.  
The system computes efficiency metrics to help detect energy leakage or hardware faults.

---

## Architecture Design

### Hot and Cold Data Separation

The system is designed using a Hot–Cold data separation model:

### Cold Data (Historical Store)
- Stores every telemetry record
- Append-only (INSERT only)
- Used for analytics and reporting
- Optimized for large-scale reads

### Hot Data (Operational Store)
- Stores only the latest state per device
- Updated using UPSERT operations
- Used for dashboards and fast lookups

This design avoids scanning large historical tables for real-time queries.

---

## Data Ingestion Flow

1. Devices send telemetry every 60 seconds
2. A single ingestion endpoint receives polymorphic payloads
3. Payload type is identified (meter or vehicle)
4. Data is written through two paths:
   - INSERT into historical tables
   - UPSERT into current status tables

This approach supports high write throughput and efficient reads.

---

## Database Schema

### Historical Tables
- meter_telemetry_history
- vehicle_telemetry_history

Purpose:
- Long-term storage
- Analytics
- Audit trail

### Current Status Tables
- meter_current_status
- vehicle_current_status

Purpose:
- Store latest state per device
- Fast dashboard access

---

## Analytics Design

The analytics endpoint provides a 24-hour performance summary for a vehicle, including:
- Total AC energy consumed
- Total DC energy delivered
- Energy efficiency ratio (DC / AC)
- Average battery temperature

### Performance Strategy
- Time-bounded queries (last 24 hours)
- Indexed columns
- Aggregation-based queries
- No full table scans

This allows the system to handle millions of records per day efficiently.

---

## API Endpoints

### Ingestion API

POST /v1/ingest

ccepts both meter and vehicle telemetry payloads.

Example:
```json
{
  "vehicleId": "EV_001",
  "soc": 65,
  "kwhDeliveredDc": 10.2,
  "batteryTemp": 38,
  "timestamp": "2026-02-09T10:00:00Z"
}

Analytics API
GET /v1/analytics/performance/:vehicleId

{
  "vehicleId": "EV_001",
  "last24Hours": {
    "totalAcConsumed": 12.5,
    "totalDcDelivered": 10.2,
    "efficiencyRatio": 0.82,
    "averageBatteryTemp": 38.0
  }
}

## Project Structure

src/
 ├── database/        # PostgreSQL connection layer
 ├── ingestion/       # Telemetry ingestion logic
 ├── analytics/       # Analytics queries and endpoints
 └── common/          # Shared utilities

## Technology Stack
Backend: NestJS (TypeScript)
Database: PostgreSQL
Database Driver: node-postgres (pg)
Containerization: Docker & Docker Compose

## Running the Project

### Prerequisites
-Node.js (LTS)
-Docker with Docker Compose

## Start PostgreSQL
docker compose up -d

## Install Dependencies
npm install

## Start Application
npm run start:dev

## Server runs at:
http://localhost:3000

## Scalability Considerations

Designed for high-frequency ingestion (every 60 seconds)
Append-only writes reduce locking and contention
Hot tables remain small and efficient
Indexed, time-bounded analytics queries
Suitable for 14.4+ million records per day

## Status

The assignment is complete and fully functional.
All ingestion and analytics features have been implemented and tested successfully.

## Author
Trideb Panigrahi

