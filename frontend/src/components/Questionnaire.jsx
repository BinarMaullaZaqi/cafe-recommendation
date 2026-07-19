import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, Check, HelpCircle, RefreshCw } from 'lucide-react';

const QUESTIONS = [
  {
    code: 'C1',
    title: 'Budget & Harga Menu',
    text: 'Bagaimana preferensi Anda terkait harga menu cafe yang dicari?',
    options: [
      { label: 'Sangat Hemat / Murah (Prioritas utama menghemat biaya)', score: 5 },
      { label: 'Standard / Menengah (Harga wajar bersahabat)', score: 3 },
      { label: 'Premium / Tidak Masalah Mahal (Mementingkan rasa/kualitas daripada harga)', score: 1 },
    ]
  },
  {
    code: 'C2',
    title: 'Kelengkapan Fasilitas',
    text: 'Seberapa penting kelengkapan fasilitas (Wi-Fi kencang, banyak colokan, AC, Mushola, Parkir)?',
    options: [
      { label: 'Sangat Penting (Butuh fasilitas super lengkap untuk nugas/kerja)', score: 5 },
      { label: 'Cukup Penting (Butuh minimal Wi-Fi dan AC standar)', score: 3 },
      { label: 'Biasa Saja / Tidak Penting (Hanya untuk nongkrong singkat)', score: 1 },
    ]
  },
  {
    code: 'C3',
    title: 'Estetika & Suasana',
    text: 'Apakah Anda mencari tempat yang instagramable, aesthetic, dan nyaman?',
    options: [
      { label: 'Ya, Harus Sangat Estetik (Suka foto-foto & mementingkan vibe tempat)', score: 5 },
      { label: 'Cukup Nyaman (Estetika standar yang penting cozy)', score: 3 },
      { label: 'Biasa Saja (Lebih mementingkan menu daripada desain ruangan)', score: 1 },
    ]
  },
  {
    code: 'C4',
    title: 'Jarak & Aksesibilitas',
    text: 'Seberapa dekat kafe tersebut harus dijangkau dari pusat kota/alun-alun?',
    options: [
      { label: 'Harus Sangat Dekat (Bisa dijangkau < 5 menit / jalan kaki)', score: 5 },
      { label: 'Sedang / Tidak Masalah Berkendara (Max 10-15 menit)', score: 3 },
      { label: 'Bebas / Jauh Tidak Masalah (Demi mendapatkan tempat terbaik)', score: 1 },
    ]
  },
  {
    code: 'C5',
    title: 'Ulasan & Rating Publik',
    text: 'Apakah rating tinggi dan review positif dari orang lain sangat penting bagi Anda?',
    options: [
      { label: 'Sangat Penting (Hanya ingin mengunjungi kafe yang reputasinya terbukti bagus)', score: 5 },
      { label: 'Cukup Penting (Menghindari kafe dengan rating buruk)', score: 3 },
      { label: 'Tidak Peduli (Suka mengeksplor sendiri tanpa melihat rating)', score: 1 },
    ]
  },
  {
    code: 'C6',
    title: 'Kapasitas Tempat Duduk',
    text: 'Bagaimana rencana kelompok / rombongan Anda yang akan berkunjung?',
    options: [
      { label: 'Ramai-ramai / Nugas Kelompok (Butuh banyak meja & tempat luas)', score: 5 },
      { label: 'Sedang (Rombongan kecil 3 - 5 orang)', score: 3 },
      { label: 'Sendiri / Berdua Saja (Tidak butuh space besar)', score: 1 },
    ]
  }
];

export default function Questionnaire({ onComplete, onReset }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});

  const handleSelect = (score) => {
    const currentQuestion = QUESTIONS[step];
    setAnswers({
      ...answers,
      [currentQuestion.code]: score
    });
  };

  const handleNext = () => {
    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      onComplete(answers);
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const handleReset = () => {
    setStep(0);
    setAnswers({});
    if (onReset) onReset();
  };

  const currentQuestion = QUESTIONS[step];
  const progressPercent = Math.round(((step + 1) / QUESTIONS.length) * 100);
  const hasSelected = answers[currentQuestion.code] !== undefined;

  return (
    <div className="glass-panel rounded-2xl p-6 md:p-8 max-w-2xl mx-auto shadow-2xl relative overflow-hidden animate-fade-in border border-slate-800">
      
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl -z-10"></div>
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl -z-10"></div>

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <span className="text-xs font-bold text-amber-500 uppercase tracking-widest">Preferences Questionnaire</span>
          <h2 className="text-2xl font-bold text-white mt-1">Sesuaikan Kriteria Cafe Anda</h2>
        </div>
        <button
          onClick={handleReset}
          className="text-slate-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-slate-800"
          title="Reset Questionnaire"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-slate-800 h-2 rounded-full mb-8 overflow-hidden">
        <div 
          className="bg-gradient-to-r from-amber-500 to-orange-500 h-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        ></div>
      </div>

      {/* Question Card */}
      <div className="mb-8 min-h-[220px]">
        <div className="flex items-center gap-2 mb-2">
          <span className="bg-amber-500/20 text-amber-400 text-xs font-bold px-2.5 py-1 rounded-md">
            Pertanyaan {step + 1} dari {QUESTIONS.length}
          </span>
          <span className="text-slate-400 text-sm font-semibold">{currentQuestion.title}</span>
        </div>
        <p className="text-lg text-slate-100 font-medium mb-6 mt-3 leading-relaxed">
          {currentQuestion.text}
        </p>

        {/* Options */}
        <div className="space-y-3">
          {currentQuestion.options.map((opt, idx) => {
            const isSelected = answers[currentQuestion.code] === opt.score;
            return (
              <button
                key={idx}
                onClick={() => handleSelect(opt.score)}
                className={`w-full text-left p-4 rounded-xl border text-sm font-medium transition-all duration-200 flex items-center justify-between ${
                  isSelected
                    ? 'bg-amber-500/10 border-amber-500 text-white shadow-lg shadow-amber-500/5'
                    : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <span>{opt.label}</span>
                {isSelected && (
                  <div className="bg-amber-500 p-1 rounded-full text-slate-950">
                    <Check size={14} strokeWidth={3} />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="flex justify-between items-center pt-4 border-t border-slate-800">
        <button
          onClick={handlePrev}
          disabled={step === 0}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
            step === 0 
              ? 'text-slate-600 cursor-not-allowed' 
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ChevronLeft size={16} />
          Kembali
        </button>

        <button
          onClick={handleNext}
          disabled={!hasSelected}
          className={`gradient-btn flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold shadow-lg ${
            !hasSelected ? 'opacity-40 cursor-not-allowed transform-none shadow-none hover:from-amber-500 hover:to-amber-600' : ''
          }`}
        >
          {step === QUESTIONS.length - 1 ? 'Lihat Hasil' : 'Lanjut'}
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
