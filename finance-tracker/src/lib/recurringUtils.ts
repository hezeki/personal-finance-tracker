export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function getDueDates(
  type: string,
  day: number,
  start: Date,
  end: Date
): Date[] {
  const dates: Date[] = [];

  if (type === "MONTHLY") {
    let year = start.getUTCFullYear();
    let month = start.getUTCMonth();

    while (true) {
      const d = new Date(Date.UTC(year, month, day));
      if (d.getUTCDate() === day && d >= start && d <= end) {
        dates.push(d);
      }
      month++;
      if (month > 11) {
        month = 0;
        year++;
      }
      if (new Date(Date.UTC(year, month, 1)) > end) break;
    }
  } else {
    // WEEKLY: 0=Sun … 6=Sat
    const cursor = new Date(
      Date.UTC(
        start.getUTCFullYear(),
        start.getUTCMonth(),
        start.getUTCDate()
      )
    );
    while (cursor.getUTCDay() !== day) {
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    while (cursor <= end) {
      dates.push(new Date(cursor));
      cursor.setUTCDate(cursor.getUTCDate() + 7);
    }
  }

  return dates;
}
