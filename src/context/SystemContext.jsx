import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  GEOFENCE_ZONES,
  INITIAL_ALERTS,
  INITIAL_INCIDENTS,
  INITIAL_RESPONDERS,
  INITIAL_TOURISTS,
  MAP_POIS,
} from '../data/mockData';
import { SystemContext } from './systemStore';

const STORAGE_KEY = 'satmrs_demo_v1';

function loadPersistedSlice(key, fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.[key])) {
      return parsed[key];
    }
  } catch {
    // Ignore storage read errors and fall back to defaults
  }
  return fallback;
}

const API_BASE_URL = 'https://smart-ai-tourist-monitoring.onrender.com';

async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    throw new Error(`API ${path} failed with ${res.status}`);
  }

  return res.json();
}
export function SystemProvider({ children }) {
  const [tourists, setTourists] = useState(() =>
    loadPersistedSlice('tourists', INITIAL_TOURISTS)
  );
  const [alerts, setAlerts] = useState(() =>
    loadPersistedSlice('alerts', INITIAL_ALERTS)
  );
  const [incidents, setIncidents] = useState(() =>
    loadPersistedSlice('incidents', INITIAL_INCIDENTS)
  );
  const [responders, setResponders] = useState(() =>
    loadPersistedSlice('responders', INITIAL_RESPONDERS)
  );
  const [zones, setZones] = useState(GEOFENCE_ZONES);
  const [pois, setPois] = useState(MAP_POIS);

  const [backendConnected, setBackendConnected] = useState(false);
  const [activePage, setActivePage] = useState('landing');
  const [selectedTouristId, setSelectedTouristId] = useState('TR-8402');
  const [liveMonitoring, setLiveMonitoring] = useState(true);
  const [lastSyncTime, setLastSyncTime] = useState(() => new Date());
  const [toasts, setToasts] = useState([]);

  const applyServerState = useCallback((data) => {
    if (!data) return;
    if (Array.isArray(data.tourists)) setTourists(data.tourists);
    if (Array.isArray(data.alerts)) setAlerts(data.alerts);
    if (Array.isArray(data.incidents)) setIncidents(data.incidents);
    if (Array.isArray(data.responders)) setResponders(data.responders);
    if (Array.isArray(data.zones)) setZones(data.zones);
    if (Array.isArray(data.pois)) setPois(data.pois);
    setLastSyncTime(new Date());
  }, []);

  // Hydrate initial state from Express + SQLite backend when available
  useEffect(() => {
    let cancelled = false;
    apiRequest('/api/state')
      .then((data) => {
        if (cancelled) return;
        applyServerState(data);
        setBackendConnected(true);
      })
      .catch(() => {
        if (!cancelled) setBackendConnected(false);
      });
    return () => {
      cancelled = true;
    };
  }, [applyServerState]);

  // Persist local cache fallback
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ tourists, alerts, incidents, responders })
      );
    } catch {
      // Ignore quota errors
    }
  }, [tourists, alerts, incidents, responders]);

  const addToast = useCallback(({ title, message, type = 'info' }) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [{ id, title, message, type }, ...prev].slice(0, 4));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4800);
  }, []);

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Simulated real-time telemetry updates (backed by SQLite when API is online)
  useEffect(() => {
    if (!liveMonitoring) return undefined;

    const timer = setInterval(async () => {
      if (backendConnected) {
        try {
          const data = await apiRequest('/api/telemetry/tick', { method: 'POST' });
          if (Array.isArray(data?.tourists)) {
            setTourists(data.tourists);
            setLastSyncTime(new Date());
            return;
          }
        } catch {
          setBackendConnected(false);
        }
      }

      setLastSyncTime(new Date());
      setTourists((prev) =>
        prev.map((t) => {
          const isMoving = t.status === 'Safe' || t.status === 'Warning';
          const deltaX = isMoving ? (Math.random() - 0.5) * 1.1 : 0;
          const deltaY = isMoving ? (Math.random() - 0.5) * 1.1 : 0;
          const nextX = Math.max(8, Math.min(92, Number((t.x + deltaX).toFixed(2))));
          const nextY = Math.max(10, Math.min(88, Number((t.y + deltaY).toFixed(2))));
          const hrDelta = Math.round((Math.random() - 0.5) * 4);
          const baseHr =
            t.status === 'Emergency' ? 128 : t.status === 'Warning' ? 96 : 75;
          const nextHr = Math.max(
            58,
            Math.min(155, Math.round(t.heartRate * 0.7 + baseHr * 0.3 + hrDelta))
          );

          return {
            ...t,
            x: nextX,
            y: nextY,
            lat: Number((t.lat + deltaY * -0.00018).toFixed(4)),
            lng: Number((t.lng + deltaX * 0.00022).toFixed(4)),
            heartRate: nextHr,
            lastUpdateSec: Math.floor(Math.random() * 14) + 2,
          };
        })
      );
    }, 3500);

    return () => clearInterval(timer);
  }, [liveMonitoring, backendConnected]);

  const navigateTo = (page, touristId = null) => {
    if (touristId) setSelectedTouristId(touristId);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateTouristStatus = async (touristId, newStatus, customLocation = null) => {
    if (backendConnected) {
      try {
        const updated = await apiRequest(`/api/tourists/${touristId}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status: newStatus, location: customLocation }),
        });
        setTourists((prev) => prev.map((t) => (t.id === touristId ? updated : t)));
        addToast({
          title: `Status Saved: ${touristId}`,
          message: `Tourist status updated to ${newStatus} in SQLite.`,
          type:
            newStatus === 'Emergency'
              ? 'danger'
              : newStatus === 'Warning'
              ? 'warning'
              : 'success',
        });
        return;
      } catch {
        setBackendConnected(false);
      }
    }

    setTourists((prev) =>
      prev.map((t) =>
        t.id === touristId
          ? {
              ...t,
              status: newStatus,
              location: customLocation || t.location,
              aiRiskScore:
                newStatus === 'Emergency'
                  ? 91
                  : newStatus === 'Warning'
                  ? 62
                  : 12,
              lastUpdateSec: 1,
            }
          : t
      )
    );
    addToast({
      title: `Status Updated: ${touristId}`,
      message: `Tourist status changed to ${newStatus}.`,
      type:
        newStatus === 'Emergency'
          ? 'danger'
          : newStatus === 'Warning'
          ? 'warning'
          : 'success',
    });
  };

  const addTourist = async (form) => {
    if (backendConnected) {
      try {
        const created = await apiRequest('/api/tourists', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        setTourists((prev) => [created, ...prev]);
        addToast({
          title: 'Tourist Registered (SQLite)',
          message: `${created.name} (${created.id}) saved to database and live on telemetry.`,
          type: 'success',
        });
        return created;
      } catch {
        setBackendConnected(false);
      }
    }

    const nextNum = 8401 + tourists.length + Math.floor(Math.random() * 50);
    const id = `TR-${nextNum}`;
    const zone = zones.find((z) => z.id === form.zoneId) || zones[0];
    const newTourist = {
      id,
      name: form.name.trim(),
      nationality: form.nationality.trim() || 'International',
      age: Number(form.age) || 30,
      phone: form.phone.trim(),
      email: form.email.trim() || 'tourist@aurelia-pass.io',
      location: form.location.trim() || zone.name,
      zoneId: zone.id,
      x: Number((zone.x + zone.width * (0.25 + Math.random() * 0.5)).toFixed(1)),
      y: Number((zone.y + zone.height * (0.25 + Math.random() * 0.5)).toFixed(1)),
      lat: 36.842 + Number((Math.random() * 0.015).toFixed(4)),
      lng: -75.965 + Number((Math.random() * 0.015).toFixed(4)),
      status: form.status || 'Safe',
      lastUpdateSec: 2,
      heartRate: 74,
      batteryLevel: 98,
      deviceType: form.deviceType || 'Aegis Smart Band v3',
      aiRiskScore: form.status === 'Warning' ? 55 : 10,
      speed: '2.5 km/h',
      inactiveMinutes: 0,
      emergencyContact: {
        name: form.emergencyName.trim(),
        relation: form.emergencyRelation.trim() || 'Family',
        phone: form.emergencyPhone.trim(),
      },
      itinerary: ['Digital Check-In Verified', zone.name],
    };

    setTourists((prev) => [newTourist, ...prev]);
    addToast({
      title: 'Tourist Registered',
      message: `${newTourist.name} (${newTourist.id}) is now live on AI telemetry.`,
      type: 'success',
    });
    return newTourist;
  };

  const triggerAIScenario = async (scenarioType) => {
    if (backendConnected) {
      try {
        const result = await apiRequest('/api/alerts/simulate', {
          method: 'POST',
          body: JSON.stringify({ scenarioType }),
        });
        setAlerts((prev) => [result.alert, ...prev]);
        setTourists((prev) =>
          prev.map((t) => (t.id === result.tourist.id ? result.tourist : t))
        );
        addToast({
          title: `AI Alert: ${result.alert.type}`,
          message: `${result.tourist.name} (${result.tourist.id}) flagged & stored in SQLite.`,
          type: result.alert.severity === 'Critical' ? 'danger' : 'warning',
        });
        return result.alert;
      } catch {
        setBackendConnected(false);
      }
    }

    const safePool = tourists.filter((t) => t.status === 'Safe');
    const target = safePool[Math.floor(Math.random() * safePool.length)] || tourists[0];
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

    const newAlert = {
      id: alertId,
      type: spec.type,
      category: scenarioType,
      severity: spec.severity,
      touristId: target.id,
      touristName: target.name,
      location: spec.location,
      timestamp: 'Just now',
      createdAt: Date.now(),
      description: spec.description,
      recommendedAction: spec.recommendedAction,
      confidence: spec.confidence,
      source: spec.source,
      acknowledged: false,
      resolved: false,
    };

    setAlerts((prev) => [newAlert, ...prev]);
    setTourists((prev) =>
      prev.map((t) =>
        t.id === target.id
          ? {
              ...t,
              status: spec.newStatus,
              location: spec.location,
              x: spec.x,
              y: spec.y,
              aiRiskScore: spec.riskScore,
              heartRate: spec.newStatus === 'Emergency' ? 138 : 102,
              lastUpdateSec: 1,
            }
          : t
      )
    );

    addToast({
      title: `AI Alert: ${spec.type}`,
      message: `${target.name} (${target.id}) flagged at ${spec.location}.`,
      type: spec.severity === 'Critical' ? 'danger' : 'warning',
    });

    return newAlert;
  };

  const acknowledgeAlert = async (alertId) => {
    if (backendConnected) {
      try {
        const updated = await apiRequest(`/api/alerts/${alertId}/acknowledge`, {
          method: 'PATCH',
        });
        setAlerts((prev) => prev.map((a) => (a.id === alertId ? updated : a)));
        addToast({
          title: 'Alert Acknowledged',
          message: `Operator acknowledged alert ${alertId}.`,
          type: 'info',
        });
        return;
      } catch {
        setBackendConnected(false);
      }
    }

    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a))
    );
    addToast({
      title: 'Alert Acknowledged',
      message: `Operator acknowledged alert ${alertId}.`,
      type: 'info',
    });
  };

  const resolveAlert = async (alertId) => {
    if (backendConnected) {
      try {
        const state = await apiRequest(`/api/alerts/${alertId}/resolve`, {
          method: 'PATCH',
        });
        applyServerState(state);
        addToast({
          title: 'Alert Resolved',
          message: `Incident ${alertId} archived in SQLite history.`,
          type: 'success',
        });
        return;
      } catch {
        setBackendConnected(false);
      }
    }

    const targetAlert = alerts.find((a) => a.id === alertId);
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId ? { ...a, acknowledged: true, resolved: true } : a
      )
    );
    if (targetAlert) {
      setTourists((prev) =>
        prev.map((t) =>
          t.id === targetAlert.touristId && t.status !== 'Safe'
            ? { ...t, status: 'Safe', aiRiskScore: 14 }
            : t
        )
      );
    }
    addToast({
      title: 'Alert Resolved',
      message: `Incident ${alertId} archived to alert history.`,
      type: 'success',
    });
  };

  const triggerSOS = async ({ touristId, emergencyType, notes }) => {
    if (backendConnected) {
      try {
        const result = await apiRequest('/api/incidents/sos', {
          method: 'POST',
          body: JSON.stringify({ touristId, emergencyType, notes }),
        });
        applyServerState(result.state);
        addToast({
          title: `SOS Activated: ${result.incident.id}`,
          message: `${result.incident.emergencyType} persisted to SQLite for ${result.incident.touristName}.`,
          type: 'danger',
        });
        return result.incident;
      } catch {
        setBackendConnected(false);
      }
    }

    const tourist = tourists.find((t) => t.id === touristId) || tourists[0];
    const incId = `INC-${Math.floor(505 + Math.random() * 490)}`;
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newIncident = {
      id: incId,
      touristId: tourist.id,
      touristName: tourist.name,
      emergencyType: emergencyType || 'Manual SOS Distress',
      location: `${tourist.location} (${tourist.lat}° N, ${Math.abs(tourist.lng)}° W)`,
      emergencyContact: `${tourist.emergencyContact.name} (${tourist.emergencyContact.relation}) • ${tourist.emergencyContact.phone}`,
      severity: 'Critical',
      stage: 'Alert Received',
      assignedResponderId: null,
      assignedResponderName: null,
      createdAt: nowLabel,
      notes: notes || 'Simulated SOS distress signal triggered from command interface.',
    };

    const linkedAlert = {
      id: `ALT-${Math.floor(9100 + Math.random() * 800)}`,
      type: `SOS: ${emergencyType || 'Emergency Distress'}`,
      category: 'distress_signal',
      severity: 'Critical',
      touristId: tourist.id,
      touristName: tourist.name,
      location: tourist.location,
      timestamp: 'Just now',
      createdAt: Date.now(),
      description: `SOS Beacon activated for ${tourist.name}. ${newIncident.notes}`,
      recommendedAction: 'Assign nearest available response team immediately.',
      confidence: 99.9,
      source: 'SOS Emergency Beacon',
      acknowledged: false,
      resolved: false,
    };

    setIncidents((prev) => [newIncident, ...prev]);
    setAlerts((prev) => [linkedAlert, ...prev]);
    setTourists((prev) =>
      prev.map((t) =>
        t.id === tourist.id
          ? {
              ...t,
              status: 'Emergency',
              aiRiskScore: 97,
              heartRate: Math.max(t.heartRate, 132),
              lastUpdateSec: 1,
            }
          : t
      )
    );

    addToast({
      title: `SOS Activated: ${incId}`,
      message: `${emergencyType} reported for ${tourist.name} at ${tourist.location}.`,
      type: 'danger',
    });

    return newIncident;
  };

  const escalateAlertToSOS = async (alertId) => {
    const alert = alerts.find((a) => a.id === alertId);
    if (!alert) return;
    await acknowledgeAlert(alertId);
    await triggerSOS({
      touristId: alert.touristId,
      emergencyType: alert.type,
      notes: alert.description,
    });
    setActivePage('emergency');
  };

  const assignResponder = async (incidentId, responderId) => {
    if (backendConnected) {
      try {
        const result = await apiRequest(`/api/incidents/${incidentId}/assign`, {
          method: 'POST',
          body: JSON.stringify({ responderId }),
        });
        applyServerState(result.state);
        addToast({
          title: 'Responder Dispatched',
          message: `${result.unit.name} assigned to ${incidentId} (ETA ${result.unit.eta}).`,
          type: 'info',
        });
        return;
      } catch {
        setBackendConnected(false);
      }
    }

    const unit = responders.find((r) => r.id === responderId);
    if (!unit) return;

    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              stage: 'Team Assigned',
              assignedResponderId: unit.id,
              assignedResponderName: unit.name,
            }
          : inc
      )
    );

    setResponders((prev) =>
      prev.map((r) =>
        r.id === responderId
          ? { ...r, status: 'Dispatched', assignedIncidentId: incidentId }
          : r
      )
    );

    addToast({
      title: 'Responder Dispatched',
      message: `${unit.name} assigned to ${incidentId} (ETA ${unit.eta}).`,
      type: 'info',
    });
  };

  const advanceIncidentStatus = async (incidentId, targetStage = null) => {
    if (backendConnected) {
      try {
        const result = await apiRequest(`/api/incidents/${incidentId}/stage`, {
          method: 'PATCH',
          body: JSON.stringify({ stage: targetStage }),
        });
        applyServerState(result.state);
        addToast({
          title:
            result.stage === 'Resolved'
              ? `Incident Resolved: ${incidentId}`
              : `Response Updated: ${incidentId}`,
          message:
            result.stage === 'Resolved'
              ? 'Tourist marked safe and responder unit released in SQLite.'
              : `Incident status advanced to "${result.stage}".`,
          type: result.stage === 'Resolved' ? 'success' : 'info',
        });
        return;
      } catch (err) {
        if (err.message.includes('409')) {
          addToast({
            title: 'No Unit Available',
            message: 'All responder units are currently dispatched.',
            type: 'warning',
          });
          return;
        }
        setBackendConnected(false);
      }
    }

    const inc = incidents.find((i) => i.id === incidentId);
    if (!inc) return;

    const stages = ['Alert Received', 'Team Assigned', 'Responding', 'Resolved'];
    const currentIdx = stages.indexOf(inc.stage);
    const nextStage = targetStage || stages[Math.min(currentIdx + 1, stages.length - 1)];

    if (nextStage === 'Team Assigned' && !inc.assignedResponderId) {
      const availableUnit = responders.find((r) => r.status === 'Available');
      if (availableUnit) {
        assignResponder(incidentId, availableUnit.id);
        return;
      }
      addToast({
        title: 'No Unit Selected',
        message: 'Please select an available responder unit to assign.',
        type: 'warning',
      });
      return;
    }

    setIncidents((prev) =>
      prev.map((i) => (i.id === incidentId ? { ...i, stage: nextStage } : i))
    );

    if (nextStage === 'Resolved') {
      if (inc.assignedResponderId) {
        setResponders((prev) =>
          prev.map((r) =>
            r.id === inc.assignedResponderId
              ? { ...r, status: 'Available', assignedIncidentId: null }
              : r
          )
        );
      }
      setTourists((prev) =>
        prev.map((t) =>
          t.id === inc.touristId
            ? { ...t, status: 'Safe', aiRiskScore: 12, heartRate: 76 }
            : t
        )
      );
      setAlerts((prev) =>
        prev.map((a) =>
          a.touristId === inc.touristId && !a.resolved
            ? { ...a, acknowledged: true, resolved: true }
            : a
        )
      );
      addToast({
        title: `Incident Resolved: ${incidentId}`,
        message: `${inc.touristName} marked safe and responder unit released.`,
        type: 'success',
      });
    } else {
      addToast({
        title: `Response Updated: ${incidentId}`,
        message: `Incident status advanced to "${nextStage}".`,
        type: 'info',
      });
    }
  };

  const resetDemoData = async () => {
    if (backendConnected) {
      try {
        const state = await apiRequest('/api/reset', { method: 'POST' });
        applyServerState(state);
        addToast({
          title: 'SQLite Database Reset',
          message: 'All database tables re-seeded to baseline demo scenario.',
          type: 'info',
        });
        return;
      } catch {
        setBackendConnected(false);
      }
    }

    localStorage.removeItem(STORAGE_KEY);
    setTourists(INITIAL_TOURISTS);
    setAlerts(INITIAL_ALERTS);
    setIncidents(INITIAL_INCIDENTS);
    setResponders(INITIAL_RESPONDERS);
    addToast({
      title: 'Demo Data Restored',
      message: 'All tourists, alerts, responders, and incidents reset to baseline.',
      type: 'info',
    });
  };

  const stats = useMemo(() => {
    const safeCount = tourists.filter((t) => t.status === 'Safe').length;
    const warningCount = tourists.filter((t) => t.status === 'Warning').length;
    const emergencyCount = tourists.filter((t) => t.status === 'Emergency').length;
    const activeAlertsCount = alerts.filter((a) => !a.resolved).length;
    const activeIncidentsCount = incidents.filter((i) => i.stage !== 'Resolved').length;
    const availableRespondersCount = responders.filter(
      (r) => r.status === 'Available'
    ).length;

    return {
      totalMonitored: 1240 + tourists.length,
      trackedProfiles: tourists.length,
      safeCount,
      safeTotal: 1228 + safeCount,
      warningCount,
      emergencyCount,
      activeAlertsCount,
      activeIncidentsCount,
      availableRespondersCount,
      totalResponders: responders.length,
    };
  }, [tourists, alerts, incidents, responders]);

  const value = {
    tourists,
    alerts,
    incidents,
    responders,
    zones,
    pois,
    stats,
    backendConnected,
    activePage,
    setActivePage: navigateTo,
    selectedTouristId,
    setSelectedTouristId,
    liveMonitoring,
    setLiveMonitoring,
    lastSyncTime,
    toasts,
    addToast,
    dismissToast,
    updateTouristStatus,
    addTourist,
    triggerAIScenario,
    acknowledgeAlert,
    resolveAlert,
    escalateAlertToSOS,
    triggerSOS,
    assignResponder,
    advanceIncidentStatus,
    resetDemoData,
  };

  return <SystemContext.Provider value={value}>{children}</SystemContext.Provider>;
}
