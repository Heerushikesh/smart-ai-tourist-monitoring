import express from 'express';
import cors from 'cors';
import {
  DB_PATH,
  db,
  getFullState,
  mapAlertRow,
  mapIncidentRow,
  mapTouristRow,
  seedDatabase,
} from './db.js';

const PORT = Number(process.env.PORT) || 5000;

seedDatabase(false);

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  const counts = {
    tourists: db.prepare('SELECT COUNT(*) AS c FROM tourists').get().c,
    alerts: db.prepare('SELECT COUNT(*) AS c FROM alerts').get().c,
    incidents: db.prepare('SELECT COUNT(*) AS c FROM incidents').get().c,
    responders: db.prepare('SELECT COUNT(*) AS c FROM responders').get().c,
  };
  res.json({
    ok: true,
    engine: 'node:sqlite',
    dbPath: DB_PATH,
    counts,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/state', (_req, res) => {
  res.json(getFullState());
});

app.get('/api/tourists', (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM tourists ORDER BY updated_at DESC, id ASC')
    .all()
    .map(mapTouristRow);
  res.json(rows);
});

app.post('/api/tourists', (req, res) => {
  const form = req.body || {};
  if (!form.name?.trim() || !form.phone?.trim() || !form.emergencyName?.trim()) {
    return res.status(400).json({
      error: 'name, phone, and emergencyName are required.',
    });
  }

  const count = db.prepare('SELECT COUNT(*) AS c FROM tourists').get().c;
  const id = `TR-${8401 + count + Math.floor(Math.random() * 50)}`;

  const zone =
    db.prepare('SELECT * FROM zones WHERE id = ?').get(form.zoneId || 'zone-harbor') ||
    db.prepare('SELECT * FROM zones LIMIT 1').get();

  const x = Number((zone.x + zone.width * (0.25 + Math.random() * 0.5)).toFixed(1));
  const y = Number((zone.y + zone.height * (0.25 + Math.random() * 0.5)).toFixed(1));
  const lat = Number((36.842 + Math.random() * 0.015).toFixed(4));
  const lng = Number((-75.965 + Math.random() * 0.015).toFixed(4));
  const status = form.status || 'Safe';
  const riskScore = status === 'Warning' ? 55 : 10;
  const now = Date.now();

  db.prepare(`
    INSERT INTO tourists (
      id, name, nationality, age, phone, email, location, zone_id,
      x, y, lat, lng, status, last_update_sec, heart_rate, battery_level,
      device_type, ai_risk_score, speed, inactive_minutes,
      emergency_contact_name, emergency_contact_relation, emergency_contact_phone,
      itinerary_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    form.name.trim(),
    (form.nationality || 'International').trim(),
    Number(form.age) || 30,
    form.phone.trim(),
    (form.email || 'tourist@aurelia-pass.io').trim(),
    (form.location || zone.name).trim(),
    zone.id,
    x,
    y,
    lat,
    lng,
    status,
    2,
    74,
    98,
    form.deviceType || 'Aegis Smart Band v3',
    riskScore,
    '2.5 km/h',
    0,
    form.emergencyName.trim(),
    (form.emergencyRelation || 'Family').trim(),
    (form.emergencyPhone || '+1 555 000 0000').trim(),
    JSON.stringify(['Digital Check-In Verified', zone.name]),
    now
  );

  const created = mapTouristRow(
    db.prepare('SELECT * FROM tourists WHERE id = ?').get(id)
  );
  res.status(201).json(created);
});

app.patch('/api/tourists/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, location } = req.body || {};
  const existing = db.prepare('SELECT * FROM tourists WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Tourist not found.' });
  }

  const nextStatus = status || existing.status;
  const nextLocation = location || existing.location;
  const riskScore =
    nextStatus === 'Emergency' ? 91 : nextStatus === 'Warning' ? 62 : 12;

  db.prepare(`
    UPDATE tourists
    SET status = ?, location = ?, ai_risk_score = ?, last_update_sec = 1, updated_at = ?
    WHERE id = ?
  `).run(nextStatus, nextLocation, riskScore, Date.now(), id);

  const updated = mapTouristRow(
    db.prepare('SELECT * FROM tourists WHERE id = ?').get(id)
  );
  res.json(updated);
});

app.post('/api/telemetry/tick', (_req, res) => {
  const rows = db.prepare('SELECT * FROM tourists').all();
  const updateStmt = db.prepare(`
    UPDATE tourists
    SET x = ?, y = ?, lat = ?, lng = ?, heart_rate = ?, last_update_sec = ?
    WHERE id = ?
  `);

  db.exec('BEGIN');
  try {
    for (const t of rows) {
      const isMoving = t.status === 'Safe' || t.status === 'Warning';
      const deltaX = isMoving ? (Math.random() - 0.5) * 1.1 : 0;
      const deltaY = isMoving ? (Math.random() - 0.5) * 1.1 : 0;
      const nextX = Math.max(8, Math.min(92, Number((t.x + deltaX).toFixed(2))));
      const nextY = Math.max(10, Math.min(88, Number((t.y + deltaY).toFixed(2))));
      const nextLat = Number((t.lat + deltaY * -0.00018).toFixed(4));
      const nextLng = Number((t.lng + deltaX * 0.00022).toFixed(4));
      const hrDelta = Math.round((Math.random() - 0.5) * 4);
      const baseHr =
        t.status === 'Emergency' ? 128 : t.status === 'Warning' ? 96 : 75;
      const nextHr = Math.max(
        58,
        Math.min(155, Math.round(t.heart_rate * 0.7 + baseHr * 0.3 + hrDelta))
      );
      const nextPing = Math.floor(Math.random() * 14) + 2;

      updateStmt.run(nextX, nextY, nextLat, nextLng, nextHr, nextPing, t.id);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(500).json({ error: err.message });
  }

  const updated = db
    .prepare('SELECT * FROM tourists ORDER BY updated_at DESC, id ASC')
    .all()
    .map(mapTouristRow);
  res.json({ tourists: updated, syncedAt: new Date().toISOString() });
});

app.post('/api/alerts/simulate', (req, res) => {
  const { scenarioType } = req.body || {};
  const safePool = db.prepare("SELECT * FROM tourists WHERE status = 'Safe'").all();
  const target =
    safePool[Math.floor(Math.random() * safePool.length)] ||
    db.prepare('SELECT * FROM tourists LIMIT 1').get();

  if (!target) {
    return res.status(400).json({ error: 'No tourists available to simulate.' });
  }

  const alertId = `ALT-${Math.floor(9050 + Math.random() * 900)}`;

  const scenarios = {
    restricted_zone: {
      type: 'Restricted Zone Entry',
      severity: 'Critical',
      source: 'Geofence Boundary AI',
      confidence: 96.8,
      newStatus: 'Emergency',
      riskScore: 93,
      x: 22,
      y: 20,
      location: 'North Cliffside Restricted Sector',
      description: `${target.name} crossed the North Cliffside safety perimeter without guide clearance.`,
      recommendedAction: 'Trigger geofence siren on wearable & dispatch Cliff Rescue team.',
    },
    inactive_tourist: {
      type: 'Missing / Inactive Signal',
      severity: 'High',
      source: 'Behavioral Anomaly AI',
      confidence: 88.4,
      newStatus: 'Warning',
      riskScore: 68,
      x: target.x,
      y: target.y,
      location: target.location,
      description: `Zero movement and heartbeat telemetry drift detected for ${target.name} over 18+ minutes.`,
      recommendedAction: 'Initiate automated beacon ping and alert nearest foot patrol.',
    },
    crowd_density: {
      type: 'Unusual Crowd Density',
      severity: 'Medium',
      source: 'Crowd Vision AI',
      confidence: 91.2,
      newStatus: 'Warning',
      riskScore: 58,
      x: 27,
      y: 62,
      location: 'Harbor Promenade Concourse',
      description: `AI camera analytics detected 2.7x abnormal crowd surge around ${target.name}'s cluster.`,
      recommendedAction: 'Deploy crowd marshals and reroute incoming tour shuttles.',
    },
    distress_signal: {
      type: 'Potential Danger / Distress',
      severity: 'Critical',
      source: 'Biometric Distress AI',
      confidence: 95.1,
      newStatus: 'Emergency',
      riskScore: 95,
      x: target.x,
      y: target.y,
      location: target.location,
      description: `Sudden shock impact + rapid heart-rate spike (141 bpm) detected on ${target.name}'s wearable.`,
      recommendedAction: 'Initiate Emergency SOS protocol & dispatch Rapid Medical Unit.',
    },
  };

  const spec = scenarios[scenarioType] || scenarios.distress_signal;
  const now = Date.now();

  db.exec('BEGIN');
  try {
    db.prepare(`
      INSERT INTO alerts (
        id, type, category, severity, tourist_id, tourist_name, location,
        timestamp_label, created_at, description, recommended_action,
        confidence, source, acknowledged, resolved
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0)
    `).run(
      alertId,
      spec.type,
      scenarioType || 'distress_signal',
      spec.severity,
      target.id,
      target.name,
      spec.location,
      'Just now',
      now,
      spec.description,
      spec.recommendedAction,
      spec.confidence,
      spec.source
    );

    db.prepare(`
      UPDATE tourists
      SET status = ?, location = ?, x = ?, y = ?, ai_risk_score = ?, heart_rate = ?, last_update_sec = 1, updated_at = ?
      WHERE id = ?
    `).run(
      spec.newStatus,
      spec.location,
      spec.x,
      spec.y,
      spec.riskScore,
      spec.newStatus === 'Emergency' ? 138 : 102,
      now,
      target.id
    );

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(500).json({ error: err.message });
  }

  const createdAlert = mapAlertRow(
    db.prepare('SELECT * FROM alerts WHERE id = ?').get(alertId)
  );
  const updatedTourist = mapTouristRow(
    db.prepare('SELECT * FROM tourists WHERE id = ?').get(target.id)
  );

  res.status(201).json({ alert: createdAlert, tourist: updatedTourist });
});

app.patch('/api/alerts/:id/acknowledge', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM alerts WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Alert not found.' });

  db.prepare('UPDATE alerts SET acknowledged = 1 WHERE id = ?').run(id);
  res.json(mapAlertRow(db.prepare('SELECT * FROM alerts WHERE id = ?').get(id)));
});

app.patch('/api/alerts/:id/resolve', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM alerts WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Alert not found.' });

  db.exec('BEGIN');
  try {
    db.prepare('UPDATE alerts SET acknowledged = 1, resolved = 1 WHERE id = ?').run(id);
    db.prepare(`
      UPDATE tourists
      SET status = 'Safe', ai_risk_score = 14, updated_at = ?
      WHERE id = ? AND status != 'Safe'
    `).run(Date.now(), existing.tourist_id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(500).json({ error: err.message });
  }

  res.json(getFullState());
});

app.post('/api/incidents/sos', (req, res) => {
  const { touristId, emergencyType, notes } = req.body || {};
  const tourist =
    db.prepare('SELECT * FROM tourists WHERE id = ?').get(touristId) ||
    db.prepare('SELECT * FROM tourists LIMIT 1').get();

  if (!tourist) {
    return res.status(404).json({ error: 'Tourist not found.' });
  }

  const incId = `INC-${Math.floor(505 + Math.random() * 490)}`;
  const alertId = `ALT-${Math.floor(9100 + Math.random() * 800)}`;
  const now = Date.now();
  const nowLabel = new Date(now).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  const finalType = emergencyType || 'Manual SOS Distress';
  const finalNotes =
    notes || 'Simulated SOS distress signal triggered from command interface.';
  const locationText = `${tourist.location} (${tourist.lat}° N, ${Math.abs(tourist.lng)}° W)`;
  const contactText = `${tourist.emergency_contact_name} (${tourist.emergency_contact_relation}) • ${tourist.emergency_contact_phone}`;

  db.exec('BEGIN');
  try {
    db.prepare(`
      INSERT INTO incidents (
        id, tourist_id, tourist_name, emergency_type, location, emergency_contact,
        severity, stage, assigned_responder_id, assigned_responder_name,
        created_at, created_ts, notes
      ) VALUES (?, ?, ?, ?, ?, ?, 'Critical', 'Alert Received', NULL, NULL, ?, ?, ?)
    `).run(
      incId,
      tourist.id,
      tourist.name,
      finalType,
      locationText,
      contactText,
      nowLabel,
      now,
      finalNotes
    );

    db.prepare(`
      INSERT INTO alerts (
        id, type, category, severity, tourist_id, tourist_name, location,
        timestamp_label, created_at, description, recommended_action,
        confidence, source, acknowledged, resolved
      ) VALUES (?, ?, 'distress_signal', 'Critical', ?, ?, ?, 'Just now', ?, ?, ?, 99.9, 'SOS Emergency Beacon', 0, 0)
    `).run(
      alertId,
      `SOS: ${finalType}`,
      tourist.id,
      tourist.name,
      tourist.location,
      now,
      `SOS Beacon activated for ${tourist.name}. ${finalNotes}`,
      'Assign nearest available response team immediately.'
    );

    db.prepare(`
      UPDATE tourists
      SET status = 'Emergency', ai_risk_score = 97, heart_rate = MAX(heart_rate, 132), last_update_sec = 1, updated_at = ?
      WHERE id = ?
    `).run(now, tourist.id);

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(500).json({ error: err.message });
  }

  const createdIncident = mapIncidentRow(
    db.prepare('SELECT * FROM incidents WHERE id = ?').get(incId)
  );
  res.status(201).json({ incident: createdIncident, state: getFullState() });
});

app.post('/api/incidents/:id/assign', (req, res) => {
  const { id } = req.params;
  const { responderId } = req.body || {};

  const incident = db.prepare('SELECT * FROM incidents WHERE id = ?').get(id);
  const unit = db.prepare('SELECT * FROM responders WHERE id = ?').get(responderId);

  if (!incident || !unit) {
    return res.status(404).json({ error: 'Incident or responder unit not found.' });
  }

  db.exec('BEGIN');
  try {
    db.prepare(`
      UPDATE incidents
      SET stage = 'Team Assigned', assigned_responder_id = ?, assigned_responder_name = ?
      WHERE id = ?
    `).run(unit.id, unit.name, id);

    db.prepare(`
      UPDATE responders
      SET status = 'Dispatched', assigned_incident_id = ?
      WHERE id = ?
    `).run(id, unit.id);

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(500).json({ error: err.message });
  }

  res.json({ unit, state: getFullState() });
});

app.patch('/api/incidents/:id/stage', (req, res) => {
  const { id } = req.params;
  const { stage } = req.body || {};
  const incident = db.prepare('SELECT * FROM incidents WHERE id = ?').get(id);
  if (!incident) {
    return res.status(404).json({ error: 'Incident not found.' });
  }

  const stages = ['Alert Received', 'Team Assigned', 'Responding', 'Resolved'];
  const currentIdx = stages.indexOf(incident.stage);
  const nextStage =
    stage || stages[Math.min(currentIdx + 1, stages.length - 1)];

  db.exec('BEGIN');
  try {
    if (nextStage === 'Team Assigned' && !incident.assigned_responder_id) {
      const availableUnit = db
        .prepare("SELECT * FROM responders WHERE status = 'Available' LIMIT 1")
        .get();
      if (availableUnit) {
        db.prepare(`
          UPDATE incidents
          SET stage = 'Team Assigned', assigned_responder_id = ?, assigned_responder_name = ?
          WHERE id = ?
        `).run(availableUnit.id, availableUnit.name, id);
        db.prepare(`
          UPDATE responders
          SET status = 'Dispatched', assigned_incident_id = ?
          WHERE id = ?
        `).run(id, availableUnit.id);
      } else {
        db.exec('ROLLBACK');
        return res.status(409).json({ error: 'No available responder units.' });
      }
    } else {
      db.prepare('UPDATE incidents SET stage = ? WHERE id = ?').run(nextStage, id);
    }

    if (nextStage === 'Resolved') {
      if (incident.assigned_responder_id) {
        db.prepare(`
          UPDATE responders
          SET status = 'Available', assigned_incident_id = NULL
          WHERE id = ?
        `).run(incident.assigned_responder_id);
      }
      db.prepare(`
        UPDATE tourists
        SET status = 'Safe', ai_risk_score = 12, heart_rate = 76, updated_at = ?
        WHERE id = ?
      `).run(Date.now(), incident.tourist_id);
      db.prepare(`
        UPDATE alerts
        SET acknowledged = 1, resolved = 1
        WHERE tourist_id = ? AND resolved = 0
      `).run(incident.tourist_id);
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(500).json({ error: err.message });
  }

  res.json({ stage: nextStage, state: getFullState() });
});

app.get('/api/analytics', (req, res) => {
  const timeframe = req.query.timeframe || '24h';
  const row = db
    .prepare('SELECT payload_json FROM analytics_series WHERE timeframe = ?')
    .get(timeframe);
  if (!row) {
    return res.status(404).json({ error: 'Timeframe not found.' });
  }

  const liveCounts = {
    safe: db.prepare("SELECT COUNT(*) AS c FROM tourists WHERE status = 'Safe'").get().c,
    warning: db.prepare("SELECT COUNT(*) AS c FROM tourists WHERE status = 'Warning'").get().c,
    emergency: db.prepare("SELECT COUNT(*) AS c FROM tourists WHERE status = 'Emergency'").get().c,
    activeAlerts: db.prepare('SELECT COUNT(*) AS c FROM alerts WHERE resolved = 0').get().c,
  };

  res.json({
    timeframe,
    ...JSON.parse(row.payload_json),
    liveCounts,
  });
});

app.post('/api/reset', (_req, res) => {
  seedDatabase(true);
  res.json(getFullState());
});

app.listen(PORT, () => {
  console.log(
    `[AegisTour Backend] Express + SQLite API listening on http://localhost:${PORT}`
  );
  console.log(`[AegisTour Database] SQLite file: ${DB_PATH}`);
});
