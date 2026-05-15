export type PlainFundCategory = {
  id: number;
  name: string;
  startingBalance: number;
  weeklyReplenishment: number | null;
  isNetFunds: boolean;
};

export type FundBalance = {
  id: number;
  name: string;
  isNetFunds: boolean;
  remaining: number;
};

export function calcFundBalances(
  funds: PlainFundCategory[],
  bucketIndex: number,
  cumulativeExpenses: number
): FundBalance[] {
  return funds.map((fund) => {
    const replenishment =
      fund.weeklyReplenishment != null
        ? (bucketIndex + 1) * fund.weeklyReplenishment
        : 0;
    return {
      id: fund.id,
      name: fund.name,
      isNetFunds: fund.isNetFunds,
      remaining: fund.startingBalance + replenishment - cumulativeExpenses,
    };
  });
}
