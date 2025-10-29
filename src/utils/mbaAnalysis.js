import { apriori } from './apriori';

// Descriptive MBA: top 7 itemsets
export function descriptiveMBA(transactions, minSupport = 0.3) {
  const frequentSets = apriori(transactions, minSupport);
  return frequentSets.slice(0, 7);
}

// Predictive MBA: trending items based on recent vs past split
export function predictiveMBA(transactions, dates) {
  if (!dates) return [];

  const total = transactions.length;
  const splitIdx = Math.floor(total * 0.7);
  const oldTrans = transactions.slice(0, splitIdx);
  const recentTrans = transactions.slice(splitIdx);

  const oldCount = {};
  oldTrans.forEach(tran => tran.forEach(item => oldCount[item] = (oldCount[item] || 0) + 1));

  const recentCount = {};
  recentTrans.forEach(tran => tran.forEach(item => recentCount[item] = (recentCount[item] || 0) + 1));

  const trending = [];
  for (let item in recentCount) {
    const oldFreq = oldCount[item] || 0;
    const recentFreq = recentCount[item];
    const conf = recentFreq / (oldFreq + 1); // +1 to avoid division by 0
    trending.push({ item, confidence: conf });
  }

  trending.sort((a, b) => b.confidence - a.confidence);
  return trending.slice(0, 7);
}

// Differential MBA: itemset support per segment (e.g., Country)
export function differentialMBA(transactions, segmentArray, minSupport = 0.2) {
  const segments = [...new Set(segmentArray)];
  const result = [];
  segments.forEach(seg => {
    const segTrans = transactions.filter((_, idx) => segmentArray[idx] === seg);
    const freq = apriori(segTrans, minSupport);
    result.push({ segment: seg, topItemsets: freq.slice(0,7) });
  });
  return result;
}
