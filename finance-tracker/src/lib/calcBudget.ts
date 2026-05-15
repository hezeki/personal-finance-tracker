export type ActiveBudgetCat = {
  id: number;
  name: string;
  allocation: number;
  timeframe: "WEEKLY" | "MONTHLY";
  linkedCategoryIds: Set<number>;
};

export type BudgetResult = {
  id: number;
  name: string;
  allocation: number;
  spent: number;
  // positive = under budget (surplus), negative = over budget (overage)
  surplus: number;
};

export function calcBudgetForBucket(
  expenses: { expenseCategoryId: number; amount: number }[],
  activeBudgetCats: ActiveBudgetCat[]
): BudgetResult[] {
  return activeBudgetCats.map((bc) => {
    const spent = expenses
      .filter((e) => bc.linkedCategoryIds.has(e.expenseCategoryId))
      .reduce((s, e) => s + e.amount, 0);
    return {
      id: bc.id,
      name: bc.name,
      allocation: bc.allocation,
      spent,
      surplus: bc.allocation - spent,
    };
  });
}
