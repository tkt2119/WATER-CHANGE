export function hoursToMs(hours) {
  return Number(hours) * 60 * 60 * 1000;
}

export function formatCountdown(ms) {
  if (ms <= 0) return "due now";

  const totalMinutes = Math.ceil(ms / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export const HEALTH_STAGES = [
  {
    index: 0,
    key: "thriving",
    label: "Thriving",
    warning: "Bright, nourished, and responsive."
  },
  {
    index: 1,
    key: "late",
    label: "Slightly late",
    warning: "Guardian is getting restless."
  },
  {
    index: 2,
    key: "unwell",
    label: "Unwell",
    warning: "The fish looks unwell."
  },
  {
    index: 3,
    key: "critical",
    label: "Critical",
    warning: "THE FISH IS DYING."
  },
  {
    index: 4,
    key: "dead",
    label: "Dead",
    warning: "THE FISH DIED."
  }
];

export function getOverdueRatio(med, now = Date.now()) {
  const nextDoseAt = med?.nextDoseAt || now;
  const intervalMs = Math.max(hoursToMs(med?.intervalHours || 1), 1);
  return Math.max(0, now - nextDoseAt) / intervalMs;
}

export function getHealthState(med, now = Date.now()) {
  const overdueRatio = getOverdueRatio(med, now);

  let stage = HEALTH_STAGES[0];
  if (overdueRatio >= 3) stage = HEALTH_STAGES[4];
  else if (overdueRatio >= 2) stage = HEALTH_STAGES[3];
  else if (overdueRatio >= 1) stage = HEALTH_STAGES[2];
  else if (overdueRatio > 0) stage = HEALTH_STAGES[1];

  return {
    ...stage,
    overdueRatio,
    dead: stage.key === "dead"
  };
}

export function getDoseStatus(med, now = Date.now()) {
  const nextDoseAt = med.nextDoseAt || now;
  const msUntil = nextDoseAt - now;
  const isDue = msUntil <= 0;
  const health = getHealthState(med, now);

  return {
    isDue,
    msUntil,
    health,
    label: isDue ? "Hungry now" : `Hungry in ${formatCountdown(msUntil)}`,
    nextDoseTime: new Date(nextDoseAt).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit"
    })
  };
}
