import { addDays, format } from 'date-fns';
import { Priority, RecurrenceRule } from '../types';

export interface ParsedTaskInput {
  title: string;
  dueDate?: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  priority: Priority;
  areaHint?: string;
  recurrence?: RecurrenceRule;
}

export function parseNaturalLanguageTask(input: string): ParsedTaskInput {
  let text = input.trim();
  let dueDate: string | undefined = undefined;
  let dueTime: string | undefined = undefined;
  let priority: Priority = 'medium';
  let areaHint: string | undefined = undefined;
  let recurrence: RecurrenceRule | undefined = undefined;

  // Extract #area tags (e.g. #academics, #gym, #nutrition)
  const tagMatch = text.match(/#([a-z0-9_-]+)/i);
  if (tagMatch) {
    areaHint = tagMatch[1].toLowerCase();
    text = text.replace(tagMatch[0], '').trim();
  }

  // Extract recurrence patterns
  if (/\b(every\s+weekday|weekdays)\b/i.test(text)) {
    recurrence = { type: 'weekdays' };
    text = text.replace(/\b(every\s+weekday|weekdays)\b/gi, '').trim();
  } else if (/\b(every\s+day|daily)\b/i.test(text)) {
    recurrence = { type: 'daily' };
    text = text.replace(/\b(every\s+day|daily)\b/gi, '').trim();
  } else if (/\b(every\s+week|weekly)\b/i.test(text)) {
    recurrence = { type: 'weekly' };
    text = text.replace(/\b(every\s+week|weekly)\b/gi, '').trim();
  } else if (/\b(every\s+month|monthly)\b/i.test(text)) {
    recurrence = { type: 'monthly' };
    text = text.replace(/\b(every\s+month|monthly)\b/gi, '').trim();
  }

  // Check priority keywords
  if (/\b(urgent|p1|high priority|important)\b/i.test(text) || /!high\b/i.test(text)) {
    priority = 'high';
    text = text.replace(/\b(urgent|p1|high priority|important)\b/gi, '').replace(/!high\b/gi, '').trim();
  } else if (/\b(low priority|p3|someday|minor)\b/i.test(text) || /!low\b/i.test(text)) {
    priority = 'low';
    text = text.replace(/\b(low priority|p3|someday|minor)\b/gi, '').replace(/!low\b/gi, '').trim();
  }

  const today = new Date();

  // Check date keywords
  if (/\btomorrow\b/i.test(text)) {
    dueDate = format(addDays(today, 1), 'yyyy-MM-dd');
    text = text.replace(/\btomorrow\b/gi, '').trim();
  } else if (/\btoday\b/i.test(text)) {
    dueDate = format(today, 'yyyy-MM-dd');
    text = text.replace(/\btoday\b/gi, '').trim();
  } else if (/\bnext week\b/i.test(text)) {
    dueDate = format(addDays(today, 7), 'yyyy-MM-dd');
    text = text.replace(/\bnext week\b/gi, '').trim();
  } else {
    // Check day of week (e.g. on Monday / Friday)
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    for (let i = 0; i < days.length; i++) {
      const regex = new RegExp(`\\b(on |this |next )?${days[i]}\\b`, 'i');
      if (regex.test(text)) {
        let diff = (i - today.getDay() + 7) % 7;
        if (diff === 0) diff = 7;
        dueDate = format(addDays(today, diff), 'yyyy-MM-dd');
        text = text.replace(regex, '').trim();
        break;
      }
    }
  }

  // Require an explicit time cue ("at 6", "6pm", "6:30am", "18:30") so plain numbers like "Read 20 pages" stay in the title.
  const timeRegex = /\b(?:at\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?|(\d{1,2}):(\d{2})\s*(am|pm)?|(\d{1,2})\s*(am|pm))\b/i;
  const match = text.match(timeRegex);
  if (match) {
    const rawHour = match[1] ?? match[4] ?? match[7];
    const rawMin = match[2] ?? match[5];
    const rawAmpm = match[3] ?? match[6] ?? match[8];
    let hour = parseInt(rawHour, 10);
    const minute = rawMin ? parseInt(rawMin, 10) : 0;
    const ampm = rawAmpm ? rawAmpm.toLowerCase() : null;

    if (ampm === 'pm' && hour < 12) hour += 12;
    if (ampm === 'am' && hour === 12) hour = 0;

    if (hour >= 0 && hour < 24 && minute >= 0 && minute < 60) {
      dueTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
      text = text.replace(match[0], '').trim();
    }
  }

  // Clean trailing prepositions or extra whitespace
  text = text.replace(/\s{2,}/g, ' ').replace(/\s+(at|by|on)\s*$/i, '').trim();

  return {
    title: text || input.trim(),
    dueDate,
    dueTime,
    priority,
    areaHint,
    recurrence,
  };
}
