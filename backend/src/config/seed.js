import bcrypt from 'bcryptjs';
import sequelize from './db.js';
import { User, Cafe, Criteria, SubCriteria, AlternativeValue } from '../models/index.js';

const seedDatabase = async () => {
  try {
    console.log('🔄 Connecting to database and syncing schemas...');
    // Sync models
    await sequelize.sync({ force: true });
    console.log('✅ Database synchronized.');

    // 1. Seed Super Admin User
    const adminPasswordHash = await bcrypt.hash('admin123', 10);
    const customerPasswordHash = await bcrypt.hash('customer123', 10);

    await User.bulkCreate([
      {
        username: 'admin',
        password: adminPasswordHash,
        role: 'admin',
      },
      {
        username: 'customer',
        password: customerPasswordHash,
        role: 'customer',
      }
    ]);
    console.log('👥 Users seeded successfully.');

    // 2. Seed Criteria
    const criteriaData = [
      { code: 'C1', name: 'Harga Menu', type: 'cost', weight: 0.20 },
      { code: 'C2', name: 'Fasilitas', type: 'benefit', weight: 0.15 },
      { code: 'C3', name: 'Estetika & Kenyamanan', type: 'benefit', weight: 0.15 },
      { code: 'C4', name: 'Jarak dari Pusat Kota', type: 'cost', weight: 0.15 },
      { code: 'C5', name: 'Rating Pengunjung', type: 'benefit', weight: 0.20 },
      { code: 'C6', name: 'Kapasitas Tempat Duduk', type: 'benefit', weight: 0.15 },
    ];

    const seededCriteria = await Criteria.bulkCreate(criteriaData);
    console.log('📊 Criteria seeded successfully.');

    // 3. Seed Sub-Criteria
    const subCriteriaData = [
      // C1: Harga Menu
      { criteria_code: 'C1', name: 'Sangat Murah (< Rp 15rb)', value: 5, description: 'Sangat terjangkau untuk mahasiswa/pelajar' },
      { criteria_code: 'C1', name: 'Murah (Rp 15rb - Rp 25rb)', value: 4, description: 'Harga standar terjangkau' },
      { criteria_code: 'C1', name: 'Sedang (Rp 25rb - Rp 35rb)', value: 3, description: 'Harga menengah' },
      { criteria_code: 'C1', name: 'Mahal (Rp 35rb - Rp 50rb)', value: 2, description: 'Harga cukup tinggi' },
      { criteria_code: 'C1', name: 'Sangat Mahal (> Rp 50rb)', value: 1, description: 'Premium premium price' },

      // C2: Fasilitas
      { criteria_code: 'C2', name: 'Sangat Lengkap (5 fasilitas)', value: 5, description: 'Wi-Fi, Colokan, AC, Mushola, Parkir Luas' },
      { criteria_code: 'C2', name: 'Lengkap (4 fasilitas)', value: 4, description: '4 fasilitas utama tersedia' },
      { criteria_code: 'C2', name: 'Cukup Lengkap (3 fasilitas)', value: 3, description: '3 fasilitas utama tersedia' },
      { criteria_code: 'C2', name: 'Kurang Lengkap (2 fasilitas)', value: 2, description: 'Hanya 2 fasilitas' },
      { criteria_code: 'C2', name: 'Sangat Kurang (<= 1 fasilitas)', value: 1, description: 'Fasilitas sangat minim' },

      // C3: Estetika & Kenyamanan
      { criteria_code: 'C3', name: 'Sangat Estetik & Nyaman', value: 5, description: 'Sangat instagramable, cocok untuk foto-foto' },
      { criteria_code: 'C3', name: 'Estetik & Nyaman', value: 4, description: 'Desain menarik dan nyaman' },
      { criteria_code: 'C3', name: 'Cukup Nyaman', value: 3, description: 'Nyaman untuk nongkrong biasa' },
      { criteria_code: 'C3', name: 'Biasa Saja', value: 2, description: 'Layout sederhana' },
      { criteria_code: 'C3', name: 'Kurang Nyaman', value: 1, description: 'Sempit atau bising' },

      // C4: Jarak dari Pusat Kota
      { criteria_code: 'C4', name: 'Sangat Dekat (< 1 km)', value: 5, description: 'Sangat dekat dengan Alun-alun / Pusat kota' },
      { criteria_code: 'C4', name: 'Dekat (1 - 3 km)', value: 4, description: 'Dekat, waktu tempuh < 5 menit' },
      { criteria_code: 'C4', name: 'Sedang (3 - 5 km)', value: 3, description: 'Waktu tempuh 5-10 menit' },
      { criteria_code: 'C4', name: 'Jauh (5 - 10 km)', value: 2, description: 'Waktu tempuh 10-20 menit' },
      { criteria_code: 'C4', name: 'Sangat Jauh (> 10 km)', value: 1, description: 'Waktu tempuh > 20 menit' },

      // C5: Rating Pengunjung
      { criteria_code: 'C5', name: 'Sangat Bagus (Rating >= 4.7)', value: 5, description: 'Kepuasan sangat tinggi' },
      { criteria_code: 'C5', name: 'Bagus (Rating 4.4 - 4.6)', value: 4, description: 'Review mayoritas positif' },
      { criteria_code: 'C5', name: 'Cukup Bagus (Rating 4.0 - 4.3)', value: 3, description: 'Review rata-rata' },
      { criteria_code: 'C5', name: 'Kurang Bagus (Rating 3.5 - 3.9)', value: 2, description: 'Beberapa komplain dari pengunjung' },
      { criteria_code: 'C5', name: 'Buruk (Rating < 3.5)', value: 1, description: 'Banyak komplain' },

      // C6: Kapasitas Tempat Duduk
      { criteria_code: 'C6', name: 'Sangat Banyak (> 100 kursi)', value: 5, description: 'Sangat luas, cocok untuk event/nugas kelompok besar' },
      { criteria_code: 'C6', name: 'Banyak (51 - 100 kursi)', value: 4, description: 'Cukup luas' },
      { criteria_code: 'C6', name: 'Sedang (31 - 50 kursi)', value: 3, description: 'Kapasitas medium' },
      { criteria_code: 'C6', name: 'Sedikit (15 - 30 kursi)', value: 2, description: 'Kapasitas kecil' },
      { criteria_code: 'C6', name: 'Sangat Sedikit (< 15 kursi)', value: 1, description: 'Sangat sempit, hanya beberapa meja' },
    ];

    // Find criteria IDs to seed sub-criteria
    const finalSubCriteria = [];
    for (const sub of subCriteriaData) {
      const parent = seededCriteria.find(c => c.code === sub.criteria_code);
      if (parent) {
        finalSubCriteria.push({
          criteria_id: parent.id,
          name: sub.name,
          value: sub.value,
          description: sub.description
        });
      }
    }
    await SubCriteria.bulkCreate(finalSubCriteria);
    console.log('📈 Sub-Criteria seeded successfully.');

    // 4. Seed Cafes
    const cafeData = [
      {
        name: 'Obrolan Kopi Brebes',
        location: 'Brebes',
        description: 'Tempat asik untuk ngobrol santai bersama teman dan keluarga, menyajikan kopi robusta dan arabika pilihan serta aneka cemilan lezat.',
        image_url: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=600',
        contact: '0812-3456-7890',
        facilities: ['Wi-Fi', 'Colokan', 'AC', 'Mushola', 'Parkir Luas']
      },
      {
        name: 'Kopi Kulo Brebes',
        location: 'Brebes',
        description: 'Kopi kekinian dengan rasa khas dan bersahabat di kantong. Tempat nyaman dan minimalis.',
        image_url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&q=80&w=600',
        contact: '0821-9876-5432',
        facilities: ['Wi-Fi', 'Colokan', 'AC', 'Parkir Luas']
      },
      {
        name: 'Tradisine Coffee Tegal',
        location: 'Tegal',
        description: 'Menyajikan perpaduan kopi tradisional dan modern dengan konsep industrial estetik. Area outdoor yang sangat luas dan rindang.',
        image_url: 'https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&q=80&w=600',
        contact: '0877-1122-3344',
        facilities: ['Wi-Fi', 'Colokan', 'AC', 'Mushola', 'Parkir Luas']
      },
      {
        name: 'QA Coffee Tegal',
        location: 'Tegal',
        description: 'Warkop premium dengan koneksi internet cepat, pas buat kalian yang nugas atau WFH di Tegal.',
        image_url: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=600',
        contact: '0899-5566-7788',
        facilities: ['Wi-Fi', 'Colokan', 'AC']
      },
      {
        name: 'Sabda Cafe',
        location: 'Tegal',
        description: 'Cafe mewah bertema estetik modern di pusat kota Tegal dengan menu makanan berat lengkap dan aneka kopi kekinian.',
        image_url: 'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&q=80&w=600',
        contact: '0813-2233-4455',
        facilities: ['Wi-Fi', 'Colokan', 'AC', 'Mushola', 'Parkir Luas']
      }
    ];

    const seededCafes = await Cafe.bulkCreate(cafeData);
    console.log('☕ Cafes seeded successfully.');

    // 5. Seed Alternative Values (Mapping Cafes to Criteria Ratings)
    // Ratings are scaled from 1 to 5 based on subcriteria values
    const criteriaMap = {};
    seededCriteria.forEach(c => { criteriaMap[c.code] = c.id; });

    const cafeMap = {};
    seededCafes.forEach(c => { cafeMap[c.name] = c.id; });

    const alternativeValuesData = [
      // Obrolan Kopi Brebes
      { cafe_id: cafeMap['Obrolan Kopi Brebes'], criteria_id: criteriaMap['C1'], value: 4 }, // Murah (Rp15-25rb)
      { cafe_id: cafeMap['Obrolan Kopi Brebes'], criteria_id: criteriaMap['C2'], value: 5 }, // Sangat Lengkap
      { cafe_id: cafeMap['Obrolan Kopi Brebes'], criteria_id: criteriaMap['C3'], value: 4 }, // Estetik & Nyaman
      { cafe_id: cafeMap['Obrolan Kopi Brebes'], criteria_id: criteriaMap['C4'], value: 5 }, // Sangat Dekat (< 1km)
      { cafe_id: cafeMap['Obrolan Kopi Brebes'], criteria_id: criteriaMap['C5'], value: 4 }, // Rating Bagus (4.4 - 4.6)
      { cafe_id: cafeMap['Obrolan Kopi Brebes'], criteria_id: criteriaMap['C6'], value: 4 }, // Banyak (51-100)

      // Kopi Kulo Brebes
      { cafe_id: cafeMap['Kopi Kulo Brebes'], criteria_id: criteriaMap['C1'], value: 5 }, // Sangat Murah (< 15rb)
      { cafe_id: cafeMap['Kopi Kulo Brebes'], criteria_id: criteriaMap['C2'], value: 3 }, // Cukup Lengkap
      { cafe_id: cafeMap['Kopi Kulo Brebes'], criteria_id: criteriaMap['C3'], value: 3 }, // Cukup Nyaman
      { cafe_id: cafeMap['Kopi Kulo Brebes'], criteria_id: criteriaMap['C4'], value: 4 }, // Dekat (1-3 km)
      { cafe_id: cafeMap['Kopi Kulo Brebes'], criteria_id: criteriaMap['C5'], value: 3 }, // Cukup Bagus (4.0-4.3)
      { cafe_id: cafeMap['Kopi Kulo Brebes'], criteria_id: criteriaMap['C6'], value: 2 }, // Sedikit (15-30)

      // Tradisine Coffee Tegal
      { cafe_id: cafeMap['Tradisine Coffee Tegal'], criteria_id: criteriaMap['C1'], value: 3 }, // Sedang (Rp25-35rb)
      { cafe_id: cafeMap['Tradisine Coffee Tegal'], criteria_id: criteriaMap['C2'], value: 5 }, // Sangat Lengkap
      { cafe_id: cafeMap['Tradisine Coffee Tegal'], criteria_id: criteriaMap['C3'], value: 5 }, // Sangat Estetik
      { cafe_id: cafeMap['Tradisine Coffee Tegal'], criteria_id: criteriaMap['C4'], value: 4 }, // Dekat (1-3 km)
      { cafe_id: cafeMap['Tradisine Coffee Tegal'], criteria_id: criteriaMap['C5'], value: 5 }, // Sangat Bagus (>= 4.7)
      { cafe_id: cafeMap['Tradisine Coffee Tegal'], criteria_id: criteriaMap['C6'], value: 5 }, // Sangat Banyak (> 100)

      // QA Coffee Tegal
      { cafe_id: cafeMap['QA Coffee Tegal'], criteria_id: criteriaMap['C1'], value: 4 }, // Murah (Rp15-25rb)
      { cafe_id: cafeMap['QA Coffee Tegal'], criteria_id: criteriaMap['C2'], value: 3 }, // Cukup Lengkap
      { cafe_id: cafeMap['QA Coffee Tegal'], criteria_id: criteriaMap['C3'], value: 4 }, // Estetik & Nyaman
      { cafe_id: cafeMap['QA Coffee Tegal'], criteria_id: criteriaMap['C4'], value: 3 }, // Sedang (3-5 km)
      { cafe_id: cafeMap['QA Coffee Tegal'], criteria_id: criteriaMap['C5'], value: 4 }, // Bagus (4.4 - 4.6)
      { cafe_id: cafeMap['QA Coffee Tegal'], criteria_id: criteriaMap['C6'], value: 3 }, // Sedang (31-50)

      // Sabda Cafe
      { cafe_id: cafeMap['Sabda Cafe'], criteria_id: criteriaMap['C1'], value: 2 }, // Mahal (Rp35-50rb)
      { cafe_id: cafeMap['Sabda Cafe'], criteria_id: criteriaMap['C2'], value: 5 }, // Sangat Lengkap
      { cafe_id: cafeMap['Sabda Cafe'], criteria_id: criteriaMap['C3'], value: 5 }, // Sangat Estetik
      { cafe_id: cafeMap['Sabda Cafe'], criteria_id: criteriaMap['C4'], value: 5 }, // Sangat Dekat (< 1km)
      { cafe_id: cafeMap['Sabda Cafe'], criteria_id: criteriaMap['C5'], value: 4 }, // Bagus (4.4-4.6)
      { cafe_id: cafeMap['Sabda Cafe'], criteria_id: criteriaMap['C6'], value: 5 }, // Sangat Banyak (> 100)
    ];

    await AlternativeValue.bulkCreate(alternativeValuesData);
    console.log('🎯 Alternative Values seeded successfully.');
    console.log('🚀 Seeding finished successfully!');

    // Close db connection if run stand-alone
    if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
      await sequelize.close();
      console.log('🔌 Database connection closed.');
    }
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  }
};

// Check if running directly in shell
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  seedDatabase();
}

export default seedDatabase;
