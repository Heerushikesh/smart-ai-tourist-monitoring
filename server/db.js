import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import {
  ANALYTICS_DATASETS,
  GEOFENCE_ZONES,
  INITIAL_ALERTS,
  INITIAL_INCIDENTS,
  INITIAL_RESPONDERS,
  INITIAL_TOURISTS,
  MAP_POIS,
} from '../src/data/mockData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_DATA_DIR = path.join(__dirname, 'data');

export const DB_PATH =
  process.env.DB_PATH || path.join(DEFAULT_DATA_DIR, 'tourist_safety.db');

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS zones (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      x REAL NOT NULL,
      y REAL NOT NULL,
      width REAL NOT NULL,
      height REAL NOT NULL,
      capacity INTEGER NOT NULL,
      current_crowd INTEGER NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS pois (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      x REAL NOT NULL,
      y REAL NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      capacity TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tourists (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      nationality TEXT NOT NULL,
      age INTEGER NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      location TEXT NOT NULL,
      zone_id TEXT NOT NULL,
      x REAL NOT NULL,
      y REAL NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      status TEXT NOT NULL,
      last_update_sec INTEGER NOT NULL,
      heart_rate INTEGER NOT NULL,
      battery_level INTEGER NOT NULL,
      device_type TEXT NOT NULL,
      ai_risk_score INTEGER NOT NULL,
      speed TEXT NOT NULL,
      inactive_minutes INTEGER NOT NULL,
      emergency_contact_name TEXT NOT NULL,
      emergency_contact_relation TEXT NOT NULL,
      emergency_contact_phone TEXT NOT NULL,
      itinerary_json TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS alerts (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      category TEXT NOT NULL,
      severity TEXT NOT NULL,
      tourist_id TEXT NOT NULL,
      tourist_name TEXT NOT NULL,
      location TEXT NOT NULL,
      timestamp_label TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      description TEXT NOT NULL,
      recommended_action TEXT NOT NULL,
      confidence REAL NOT NULL,
      source TEXT NOT NULL,
      acknowledged INTEGER NOT NULL DEFAULT 0,
      resolved INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS responders (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      vehicle TEXT NOT NULL,
      distance TEXT NOT NULL,
      eta TEXT NOT NULL,
      status TEXT NOT NULL,
      assigned_incident_id TEXT,
      members INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS incidents (
      id TEXT PRIMARY KEY,
      tourist_id TEXT NOT NULL,
      tourist_name TEXT NOT NULL,
      emergency_type TEXT NOT NULL,
      location TEXT NOT NULL,
      emergency_contact TEXT NOT NULL,
      severity TEXT NOT NULL,
      stage TEXT NOT NULL,
      assigned_responder_id TEXT,
      assigned_responder_name TEXT,
      created_at TEXT NOT NULL,
      created_ts INTEGER NOT NULL,
      notes TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS analytics_series (
      timeframe TEXT PRIMARY KEY,
      payload_json TEXT NOT NULL
    );
  `);
}

export function seedDatabase(force = false) {
  initSchema();

  const existing = db.prepare('SELECT COUNT(*) AS count FROM tourists').get();
  if (!force && existing.count > 0) {
    return;
  }

  db.exec('BEGIN');
  try {
    if (force) {
      db.exec(`
        DELETE FROM incidents;
        DELETE FROM responders;
        DELETE FROM alerts;
        DELETE FROM tourists;
        DELETE FROM pois;
        DELETE FROM zones;
        DELETE FROM analytics_series;
      `);
    }

    const insertZone = db.prepare(`
      INSERT INTO zones (id, name, type, x, y, width, height, capacity, current_crowd, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const z of GEOFENCE_ZONES) {
      insertZone.run(
        z.id,
        z.name,
        z.type,
        z.x,
        z.y,
        z.width,
        z.height,
        z.capacity,
        z.currentCrowd,
        z.description
      );
    }

    const insertPoi = db.prepare(`
      INSERT INTO pois (id, name, type, x, y, address, phone, capacity)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of MAP_POIS) {
      insertPoi.run(p.id, p.name, p.type, p.x, p.y, p.address, p.phone, p.capacity);
    }

    const insertTourist = db.prepare(`
      INSERT INTO tourists (
        id, name, nationality, age, phone, email, location, zone_id,
        x, y, lat, lng, status, last_update_sec, heart_rate, battery_level,
        device_type, ai_risk_score, speed, inactive_minutes,
        emergency_contact_name, emergency_contact_relation, emergency_contact_phone,
        itinerary_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const now = Date.now();
    for (const t of INITIAL_TOURISTS) {
      insertTourist.run(
        t.id,
        t.name,
        t.nationality,
        t.age,
        t.phone,
        t.email,
        t.location,
        t.zoneId,
        t.x,
        t.y,
        t.lat,
        t.lng,
        t.status,
        t.lastUpdateSec,
        t.heartRate,
        t.batteryLevel,
        t.deviceType,
        t.aiRiskScore,
        t.speed,
        t.inactiveMinutes,
        t.emergencyContact.name,
        t.emergencyContact.relation,
        t.emergencyContact.phone,
        JSON.stringify(t.itinerary),
        now
      );
    }

    const insertAlert = db.prepare(`
      INSERT INTO alerts (
        id, type, category, severity, tourist_id, tourist_name, location,
        timestamp_label, created_at, description, recommended_action,
        confidence, source, acknowledged, resolved
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const a of INITIAL_ALERTS) {
      insertAlert.run(
        a.id,
        a.type,
        a.category,
        a.severity,
        a.touristId,
        a.touristName,
        a.location,
        a.timestamp,
        a.createdAt,
        a.description,
        a.recommendedAction,
        a.confidence,
        a.source,
        a.acknowledged ? 1 : 0,
        a.resolved ? 1 : 0
      );
    }

    const insertResponder = db.prepare(`
      INSERT INTO responders (id, name, type, vehicle, distance, eta, status, assigned_incident_id, members)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const r of INITIAL_RESPONDERS) {
      insertResponder.run(
        r.id,
        r.name,
        r.type,
        r.vehicle,
        r.distance,
        r.eta,
        r.status,
        r.assignedIncidentId,
        r.members
      );
    }

    const insertIncident = db.prepare(`
      INSERT INTO incidents (
        id, tourist_id, tourist_name, emergency_type, location, emergency_contact,
        severity, stage, assigned_responder_id, assigned_responder_name,
        created_at, created_ts, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    INITIAL_INCIDENTS.forEach((inc, idx) => {
      insertIncident.run(
        inc.id,
        inc.touristId,
        inc.touristName,
        inc.emergencyType,
        inc.location,
        inc.emergencyContact,
        inc.severity,
        inc.stage,
        inc.assignedResponderId,
        inc.assignedResponderName,
        inc.createdAt,
        now - idx * 60000,
        inc.notes
      );
    });

    const insertAnalytics = db.prepare(`
      INSERT INTO analytics_series (timeframe, payload_json)
      VALUES (?, ?)
    `);
    for (const [tf, payload] of Object.entries(ANALYTICS_DATASETS)) {
      insertAnalytics.run(tf, JSON.stringify(payload));
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function mapZoneRow(r) {
  return {
    id: r.id,
    name: r.name,
    type: r.type,
    x: r.x,
    y: r.y,
    width: r.width,
    height: r.height,
    capacity: r.capacity,
    currentCrowd: r.current_crowd,
    description: r.description,
  };
}

export function mapTouristRow(r) {
  let itinerary = [];
  try {
    itinerary = JSON.parse(r.itinerary_json || '[]');
  } catch {
    itinerary = [];
  }
  return {
    id: r.id,
    name: r.name,
    nationality: r.nationality,
    age: r.age,
    phone: r.phone,
    email: r.email,
    location: r.location,
    zoneId: r.zone_id,
    x: r.x,
    y: r.y,
    lat: r.lat,
    lng: r.lng,
    status: r.status,
    lastUpdateSec: r.last_update_sec,
    heartRate: r.heart_rate,
    batteryLevel: r.battery_level,
    deviceType: r.device_type,
    aiRiskScore: r.ai_risk_score,
    speed: r.speed,
    inactiveMinutes: r.inactive_minutes,
    emergencyContact: {
      name: r.emergency_contact_name,
      relation: r.emergency_contact_relation,
      phone: r.emergency_contact_phone,
    },
    itinerary,
  };
}

export function mapAlertRow(r) {
  return {
    id: r.id,
    type: r.type,
    category: r.category,
    severity: r.severity,
    touristId: r.tourist_id,
    touristName: r.tourist_name,
    location: r.location,
    timestamp: formatRelativeAge(r.created_at, r.timestamp_label),
    createdAt: r.created_at,
    description: r.description,
    recommendedAction: r.recommended_action,
    confidence: r.confidence,
    source: r.source,
    acknowledged: Boolean(r.acknowledged),
    resolved: Boolean(r.resolved),
  };
}

function formatRelativeAge(createdAt, fallbackLabel) {
  if (!createdAt) return fallbackLabel || 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - createdAt) / 1000));
  if (diffSec < 30) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs} hr${hrs === 1 ? '' : 's'} ago`;
}

export function mapResponderRow(r) {
  return {
    id: r.id,
    name: r.name,
    type: r.type,
    vehicle: r.vehicle,
    distance: r.distance,
    eta: r.eta,
    status: r.status,
    assignedIncidentId: r.assigned_incident_id,
    members: r.members,
  };
}

export function mapIncidentRow(r) {
  return {
    id: r.id,
    touristId: r.tourist_id,
    touristName: r.tourist_name,
    emergencyType: r.emergency_type,
    location: r.location,
    emergencyContact: r.emergency_contact,
    severity: r.severity,
    stage: r.stage,
    assignedResponderId: r.assigned_responder_id,
    assignedResponderName: r.assigned_responder_name,
    createdAt: r.created_at,
    notes: r.notes,
  };
}

export function getFullState() {
  const tourists = db
    .prepare('SELECT * FROM tourists ORDER BY updated_at DESC, id ASC')
    .all()
    .map(mapTouristRow);
  const alerts = db
    .prepare('SELECT * FROM alerts ORDER BY created_at DESC')
    .all()
    .map(mapAlertRow);
  const incidents = db
    .prepare('SELECT * FROM incidents ORDER BY created_ts DESC')
    .all()
    .map(mapIncidentRow);
  const responders = db
    .prepare('SELECT * FROM responders ORDER BY id ASC')
    .all()
    .map(mapResponderRow);
  const zones = db.prepare('SELECT * FROM zones').all().map(mapZoneRow);
  const pois = db.prepare('SELECT * FROM pois').all();

  return { tourists, alerts, incidents, responders, zones, pois };
}
