/**
 * Weighted Product (WP) Service
 * 
 * Steps:
 * 1. Normalize the criteria weights so they sum to 1:
 *    - w_j = w_j / sum(w_k)
 * 2. Calculate the S vector (value S_i) for each alternative:
 *    - S_i = product(x_ij ^ w_j)  (w_j is positive for benefit, negative for cost)
 * 3. Calculate the V vector (relative preference value V_i):
 *    - V_i = S_i / sum(S_k)
 */

export const calculateWP = (alternatives, criteria) => {
  if (!alternatives || alternatives.length === 0 || !criteria || criteria.length === 0) {
    return [];
  }

  // 1. Calculate sum of weights to normalize them
  const totalWeight = criteria.reduce((sum, c) => sum + c.weight, 0);

  // Normalize weights and map by code
  const normalizedWeights = {};
  criteria.forEach(c => {
    normalizedWeights[c.code] = {
      type: c.type,
      weight: totalWeight !== 0 ? c.weight / totalWeight : 0
    };
  });

  // 2. Calculate S value for each alternative
  const alternativesWithS = alternatives.map(alt => {
    let s = 1;
    
    criteria.forEach(c => {
      const val = alt.scores[c.code] || 1; // Fallback to 1 if missing
      const safeVal = Math.max(val, 0.001); // Prevent 0 exponentiation errors
      const nw = normalizedWeights[c.code];
      const exponent = nw.type === 'benefit' ? nw.weight : -nw.weight;
      
      s *= Math.pow(safeVal, exponent);
    });

    return {
      ...alt,
      S: s
    };
  });

  // 3. Calculate sum of all S
  const sumS = alternativesWithS.reduce((sum, a) => sum + a.S, 0);

  // 4. Calculate V value (preference score)
  const results = alternativesWithS.map(alt => {
    const score = sumS !== 0 ? alt.S / sumS : 0;
    return {
      id: alt.id,
      name: alt.name,
      location: alt.location,
      description: alt.description,
      image_url: alt.image_url,
      facilities: alt.facilities,
      sValue: Number(alt.S.toFixed(4)),
      score: Number(score.toFixed(4))
    };
  });

  // 5. Sort descending by preference score V
  return results.sort((a, b) => b.score - a.score);
};
