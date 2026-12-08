import { readFile, rename, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const hoursFile = fileURLToPath(new URL('../src/data/pharmacy-hours.json', import.meta.url));
const overridesFile = fileURLToPath(new URL('../src/data/holiday-overrides.json', import.meta.url));
const apiKey = process.env.VITE_GOOGLE_PLACES_API_KEY;

if (!apiKey) {
  throw new Error('Missing VITE_GOOGLE_PLACES_API_KEY repository secret.');
}

function getDateKey(date) {
  return `${date.year}-${date.month}-${date.day}`;
}

function formatTime(hour, minute) {
  const formattedHour = hour % 12 || 12;
  const period = hour < 12 ? 'AM' : 'PM';
  return `${formattedHour}:${String(minute).padStart(2, '0')} ${period}`;
}

function formatPeriod(period) {
  if (!period.close) {
    return 'Open 24 hours';
  }

  return `${formatTime(period.open.hour, period.open.minute)} - ${formatTime(period.close.hour, period.close.minute)}`;
}

function formatWeekdayDescriptions(openingHours, locationId) {
  const descriptions = openingHours.weekdayDescriptions;
  if (!Array.isArray(descriptions) || descriptions.length !== 7) {
    throw new Error(`Google returned incomplete weekly hours for ${locationId}.`);
  }

  return descriptions.map((description) => {
    const separator = description.indexOf(':');
    if (separator <= 0) {
      throw new Error(`Google returned an invalid weekday description for ${locationId}.`);
    }

    return {
      day: description.slice(0, separator).trim(),
      hours: description.slice(separator + 1).trim(),
    };
  });
}

function formatDateLabel(date) {
  return new Intl.DateTimeFormat('en-CA', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(date.year, date.month - 1, date.day)));
}

function formatSpecialHours(openingHours) {
  const periods = openingHours.periods ?? [];

  return (openingHours.specialDays ?? []).map(({ date }) => {
    const dateKey = getDateKey(date);
    const matchingPeriods = periods.filter((period) => {
      const periodDate = period.open.date ?? period.close?.date;
      return periodDate && getDateKey(periodDate) === dateKey;
    });
    return {
      holiday: 'Special hours',
      date: formatDateLabel(date),
      hours: matchingPeriods.length
        ? matchingPeriods.map(formatPeriod).join(', ')
        : 'Closed',
      dateKey,
      utc: toUtcMilliseconds(date),
    };
  });
}

const OVERRIDE_WINDOW_DAYS = 7;

function parseMonthDay(value) {
  const [month, day] = String(value).split('-').map(Number);
  if (!month || !day || month > 12 || day > 31) {
    throw new Error(`Invalid holiday override "${value}" (expected MM-DD).`);
  }
  return { month, day };
}

function toUtcMilliseconds({ year, month, day }) {
  return Date.UTC(year, month - 1, day);
}

function resolveNextOccurrence(monthDay) {
  const now = new Date();
  const startOfTodayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const earliestUtc = startOfTodayUtc + OVERRIDE_WINDOW_DAYS * 86_400_000;

  for (let offset = 0; offset < 8; offset++) {
    const year = now.getUTCFullYear() + offset;
    const date = { year, month: monthDay.month, day: monthDay.day };
    const utc = toUtcMilliseconds(date);
    const rolled = new Date(utc);
    if (rolled.getUTCMonth() + 1 !== monthDay.month || rolled.getUTCDate() !== monthDay.day) {
      continue;
    }
    if (utc >= earliestUtc) {
      return date;
    }
  }
  return null;
}

function buildSpecialHours(openingHours, locationId, overrides) {
  const merged = new Map();
  for (const entry of formatSpecialHours(openingHours)) {
    merged.set(entry.dateKey, entry);
  }

  const googleDateKeys = new Set((openingHours.specialDays ?? []).map(({ date }) => getDateKey(date)));

  for (const entry of [...(overrides.all ?? []), ...(overrides[locationId] ?? [])]) {
    const date = resolveNextOccurrence(parseMonthDay(entry.date));
    if (!date) {
      console.warn(`Skipping holiday override ${entry.date} for ${locationId}: no occurrence outside Google's ${OVERRIDE_WINDOW_DAYS}-day window.`);
      continue;
    }
    const dateKey = getDateKey(date);
    if (googleDateKeys.has(dateKey)) {
      continue;
    }
    merged.set(dateKey, {
      holiday: entry.holiday ?? 'Special hours',
      date: formatDateLabel(date),
      hours: entry.hours ?? 'Closed',
      utc: toUtcMilliseconds(date),
    });
  }

  return [...merged.values()]
    .sort((a, b) => a.utc - b.utc)
    .map(({ utc, dateKey, ...entry }) => entry);
}

const previousSnapshot = JSON.parse(await readFile(hoursFile, 'utf8'));
let overridesConfig = { all: [] };
try {
  overridesConfig = JSON.parse(await readFile(overridesFile, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') {
    throw error;
  }
}
const updatedLocations = {};

for (const [locationId, location] of Object.entries(previousSnapshot.locations)) {
  const response = await fetch(`https://places.googleapis.com/v1/places/${location.placeId}`, {
    headers: {
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'currentOpeningHours',
    },
    signal: AbortSignal.timeout(30_000),
  });

  if (!response.ok) {
    throw new Error(`Places API request failed for ${locationId} (${response.status}): ${await response.text()}`);
  }

  const place = await response.json();
  if (!place.currentOpeningHours) {
    throw new Error(`Google returned no current opening hours for ${locationId}.`);
  }

  updatedLocations[locationId] = {
    placeId: location.placeId,
    weeklyHours: formatWeekdayDescriptions(place.currentOpeningHours, locationId),
    specialHours: buildSpecialHours(place.currentOpeningHours, locationId, overridesConfig),
  };
}

const updatedSnapshot = {
  source: 'google',
  locations: updatedLocations,
};
const serializedSnapshot = `${JSON.stringify(updatedSnapshot, null, 2)}\n`;
const currentSnapshot = await readFile(hoursFile, 'utf8');

if (currentSnapshot === serializedSnapshot) {
  console.log('Pharmacy hours have not changed.');
} else {
  const temporaryFile = `${hoursFile}.tmp`;
  await writeFile(temporaryFile, serializedSnapshot);
  await rename(temporaryFile, hoursFile);
  console.log('Updated saved pharmacy hours from Google Places.');
}
