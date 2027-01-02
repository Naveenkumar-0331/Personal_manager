import { format, addDays } from 'date-fns';
import { apiRequest } from '../services/api';
import { todayISO } from './date';

export type EventType = 'REMINDER' | 'EXAM' | 'FUNCTION' | 'DEADLINE' | 'BIRTHDAY';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  type: EventType;
  notes?: string;
  repeatsYearly: boolean;
}

export const eventTypes: Record<EventType, string> = {
  REMINDER: 'Reminder',
  EXAM: 'Exam',
  FUNCTION: 'Function',
  DEADLINE: 'Due date',
  BIRTHDAY: 'Birthday',
};

export const eventsApi = {
  list: () => apiRequest<CalendarEvent[]>('/events'),
  create: (data: Omit<CalendarEvent, 'id'>) =>
    apiRequest<CalendarEvent>('/events', { method: 'POST', body: JSON.stringify(data) }),
  remove: (id: string) => apiRequest<void>(`/events/${id}`, { method: 'DELETE' }),
};

/** Does the event fall on this day (yyyy-MM-dd)? Yearly ones come back every year. */
export const occursOn = (e: CalendarEvent, day: string) =>
  e.repeatsYearly ? day >= e.date && e.date.slice(5) === day.slice(5) : e.date === day;

/** Events in the next `days` days, soonest first, each with the day it falls on. */
export const upcoming = (events: CalendarEvent[], days: number) => {
  const start = new Date(`${todayISO()}T12:00:00`);
  const result: (CalendarEvent & { on: string })[] = [];
  for (let i = 0; i <= days; i++) {
    const day = format(addDays(start, i), 'yyyy-MM-dd');
    events.filter((e) => occursOn(e, day)).forEach((e) => result.push({ ...e, on: day }));
  }
  return result;
};

/** A calendar file, so the phone's own calendar can ring an alarm a day before. */
export const downloadPhoneReminder = (e: CalendarEvent) => {
  const day = e.date.replace(/-/g, '');
  const escape = (s: string) => s.replace(/([\\,;])/g, '\\$1').replace(/\n/g, '\\n');
  const start = e.time
    ? `DTSTART:${day}T${e.time.replace(/:/g, '').padEnd(6, '0')}`
    : `DTSTART;VALUE=DATE:${day}`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//LifeOS//EN',
    'BEGIN:VEVENT',
    `UID:${e.id}@lifeos`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    start,
    `SUMMARY:${escape(e.title)}`,
    ...(e.notes ? [`DESCRIPTION:${escape(e.notes)}`] : []),
    ...(e.repeatsYearly ? ['RRULE:FREQ=YEARLY'] : []),
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escape(e.title)}`,
    'TRIGGER:-P1D',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'reminder.ics';
  link.click();
  URL.revokeObjectURL(url);
};
