import type { Event } from '@prisma/client';

function formatIcsDate(date: Date, allDay: boolean): string {
  const iso = date.toISOString();
  if (allDay) {
    return iso.slice(0, 10).replace(/-/g, '');
  }
  return iso.replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function generateEventsIcs(events: Event[], siteUrl: string): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//GLPS Urdu Azad Nagara//School Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:GLPS (URDU) - AZAD NAGARA W.NO 6 Events',
  ];

  for (const ev of events) {
    const dtStart = formatIcsDate(ev.startDate, ev.allDay);
    const endBase = ev.endDate ?? ev.startDate;
    const dtEnd = ev.allDay
      ? formatIcsDate(new Date(endBase.getTime() + 86400000), true)
      : formatIcsDate(endBase, false);

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:event-${ev.id}@glps-azad-nagara`);
    lines.push(`DTSTAMP:${formatIcsDate(ev.updatedAt, false)}`);
    if (ev.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${dtStart}`);
      lines.push(`DTEND;VALUE=DATE:${dtEnd}`);
    } else {
      lines.push(`DTSTART:${dtStart}`);
      lines.push(`DTEND:${dtEnd}`);
    }
    lines.push(`SUMMARY:${escapeIcsText(ev.titleEn)}`);
    lines.push(`DESCRIPTION:${escapeIcsText(ev.descriptionEn)}`);
    if (ev.locationEn) {
      lines.push(`LOCATION:${escapeIcsText(ev.locationEn)}`);
    }
    lines.push(`URL:${siteUrl}/events`);
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
