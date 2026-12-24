import {
  DebtTransaction,
  Expense,
  Group,
  MemberBalance,
  SettlementRecord,
} from '../types';

const EPSILON = 1; // 1 VND tolerance for rounding

export function calculateMemberBalances(
  group: Group,
  expenses: Expense[],
  settlements: SettlementRecord[] = []
): MemberBalance[] {
  const paidMap = new Map<string, number>();
  const owedMap = new Map<string, number>();

  for (const member of group.members) {
    paidMap.set(member.id, 0);
    owedMap.set(member.id, 0);
  }

  for (const expense of expenses) {
    if (expense.groupId !== group.id) continue;

    paidMap.set(
      expense.paidBy,
      (paidMap.get(expense.paidBy) ?? 0) + expense.amount
    );

    for (const split of expense.splits) {
      owedMap.set(
        split.memberId,
        (owedMap.get(split.memberId) ?? 0) + split.amount
      );
    }
  }

  for (const settlement of settlements) {
    if (settlement.groupId !== group.id) continue;
    paidMap.set(
      settlement.fromMemberId,
      (paidMap.get(settlement.fromMemberId) ?? 0) + settlement.amount
    );
    owedMap.set(
      settlement.toMemberId,
      (owedMap.get(settlement.toMemberId) ?? 0) + settlement.amount
    );
  }

  return group.members.map((member) => {
    const paid = Math.round(paidMap.get(member.id) ?? 0);
    const owed = Math.round(owedMap.get(member.id) ?? 0);
    return {
      member,
      paid,
      owed,
      net: paid - owed,
    };
  });
}

/**
 * Min-Cash-Flow greedy algorithm to minimize total number of bank transfers.
 */
export function optimizeDebts(balances: MemberBalance[]): DebtTransaction[] {
  const debtors = balances
    .filter((b) => b.net < -EPSILON)
    .map((b) => ({ member: b.member, amount: Math.abs(b.net) }))
    .sort((a, b) => b.amount - a.amount);

  const creditors = balances
    .filter((b) => b.net > EPSILON)
    .map((b) => ({ member: b.member, amount: b.net }))
    .sort((a, b) => b.amount - a.amount);

  const transactions: DebtTransaction[] = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const transferAmount = Math.min(debtor.amount, creditor.amount);

    if (transferAmount > EPSILON) {
      transactions.push({
        from: debtor.member,
        to: creditor.member,
        amount: Math.round(transferAmount),
      });
    }

    debtor.amount -= transferAmount;
    creditor.amount -= transferAmount;

    if (debtor.amount <= EPSILON) i++;
    if (creditor.amount <= EPSILON) j++;
  }

  return transactions;
}
