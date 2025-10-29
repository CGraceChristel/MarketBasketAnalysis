export function apriori(transactions, minSupport = 0.2, maxItemsetSize = 3) {
  const totalTrans = transactions.length;
  const result = [];

  if (totalTrans === 0) return result;

  const cleanTransactions = transactions.map(tran => tran.filter(Boolean));

  const itemCounts = {};
  cleanTransactions.forEach(tran => {
    tran.forEach(item => {
      itemCounts[item] = (itemCounts[item] || 0) + 1;
    });
  });

  let frequentSets = [];
  for (let item in itemCounts) {
    const support = itemCounts[item] / totalTrans;
    if (support >= minSupport) {
      frequentSets.push([item]);
      result.push({ items: [item], support });
    }
  }

  let k = 2;
  let prevFrequent = frequentSets;

  while (prevFrequent.length > 0 && k <= maxItemsetSize) {
    const candidates = {};

    cleanTransactions.forEach(tran => {
      prevFrequent.forEach(fset => {
        const remaining = tran.filter(i => !fset.includes(i));
        remaining.forEach(r => {
          const newSet = [...fset, r].sort(); 
          const key = newSet.join('|');
          candidates[key] = (candidates[key] || 0) + 1;
        });
      });
    });

    const newFrequent = [];
    for (let key in candidates) {
      const support = candidates[key] / totalTrans;
      if (support >= minSupport) {
        const items = key.split('|');
        if (!result.find(r => r.items.join('|') === key)) {
          result.push({ items, support });
          newFrequent.push(items);
        }
      }
    }

    prevFrequent = newFrequent;
    k++;
  }
  result.sort((a, b) => b.support - a.support);

  return result;
}
