// src/utils/ethiopianTimeHelper.js

/**
 * Converts a standard date string or ISO timestamp into both
 * International (EAT) and Traditional Ethiopian Local Time (የኢትዮጵያ ሰዓት).
 * 
 * Example output: "03:00 PM (9:00 ከሰዓት)"
 */
export const formatBilingualTime = (dateInput) => {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return '';

  // 1. Get standard hours & minutes (0 to 23) in East Africa Time
  // Ethiopia is UTC+3 (no daylight saving time)
  const utcHours = d.getUTCHours();
  const utcMinutes = d.getUTCMinutes();
  
  // Convert UTC to East Africa Time (UTC + 3)
  const eatHours24 = (utcHours + 3) % 24;
  const minutesFormatted = String(utcMinutes).padStart(2, '0');

  // 2. Standard 12-hour format (e.g. 03:00 PM)
  const period = eatHours24 >= 12 ? 'PM' : 'AM';
  const internationalHour = eatHours24 % 12 === 0 ? 12 : eatHours24 % 12;
  const internationalTime = `${String(internationalHour).padStart(2, '0')}:${minutesFormatted} ${period}`;

  // 3. Traditional Ethiopian Local Time calculation (Day starts at 6:00 AM)
  // 6:00 AM EAT = 12:00 / 0:00 Ethiopian time
  let ethHour = (eatHours24 - 6 + 24) % 24;
  let ethPeriodAmharic = 'ቀን';

  if (eatHours24 >= 6 && eatHours24 < 12) {
    ethPeriodAmharic = 'ጧት'; // Morning
  } else if (eatHours24 >= 12 && eatHours24 < 18) {
    ethPeriodAmharic = 'ከሰዓት'; // Afternoon
  } else if (eatHours24 >= 18 && eatHours24 < 23) {
    ethPeriodAmharic = 'ምሽት'; // Evening
  } else {
    ethPeriodAmharic = 'ሌሊት'; // Night
  }

  const ethHour12 = ethHour % 12 === 0 ? 12 : ethHour % 12;
  const ethiopianLocalTime = `${ethHour12}:${minutesFormatted} ${ethPeriodAmharic}`;

  // Returns combined format: e.g. "03:00 PM (9:00 ከሰዓት)"
  return `${internationalTime} (${ethiopianLocalTime})`;
};

/**
 * Returns just the clean date: e.g. "Sat, Nov 14, 2026"
 */
export const formatCleanDate = (dateInput) => {
  if (!dateInput) return 'Date to be Announced';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return 'Date to be Announced';

  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};