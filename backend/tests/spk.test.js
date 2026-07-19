import { calculateSAW } from '../src/services/spkSaw.js';
import { calculateWP } from '../src/services/spkWp.js';
import { calculateTOPSIS } from '../src/services/spkTopsis.js';

const mockAlternatives = [
  { id: 1, name: 'Cafe Obrolan Kopi', scores: { C1: 4, C2: 5, C3: 4, C4: 5, C5: 4, C6: 4 } },
  { id: 2, name: 'Cafe Kopi Kulo', scores: { C1: 5, C2: 3, C3: 3, C4: 4, C5: 3, C6: 2 } },
  { id: 3, name: 'Cafe Tradisine', scores: { C1: 3, C2: 5, C3: 5, C4: 4, C5: 5, C6: 5 } }
];

const mockCriteria = [
  { code: 'C1', type: 'cost', weight: 0.20 },
  { code: 'C2', type: 'benefit', weight: 0.15 },
  { code: 'C3', type: 'benefit', weight: 0.15 },
  { code: 'C4', type: 'cost', weight: 0.15 },
  { code: 'C5', type: 'benefit', weight: 0.20 },
  { code: 'C6', type: 'benefit', weight: 0.15 }
];

console.log('🧪 Starting SPK Algorithms Mathematical Unit Tests...\n');

// 1. Test SAW
console.log('--- SAW Results ---');
const sawResults = calculateSAW(mockAlternatives, mockCriteria);
sawResults.forEach((r, index) => {
  console.log(`${index + 1}. ${r.name} - Score: ${r.score}`);
});
console.log('');

// 2. Test WP
console.log('--- WP Results ---');
const wpResults = calculateWP(mockAlternatives, mockCriteria);
wpResults.forEach((r, index) => {
  console.log(`${index + 1}. ${r.name} - Score: ${r.score}`);
});
console.log('');

// 3. Test TOPSIS
console.log('--- TOPSIS Results ---');
const topsisResults = calculateTOPSIS(mockAlternatives, mockCriteria);
topsisResults.forEach((r, index) => {
  console.log(`${index + 1}. ${r.name} - Score: ${r.score}`);
});
console.log('');

console.log('✅ Math tests finished successfully!');
