import React, { useState } from 'react';
import { CitizenTab, TrashReport, QuizQuestion } from '../types';
import { initialQuizQuestions, initialReports } from '../data';
import { 
  Menu, BookOpen, Map, Award, AlertCircle, Search, Bell, Settings, ArrowLeft, 
  CheckCircle2, Play, Download, Sparkles, LogOut, Check, Heart, Send, Upload, Info
} from 'lucide-react';

interface EduGuideProps {
  onBackToHome: () => void;
  userPoints: number;
  setUserPoints: React.Dispatch<React.SetStateAction<number>>;
}

export default function EduGuide({ onBackToHome, userPoints, setUserPoints }: EduGuideProps) {
  const [activeTab, setActiveTab] = useState<CitizenTab>('edu');
  const [reports, setReports] = useState<TrashReport[]>(initialReports);
  const [progressPercent, setProgressPercent] = useState<number>(75);
  
  // Quiz specific states
  const [currentQuizIndex, setCurrentQuizIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);
  
  // Tutorial Video Modal/Player state
  const [playingVideo, setPlayingVideo] = useState<boolean>(false);
  
  // Map interactive states
  const [selectedMapPin, setSelectedMapPin] = useState<string>('Bratang');
  
  // Form Report state
  const [reportTitle, setReportTitle] = useState<string>('');
  const [reportLocation, setReportLocation] = useState<string>('');
  const [reportDesc, setReportDesc] = useState<string>('');
  const [reportType, setReportType] = useState<string>('Organik');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Submit report handler
  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTitle || !reportLocation || !reportDesc) {
      triggerToast('Mohon lengkapi seluruh field laporan!');
      return;
    }
    
    const newReport: TrashReport = {
      id: `R${reports.length + 1}`,
      title: reportTitle,
      location: reportLocation,
      description: reportDesc,
      timestamp: 'Baru saja',
      status: 'Diproses',
      imageUrl: reportType === 'B3' 
        ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuDk_nMN8R__iX_eSdGzkBPXcNJq8tyaoQJEJTYmSvsXLa2mOgUFvVry3vgAhgmEhQqcuwCKi2PHsSXaZ6D8epOEX5YtDg3DMqoNASc3GchRzPI1pqfc5RNjn_FvXt7PcPu_sLFhZnf0ivA8o7KYwK7iBiawvn9lLMzqh0YL0YsBu7lvVjcqJZxL18lqefH3jVcTMJadD13mLMS-JCN8Xo2pov6jI_hOAPIV5_OvuRLPD8KwdL37Ajwgqo30sfMvIj8ebVhYL4rWFbc'
        : 'https://lh3.googleusercontent.com/aida-public/AB6AXuAwMsiSXgLzF7Jwp0AFquPpWFqh8XBGW0UVjRz9195pLgXEFQa9PvnENIUytVwFwAvKgPZK2FMJCboxCpvYFDUamFkItuPqZUdR9WZ8MtFVAwSWfWKjVQSEtDd7RXftiRKghfYg8eKcPdcd1EpRBI8L1hrVixtJ9asFVQWf9Ie57g-tBFb3ARj8gZS2ZsnWEC8Qrk4zgJQONwYNMODzzK4itgAlhZVCBOB161LwldCfaxNLltIm8GgO55zTMJ-LEAGrUNehHNBOM4c',
      likes: 0
    };

    setReports([newReport, ...reports]);
    setReportTitle('');
    setReportLocation('');
    setReportDesc('');
    triggerToast('Laporan berhasil disubmit ke DLH City Command!');
    setUserPoints(prev => prev + 25); // reward points
    setProgressPercent(prev => Math.min(prev + 5, 100));
  };

  const answerQuizOption = (optionIdx: number) => {
    if (isAnswered) return;
    setSelectedOption(optionIdx);
  };

  const submitQuizAnswer = () => {
    if (selectedOption === null || isAnswered) return;
    setIsAnswered(true);
    const correctIdx = initialQuizQuestions[currentQuizIndex].correctAnswerIndex;
    if (selectedOption === correctIdx) {
      setScore(prev => prev + 1);
      setUserPoints(prev => prev + 25);
    }
  };

  const nextQuizQuestion = () => {
    setSelectedOption(null);
    setIsAnswered(false);
    if (currentQuizIndex < initialQuizQuestions.length - 1) {
      setCurrentQuizIndex(prev => prev + 1);
    } else {
      setQuizCompleted(true);
      triggerToast('Selamat! Anda selesai menyelesaikan Quiz!');
    }
  };

  const restartQuiz = () => {
    setCurrentQuizIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setQuizCompleted(false);
  };

  const likeReport = (id: string) => {
    setReports(prev => prev.map(rep => {
      if (rep.id === id) {
        return { ...rep, likes: rep.likes + 1 };
      }
      return rep;
    }));
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#1b1c1c] flex flex-col relative pb-16 md:pb-0">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[#0d631b] text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-xs">
          <CheckCircle2 className="w-5 h-5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="bg-white border-b border-[#bfcaba] fixed top-0 left-0 w-full px-6 h-16 flex justify-between items-center z-40 shadow-sm">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBackToHome}
            className="p-2 hover:bg-gray-100 rounded-full text-gray-500 hover:text-primary transition-all md:hidden cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-[#0d631b] rounded-lg text-white font-bold text-xs"><BookOpen className="w-4 h-4"/></span>
            <span className="font-headline font-semibold text-lg text-primary">SmartTrash Citizen</span>
          </div>
        </div>

        {/* Search inside header for desktop layout */}
        <div className="flex-1 max-w-md mx-8 hidden md:block">
          <div className="relative flex items-center">
            <Search className="absolute left-3 text-[#40493d] w-4 h-4" />
            <input 
              type="text" 
              placeholder="Cari panduan edukasi atau titik TPS..." 
              className="w-full pl-10 pr-4 py-1.5 bg-[#efeded] text-[#1b1c1c] rounded-full border-none focus:ring-1 focus:ring-[#0d631b] text-xs"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-emerald-50 text-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-full border border-emerald-100 flex items-center gap-1.5 shadow-sm">
            <Sparkles className="w-4 h-4 text-[#7a4b00] animate-pulse" />
            <span>Poin: <strong className="text-secondary">{userPoints} pts</strong></span>
          </div>
          
          <button className="material-symbols-outlined text-primary p-2 hover:bg-[#efeded] rounded-full cursor-pointer relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full animate-bounce" />
          </button>
          
          <button 
            onClick={onBackToHome}
            title="Keluar / Back to Home"
            className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-[#D32F2F] px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">Keluar</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="pt-16 pb-12 flex-1 max-w-7xl w-full mx-auto flex">
        
        {/* Sidebar Nav (Desktop) */}
        <aside className="hidden md:flex flex-col w-64 bg-[#efeded] p-4 border-r border-[#bfcaba] fixed h-[calc(100vh-64px)] overflow-y-auto space-y-2">
          
          <div className="p-4 bg-emerald-700/10 rounded-2xl border border-emerald-800/15 mb-4">
            <p className="text-[10px] uppercase font-bold text-[#0d631b]">PENGGUNA DEMO</p>
            <h4 className="text-sm font-semibold text-gray-800 leading-tight">Warga Peduli Lingkungan</h4>
            <div className="mt-2 text-xs text-gray-500">DKI Jakarta Area</div>
          </div>

          <nav className="flex-1 space-y-1.5">
            <button 
              onClick={() => setActiveTab('edu')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-left text-xs font-semibold cursor-pointer ${activeTab === 'edu' ? 'bg-[#0d631b] text-white shadow-md' : 'text-gray-700 hover:bg-[#e3e2e2]'}`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Panduan Edukasi</span>
            </button>

            <button 
              onClick={() => setActiveTab('map')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-left text-xs font-semibold cursor-pointer ${activeTab === 'map' ? 'bg-[#0d631b] text-white shadow-md' : 'text-gray-700 hover:bg-[#e3e2e2]'}`}
            >
              <Map className="w-4 h-4" />
              <span>Peta TPS &amp; Jalur</span>
            </button>

            <button 
              onClick={() => setActiveTab('quiz')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-left text-xs font-semibold cursor-pointer ${activeTab === 'quiz' ? 'bg-[#0d631b] text-white shadow-md' : 'text-gray-700 hover:bg-[#e3e2e2]'}`}
            >
              <Award className="w-4 h-4" />
              <span>Kuis Interaktif</span>
            </button>

            <button 
              onClick={() => setActiveTab('report')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-left text-xs font-semibold cursor-pointer ${activeTab === 'report' ? 'bg-[#0d631b] text-white shadow-md' : 'text-gray-700 hover:bg-[#e3e2e2]'}`}
            >
              <AlertCircle className="w-4 h-4" />
              <span>Lapor Sampah Liar</span>
            </button>
          </nav>

          <div className="pt-4 border-t border-gray-300">
            <button 
              onClick={onBackToHome}
              className="w-full bg-[#D32F2F] hover:bg-red-700 text-white font-semibold py-2.5 rounded-lg text-xs shadow-sm transition-all focus:outline-none cursor-pointer text-center"
            >
              Menu Utama
            </button>
          </div>
        </aside>

        {/* Actual content placeholder */}
        <main className="flex-1 md:ml-64 p-4 lg:p-6 overflow-x-hidden">
          
          {/* TAB 1: INTERACTIVE EDUCATION */}
          {activeTab === 'edu' && (
            <div className="space-y-6">
              
              {/* Hero Banner Section */}
              <section className="relative h-60 md:h-72 rounded-[30px] overflow-hidden shadow-lg bg-emerald-950 flex items-center px-6 md:px-12 text-[#cbffc2]">
                <div className="z-10 max-w-2xl">
                  <span className="bg-emerald-800 text-[#cbffc2] text-[10px] font-bold tracking-widest px-3 py-1 rounded-full mb-3 inline-block uppercase">PROGRAM SMART CITY 2026</span>
                  <h1 className="text-xl md:text-3xl font-extrabold text-white mb-2 leading-tight">Panduan Edukasi Interaktif</h1>
                  <p className="text-xs md:text-sm text-gray-100 opacity-90 max-w-xl">
                    Mari belajar mengelola sampah dengan benar untuk mewujudkan kota yang lebih bersih, hijau, dan bebas tumpukan sampah bagi masa depan anak cucu kita.
                  </p>
                </div>
                {/* Background Decoration */}
                <div className="absolute right-0 top-0 h-full w-1/3 opacity-15 hidden md:block select-none">
                  <BookOpen className="w-64 h-64 text-[#cbffc2] stroke-1 absolute transform translate-x-12 translate-y-8" />
                </div>
              </section>

              {/* Grid 2 Column: Progress & Tantangan */}
              <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Progress Card */}
                <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-[#bfcaba]">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold text-sm flex items-center gap-2 text-gray-800">
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                      Progress Belajar Anda
                    </h3>
                    <span className="text-primary font-bold text-xs">{progressPercent}% Selesai</span>
                  </div>
                  
                  {/* Custom progress tracker bar */}
                  <div className="w-full bg-[#efeded] rounded-full h-3.5 mb-6 overflow-hidden">
                    <div className="bg-[#0d631b] h-full rounded-full transition-all duration-700" style={{ width: `${progressPercent}%` }}></div>
                  </div>

                  {/* Highlights Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-[#f5f3f3] p-4 rounded-2xl text-center">
                      <span className="text-xl font-bold text-primary block">12</span>
                      <span className="text-[10px] text-gray-500 font-medium font-sans">Modul Selesai</span>
                    </div>
                    <div className="bg-[#f5f3f3] p-4 rounded-2xl text-center">
                      <span className="text-xl font-bold text-primary block">{userPoints}</span>
                      <span className="text-[10px] text-gray-500 font-medium">Poin Terkumpul</span>
                    </div>
                    <div className="bg-[#f5f3f3] p-4 rounded-2xl text-center">
                      <span className="text-xl font-bold text-primary block">05</span>
                      <span className="text-[10px] text-gray-500 font-medium">Lencana Baru</span>
                    </div>
                    <div className="bg-[#f5f3f3] p-4 rounded-2xl text-center">
                      <span className="text-xl font-bold text-primary block">02</span>
                      <span className="text-[10px] text-gray-500 font-medium">Kuis Menunggu</span>
                    </div>
                  </div>
                </div>

                {/* Challenge of the week */}
                <div className="bg-[#0d631b] text-white p-6 rounded-3xl shadow-md relative overflow-hidden group hover:scale-[1.01] transition-all flex flex-col justify-between">
                  <div className="relative z-10">
                    <span className="inline-block px-2 py-0.5 bg-yellow-400 text-emerald-950 font-bold rounded text-[9px] uppercase mb-2">HOT CHALLENGE</span>
                    <h3 className="font-bold text-base mb-1.5">Tantangan Minggu Ini</h3>
                    <p className="text-xs text-emerald-100 opacity-90 leading-relaxed">
                      Selesaikan kuis 'Identifikasi Limbah Rumah Tangga' untuk meraih bonus <strong>+50 poin</strong> tambahan!
                    </p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('quiz')}
                    className="relative z-10 bg-white hover:bg-[#cbffc2] text-[#0d631b] text-xs font-bold w-full py-2.5 rounded-xl mt-6 transition-all shadow-sm cursor-pointer"
                  >
                    Mulai Sekarang
                  </button>
                  <Sparkles className="absolute -bottom-6 -right-6 w-32 h-32 text-emerald-400/10 stroke-1 transform rotate-12" />
                </div>
              </section>

              {/* waste sorting taxonomy with hotlinks */}
              <section className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-bold text-gray-950 tracking-tight">Kategori Pemilahan Sampah Utama</h2>
                  <span className="text-xs text-primary font-medium">3 Kategori Sensus</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* ORGANIC */}
                  <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-[#bfcaba] group hover:shadow-md transition-all flex flex-col justify-between">
                    <div>
                      <div className="h-44 overflow-hidden relative">
                        <img 
                          className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700" 
                          referrerPolicy="no-referrer"
                          alt="Sampah Organik"
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuAwMsiSXgLzF7Jwp0AFquPpWFqh8XBGW0UVjRz9195pLgXEFQa9PvnENIUytVwFwAvKgPZK2FMJCboxCpvYFDUamFkItuPqZUdR9WZ8MtFVAwSWfWKjVQSEtDd7RXftiRKghfYg8eKcPdcd1EpRBI8L1hrVixtJ9asFVQWf9Ie57g-tBFb3ARj8gZS2ZsnWEC8Qrk4zgJQONwYNMODzzK4itgAlhZVCBOB161LwldCfaxNLltIm8GgO55zTMJ-LEAGrUNehHNBOM4c" 
                        />
                        <span className="absolute top-3 left-3 bg-[#0d631b] text-white text-[9px] font-bold px-2 py-0.5 rounded-md">MUDAH DEGRADASI</span>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center gap-1.5 mb-2">
                          <div className="w-2.5 h-2.5 bg-[#4CAF50] rounded-full animate-pulse" />
                          <span className="text-[10px] font-bold text-[#4CAF50]">ORGANIK</span>
                        </div>
                        <h4 className="font-bold text-sm text-gray-900 mb-1">Sampah Organik</h4>
                        <p className="text-xs text-gray-600 leading-relaxed mb-3">
                          Sisa makanan, potongan sayur daun, ampas buah, dan pekarangan kayu yang bisa diolah kembali menjadi pupuk kompos kaya nutrisi.
                        </p>
                      </div>
                    </div>
                    <div className="p-4 pt-0">
                      <div className="flex flex-wrap gap-1.5">
                        <span className="bg-gray-100 px-2 py-1 rounded text-[10px] font-medium text-gray-600">Sisa Makanan</span>
                        <span className="bg-gray-100 px-2 py-1 rounded text-[10px] font-medium text-gray-600">Kulit Buah</span>
                        <span className="bg-emerald-50 text-emerald-800 px-2 py-1 rounded text-[10px] font-medium">+5 Lainnya</span>
                      </div>
                    </div>
                  </div>

                  {/* ANORGANIC */}
                  <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-[#bfcaba] group hover:shadow-md transition-all flex flex-col justify-between">
                    <div>
                      <div className="h-44 overflow-hidden relative">
                        <img 
                          className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700" 
                          referrerPolicy="no-referrer"
                          alt="Sampah Anorganik"
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBE4THFN_U3CYB9HPOnpDm0fW8EctQ94IRL4LRED8lGFY-wad2xPk0q6uCRAboE7bL2MxtgqLaR_0ynrdbwFQ9u7Vm4j9nmNOrGUjyJ09nNaZuUhR4yBmkeeVPHSVi27tlt67jvUTr2nF5-vDcV0LbVlsLOBp56hiSRqoglMAc54pTQK4ufFZz2syMRNIxnvNibf4fvFUAy36z0h1mnhVOKLUSw1XbqUdnU93uhKZYehuPlI9HMPSXiZrD5eif5QHT7npiHByoxTqM" 
                        />
                        <span className="absolute top-3 left-3 bg-amber-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-md">EKONOMI TINGGI</span>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center gap-1.5 mb-2">
                          <div className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-pulse" />
                          <span className="text-[10px] font-bold text-amber-500 font-headline">DAPAT DIDAUR ULANG</span>
                        </div>
                        <h4 className="font-bold text-sm text-gray-900 mb-1">Sampah Anorganik</h4>
                        <p className="text-xs text-gray-600 leading-relaxed mb-3">
                          Wadah botol plastik, gelas kaca, botol kaleng, koran karton yang memiliki nilai daur materi sekunder untuk industri.
                        </p>
                      </div>
                    </div>
                    <div className="p-4 pt-0">
                      <div className="flex flex-wrap gap-1.5">
                        <span className="bg-gray-100 px-2 py-1 rounded text-[10px] font-medium text-gray-600">Botol Kaleng</span>
                        <span className="bg-gray-100 px-2 py-1 rounded text-[10px] font-medium text-gray-600">Plastik PET</span>
                        <span className="bg-amber-50 text-amber-800 px-2 py-1 rounded text-[10px] font-medium">+8 Lainnya</span>
                      </div>
                    </div>
                  </div>

                  {/* HAZARDOUS B3 */}
                  <div className="bg-red-50/50 rounded-3xl overflow-hidden shadow-sm border border-red-200 group hover:shadow-md transition-all flex flex-col justify-between">
                    <div>
                      <div className="h-44 overflow-hidden relative">
                        <img 
                          className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700" 
                          referrerPolicy="no-referrer"
                          alt="Limbah B3"
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDk_nMN8R__iX_eSdGzkBPXcNJq8tyaoQJEJTYmSvsXLa2mOgUFvVry3vgAhgmEhQqcuwCKi2PHsSXaZ6D8epOEX5YtDg3DMqoNASc3GchRzPI1pqfc5RNjn_FvXt7PcPu_sLFhZnf0ivA8o7KYwK7iBiawvn9lLMzqh0YL0YsBu7lvVjcqJZxL18lqefH3jVcTMJadD13mLMS-JCN8Xo2pov6jI_hOAPIV5_OvuRLPD8KwdL37Ajwgqo30sfMvIj8ebVhYL4rWFbc" 
                        />
                        <span className="absolute top-3 left-3 bg-red-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-md uppercase">BERBAHAYA &amp; TOKSIK</span>
                      </div>
                      <div className="p-4 pt-3">
                        <div className="flex items-center gap-1.5 mb-2">
                          <div className="w-2.5 h-2.5 bg-red-600 rounded-full animate-ping" />
                          <span className="text-[10px] font-bold text-red-600">BAHAYA &amp; BERACUN</span>
                        </div>
                        <h4 className="font-bold text-sm text-gray-900 mb-1">Limbah B3</h4>
                        <p className="text-xs text-gray-600 leading-relaxed mb-3">
                          Produk baterai bekas, wadah kemasan aerosol, botol racun serangga, komponen paku neon yang harus ditampung di pos tertutup.
                        </p>
                      </div>
                    </div>
                    <div className="p-4 pt-0">
                      <div className="flex flex-wrap gap-1.5">
                        <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-[10px] font-semibold">Baterai Bekas</span>
                        <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-[10px] font-semibold">Lampu Fluoresen</span>
                        <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-[10px] font-semibold">Cairan Kimia</span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Video tutorial session */}
              <section className="bg-white p-6 md:p-8 rounded-[40px] shadow-sm border border-gray-200">
                <div className="flex flex-col lg:flex-row gap-8">
                  <div className="lg:w-1/2 flex flex-col justify-between">
                    <div>
                      <h2 className="text-lg md:text-xl font-bold text-gray-900 mb-2">Tips Mengolah Sampah Rumah Tangga</h2>
                      <p className="text-xs text-gray-600 leading-relaxed mb-4">
                        Tonton video panduan edukasi singkat berdurasi 4 menit mengenai cara menyortir sampah langsung dari dapur Anda secara ringkas dan higienis.
                      </p>
                      
                      <div className="space-y-3.5 mb-6">
                        <div className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded-full bg-emerald-50 text-primary flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-xs text-gray-800">Persiapan 3 Wadah Sampah</h4>
                            <p className="text-[11px] text-gray-500">Siapkan tong kecil teratur untuk organik basah, daur ulang kering, dan B3.</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded-full bg-emerald-50 text-primary flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-xs text-gray-800">Bilas Wadah Plastik</h4>
                            <p className="text-[11px] text-gray-500">Bilas wadah sisa makanan agar bersih dan tidak menarik lalat/organisme busuk.</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={() => setPlayingVideo(true)}
                      className="flex items-center justify-center gap-2 bg-[#0d631b] hover:bg-emerald-800 text-white font-bold px-6 py-3 rounded-2xl text-xs transition-transform transform active:scale-95 cursor-pointer max-w-sm"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      Tonton Video Tutorial Lengkap
                    </button>
                  </div>

                  {/* Video Thumbnail block */}
                  <div className="lg:w-1/2">
                    <div 
                      onClick={() => setPlayingVideo(true)}
                      className="aspect-video bg-gray-900 rounded-3xl overflow-hidden shadow-inner relative cursor-pointer group"
                    >
                      <img 
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-all duration-300" 
                        referrerPolicy="no-referrer"
                        alt="Kitchen Video Guide"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuB1xIpFl5vMHhyCvT1uVzZktJFQLhSZF9oIoqCg2-oCS3gQi6EUov8UQEoZSIYrGh9ZDjwvHbap7Jb4YY0l6uMDpFVVaOSlK9_u0Fw4bmWW9F5fznwPozVQdYHxS7evESySvbZWV2KUVdlWDBE261x6vU6gvO6ZkwPmmkkaaMcAG4C-EE4qoRNZw2whTaC0V6Axbma_VlWtyZPDq8vQce2HgBPlI9Wp7x2UCyzLSyC-K_4ovLNq-zfXTnIyxfU_HGt9MDSvORsv-WA" 
                      />
                      
                      {/* Play Button visual overlay */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="bg-white text-primary p-4 rounded-full shadow-lg group-hover:scale-110 transition-transform">
                          <Play className="w-6 h-6 fill-primary translate-x-0.5" />
                        </div>
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center text-white bg-black/50 backdrop-blur-md px-3 py-1 rounded-xl text-[10px] font-semibold">
                        <span>Durasi: 04:20 Menit</span>
                        <span className="text-[#cbffc2] animate-pulse font-bold">Kualitas HD</span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Quiz Call to action Box */}
              <section className="text-center py-10 px-6 bg-emerald-50 rounded-[40px] border-2 border-dashed border-[#0d631b]/30">
                <span className="material-symbols-outlined text-4xl text-[#0d631b] mb-2 font-bold block">school</span>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Siap untuk Uji Pengetahuan Anda?</h3>
                <p className="text-xs text-gray-600 max-w-lg mx-auto mb-6 leading-relaxed">
                  Dapatkan sertifikasi resmi <strong>'Duta Kebersihan SmartTrash'</strong> dengan menyelesaikan kuis Interaktif kami mengenai pemilahan sampah.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button 
                    onClick={() => setActiveTab('quiz')}
                    className="bg-[#0d631b] hover:bg-emerald-800 text-white px-8 py-3 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-md"
                  >
                    Mulai Sertifikasi Sekarang
                  </button>
                  <a
                    href="https://lh3.googleusercontent.com/aida-public/AB6AXuDRib61f0g9Xwv5DFYQpQ2MUyHa25VRTbdiX_L1HYLA36vujBrC6SaNUUCOn2bIHY6xNgrltEUWepQ9BRNs9xeADiywIq1H2XTZhuuSEYbBDiWyPshouXFwgC1UBS48wD2xNCUjx2e_9aRtTjPKysueqxCVAQc2ss3ttFDTEFSbDAOPV-yhKUdlW_pA3p1h3PcSdyXdffBuR0jgqZh2ujktYnbsC-vuk70g67Zm_NiU7_pHRx2W9-M35B-x3V6kxbg0-L0TG2Mf7vY"
                    target="_blank"
                    className="bg-white border border-[#bfcaba] hover:bg-gray-50 text-gray-700 px-8 py-3 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-sm flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Unduh Modul PDF
                  </a>
                </div>
              </section>

              {/* Active Tutorial Video Modal */}
              {playingVideo && (
                <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-3xl overflow-hidden max-w-2xl w-full shadow-2xl relative">
                    <div className="p-4 bg-primary text-white flex justify-between items-center">
                      <h4 className="font-semibold text-xs">Video Tutorial Pemilahan Sampah Dapur</h4>
                      <button 
                        onClick={() => setPlayingVideo(false)}
                        className="bg-emerald-800 hover:bg-emerald-950 px-3 py-1 rounded-lg text-xs cursor-pointer"
                      >
                        Tutup
                      </button>
                    </div>
                    
                    {/* Simulated Player */}
                    <div className="aspect-video bg-black flex items-center justify-center text-white relative">
                      <Play className="w-12 h-12 text-[#cbffc2] opacity-80 animate-ping absolute" />
                      <div className="z-10 text-center p-6 bg-black/60 backdrop-blur-sm max-w-md rounded-2xl mx-4">
                        <p className="text-xs text-yellow-400 font-bold mb-1 uppercase tracking-wider">SIPUTARAN TUTORIAL</p>
                        <h5 className="font-bold text-sm mb-2">Mengolah Organik &amp; Anorganik Rumah Tangga</h5>
                        <p className="text-[11px] text-gray-300">Menayangkan video simulasi penanganan sampah dapur organik menggunakan komposter mini bio-reaktor.</p>
                        <button 
                          onClick={() => { setPlayingVideo(false); triggerToast("Selesai menonton tutorial! +10 poin"); setUserPoints(p => p + 10); }}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-lg text-[10px] mt-4"
                        >
                          Selesaikan &amp; Ambil Poin
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 2: NEIGHBORHOOD MAPS (Bratang, Menur, Keputih) */}
          {activeTab === 'map' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-[#bfcaba]">
                <div className="mb-4">
                  <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                    <Map className="w-5 h-5 text-primary" />
                    Peta TPS &amp; Lokasi Pengambilan Sampah
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Gunakan peta interaktif di bawah ini untuk melihat kondisi keterisian dan kapasitas tong sampah TPS di sekitar Anda.
                  </p>
                </div>

                {/* Simulated Interactive Map */}
                <div className="relative h-[480px] bg-slate-200 rounded-2xl overflow-hidden border border-gray-200 shadow-inner group">
                  <div 
                    className="absolute inset-0 bg-cover bg-center grayscale-30 opacity-80 group-hover:grayscale-0 transition-all duration-700"
                    style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuBXOlIIWR2YZg7OfY8Enj2Ne7-kXKj8Mo7UxlB2TZYsKMF3dQ4xEMkfyrhGnjFE1eoE2M98URuaAT6t905QyGD8v5DNbV7ilAzhCPzNfvgwBmwtX-ft9jg6IFDbcwuvuNWSKPp7KzNhNcN9Hc71Q8_Y6JtJT7boLc1_Y9xPlwiR8rKkrXGL6XMhSxKMa_Br7wW4xIOVNZA2N_sZwqYejCRLrmO6UJ9p6BsP1Xv3ouiGVM4Utpd_qdq-ABth1YfgbO38dAy8rHwzAGw')` }}
                  />
                  
                  {/* Glowing Route Polyline Sim */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                    <path 
                      d="M 120,40 L 180,90 Q 240,140 300,100 T 450,220 L 520,310 Z" 
                      fill="none" 
                      stroke="#4CAF50" 
                      strokeWidth="6" 
                      strokeLinecap="round"
                      strokeDasharray="10, 4"
                      className="animate-pulse"
                    />
                  </svg>

                  {/* Interactive Pins on Map (Bratang, Menur, Keputih) */}
                  
                  {/* Pin 1: Bratang (Green/Empty) */}
                  <div 
                    onClick={() => setSelectedMapPin('Bratang')}
                    className="absolute top-[30%] left-[28%] -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 group"
                  >
                    <div className="flex flex-col items-center">
                      <div className="bg-white px-2 py-0.5 rounded-md shadow text-[10px] font-bold text-gray-700 border border-emerald-300 group-hover:scale-105 transition-transform">
                        Bratang
                      </div>
                      <div className="w-8 h-8 rounded-full bg-[#4CAF50] border-4 border-white shadow-lg flex items-center justify-center mt-1 text-white text-[10px] font-bold">
                        30%
                      </div>
                    </div>
                  </div>

                  {/* Pin 2: Menur (Red/Full) */}
                  <div 
                    onClick={() => setSelectedMapPin('Menur')}
                    className="absolute top-[20%] left-[74%] -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 group"
                  >
                    <div className="flex flex-col items-center">
                      <div className="bg-white px-2 py-0.5 rounded-md shadow text-[10px] font-bold text-gray-700 border border-red-300 group-hover:scale-105 transition-transform">
                        Menur
                      </div>
                      <div className="w-8 h-8 rounded-full bg-[#D32F2F] border-4 border-white shadow-lg flex items-center justify-center mt-1 text-white text-[10px] font-bold animate-pulse">
                        90%
                      </div>
                    </div>
                  </div>

                  {/* Pin 3: Keputih (Orange/Medium) */}
                  <div 
                    onClick={() => setSelectedMapPin('Keputih')}
                    className="absolute top-[65%] left-[58%] -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 group"
                  >
                    <div className="flex flex-col items-center">
                      <div className="bg-white px-2 py-0.5 rounded-md shadow text-[10px] font-bold text-gray-700 border border-amber-300 group-hover:scale-105 transition-transform">
                        Keputih
                      </div>
                      <div className="w-8 h-8 rounded-full bg-amber-500 border-4 border-white shadow-lg flex items-center justify-center mt-1 text-white text-[10px] font-bold">
                        65%
                      </div>
                    </div>
                  </div>

                  {/* Floating directions card for selected pin */}
                  <div className="absolute bottom-4 left-4 right-4 md:right-auto md:max-w-xs bg-white/95 backdrop-blur-sm p-4 rounded-2xl shadow-xl border border-gray-200 z-30">
                    <span className="text-[9px] uppercase font-bold text-primary block tracking-wider">TPS SEBAGAI STATUS</span>
                    <h3 className="font-extrabold text-sm text-gray-900 mt-0.5">TPS {selectedMapPin} Kota</h3>
                    
                    <div className="my-2.5 space-y-1.5 text-xs text-gray-600">
                      <div className="flex justify-between">
                        <span>Kapasitas Isi:</span>
                        <strong className={
                          selectedMapPin === 'Bratang' ? 'text-green-600' :
                          selectedMapPin === 'Menur' ? 'text-red-600 font-bold' : 'text-amber-600'
                        }>
                          {selectedMapPin === 'Bratang' ? '30% Kosong/Senggang' :
                           selectedMapPin === 'Menur' ? '90% Penuh Kritis' : '65% Terisi Sedang'}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Terakhir Sensus:</span>
                        <span>15 Menit Lalu</span>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-3.5">
                      <button 
                        onClick={() => triggerToast(`Mengambil rute terpendek ke TPS ${selectedMapPin}...`)}
                        className="flex-1 bg-primary hover:bg-emerald-800 text-white font-bold py-2 rounded-lg text-[10px] transition-all cursor-pointer"
                      >
                        Petunjuk Rute
                      </button>
                      <button 
                        onClick={() => { setActiveTab('report'); setReportLocation(`TPS ${selectedMapPin}`); }}
                        className="bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold p-2 rounded-lg border border-amber-200 text-[10px]"
                        title="Laporkan tumpukan sampah basah di area ini"
                      >
                        Laporkan Macet
                      </button>
                    </div>
                  </div>
                </div>

                {/* Info map legend */}
                <div className="flex flex-wrap gap-4 mt-4 text-xs font-medium text-gray-700 bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-[#4CAF50] border-2 border-white shadow-sm inline-block" />
                    <span>Hijau (Kapasitas &lt; 40%)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-amber-500 border-2 border-white shadow-sm inline-block" />
                    <span>Kuning (Kapasitas 40% - 80%)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-[#D32F2F] border-2 border-white shadow-sm inline-block animate-pulse" />
                    <span>Merah (Penuh Kritis &gt; 80%)</span>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 3: QUIZ INTARAKTIF (Sertifikasi & Poin) */}
          {activeTab === 'quiz' && (
            <div className="space-y-6">
              <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-[#bfcaba] max-w-2xl mx-auto">
                <div className="border-b border-gray-100 pb-4 mb-6">
                  <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-600" />
                    Uji Pengetahuan: Kuis Edukasi SmartTrash
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Jawab seluruh pertanyaan dengan benar dan tunjukkan pemahaman Anda tentang pemilahan sampah untuk mendapatkan <strong>+25 poin per jawaban benar</strong>.
                  </p>
                </div>

                {!quizCompleted ? (
                  <div>
                    {/* Progress Question count */}
                    <div className="flex justify-between items-center text-xs text-gray-600 mb-3 font-semibold">
                      <span>Pertanyaan {currentQuizIndex + 1} dari {initialQuizQuestions.length}</span>
                      <span>Skor Saat Ini: {score} / {currentQuizIndex}</span>
                    </div>

                    {/* Question description */}
                    <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-600/10 mb-6">
                      <p className="font-bold text-sm text-gray-900">
                        {initialQuizQuestions[currentQuizIndex].question}
                      </p>
                    </div>

                    {/* Options list */}
                    <div className="space-y-3 mb-6">
                      {initialQuizQuestions[currentQuizIndex].options.map((option, index) => {
                        let optionStyle = "border-gray-200 bg-white hover:bg-gray-50";
                        const isCorrect = index === initialQuizQuestions[currentQuizIndex].correctAnswerIndex;
                        
                        if (isAnswered) {
                          if (index === selectedOption) {
                            optionStyle = isCorrect ? "bg-emerald-100 border-emerald-400 text-emerald-900" : "bg-red-100 border-red-300 text-red-900";
                          } else if (isCorrect) {
                            optionStyle = "bg-emerald-50 border-emerald-300 text-emerald-900";
                          } else {
                            optionStyle = "opacity-60 bg-gray-50 border-gray-100";
                          }
                        } else if (selectedOption === index) {
                          optionStyle = "border-primary bg-emerald-50/80 text-primary";
                        }

                        return (
                          <button 
                            key={index}
                            onClick={() => answerQuizOption(index)}
                            disabled={isAnswered}
                            className={`w-full p-3.5 text-left text-xs font-medium rounded-xl border transition-all cursor-pointer flex items-center justify-between ${optionStyle}`}
                          >
                            <span>{option}</span>
                            {isAnswered && isCorrect && <span className="text-emerald-700 font-bold font-mono text-xs">✓ BENAR</span>}
                            {isAnswered && !isCorrect && index === selectedOption && <span className="text-red-700 font-bold font-mono text-xs">✗ SALAH</span>}
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation details block */}
                    {isAnswered && (
                      <div className="bg-[#efeded] p-4 rounded-xl text-xs text-gray-700 mb-6 flex gap-2">
                        <Info className="w-5 h-5 text-[#0d631b] shrink-0" />
                        <div>
                          <strong className="block text-gray-900 mb-0.5">Penjelasan Edukasi:</strong>
                          <p>{initialQuizQuestions[currentQuizIndex].explanation}</p>
                        </div>
                      </div>
                    )}

                    {/* Controls */}
                    <div className="flex gap-3 justify-end">
                      {selectedOption !== null && !isAnswered && (
                        <button 
                          onClick={submitQuizAnswer}
                          className="bg-primary hover:bg-emerald-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs cursor-pointer"
                        >
                          Kirim Jawaban
                        </button>
                      )}
                      
                      {isAnswered && (
                        <button 
                          onClick={nextQuizQuestion}
                          className="bg-primary hover:bg-emerald-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs cursor-pointer flex items-center gap-1.5"
                        >
                          <span>{currentQuizIndex < initialQuizQuestions.length - 1 ? 'Lanjut' : 'Lihat Hasil Kuis'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Award className="w-16 h-16 text-amber-500 mx-auto animate-bounce mb-3" />
                    <h3 className="text-lg font-bold text-gray-900">Kuis Selesai!</h3>
                    <p className="text-xs text-gray-600 mt-1 max-w-sm mx-auto mb-6">
                      Anda berhasil mengumpulkan skor <strong>{score} dari {initialQuizQuestions.length}</strong> jawaban benar! Poin dan tingkat partisipasi lingkungan Anda meningkat.
                    </p>

                    {/* Certificate Badge representation */}
                    {score >= 3 ? (
                      <div className="border border-amber-300 bg-amber-50 rounded-2xl p-6 text-center max-w-sm mx-auto mb-6 relative">
                        <span className="absolute top-2 right-2 text-amber-600"><CheckCircle2 className="w-6 h-6 fill-amber-50 text-emerald-800" /></span>
                        <p className="text-[10px] font-semibold text-amber-800 uppercase tracking-widest">Sertifikat Digital</p>
                        <h4 className="font-extrabold text-gray-900 text-sm mt-0.5">Duta Kebersihan Kota</h4>
                        <p className="text-[10px] text-gray-500 mt-2 italic">Diberikan kepada warga yang telah lolos kuis penanganan sampah berbasis SmartTrash DLH Jakarta.</p>
                      </div>
                    ) : (
                      <div className="border border-gray-200 bg-gray-50 rounded-2xl p-4 text-center max-w-sm mx-auto mb-6">
                        <p className="text-xs text-gray-500">Nilai Anda kurang untuk mencetak Sertifikat 'Duta Kebersihan'. Coba sekali lagi?</p>
                      </div>
                    )}

                    <div className="flex gap-3 justify-center">
                      <button 
                        onClick={restartQuiz}
                        className="bg-primary hover:bg-emerald-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs cursor-pointer"
                      >
                        Ulangi Kuis
                      </button>
                      <button 
                        onClick={() => { setActiveTab('edu'); setProgressPercent(100); }}
                        className="bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 font-bold px-6 py-2.5 rounded-xl text-xs cursor-pointer"
                      >
                        Selesai
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: LAPOR SAMPAH LIAR */}
          {activeTab === 'report' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Submit Form */}
                <div className="lg:col-span-5 bg-white p-6 rounded-3xl shadow-sm border border-[#bfcaba] h-fit">
                  <h3 className="font-bold text-sm text-gray-900 mb-4 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    Buat Laporan Penumpukan Sampah
                  </h3>
                  
                  <form onSubmit={handleCreateReport} className="space-y-4 text-xs font-semibold">
                    <div>
                      <label className="block text-gray-700 mb-1">Judul Laporan / Temuan</label>
                      <input 
                        type="text"
                        required
                        value={reportTitle}
                        onChange={e => setReportTitle(e.target.value)}
                        placeholder="Contoh: Penumpukan liar pinggir rel kereta"
                        className="w-full p-2.5 bg-gray-50 border border-[#bfcaba] rounded-xl text-xs focus:ring-1 focus:ring-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-700 mb-1">Lokasi Detail Kejadian</label>
                      <input 
                        type="text"
                        required
                        value={reportLocation}
                        onChange={e => setReportLocation(e.target.value)}
                        placeholder="Masukkan jalan, no rumah, atau ciri khusus wilayah"
                        className="w-full p-2.5 bg-gray-50 border border-[#bfcaba] rounded-xl text-xs focus:ring-1 focus:ring-primary"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-gray-700 mb-1">Jenis Sampah Utama</label>
                        <select 
                          value={reportType}
                          onChange={e => setReportType(e.target.value)}
                          className="w-full p-2.5 bg-gray-50 border border-[#bfcaba] rounded-xl text-xs font-semibold"
                        >
                          <option value="Organik">Sampah Basah / Organik</option>
                          <option value="Anorganik">Sampah Plastik / Keras</option>
                          <option value="B3">Limbah Beracun / B3</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-gray-700 mb-1">Upload Bukti Foto</label>
                        <div className="border border-dashed border-[#bfcaba] rounded-xl bg-gray-50 flex items-center justify-center p-2 cursor-pointer hover:bg-gray-100">
                          <span className="flex items-center gap-1 text-[10px] text-gray-500">
                            <Upload className="w-3.5 h-3.5 text-[#0d631b]" />
                            Pilih File Foto
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-700 mb-1">Deskripsi Kondisi &amp; Kendala</label>
                      <textarea 
                        required
                        rows={3}
                        value={reportDesc}
                        onChange={e => setReportDesc(e.target.value)}
                        placeholder="Jelaskan volume tumpukan, bau sisa, atau bahaya kemacetan di area..."
                        className="w-full p-2.5 bg-gray-50 border border-[#bfcaba] rounded-xl text-xs focus:ring-1 focus:ring-primary"
                      ></textarea>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-[#0d631b] hover:bg-emerald-800 text-white font-bold py-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Send className="w-4 h-4" />
                      Kirim Laporan Pengaduan
                    </button>
                  </form>
                </div>

                {/* Active Citizens Reports Feed list */}
                <div className="lg:col-span-7 bg-white p-6 rounded-3xl shadow-sm border border-[#bfcaba]">
                  <h3 className="font-bold text-sm text-gray-900 mb-3 block">Rapor Penumpukan Laporan Aktif Warga</h3>
                  <p className="text-[11px] text-gray-400 mb-4">Laporan ini diteruskan kepada DLH dan Petugas Kebersihan terdekat untuk segera ditangani di lapangan.</p>

                  <div className="space-y-4">
                    {reports.map((rep) => (
                      <div key={rep.id} className="bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden flex flex-col md:flex-row shadow-sm">
                        
                        {/* Left visual representation */}
                        <div className="md:w-1/3 h-32 md:h-auto overflow-hidden relative">
                          <img 
                            className="w-full h-full object-cover" 
                            referrerPolicy="no-referrer"
                            alt="Incident spot image"
                            src={rep.imageUrl} 
                          />
                          <span className="absolute top-2 left-2 bg-[#D32F2F] text-white text-[9px] font-bold px-1.5 py-0.5 rounded">BUKTI</span>
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start gap-2 mb-1.5">
                              <h4 className="font-bold text-xs text-gray-900 leading-tight">{rep.title}</h4>
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                rep.status === 'Selesai' ? 'bg-emerald-100 text-emerald-800' :
                                rep.status === 'Ditugaskan' ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'
                              }`}>
                                {rep.status.toUpperCase()}
                              </span>
                            </div>
                            
                            <p className="text-[10px] text-gray-500 font-semibold mb-1">📍 {rep.location}</p>
                            <p className="text-[11px] text-gray-600 line-clamp-2 leading-relaxed">{rep.description}</p>
                          </div>

                          <div className="flex items-center justify-between text-[10px] text-gray-500 font-medium border-t border-gray-100 pt-2 mt-2">
                            <span>Sensus: {rep.timestamp}</span>
                            <button 
                              onClick={() => likeReport(rep.id)}
                              className="flex items-center gap-1 hover:text-[#D32F2F] font-bold text-[#0d631b]"
                            >
                              <Heart className="w-3.5 h-3.5 fill-current" />
                              <span>{rep.likes} Upvote Warga</span>
                            </button>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

        </main>
      </div>

      {/* Mobile Pinned Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-2.5 md:hidden bg-white border-t border-gray-200 shadow-lg rounded-t-xl">
        <button 
          onClick={() => setActiveTab('edu')}
          className={`flex flex-col items-center justify-center py-1 transition-all flex-1 ${activeTab === 'edu' ? 'text-primary font-bold scale-105' : 'text-gray-400'}`}
        >
          <BookOpen className="w-5 h-5 mb-0.5" />
          <span className="text-[9px] tracking-tight">Edukasi</span>
        </button>

        <button 
          onClick={() => setActiveTab('map')}
          className={`flex flex-col items-center justify-center py-1 transition-all flex-1 ${activeTab === 'map' ? 'text-primary font-bold scale-105' : 'text-gray-400'}`}
        >
          <Map className="w-5 h-5 mb-0.5" />
          <span className="text-[9px] tracking-tight">Peta TPS</span>
        </button>

        <button 
          onClick={() => setActiveTab('quiz')}
          className={`flex flex-col items-center justify-center py-1 transition-all flex-1 ${activeTab === 'quiz' ? 'text-primary font-bold scale-105' : 'text-gray-400'}`}
        >
          <Award className="w-5 h-5 mb-0.5" />
          <span className="text-[9px] tracking-tight">Kuis</span>
        </button>

        <button 
          onClick={() => setActiveTab('report')}
          className={`flex flex-col items-center justify-center py-1 transition-all flex-1 ${activeTab === 'report' ? 'text-primary font-bold scale-105' : 'text-gray-400'}`}
        >
          <AlertCircle className="w-5 h-5 mb-0.5" />
          <span className="text-[9px] tracking-tight">Lapor</span>
        </button>
      </nav>

    </div>
  );
}
