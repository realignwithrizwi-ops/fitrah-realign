/**
 * Generates and downloads a client-side .ics calendar file for tomorrow's check-in.
 * Runs entirely in the browser — sends nothing to any server.
 */

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatLocalIcsDate(d: Date): string {
  return (
    `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}` +
    `T${pad2(d.getHours())}${pad2(d.getMinutes())}00`
  );
}

function formatUtcStamp(d: Date): string {
  return (
    `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}` +
    `T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`
  );
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

export function buildTomorrowCheckinIcs(timeHHMM: string, appUrl: string): string {
  const [rawH, rawM] = timeHHMM.split(":");
  const hours = Number.isFinite(Number(rawH)) ? Math.min(23, Math.max(0, Number(rawH))) : 20;
  const minutes = Number.isFinite(Number(rawM)) ? Math.min(59, Math.max(0, Number(rawM))) : 0;

  const now = new Date();
  const start = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    hours,
    minutes,
    0,
    0,
  );
  const end = new Date(start.getTime() + 15 * 60 * 1000);

  const summary = "Check in with your flower 🌱";
  const description = `Open Fitrah Realign to see how your shift went.\n${appUrl}`;
  const uid = `fitrah-realign-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@fitrah-realign.local`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Fitrah Realign//Heart Garden//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${formatUtcStamp(now)}`,
    `DTSTART:${formatLocalIcsDate(start)}`,
    `DTEND:${formatLocalIcsDate(end)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `URL:${appUrl}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(summary)}`,
    "TRIGGER:PT0S",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n") + "\r\n";
}

export function downloadTomorrowCheckinIcs(timeHHMM: string): void {
  const basePath = import.meta.env.BASE_URL || "/";
  const appUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${basePath}`
      : "";

  const icsContent = buildTomorrowCheckinIcs(timeHHMM, appUrl);
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "fitrah-realign-checkin.ics";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildGoogleCalendarUrl(timeHHMM: string): string {
  const [rawH, rawM] = timeHHMM.split(":");
  const hours = Number.isFinite(Number(rawH)) ? Math.min(23, Math.max(0, Number(rawH))) : 20;
  const minutes = Number.isFinite(Number(rawM)) ? Math.min(59, Math.max(0, Number(rawM))) : 0;

  const now = new Date();
  const start = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    hours,
    minutes,
    0,
    0,
  );
  const end = new Date(start.getTime() + 15 * 60 * 1000);

  const basePath = import.meta.env.BASE_URL || "/";
  const appUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${basePath}`
      : "";

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: "Check in with your flower 🌱",
    dates: `${formatLocalIcsDate(start)}/${formatLocalIcsDate(end)}`,
    details: `Open Fitrah Realign to see how your shift went.\n${appUrl}`,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
