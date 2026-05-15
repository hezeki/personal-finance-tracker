import { addDays, format, addMonths, startOfMonth } from "date-fns";

export type PlainExpense = {
  id: number;
  specification: string;
  date: Date;
  amount: number;
  notes: string | null;
  expenseCategoryId: number;
  recurringChargeId: number | null;
  expenseCategory: { id: number; name: string };
};

export type ExpenseBucket = {
  key: string;
  label: string;
  dateRange: string;
  bucketStart: Date;
  bucketEnd: Date;
  expenses: PlainExpense[];
  total: number;
};

// Returns all time buckets for the period (including empty ones for WEEKS/MONTHS).
// For DAYS, only buckets that contain at least one expense are included.
export function groupExpenses(
  expenses: PlainExpense[],
  periodStart: Date,
  periodEnd: Date,
  granularity: "DAYS" | "WEEKS" | "MONTHS"
): ExpenseBucket[] {
  if (granularity === "WEEKS") {
    return buildWeekBuckets(expenses, periodStart, periodEnd);
  }
  if (granularity === "MONTHS") {
    return buildMonthBuckets(expenses, periodStart, periodEnd);
  }
  return buildDayBuckets(expenses);
}

function buildWeekBuckets(
  expenses: PlainExpense[],
  periodStart: Date,
  periodEnd: Date
): ExpenseBucket[] {
  const buckets: ExpenseBucket[] = [];
  let weekStart = new Date(periodStart);
  let weekNum = 1;

  while (weekStart <= periodEnd) {
    const weekEnd = addDays(weekStart, 6);
    const effectiveEnd = weekEnd > periodEnd ? periodEnd : weekEnd;
    const key = String(weekNum).padStart(4, "0");

    const matched = expenses.filter(
      (e) => e.date >= weekStart && e.date <= weekEnd
    );

    buckets.push({
      key,
      label: `Week ${weekNum}`,
      dateRange: `${format(weekStart, "MMM d")} – ${format(effectiveEnd, "MMM d, yyyy")}`,
      bucketStart: new Date(weekStart),
      bucketEnd: weekEnd,
      expenses: matched,
      total: matched.reduce((s, e) => s + e.amount, 0),
    });

    weekStart = addDays(weekStart, 7);
    weekNum++;
  }

  return buckets;
}

function buildMonthBuckets(
  expenses: PlainExpense[],
  periodStart: Date,
  periodEnd: Date
): ExpenseBucket[] {
  const buckets: ExpenseBucket[] = [];
  let monthStart = startOfMonth(periodStart);

  while (monthStart <= periodEnd) {
    const monthEnd = addDays(addMonths(monthStart, 1), -1);
    const effectiveEnd = monthEnd > periodEnd ? periodEnd : monthEnd;
    const key = format(monthStart, "yyyy-MM");

    const matched = expenses.filter(
      (e) => e.date >= monthStart && e.date <= monthEnd
    );

    buckets.push({
      key,
      label: format(monthStart, "MMMM yyyy"),
      dateRange: `${format(monthStart, "MMM d")} – ${format(effectiveEnd, "MMM d, yyyy")}`,
      bucketStart: new Date(monthStart),
      bucketEnd: monthEnd,
      expenses: matched,
      total: matched.reduce((s, e) => s + e.amount, 0),
    });

    monthStart = addMonths(monthStart, 1);
  }

  return buckets;
}

function buildDayBuckets(expenses: PlainExpense[]): ExpenseBucket[] {
  const map = new Map<string, ExpenseBucket>();

  for (const expense of expenses) {
    const key = format(expense.date, "yyyy-MM-dd");
    if (!map.has(key)) {
      map.set(key, {
        key,
        label: format(expense.date, "EEEE"),
        dateRange: format(expense.date, "MMMM d, yyyy"),
        bucketStart: expense.date,
        bucketEnd: expense.date,
        expenses: [],
        total: 0,
      });
    }
    const bucket = map.get(key)!;
    bucket.expenses.push(expense);
    bucket.total += expense.amount;
  }

  return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
}
