import React, { useState } from 'react';
import { AppRole } from '../types';
import { Trash2, ArrowRight, MapPin, Gift, ShieldAlert, CheckCircle, Navigation } from 'lucide-react';

interface OnboardingProps {
  onSelectRole: (role: AppRole) => void;
}

export default function Onboarding({ onSelectRole }: OnboardingProps) {
  const [showRoleSelect, setShowRoleSelect] = useState(false);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-0 m-0">
      {/* Onboarding Phone Mockup Frame or Desktop Centered container */}
      <main className="w-full max-w-[440px] h-screen md:h-[844px] md:rounded-[40px] md:shadow-2xl bg-[#F5F5F5] overflow-hidden flex flex-col relative border border-gray-200">
        
        {/* Header Branding */}
        <header className="absolute top-0 left-0 w-full z-20 px-6 py-6 flex justify-center">
          <div className="flex items-center gap-2 bg-white/70 backdrop-blur-md px-4 py-2 rounded-full shadow-sm">
            <Trash2 className="text-primary w-6 h-6" />
            <span className="font-semibold text-lg text-primary tracking-tight">SmartTrash</span>
          </div>
        </header>

        {/* Illustration Section */}
        <div className="relative w-full h-[50%] overflow-hidden bg-emerald-950">
          <img 
            className="w-full h-full object-cover opacity-90 transition-all duration-700 hover:scale-105" 
            referrerPolicy="no-referrer"
            alt="Futuristic Eco City Illustration"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDRib61f0g9Xwv5DFYQpQ2MUyHa25VRTbdiX_L1HYLA36vujBrC6SaNUUCOn2bIHY6xNgrltEUWepQ9BRNs9xeADiywIq1H2XTZhuuSEYbBDiWyPshouXFwgC1UBS48wD2xNCUjx2e_9aRtTjPKysueqxCVAQc2ss3ttFDTEFSbDAOPV-yhKUdlW_pA3p1h3PcSdyXdffBuR0jgqZh2ujktYnbsC-vuk70g67Zm_NiU7_pHRx2W9-M35B-x3V6kxbg0-L0TG2Mf7vY" 
          />
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#F5F5F5] via-transparent to-black/10" />
        </div>

        {/* Content Section */}
        <div className="flex-grow flex flex-col px-6 -mt-8 relative z-10">
          {!showRoleSelect ? (
            <div className="flex-grow flex flex-col justify-between">
              {/* Core Promo Content */}
              <div className="text-center space-y-4 my-auto pt-4">
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight leading-tight">
                  Kelola Sampah Lebih Mudah
                </h1>
                <p className="text-sm text-gray-600 max-w-[290px] mx-auto">
                  Mewujudkan lingkungan bersih dan asri bersama komunitas SmartTrash & DLH Jakarta.
                </p>

                {/* Features bento-inspired items */}
                <div className="grid grid-cols-2 gap-3 w-full pt-4">
                  <div className="bg-white p-4 rounded-xl shadow-sm flex flex-col items-center justify-center text-center border border-gray-100">
                    <div className="w-10 h-10 rounded-full bg-emerald-50 text-primary flex items-center justify-center mb-2">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <span className="font-semibold text-xs text-gray-800 leading-tight">Peta TPS Terdekat</span>
                  </div>
                  <div className="bg-white p-4 rounded-xl shadow-sm flex flex-col items-center justify-center text-center border border-gray-100">
                    <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center mb-2">
                      <Gift className="w-5 h-5" />
                    </div>
                    <span className="font-semibold text-xs text-gray-800 leading-tight">Poin & Hadiah</span>
                  </div>
                </div>
              </div>

              {/* Get Started Controls */}
              <div className="py-6 space-y-4">
                <button 
                  onClick={() => setShowRoleSelect(true)}
                  id="btn-get-started"
                  className="w-full py-3.5 bg-primary hover:bg-emerald-800 text-white font-semibold rounded-full shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  Mulai Sekarang
                  <ArrowRight className="w-5 h-5" />
                </button>
                <p className="text-center text-xs text-gray-500">
                  Aplikasi Pintar Pengurangan &amp; Pemilahan Sampah Kota
                </p>
              </div>
            </div>
          ) : (
            <div className="flex-grow flex flex-col justify-between pt-6">
              <div className="space-y-4 my-auto">
                <div className="text-center">
                  <h2 className="text-xl font-bold text-gray-900">Pilih Mode Demo Aplikasi</h2>
                  <p className="text-xs text-gray-500 mt-1">Silakan pilih role untuk mencoba fungsionalitas sistem</p>
                </div>

                <div className="space-y-3 pt-2">
                  {/* Mode 1: Resident App */}
                  <button 
                    onClick={() => onSelectRole('citizen')}
                    className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white hover:bg-emerald-50/50 border border-gray-100 hover:border-primary/30 text-left transition-all active:scale-98 group cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-xl bg-emerald-100 text-primary flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                      <Gift className="w-6 h-6" />
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-semibold text-sm text-gray-900">Portal Warga (Edukasi &amp; Peta)</h3>
                      <p className="text-xs text-gray-500">Pemilahan Organik/Anorganik/B3, Quiz, dan pelaporan TPS penuh.</p>
                    </div>
                  </button>

                  {/* Mode 2: Sanitation Crew */}
                  <button 
                    onClick={() => onSelectRole('crew')}
                    className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white hover:bg-indigo-50/50 border border-gray-100 hover:border-indigo-600/30 text-left transition-all active:scale-98 group cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                      <Navigation className="w-6 h-6" />
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-semibold text-sm text-gray-900">Dashboard Petugas Lapangan</h3>
                      <p className="text-xs text-gray-500">Jadwal armada truk, tandai selesai penjemputan TPS kota secara live.</p>
                    </div>
                  </button>

                  {/* Mode 3: Analytics dashboard */}
                  <button 
                    onClick={() => onSelectRole('admin')}
                    className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white hover:bg-purple-50/50 border border-gray-100 hover:border-purple-600/30 text-left transition-all active:scale-98 group cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                      <ShieldAlert className="w-6 h-6" />
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-semibold text-sm text-gray-900">Dashboard Analitik DLH</h3>
                      <p className="text-xs text-gray-500">Kontrol pusat pemerintah: heatmap volume TPS, statistik wilayah, laporan warga.</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Back selector */}
              <div className="py-6">
                <button 
                  onClick={() => setShowRoleSelect(false)}
                  className="w-full py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-full text-xs active:scale-95 transition-all cursor-pointer text-center"
                >
                  Kembali ke halaman utama
                </button>
              </div>
            </div>
          )}

          {/* Dots Indicator */}
          <footer className="pb-6 flex justify-center gap-1.5 mt-auto">
            <div className={`h-1.5 rounded-full transition-all duration-300 ${!showRoleSelect ? 'w-6 bg-primary' : 'w-2 bg-gray-300'}`} />
            <div className={`h-1.5 rounded-full transition-all duration-300 ${showRoleSelect ? 'w-6 bg-primary' : 'w-2 bg-gray-300'}`} />
          </footer>
        </div>
      </main>
    </div>
  );
}
