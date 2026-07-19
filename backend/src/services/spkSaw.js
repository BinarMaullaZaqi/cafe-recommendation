/**
 * Simple Additive Weighting (SAW) Service
 * 
 * Steps:
 * 1. Normalize the decision matrix:
 *    - Benefit: r_ij = x_ij / max(x_j)
 *    - Cost: r_ij = min(x_j) / x_ij
 * 2. Calculate the preference value (V_i):
 *    - V_i = sum(w_j * r_ij)
 */

export const calculateSAW = (alternatives, criteria) => {
  if (!alternatives || alternatives.length === 0 || !criteria || criteria.length === 0) {
    return [];
  }

  // 1. Find min and max for each criterion
  const minMax = {};
  criteria.forEach(c => {
    const values = alternatives.map(a => a.scores[c.code] || 0);
    minMax[c.code] = {
      min: Math.min(...values),
      max: Math.max(...values)
    };
  });

  // 2. Normalization & Preference calculation
  const results = alternatives.map(alt => {
    let score = 0;
    const normalizedScores = {};

    criteria.forEach(c => {
      const val = alt.scores[c.code] || 0;
      const { min, max } = minMax[c.code];
      let r = 0;

      if (c.type === 'benefit') {
        r = max !== 0 ? val / max : 0;
      } else { // cost
        r = val !== 0 ? min / val : 0;
      }

      normalizedScores[c.code] = r;
      // Multiply by criterion weight
      score += r * c.weight;
    });

    return {
      id: alt.id,
      name: alt.name,
      location: alt.location,
      description: alt.description,
      image_url: alt.image_url,
      facilities: alt.facilities,
      normalizedScores,
      score: Number(score.toFixed(4))
    };
  });

  // 3. Sort descending by score
  return results.sort((a, b) => b.score - a.score);
};
