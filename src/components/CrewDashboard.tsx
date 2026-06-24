import React, { useState } from 'react';
import { CrewPickupPoint } from '../types';
import { initialCrewPickupPoints } from '../data';
import { 
  Trash2, Bell, Settings, CornerUpRight, MapPin, Layers, Navigation, 
  Camera, Check, AlertTriangle, AlertCircle, RefreshCw, LogOut, ChevronRight
} from 'lucide-react';

interface CrewDashboardProps {
  onBackToHome: () => void;
}

export default function CrewDashboard({ onBackToHome }: CrewDashboardProps) {
  const [points, setPoints] = useState<CrewPickupPoint[]>(initialCrewPickupPoints);
  const [showObstacleModal, setShowObstacleModal] = useState<boolean>(false);
  const [activeObstacle, setActiveObstacle] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Complete active point and move to next pending if any
  const handleCompleteActivePoint = (id: number) => {
    const nowStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    
    // Compute updated list
    const updated = points.map((p) => {
      if (p.id === id) {
        return { ...p, status: 'DONE' as const, completedTime: `Selesai ${nowStr}` };
      }
      return p;
    });

    // Make the first pending item active
    const firstPendingIdx = updated.findIndex(p => p.status === 'PENDING');
    if (firstPendingIdx !== -1) {
      updated[firstPendingIdx].status = 'ON ROUTE' as const;
      triggerToast(`TPS ${points.find(p => p.id === id)?.name} selesai! Sekarang menuju ${updated[firstPendingIdx].name}`);
    } else {
      triggerToast('Selesai! Seluruh TPS terjadwal dalam rute ini telah dibersihkan!');
    }

    setPoints(updated);
  };

  // Compute stats
  const completedCount = points.filter(p => p.status === 'DONE').length;
  const totalCount = points.length + 3; // adding offset like in screenshot shown: "3/8 Selesai"
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  // Active point
  const currentActivePoint = points.find(p => p.status === 'ON ROUTE');

  const reportObstacle = (type: string) => {
    setActiveObstacle(type);
    setShowObstacleModal(false);
    triggerToast(`KENDALA DITAUTKAN: [${type}] berhasil dilaporkan ke DLH Command Center.`);
  };

  return (
    <div className="h-screen bg-[#F5F5F5] text-[#1b1c1c] flex flex-col overflow-hidden font-sans">
      
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[#126d27] text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-xs">
          <Check className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="bg-white border-b border-[#bfcaba] top-0 left-0 w-full px-6 h-16 flex justify-between items-center z-30 shrink-0">
        <div className="flex items-center gap-3">
          <span className="p-1.5 bg-primary rounded-lg text-white font-bold text-xs"><Navigation className="w-4 h-4 fill-white"/></span>
          <span className="font-headline font-bold text-lg text-primary tracking-tight">SmartTrash Gov <span className="text-xs text-gray-500 font-normal">| Armada Lapangan</span></span>
        </div>

        <div className="flex items-center gap-4">
          {activeObstacle && (
            <div className="bg-red-50 text-[#D32F2F] text-[10px] font-bold px-3 py-1.5 rounded-full border border-red-200 flex items-center gap-1.5 animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Sinyal Hambatan: {activeObstacle}</span>
              <button 
                onClick={() => { setActiveObstacle(null); triggerToast('Kendala diselesaikan!'); }}
                className="ml-2 underline font-sans text-[9px] hover:text-black cursor-pointer"
              >
                Atasi
              </button>
            </div>
          )}

          <button className="material-symbols-outlined text-primary p-2 hover:bg-gray-100 rounded-full cursor-pointer">
            <Bell className="w-5 h-5" />
          </button>
          
          <button className="material-symbols-outlined text-primary p-2 hover:bg-gray-100 rounded-full cursor-pointer">
            <Settings className="w-5 h-5" />
          </button>
          
          <div className="w-9 h-9 rounded-full bg-emerald-700/10 overflow-hidden border border-[#bfcaba]">
            <img 
              alt="Crew Profile Headshot" 
              className="w-full h-full object-cover" 
              referrerPolicy="no-referrer"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCnUU95SGE7wuNFD7hVtuoi3aCjymeZCtTb-A60hHbwr2idrcAT73tREvncMM_5KLvtVuPlFmjN_fiylHAD2qqit07ZWFu320J1gD-1FhqKdQ7xKa7N57_GZgO7mzyLh0UM1k1A0jn1h81k7DH5v7JvTLlTPxNO1tUZJXwCqm3_MPVTUSDa6IR1kmNQsb4ZCWLzGoKSj8y6zZiP-GYC2cbMn7aSJG1qIoUXiyWMyAk0n2nYrmaWQLSxBcdfMsmoVIBGugsUAgGoDCg" 
            />
          </div>
        </div>
      </header>

      {/* Main Dynamic Layout Body */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* Left Sidebar Menu Drawer (Hidden on mobile) */}
        <aside className="hidden md:flex flex-col h-full w-64 bg-white shadow-sm p-4 gap-2 border-r border-[#bfcaba] shrink-0">
          <div className="mb-6 px-2 py-3 bg-emerald-50 rounded-2xl border border-emerald-100">
            <h2 className="font-bold text-sm text-[#0d631b]">DLH Jakarta Pusat</h2>
            <p className="text-[10px] text-[#40493d] mt-0.5">Petugas: Suprapto &amp; Team</p>
            <div className="mt-2 text-[10px] text-gray-500 font-semibold font-mono">TRUCK ID: JKT-88C</div>
          </div>

          <nav className="flex-1 flex flex-col gap-1.5 text-xs text-gray-700 font-semibold">
            <div className="flex items-center justify-between px-4 py-2 bg-emerald-50 text-[#0d631b] rounded-lg">
              <span className="flex items-center gap-2"><Layers className="w-4 h-4" /> Rute Tugas Lapangan</span>
              <span className="bg-[#0d631b] text-white text-[9px] font-bold px-1.5 rounded-full">LIVE</span>
            </div>
            
            <button 
              onClick={() => triggerToast('Menu khusus Sensus Lintas wilayah dibuka.')} 
              className="flex items-center justify-between px-4 py-2 hover:bg-gray-100 rounded-lg text-left cursor-pointer"
            >
              <span>Daftar TPS Penuh</span>
            </button>
            <button 
              onClick={() => triggerToast('Laporan gangguan dari dinas dibagikan.')} 
              className="flex items-center justify-between px-4 py-2 hover:bg-gray-100 rounded-lg text-left cursor-pointer"
            >
              <span>Riwayat Jam Tugas</span>
            </button>
          </nav>

          <div className="pt-4 border-t border-gray-200 flex flex-col gap-2">
            <button 
              onClick={() => setShowObstacleModal(true)}
              className="w-full bg-[#D32F2F] text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm hover:opacity-90 active:scale-95 cursor-pointer"
            >
              <AlertCircle className="w-4 h-4 text-white" />
              Lapor Kendala Jalan
            </button>
            
            <button 
              onClick={onBackToHome}
              className="flex items-center justify-center gap-1 text-gray-600 hover:text-gray-900 py-1 text-xs"
            >
              <LogOut className="w-4 h-4" />
              Keluar Ke Skenario
            </button>
          </div>
        </aside>

        {/* Dynamic Crew Content Body */}
        <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
          
          {/* List of points checklist */}
          <section className="w-full md:w-80 lg:w-[380px] bg-white border-r border-[#bfcaba] flex flex-col h-full z-20 shrink-0 select-none">
            
            {/* Pickups Header Progress */}
            <div className="p-5 border-b border-[#bfcaba] bg-gray-50 shrink-0">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-sm text-gray-900">Titik Jemput Rute Utama</h3>
                <span className="px-2.5 py-1 bg-emerald-100 text-[#19722b] rounded-full text-[10px] font-bold">
                  {completedCount + 1} / {totalCount} Selesai
                </span>
              </div>
              
              {/* Tracker Progress bar */}
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-700" 
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>

            {/* List items scroll area */}
            <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
              
              {points.map((p) => {
                const isCompleted = p.status === 'DONE';
                const isActive = p.status === 'ON ROUTE';
                
                return (
                  <div 
                    key={p.id}
                    className={`p-4 transition-all ${
                      isActive 
                        ? 'bg-emerald-50/50 border-l-4 border-[#0d631b]' 
                        : isCompleted ? 'opacity-70 bg-white' : 'opacity-60 bg-white'
                    }`}
                  >
                    <div className="flex gap-3">
                      {/* Step Indicator numbering matching layout exactly */}
                      <div className="flex flex-col items-center">
                        <div className={`w-7 h-7 rounded-full text-xs font-bold font-sans flex items-center justify-center shadow-sm shrink-0 ${
                          isCompleted ? 'bg-[#4CAF50] text-white' : 
                          isActive ? 'bg-[#0d631b] text-white ring-4 ring-[#cbffc2]' : 'bg-gray-100 text-gray-400 border border-gray-200'
                        }`}>
                          {p.id}
                        </div>
                        {p.id < points.length && (
                          <div className={`w-0.5 h-12 my-1 ${isCompleted ? 'bg-[#4CAF50]' : 'bg-gray-200'}`} />
                        )}
                      </div>

                      {/* Content block details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-1">
                          <h4 className={`text-xs font-bold leading-tight ${isActive ? 'text-primary' : 'text-gray-900'}`}>
                            {p.name}
                          </h4>
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                            isCompleted ? 'bg-[#9cf49c] text-[#002105]' : 
                            isActive ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 text-gray-500'
                          }`}>
                            {p.status}
                          </span>
                        </div>
                        
                        <p className="text-[11px] text-gray-600 mt-0.5 truncate">{p.address}</p>
                        
                        {isCompleted && p.completedTime && (
                          <div className="mt-1.5 flex items-center gap-1 text-[10px] text-emerald-800 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#4CAF50]" />
                            <span>{p.completedTime}</span>
                          </div>
                        )}

                        {/* Interactive driving controls only for active tab item */}
                        {isActive && (
                          <div className="mt-3 flex gap-2">
                            <button 
                              onClick={() => handleCompleteActivePoint(p.id)}
                              className="flex-1 bg-primary hover:bg-emerald-800 text-white font-bold py-2 rounded-lg text-[10px] transition-all cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Tandai Selesai
                            </button>
                            <button 
                              onClick={() => triggerToast(`Peta rute GPS diplot ke ${p.name}`)}
                              className="w-9 flex items-center justify-center border border-primary text-primary rounded-lg hover:bg-emerald-50 cursor-pointer"
                              title="Navigasi Arah"
                            >
                              <CornerUpRight className="w-4 h-4 text-primary" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

            </div>
          </section>

          {/* Full Screen Street Map Section */}
          <section className="flex-1 relative overflow-hidden bg-gray-300">
            {/* Real city route overlay maps image hotlink */}
            <img 
              className="absolute inset-0 w-full h-full object-cover select-none" 
              referrerPolicy="no-referrer"
              alt="Jakarta Central Map Route"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDDw9_5DL5xJQkGQADBdmWaA6_YbuICLGq1Wn_7AOMuhW5DjV80Dbuh0Q77IkC-8HT80QHYIWi36Cp6CHVbgl-NFLGO1Y3l6kiDK4W39g-paECPfgTD8wPoI6rzGd0z47UBPwjdCKqeafjlOoIhniao8L-cVo2RPFioO-R_5UtYhZkByYD1mRITFbu3VNNc2JT7H-c6Kxg1YzPsY0b9NhFmarsJOHjegp5hwNva04TN4Oi293pLzULsi6tcDv8JjATSflEqORk7jOQ" 
            />

            {/* Simulated UI direction instructions overlay box */}
            <div className="absolute top-4 left-4 right-4 md:right-auto pointer-events-none z-10">
              <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-lg p-4 max-w-sm pointer-events-auto border border-[#bfcaba] flex items-center gap-3">
                <div className="bg-[#cbffc2] p-2.5 rounded-xl shrink-0 text-emerald-900 border border-emerald-300">
                  <CornerUpRight className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <p className="text-[9px] uppercase font-bold text-gray-500 tracking-wider">TINJAUAN ARAH</p>
                  <h3 className="font-extrabold text-xs text-primary leading-tight">Belok Kanan ke Jl. Medan Merdeka</h3>
                  <p className="text-[10px] text-gray-500 mt-0.5">350 Meter lagi • ± 2 Menit mengemudi</p>
                </div>
              </div>
            </div>

            {/* Utility Floating buttons overlay maps style */}
            <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
              <button 
                onClick={() => triggerToast('Posisi armada JKT-88C akurat di GPS.')}
                className="bg-white p-2.5 rounded-full shadow-md border border-gray-200 text-gray-600 hover:bg-gray-100 cursor-pointer"
                title="Current Location Tracker"
              >
                <MapPin className="w-5 h-5" />
              </button>
              
              <button 
                onClick={() => triggerToast('Tampilan peta beralih ke Satelit.')}
                className="bg-white p-2.5 rounded-full shadow-md border border-gray-200 text-gray-600 hover:bg-gray-100 cursor-pointer"
                title="Satelit Layers"
              >
                <Layers className="w-5 h-5" />
              </button>
              
              <button 
                onClick={() => triggerToast('Lalu Lintas: Senggang / Lancar hijau.')}
                className="bg-white p-2.5 rounded-full shadow-md border border-gray-200 text-gray-600 hover:bg-gray-100 cursor-pointer"
                title="Tingkat Kemacetan"
              >
                <RefreshCw className="w-5 h-5 text-green-600" />
              </button>
            </div>

            {/* Bottom quick control floating card (Mobile overlay mockup) */}
            {currentActivePoint && (
              <div className="absolute bottom-24 left-4 right-4 md:hidden bg-white/95 backdrop-blur-sm p-4 rounded-3xl shadow-xl border border-[#bfcaba] flex items-center gap-3 z-30">
                <div className="bg-primary text-white w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0">
                  {currentActivePoint.id}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-xs text-gray-900 truncate">{currentActivePoint.name}</h4>
                  <p className="text-[10px] text-emerald-800 font-semibold">Tujuan Rute Sekarang...</p>
                </div>
                <button 
                  onClick={() => handleCompleteActivePoint(currentActivePoint.id)}
                  className="bg-primary text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md cursor-pointer shrink-0"
                >
                  Selesai
                </button>
              </div>
            )}

            {/* Quick reporting obstacle FAB floating button */}
            <button 
              onClick={() => setShowObstacleModal(true)}
              className="absolute bottom-10 right-4 md:right-10 bg-primary hover:bg-emerald-800 text-white w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center active:scale-95 transition-all z-20 cursor-pointer group"
              title="Laporkan Masalah Jalan"
            >
              <Camera className="w-6 h-6 text-white" />
              <span className="absolute right-full mr-3 bg-gray-900 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Lapor Kendala
              </span>
            </button>

          </section>

        </main>
      </div>

      {/* Interactive Obstacle Picker Modal dialog */}
      {showObstacleModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border border-gray-100">
            <div className="p-5 bg-gradient-to-r from-red-600 to-red-700 text-white flex justify-between items-center">
              <h3 className="font-bold text-sm flex items-center gap-1.5">
                <AlertTriangle className="w-5 h-5 fill-white text-red-600" />
                Masalah Lapangan / Hambatan
              </h3>
              <button 
                onClick={() => setShowObstacleModal(false)}
                className="text-white hover:text-gray-200 text-xs font-bold"
              >
                Batal
              </button>
            </div>
            
            <div className="p-5 space-y-3 font-semibold text-xs text-gray-800">
              <p className="text-[11px] text-gray-500 font-normal">Pilih jenis kendala yang Anda alami agar sistem dinas otomatis mengalokasikan bantuan truk pengangkut lain:</p>
              
              <button 
                onClick={() => reportObstacle('Truk Ban Bocor / Kempes')}
                className="w-full p-3 bg-red-50 hover:bg-red-100 rounded-xl border border-red-100 text-left cursor-pointer flex items-center gap-2 text-xs"
              >
                <span>🛞</span> Truk Mengalami Ban Bocor
              </button>

              <button 
                onClick={() => reportObstacle('Jalur Macet Total')}
                className="w-full p-3 bg-amber-50 hover:bg-amber-100 rounded-xl border border-amber-100 text-left cursor-pointer flex items-center gap-2 text-xs"
              >
                <span>🚗</span> Sektor Jalan Tertutup Macet Total
              </button>

              <button 
                onClick={() => reportObstacle('Wadah Blocked Parkir Liar')}
                className="w-full p-3 bg-orange-50 hover:bg-orange-100 rounded-xl border border-orange-100 text-left cursor-pointer flex items-center gap-2 text-xs"
              >
                <span>🚳</span> Akses TPS Terhalang Parkir Liar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Top role switcher footer (mobile only sticky banner) */}
      <footer className="fixed bottom-0 left-0 w-full z-40 bg-white border-t border-gray-200 p-2 text-center md:hidden shrink-0">
        <button 
          onClick={onBackToHome}
          className="text-primary text-[10px] font-bold tracking-wider hover:underline"
        >
          KEMBALI KE BERANDA SEBUTAN ARUS TUGAS
        </button>
      </footer>

    </div>
  );
}
