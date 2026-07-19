/**
 * TOPSIS (Technique for Order of Preference by Similarity to Ideal Solution) Service
 * 
 * Steps:
 * 1. Normalize the decision matrix (Vector Normalization):
 *    - r_ij = x_ij / sqrt(sum(x_kj ^ 2))
 * 2. Calculate the weighted normalized decision matrix:
 *    - y_ij = w_j * r_ij
 * 3. Determine positive ideal solution (A+) and negative ideal solution (A-):
 *    - Benefit: y_j+ = max(y_kj), y_j- = min(y_kj)
 *    - Cost: y_j+ = min(y_kj), y_j- = max(y_kj)
 * 4. Calculate distance to positive (D_i+) and negative (D_i-) ideal solutions:
 *    - D_i+ = sqrt(sum((y_ij - y_j+)^2))
 *    - D_i- = sqrt(sum((y_ij - y_j-)^2))
 * 5. Calculate preference value (closeness coefficient C_i*):
 *    - C_i* = D_i- / (D_i+ + D_i-)
 */

export const calculateTOPSIS = (alternatives, criteria) => {
  if (!alternatives || alternatives.length === 0 || !criteria || criteria.length === 0) {
    return [];
  }

  // 1. Calculate the denominator for each criterion: sqrt(sum(x_kj ^ 2))
  const denominators = {};
  criteria.forEach(c => {
    const sumSquare = alternatives.reduce((sum, a) => {
      const val = a.scores[c.code] || 0;
      return sum + (val * val);
    }, 0);
    denominators[c.code] = Math.sqrt(sumSquare);
  });

  // 2. Perform normalization and multiply by weight (y_ij)
  const weightedMatrix = alternatives.map(alt => {
    const weightedScores = {};
    criteria.forEach(c => {
      const val = alt.scores[c.code] || 0;
      const denom = denominators[c.code];
      const r = denom !== 0 ? val / denom : 0;
      weightedScores[c.code] = r * c.weight;
    });
    return {
      id: alt.id,
      name: alt.name,
      location: alt.location,
      description: alt.description,
      image_url: alt.image_url,
      facilities: alt.facilities,
      weightedScores
    };
  });

  // 3. Determine Positive (A+) and Negative (A-) Ideal Solutions
  const idealPositive = {};
  const idealNegative = {};

  criteria.forEach(c => {
    const scores = weightedMatrix.map(m => m.weightedScores[c.code]);
    if (c.type === 'benefit') {
      idealPositive[c.code] = Math.max(...scores);
      idealNegative[c.code] = Math.min(...scores);
    } else { // cost
      idealPositive[c.code] = Math.min(...scores);
      idealNegative[c.code] = Math.max(...scores);
    }
  });

  // 4. Calculate distances D_i+ and D_i- & relative closeness
  const results = weightedMatrix.map(alt => {
    let dPlusSum = 0;
    let dMinusSum = 0;

    criteria.forEach(c => {
      const yVal = alt.weightedScores[c.code];
      const idealP = idealPositive[c.code];
      const idealN = idealNegative[c.code];

      dPlusSum += Math.pow(yVal - idealP, 2);
      dMinusSum += Math.pow(yVal - idealN, 2);
    });

    const dPlus = Math.sqrt(dPlusSum);
    const dMinus = Math.sqrt(dMinusSum);
    
    // Preference Score (C_i*)
    const sumDist = dPlus + dMinus;
    const score = sumDist !== 0 ? dMinus / sumDist : 0;

    return {
      id: alt.id,
      name: alt.name,
      location: alt.location,
      description: alt.description,
      image_url: alt.image_url,
      facilities: alt.facilities,
      dPlus: Number(dPlus.toFixed(4)),
      dMinus: Number(dMinus.toFixed(4)),
      score: Number(score.toFixed(4))
    };
  });

  // 5. Sort descending by TOPSIS preference score
  return results.sort((a, b) => b.score - a.score);
};
