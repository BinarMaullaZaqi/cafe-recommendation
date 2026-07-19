import React, { useState, useEffect } from 'react';
import { cafeAPI, criteriaAPI, alternativeAPI } from '../services/api.js';
import { Plus, Edit2, Trash2, Database, Coffee, Star, BarChart, Save } from 'lucide-react';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('cafes');
  const [cafes, setCafes] = useState([]);
  const [criteria, setCriteria] = useState([]);
  const [altValues, setAltValues] = useState([]);

  // Form states for Cafe CRUD
  const [cafeForm, setCafeForm] = useState({ 
    id: null, 
    name: '', 
    location: 'Brebes', 
    price_range: '', 
    price_category: '', 
    description: '', 
    image_url: '', 
    contact: '', 
    facilities: [] 
  });
  const [showCafeModal, setShowCafeModal] = useState(false);

  // Form states for Criteria CRUD
  const [criteriaForm, setCriteriaForm] = useState({ id: null, code: '', name: '', type: 'benefit', weight: 0.1 });
  const [showCriteriaModal, setShowCriteriaModal] = useState(false);

  // Alternative inputs grid state
  const [gridValues, setGridValues] = useState({});
  const [savingCafeId, setSavingCafeId] = useState(null);

  // Fetch data awal
  const loadData = async () => {
    try {
      // 1. Load Cafes
      const cafeRes = await cafeAPI.getAll();
      let rawCafes = [];
      if (Array.isArray(cafeRes)) {
        rawCafes = cafeRes;
      } else if (cafeRes && Array.isArray(cafeRes.cafes)) {
        rawCafes = cafeRes.cafes;
      } else if (cafeRes && Array.isArray(cafeRes.data)) {
        rawCafes = cafeRes.data;
      } else if (cafeRes && cafeRes.data && Array.isArray(cafeRes.data.data)) {
        rawCafes = cafeRes.data.data;
      }

      const safeData = rawCafes.map(cafe => {
        let cleanFacilities = [];
        if (Array.isArray(cafe.facilities)) {
          cleanFacilities = cafe.facilities;
        } else if (typeof cafe.facilities === 'string') {
          cleanFacilities = cafe.facilities.split(',').map(f => f.trim()).filter(Boolean);
        }
        return {
          ...cafe,
          facilities: cleanFacilities
        };
      });
      setCafes(safeData);

      // 2. Load Criteria
      const critRes = await criteriaAPI.getAll();
      let rawCriteria = [];
      if (Array.isArray(critRes)) {
        rawCriteria = critRes;
      } else if (critRes && Array.isArray(critRes.criteria)) {
        rawCriteria = critRes.criteria;
      } else if (critRes && Array.isArray(critRes.data)) {
        rawCriteria = critRes.data;
      }
      setCriteria(rawCriteria);

      // 3. Load Alternative Values
      const altRes = await alternativeAPI.getAll();
      let rawAlts = [];
      if (Array.isArray(altRes)) {
        rawAlts = altRes;
      } else if (altRes && Array.isArray(altRes.values)) {
        rawAlts = altRes.values;
      } else if (altRes && Array.isArray(altRes.data)) {
        rawAlts = altRes.data;
      }
      setAltValues(rawAlts);

      // Populate decision matrix grid
      const grid = {};
      rawAlts.forEach(v => {
        grid[`${v.cafe_id}-${v.criteria_id}`] = v.value;
      });
      setGridValues(grid);

    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- Cafe Handlers ---
const handleSaveCafe = async (e) => {
  e.preventDefault();
  
  // 1. Intip log data asli untuk mempermudah debugging
  console.log("Data awal dari form:", cafeForm);

  // 2. Ambil nilai range harga dari berbagai kemungkinan nama state
  const rawPrice = cafeForm.price_range || cafeForm.priceRange || cafeForm.kisaran_harga;
  
  // 3. Ambil nilai kategori harga mentah (misal: "Sedang ( Rp15.000... )")
  const rawCategory = cafeForm.price_category || cafeForm.priceCategory || cafeForm.kategori_harga || '';

  // 4. Proses pembersihan nilai agar lolos validasi ENUM database
  let cleanCategory = typeof rawCategory === 'string' ? rawCategory.toLowerCase() : '';
  if (cleanCategory.includes('murah')) cleanCategory = 'murah';
  else if (cleanCategory.includes('sedang')) cleanCategory = 'sedang';
  else if (cleanCategory.includes('mahal')) cleanCategory = 'mahal';

  // 5. Konstruksi objek baru yang 100% cocok dengan field phpMyAdmin
const dataToSubmit = {
    name: cafeForm.name,
    location: cafeForm.location,
    
    // Kirim versi snake_case DAN camelCase sekaligus untuk range harga
    price_range: rawPrice ? parseInt(rawPrice, 10) : 0, 
    priceRange: rawPrice ? parseInt(rawPrice, 10) : 0, 
    
    // Kirim versi snake_case DAN camelCase sekaligus untuk kategori
    price_category: cleanCategory, 
    priceCategory: cleanCategory, 
    
    description: cafeForm.description || '',
    image_url: cafeForm.image_url || cafeForm.imageUrl || '',
    imageUrl: cafeForm.image_url || cafeForm.imageUrl || '',
    contact: cafeForm.contact || '',
  };

  // 6. Konversi fasilitas ke bentuk string terpisah koma
  const arrayFasilitas = cafeForm.fasilitas || cafeForm.facilities;
  if (Array.isArray(arrayFasilitas)) {
    dataToSubmit.facilities = arrayFasilitas.join(', ');
  } else {
    dataToSubmit.facilities = arrayFasilitas || '';
  }

  console.log("Data final yang dikirim ke MySQL:", dataToSubmit);

  try {
    let response;
    if (cafeForm.id) {
      response = await cafeAPI.update(cafeForm.id, dataToSubmit);
    } else {
      response = await cafeAPI.create(dataToSubmit);
    }
    alert("Data kafe berhasil disimpan!");
    setShowCafeModal(false);
    setCafeForm({ id: null, name: '', location: 'Brebes', price_range: '', price_category: '', description: '', image_url: '', contact: '', facilities: [] });
    
    // Refresh tabel data setelah sukses
    if (typeof loadData === 'function') loadData();
  } catch (error) {
    console.error("Error saat handleSaveCafe:", error);
    const pesanServer = error.response?.data?.message || error.message;
    alert(`Gagal menyimpan: ${pesanServer}`);
  }
};

  const handleDeleteCafe = async (cafe) => {
    const targetId = cafe.id || cafe._id;
    if (window.confirm(`Apakah Anda yakin ingin menghapus kafe "${cafe.name}"?`)) {
      try {
        const res = await cafeAPI.delete(targetId);
        if (res.success) loadData();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleDeleteCriteria = async (crit) => {
    const targetId = crit.id || crit._id;
    if (window.confirm(`Apakah Anda yakin ingin menghapus kriteria "${crit.name}"?`)) {
      try {
        const res = await criteriaAPI.delete(targetId);
        if (res.success) loadData();
      } catch (e) {
        console.error(e);
      }
    }
  };

  // --- Alternatives Grid Handlers ---
  const handleGridChange = (cafeId, criteriaId, value) => {
    setGridValues(prev => ({
      ...prev,
      [`${cafeId}-${criteriaId}`]: value === '' ? '' : Number(value)
    }));
  };

  const handleSaveAlternativeValues = async (cafeId) => {
    setSavingCafeId(cafeId);
    try {
      const valuesToSave = criteria.map(crit => {
        const critId = crit.id || crit._id;
        return {
          criteriaId: critId,
          value: gridValues[`${cafeId}-${critId}`] !== undefined && gridValues[`${cafeId}-${critId}`] !== '' 
            ? gridValues[`${cafeId}-${critId}`] 
            : 3 // Default nilai tengah (cukup) jika kosong
        };
      });

      const res = await alternativeAPI.save(cafeId, valuesToSave);
      if (res.success) {
        alert('Nilai alternatif berhasil disimpan!');
        loadData();
      }
    } catch (error) {
      console.error(error);
      alert('Gagal menyimpan nilai alternatif.');
    } finally {
      setSavingCafeId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 text-slate-200">
      
      {/* Title */}
      <div className="mb-8">
        <h2 className="text-3xl font-extrabold text-white flex items-center gap-3">
          <Database className="text-amber-500" /> Dashboard Super Admin
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Kelola data Kafe, Kriteria Bobot, serta input nilai kecocokan alternatif SPK.
        </p>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-800 mb-6 gap-2">
        <button
          onClick={() => setActiveTab('cafes')}
          className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'cafes'
              ? 'border-amber-500 text-amber-500'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Coffee size={16} /> Data Kafe
        </button>

        <button
          onClick={() => setActiveTab('criteria')}
          className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'criteria'
              ? 'border-amber-500 text-amber-500'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Star size={16} /> Kriteria & Bobot
        </button>

        <button
          onClick={() => setActiveTab('alternatives')}
          className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'alternatives'
              ? 'border-amber-500 text-amber-500'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart size={16} /> Input Nilai Alternatif
        </button>
      </div>

      {/* TAB CONTENT: CAFES */}
      {activeTab === 'cafes' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-white">Daftar Kafe Lokal</h3>
            <button
              onClick={() => {
                setCafeForm({ id: null, name: '', location: 'Brebes', price_range: '', price_category: '', description: '', image_url: '', contact: '', facilities: [] });
                setShowCafeModal(true);
              }}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm transition-all"
            >
              <Plus size={16} /> Tambah Kafe
            </button>
          </div>

          <div className="bg-slate-900/60 rounded-2xl overflow-hidden border border-slate-800">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 text-xs uppercase font-bold">
                  <th className="p-4">Kafe</th>
                  <th className="p-4">Lokasi</th>
                  <th className="p-4">Harga Rata-rata</th>
                  <th className="p-4">Kategori</th>
                  <th className="p-4">Kontak</th>
                  <th className="p-4">Fasilitas</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {cafes.map(cafe => {
                  const currentCafeId = cafe.id || cafe._id;
                  return (
                    <tr key={currentCafeId} className="hover:bg-slate-800/40 transition-colors text-sm">
                      <td className="p-4 font-semibold text-white">
                        <div className="flex items-center gap-3">
                          <img 
                            src={cafe.image_url || 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=150'} 
                            className="w-10 h-10 object-cover rounded-lg bg-slate-800"
                            alt={cafe.name}
                          />
                          <span>{cafe.name}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="bg-slate-800 px-2.5 py-1 rounded text-xs text-amber-500 font-semibold">{cafe.location}</span>
                      </td>
                      <td className="p-4 text-slate-300 font-medium">
                        {cafe.price_range ? `Rp ${Number(cafe.price_range).toLocaleString('id-ID')}` : '-'}
                      </td>
                      <td className="p-4 capitalize">
                        {cafe.price_category ? (
                          <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                            cafe.price_category === 'murah' ? 'bg-emerald-500/10 text-emerald-400' :
                            cafe.price_category === 'sedang' ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'
                          }`}>
                            {cafe.price_category}
                          </span>
                        ) : '-'}
                      </td>
                      <td className="p-4 text-slate-400">{cafe.contact || '-'}</td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {cafe.facilities && cafe.facilities.map(f => (
                            <span key={f} className="text-[10px] bg-slate-950 border border-slate-800 px-1.5 py-0.5 rounded text-slate-400">
                              {f}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => {
                              setCafeForm({
                                ...cafe,
                                id: currentCafeId, // Memastikan id terisi dengan benar untuk update
                                price_range: cafe.price_range || '',
                                price_category: cafe.price_category || '',
                                facilities: cafe.facilities || []
                              });
                              setShowCafeModal(true);
                            }}
                            className="bg-slate-800 hover:bg-slate-700 p-2 rounded-lg text-slate-300 hover:text-white transition-colors"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteCafe(cafe)}
                            className="bg-slate-800 hover:bg-red-500/20 p-2 rounded-lg text-slate-300 hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: CRITERIA */}
      {activeTab === 'criteria' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-white">Daftar Kriteria & Bobot</h3>
            <button
              onClick={() => {
                setCriteriaForm({ id: null, code: '', name: '', type: 'benefit', weight: 0.1 });
                setShowCriteriaModal(true);
              }}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm transition-all"
            >
              <Plus size={16} /> Tambah Kriteria
            </button>
          </div>

          <div className="bg-slate-900/60 rounded-2xl overflow-hidden border border-slate-800">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 text-xs uppercase font-bold">
                  <th className="p-4">Kode</th>
                  <th className="p-4">Nama Kriteria</th>
                  <th className="p-4">Sifat (Cost/Benefit)</th>
                  <th className="p-4">Bobot Awal</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {criteria.map(crit => {
                  const currentCritId = crit.id || crit._id;
                  return (
                    <tr key={currentCritId} className="hover:bg-slate-800/40 transition-colors text-sm">
                      <td className="p-4 font-bold text-amber-500">{crit.code}</td>
                      <td className="p-4 font-semibold text-white">{crit.name}</td>
                      <td className="p-4 capitalize">
                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                          crit.type === 'benefit' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                        }`}>
                          {crit.type}
                        </span>
                      </td>
                      <td className="p-4 font-semibold">{crit.weight}</td>
                      <td className="p-4 text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => {
                              setCriteriaForm({
                                ...crit,
                                id: currentCritId
                              });
                              setShowCriteriaModal(true);
                            }}
                            className="bg-slate-800 hover:bg-slate-700 p-2 rounded-lg text-slate-300 hover:text-white transition-colors"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteCriteria(crit)}
                            className="bg-slate-800 hover:bg-red-500/20 p-2 rounded-lg text-slate-300 hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: ALTERNATIVE VALUES GRID */}
      {activeTab === 'alternatives' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-white">Input Matriks Keputusan</h3>
            <span className="text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
              Isi skor kafe (skala 1 - 5) untuk tiap kriteria
            </span>
          </div>

          <div className="bg-slate-900/60 rounded-2xl overflow-x-auto border border-slate-800">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 text-xs uppercase font-bold">
                  <th className="p-4 min-w-[200px]">Nama Alternatif (Kafe)</th>
                  {criteria.map(crit => (
                    <th key={crit.id || crit._id} className="p-4 text-center" title={`${crit.name} (${crit.type})`}>
                      <div>{crit.code}</div>
                      <div className="text-[9px] text-slate-500 font-normal normal-case">{crit.name}</div>
                    </th>
                  ))}
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {cafes.map(cafe => {
                  const currentCafeId = cafe.id || cafe._id;
                  return (
                    <tr key={currentCafeId} className="hover:bg-slate-800/20 transition-colors text-sm">
                      <td className="p-4 font-semibold text-white">{cafe.name}</td>
                      {criteria.map(crit => {
                        const currentCritId = crit.id || crit._id;
                        const gridKey = `${currentCafeId}-${currentCritId}`;
                        const cellVal = gridValues[gridKey] !== undefined ? gridValues[gridKey] : '';
                        return (
                          <td key={currentCritId} className="p-2 text-center">
                            <select
                              value={cellVal}
                              onChange={(e) => handleGridChange(currentCafeId, currentCritId, e.target.value)}
                              className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 w-24 text-center"
                            >
                              <option value="">Pilih...</option>
                              <option value="5">5 (Sangat Baik)</option>
                              <option value="4">4 (Baik)</option>
                              <option value="3">3 (Cukup)</option>
                              <option value="2">2 (Kurang)</option>
                              <option value="1">1 (Sangat Kurang)</option>
                            </select>
                          </td>
                        );
                      })}
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handleSaveAlternativeValues(currentCafeId)}
                          disabled={savingCafeId === currentCafeId}
                          className="bg-amber-500 text-slate-950 hover:bg-amber-400 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 mx-auto shadow-lg"
                        >
                          {savingCafeId === currentCafeId ? 'Loading...' : <span className="flex items-center gap-1"><Save size={12} /> Simpan</span>}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: CAFE CRUD */}
      {showCafeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-white mb-4">
              {cafeForm.id ? 'Edit Data Kafe' : 'Tambah Data Kafe Baru'}
            </h3>
            
            <form onSubmit={handleSaveCafe} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">NAMA KAFE</label>
                  <input
                    type="text"
                    required
                    value={cafeForm.name}
                    onChange={(e) => setCafeForm({ ...cafeForm, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">LOKASI / KOTA</label>
                  <select
                    value={cafeForm.location}
                    onChange={(e) => setCafeForm({ ...cafeForm, location: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="Brebes">Brebes</option>
                    <option value="Tegal">Tegal</option>
                  </select>
                </div>
              </div>

              {/* KOLOM HARGA */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">KISARAN HARGA (PER ORANG)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-2.5 text-slate-500 text-sm font-medium">Rp</span>
                    <input
                      type="number"
                      placeholder="25000"
                      required
                      value={cafeForm.price_range}
                      onChange={(e) => setCafeForm({ ...cafeForm, price_range: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">KATEGORI LABEL HARGA</label>
                  <select
                    required
                    value={cafeForm.price_category}
                    onChange={(e) => setCafeForm({ ...cafeForm, price_category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="">-- Pilih Kategori --</option>
                    <option value="murah">Murah ( &lt; Rp15.000 )</option>
                    <option value="sedang">Sedang ( Rp15.000 - Rp30.000 )</option>
                    <option value="mahal">Mahal ( &gt; Rp30.000 )</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">DESKRIPSI KAFE</label>
                <textarea
                  value={cafeForm.description}
                  onChange={(e) => setCafeForm({ ...cafeForm, description: e.target.value })}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">IMAGE URL</label>
                  <input
                    type="text"
                    value={cafeForm.image_url}
                    onChange={(e) => setCafeForm({ ...cafeForm, image_url: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">KONTAK (WHATSAPP/TELEPON)</label>
                  <input
                    type="text"
                    value={cafeForm.contact}
                    onChange={(e) => setCafeForm({ ...cafeForm, contact: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                    placeholder="0812-xxxx-xxxx"
                  />
                </div>
              </div>

              {/* Fasilitas */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Fasilitas Kafe</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {['Wi-Fi', 'Colokan', 'AC', 'Mushola', 'Parkir Luas'].map((facility) => {
                    const isSelected = cafeForm.facilities.includes(facility);
                    return (
                      <button
                        key={facility}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setCafeForm({
                              ...cafeForm,
                              facilities: cafeForm.facilities.filter((f) => f !== facility)
                            });
                          } else {
                            setCafeForm({
                              ...cafeForm,
                              facilities: [...cafeForm.facilities, facility]
                            });
                          }
                        }}
                        className={`text-xs px-3 py-2 rounded-xl border font-semibold transition-all duration-200 ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-md'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {facility}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCafeModal(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-6 py-2.5 rounded-xl text-sm font-bold shadow-lg transition-all"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CRITERIA CRUD */}
      {showCriteriaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-4">
              {criteriaForm.id ? 'Edit Data Kriteria' : 'Tambah Kriteria Baru'}
            </h3>
            <form onSubmit={handleSaveCriteria} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">KODE KRITERIA</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: C1"
                  value={criteriaForm.code}
                  onChange={(e) => setCriteriaForm({ ...criteriaForm, code: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">NAMA KRITERIA</label>
                <input
                  type="text"
                  required
                  value={criteriaForm.name}
                  onChange={(e) => setCriteriaForm({ ...criteriaForm, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">SIFAT</label>
                  <select
                    value={criteriaForm.type}
                    onChange={(e) => setCriteriaForm({ ...criteriaForm, type: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="benefit">Benefit</option>
                    <option value="cost">Cost</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">BOBOT AWAL</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={criteriaForm.weight}
                    onChange={(e) => setCriteriaForm({ ...criteriaForm, weight: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCriteriaModal(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-6 py-2.5 rounded-xl text-sm font-bold shadow-lg transition-all"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}