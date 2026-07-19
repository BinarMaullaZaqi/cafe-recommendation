import React, { useState, useEffect } from 'react';
import { spkAPI } from '../services/api.js';
import { Award, Filter, MapPin, Sparkles, RefreshCw, BarChart2 } from 'lucide-react';
import Questionnaire from '../components/Questionnaire.jsx';

export default function RecommendationDashboard() {
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [customWeights, setCustomWeights] = useState(null);
  const [locationFilter, setLocationFilter] = useState(''); // '' (All), 'Brebes', 'Tegal'
  const [selectedFacilities, setSelectedFacilities] = useState([]);
  const [selectedMethod, setSelectedMethod] = useState('compare'); // 'compare', 'saw', 'wp', 'topsis'
  const [showQuestionnaire, setShowQuestionnaire] = useState(true);

  // Fetch recommendations from API
  const fetchRankings = async (weights = customWeights, location = locationFilter) => {
    setLoading(true);
    try {
      const data = await spkAPI.getRecommendations(weights, location);
      if (data.success) {
        setRecommendations(data);
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!showQuestionnaire) {
      fetchRankings(customWeights, locationFilter);
    }
  }, [locationFilter]);

  const handleQuestionnaireComplete = (answers) => {
    setCustomWeights(answers);
    setShowQuestionnaire(false);
    fetchRankings(answers, locationFilter);
  };

  const handleFacilityToggle = (facility) => {
    if (selectedFacilities.includes(facility)) {
      setSelectedFacilities(selectedFacilities.filter(f => f !== facility));
    } else {
      setSelectedFacilities([...selectedFacilities, facility]);
    }
  };

  // Fungsi utilitas filter utama untuk menyaring kafe berdasarkan wilayah dan fasilitas minimal
  const filterCafes = (cafes) => {
    if (!cafes) return [];
    
    return cafes.filter(cafe => {
      // 1. Filter berdasarkan Wilayah (jika API belum menyaringnya secara penuh)
      const matchesLocation = locationFilter === '' || cafe.location === locationFilter;
      
      // 2. Filter berdasarkan Fasilitas Minimal
      const matchesFacilities = selectedFacilities.length === 0 || 
        selectedFacilities.every(facility => cafe.facilities.includes(facility));
      
      return matchesLocation && matchesFacilities;
    });
  };    

  const resetAll = () => {
    setCustomWeights(null);
    setSelectedFacilities([]);
    setLocationFilter('');
    setSelectedMethod('compare');
    setShowQuestionnaire(true);
    setRecommendations(null);
  };

  // Facility options
  const facilityOptions = ['Wi-Fi', 'Colokan', 'AC', 'Mushola', 'Parkir Luas'];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      
      {/* Questionnaire mode */}
      {showQuestionnaire ? (
        <div className="py-12">
          {/* Header Section: Sudah diperlebar max-w dan teks dibuat lebih kontras */}
          <div className="text-center max-w-3xl mx-auto mb-10 px-4">
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 leading-tight mb-4">
           Rekomendasi Cafe <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">Brebes - Tegal</span>
          </h2>
          <p className="text-slate-600 text-sm md:text-base max-w-2xl mx-auto leading-relaxed font-medium">
          Gunakan kecerdasan Sistem Pendukung Keputusan (SPK) dengan membandingkan tiga metode ilmiah: 
          <span className="text-amber-600 font-bold"> SAW</span>, 
          <span className="text-orange-600 font-bold"> WP</span>, dan 
          <span className="text-emerald-700 font-bold"> TOPSIS</span> sesuai dengan kriteria yang Anda cari.
          </p>
          </div>
          <Questionnaire onComplete={handleQuestionnaireComplete} />
        </div>
      ) : (
        /* Results mode */
        <div className="space-y-8 animate-fade-in">
          
          {/* Header Summary */}
          <div className="glass-panel rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <span className="text-xs font-bold text-amber-500 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles size={12} className="animate-pulse" /> Hasil Rekomendasi Pintar
              </span>
              <h2 className="text-2xl font-bold text-white mt-1">Perangkingan Cafe Terkalkulasi</h2>
              <p className="text-xs text-slate-400 mt-1">
                Kriteria Anda telah diterjemahkan menjadi bobot matematis untuk proses rekomendasi.
              </p>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowQuestionnaire(true)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
              >
                Ubah Preferensi
              </button>
              <button
                onClick={resetAll}
                className="gradient-btn px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5"
              >
                <RefreshCw size={14} /> Reset Semua
              </button>
            </div>
          </div>

          {/* Filter Section */}
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2">
              <Filter size={16} /> Filter & Opsi Tampilan
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Location filter */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Wilayah</label>
                <select
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="">Semua Wilayah</option>
                  <option value="Brebes">Brebes</option>
                  <option value="Tegal">Tegal</option>
                </select>
              </div>

              {/* Method filter */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Metode SPK</label>
                <select
                  value={selectedMethod}
                  onChange={(e) => setSelectedMethod(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="compare">Komparasi (SAW, WP, TOPSIS)</option>
                  <option value="saw">SAW (Simple Additive Weighting)</option>
                  <option value="wp">WP (Weighted Product)</option>
                  <option value="topsis">TOPSIS (Ideal Solution Similarity)</option>
                </select>
              </div>

              {/* Facilities Checklist */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Fasilitas Minimal</label>
                <div className="flex flex-wrap gap-2">
                  {facilityOptions.map(fac => {
                    const isSelected = selectedFacilities.includes(fac);
                    return (
                      <button
                        key={fac}
                        onClick={() => handleFacilityToggle(fac)}
                        className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-all ${
                          isSelected
                            ? 'bg-amber-500/10 border-amber-500 text-amber-400'
                            : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {fac}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Calculations / Comparison View */}
          {loading ? (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto"></div>
              <p className="text-slate-400 text-sm mt-4">Kalkulasi matriks SPK sedang berlangsung...</p>
            </div>
          ) : recommendations ? (
            <div>
              {selectedMethod === 'compare' ? (
                /* 3-Column Comparison View */
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* SAW COLUMN */}
                  <div className="glass-panel rounded-2xl p-5 border-t-4 border-t-emerald-500/50">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h3 className="font-bold text-lg text-white">SAW Method</h3>
                        <p className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold">Simple Additive Weighting</p>
                      </div>
                      <BarChart2 size={20} className="text-emerald-500" />
                    </div>
                    
                    <div className="space-y-3">
                      {filterCafes(recommendations.saw).map((cafe, idx) => (
                        <RankCard key={cafe.id} cafe={cafe} rank={idx + 1} method="saw" />
                      ))}
                      {filterCafes(recommendations.saw).length === 0 && <EmptyState />}
                    </div>
                  </div>

                  {/* WP COLUMN */}
                  <div className="glass-panel rounded-2xl p-5 border-t-4 border-t-sky-500/50">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h3 className="font-bold text-lg text-white">WP Method</h3>
                        <p className="text-[10px] text-sky-400 uppercase tracking-wider font-semibold">Weighted Product</p>
                      </div>
                      <BarChart2 size={20} className="text-sky-500" />
                    </div>

                    <div className="space-y-3">
                      {filterCafes(recommendations.wp).map((cafe, idx) => (
                        <RankCard key={cafe.id} cafe={cafe} rank={idx + 1} method="wp" />
                      ))}
                      {filterCafes(recommendations.wp).length === 0 && <EmptyState />}
                    </div>
                  </div>

                  {/* TOPSIS COLUMN */}
                  <div className="glass-panel rounded-2xl p-5 border-t-4 border-t-amber-500/50">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h3 className="font-bold text-lg text-white">TOPSIS Method</h3>
                        <p className="text-[10px] text-amber-400 uppercase tracking-wider font-semibold">Order Similarity to Ideal</p>
                      </div>
                      <BarChart2 size={20} className="text-amber-500" />
                    </div>

                    <div className="space-y-3">
                      {filterCafes(recommendations.topsis).map((cafe, idx) => (
                        <RankCard key={cafe.id} cafe={cafe} rank={idx + 1} method="topsis" />
                      ))}
                      {filterCafes(recommendations.topsis).length === 0 && <EmptyState />}
                    </div>
                  </div>

                </div>
              ) : (
                /* Detailed Single Method View */
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Award className="text-amber-500" />
                    <h3 className="text-xl font-bold text-white uppercase tracking-wide">
                      Hasil Perangkingan: {selectedMethod.toUpperCase()}
                    </h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filterCafes(recommendations[selectedMethod]).map((cafe, idx) => (
                      <div key={cafe.id} className="glass-panel rounded-2xl overflow-hidden border border-slate-800 flex flex-col glass-panel-hover">
                        <img 
                          src={cafe.image_url || 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=600'} 
                          alt={cafe.name} 
                          className="h-48 w-full object-cover"
                        />
                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start mb-2">
                              <span className="bg-slate-800 text-slate-300 text-xs px-2.5 py-1 rounded-md font-semibold flex items-center gap-1">
                                <MapPin size={12} className="text-amber-500" /> {cafe.location}
                              </span>
                              <span className="text-xs bg-amber-500/10 text-amber-400 font-extrabold px-3 py-1 rounded-full border border-amber-500/20">
                                Rank #{idx + 1}
                              </span>
                            </div>
                            
                            <h4 className="text-lg font-bold text-white mb-2">{cafe.name}</h4>
                            <p className="text-slate-400 text-xs line-clamp-2 mb-4 leading-relaxed">{cafe.description}</p>
                          </div>

                          <div>
                            <div className="flex flex-wrap gap-1.5 mb-4">
                              {cafe.facilities.map(f => (
                                <span key={f} className="text-[10px] bg-slate-900 border border-slate-850 px-2 py-1 rounded text-slate-400">
                                  {f}
                                </span>
                              ))}
                            </div>

                            <div className="flex justify-between items-center pt-3 border-t border-slate-850">
                              <span className="text-xs text-slate-400 font-medium">Nilai Preferensi</span>
                              <span className="text-sm font-black text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-md border border-amber-500/15">
                                {cafe.score}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    {filterCafes(recommendations[selectedMethod]).length === 0 && (
                      <div className="col-span-full py-12">
                        <EmptyState />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-20 glass-panel rounded-2xl">
              <p className="text-slate-400">Gagal memuat rekomendasi. Silakan refresh halaman.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Subcomponent: Mini Cafe Ranking Card inside columns
function RankCard({ cafe, rank, method }) {
  const getBadgeColor = (r) => {
    if (r === 1) return 'bg-amber-500 text-slate-950';
    if (r === 2) return 'bg-slate-300 text-slate-950';
    if (r === 3) return 'bg-amber-700 text-white';
    return 'bg-slate-800 text-slate-300';
  };

  const getScoreColor = (m) => {
    if (m === 'saw') return 'text-emerald-400 bg-emerald-500/5 border-emerald-500/10';
    if (m === 'wp') return 'text-sky-400 bg-sky-500/5 border-sky-500/10';
    return 'text-amber-400 bg-amber-500/5 border-amber-500/10';
  };

  return (
    <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-3 flex justify-between items-center gap-3 glass-panel-hover duration-200">
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-sm ${getBadgeColor(rank)}`}>
          {rank}
        </div>
        <div>
          <h4 className="font-bold text-sm text-white line-clamp-1">{cafe.name}</h4>
          <span className="text-[10px] text-slate-500 flex items-center gap-0.5 mt-0.5">
            <MapPin size={10} className="text-amber-500" /> {cafe.location}
          </span>
        </div>
      </div>

      <div className={`text-xs font-black border px-2 py-1 rounded-md ${getScoreColor(method)}`}>
        {cafe.score}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-10 border border-dashed border-slate-800 rounded-xl bg-slate-900/20">
      <p className="text-slate-500 text-xs">Tidak ada kafe yang sesuai dengan filter.</p>
    </div>
  );
}