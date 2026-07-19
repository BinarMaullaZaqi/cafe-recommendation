import { Cafe, Criteria, AlternativeValue } from '../models/index.js';
import { calculateSAW } from '../services/spkSaw.js';
import { calculateWP } from '../services/spkWp.js';
import { calculateTOPSIS } from '../services/spkTopsis.js';

export const getRecommendations = async (req, res) => {
  try {
    const { customWeights, location } = req.body;

    // 1. Fetch criteria, cafes, and values
    const criteria = await Criteria.findAll();
    
    // Filter cafes by location if specified
    const cafeFilter = location ? { location } : {};
    const cafes = await Cafe.findAll({ where: cafeFilter });
    
    const alternativeValues = await AlternativeValue.findAll();

    if (cafes.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No cafes found for the specified filters.',
        saw: [],
        wp: [],
        topsis: []
      });
    }

    // 2. Format alternatives for the mathematical engine
    const formattedAlternatives = cafes.map(cafe => {
      const scores = {};
      criteria.forEach(c => {
        const altVal = alternativeValues.find(
          v => v.cafe_id === cafe.id && v.criteria_id === c.id
        );
        // Default to a middle rating of 3 if no alternative value is found
        scores[c.code] = altVal ? altVal.value : 3;
      });

      return {
        id: cafe.id,
        name: cafe.name,
        location: cafe.location,
        description: cafe.description,
        image_url: cafe.image_url,
        facilities: cafe.facilities,
        scores
      };
    });

    // 3. Determine active weights (use user preferences if provided, otherwise default weights)
    let activeCriteria = criteria.map(c => ({
      code: c.code,
      type: c.type,
      weight: c.weight
    }));

    if (customWeights) {
      // customWeights: { C1: 5, C2: 3, C3: 4, C4: 2, C5: 5, C6: 4 }
      const sum = Object.values(customWeights).reduce((total, w) => total + Number(w), 0);
      if (sum > 0) {
        activeCriteria = activeCriteria.map(c => {
          const userImportance = Number(customWeights[c.code] !== undefined ? customWeights[c.code] : 3);
          return {
            ...c,
            weight: userImportance / sum // Normalized weights
          };
        });
      }
    }

    // 4. Calculate ranking using all three methods
    const sawResults = calculateSAW(formattedAlternatives, activeCriteria);
    const wpResults = calculateWP(formattedAlternatives, activeCriteria);
    const topsisResults = calculateTOPSIS(formattedAlternatives, activeCriteria);

    return res.status(200).json({
      success: true,
      criteria: activeCriteria,
      saw: sawResults,
      wp: wpResults,
      topsis: topsisResults
    });
  } catch (error) {
    console.error('Error computing recommendations:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to compute recommendation rankings.',
      error: error.message
    });
  }
};
