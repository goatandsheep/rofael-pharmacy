import { readFile, rename, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const hoursFile = fileURLToPath(new URL('../src/data/pharmacy-hours.json', import.meta.url));
const apiKey = process.env.VITE_GOOGLE_PLACES_API_KEY;

if (!apiKey) {
  throw new Error('Missing VITE_GOOGLE_PLACES_API_KEY repository secret.');
}

function getDateKey(date) {
  return `${date.year}-${date.month}-${date.day}`;
}

function getMonthOffsetDate(date, monthOffset) {
  const targetMonth = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + monthOffset, 1));
  const lastDayOfTargetMonth = new Date(Date.UTC(
    targetMonth.getUTCFullYear(),
    targetMonth.getUTCMonth() + 1,
    0,
  )).getUTCDate();

  return new Date(Date.UTC(
    targetMonth.getUTCFullYear(),
    targetMonth.getUTCMonth(),
    Math.min(date.getUTCDate(), lastDayOfTargetMonth),
  ));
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

function formatSpecialHours(openingHours) {
  const periods = openingHours.periods ?? [];
  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const firstDate = getMonthOffsetDate(today, -1).getTime();
  const lastDate = getMonthOffsetDate(today, 1).getTime();

  return (openingHours.specialDays ?? [])
    .filter(({ date }) => {
      const timestamp = Date.UTC(date.year, date.month - 1, date.day);
      return timestamp >= firstDate && timestamp <= lastDate;
    })
    .map(({ date }) => {
      const dateKey = getDateKey(date);
      const matchingPeriods = periods.filter((period) => {
        const periodDate = period.open.date ?? period.close?.date;
        return periodDate && getDateKey(periodDate) === dateKey;
      });
      const dateLabel = new Intl.DateTimeFormat('en-CA', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(Date.UTC(date.year, date.month - 1, date.day)));

      return {
        holiday: 'Special hours',
        date: dateLabel,
        hours: matchingPeriods.length
          ? matchingPeriods.map(formatPeriod).join(', ')
          : 'Closed',
      };
    });
}

const previousSnapshot = JSON.parse(await readFile(hoursFile, 'utf8'));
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
    specialHours: formatSpecialHours(place.currentOpeningHours),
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
