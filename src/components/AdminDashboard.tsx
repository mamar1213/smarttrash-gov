import React, { useState } from 'react';
import { CityZone, TpsHeatmapItem, CrewPerformance } from '../types';
import { initialTpsHeatmapItems, crewPerformanceList, zoneVolumeStats } from '../data';
import { 
  Users, Layers, Trash2, ShieldAlert, BarChart3, Star, Download, Search, 
  Settings, Bell, Map, ChevronDown, Check, TrendingUp, Filter, AlertTriangle, 
  MapPin, Printer, LogOut, CheckSquare
} from 'lucide-react';

interface AdminDashboardProps {
  onBackToHome: () => void;
}

export default function AdminDashboard({ onBackToHome }: AdminDashboardProps) {
  const [selectedZone, setSelectedZone] = useState<CityZone>('Semua Zona');
  const [timeframe, setTimeframe] = useState<'WEEKLY' | 'MONTHLY'>('WEEKLY');
  const [selectedHeatmapItem, setSelectedHeatmapItem] = useState<TpsHeatmapItem>(initialTpsHeatmapItems[0]);
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Dynamically calculate metrics based on Zone Selection
  const getLaporanCount = () => {
    switch (selectedZone) {
      case 'Semua Zona': return 1284;
      case 'Menteng': return 342;
      case 'Gambir': return 210;
      case 'Senen': return 415;
      case 'Johar': return 98;
      case 'Cempaka': return 122;
      case 'Kemayoran': return 97;
    }
  };

  const getRuteCount = () => {
    switch (selectedZone) {
      case 'Semua Zona': return '42 / 45';
      case 'Menteng': return '12 / 12';
      case 'Gambir': return '8 / 10';
      case 'Senen': return '11 / 11';
      case 'Johar': return '4 / 4';
      case 'Cempaka': return '3 / 4';
      case 'Kemayoran': return '4 / 4';
    }
  };

  const getTpsPenuhCount = () => {
    switch (selectedZone) {
      case 'Semua Zona': return 18;
      case 'Menteng': return 4;
      case 'Gambir': return 3;
      case 'Senen': return 7;
      case 'Johar': return 1;
      case 'Cempaka': return 2;
      case 'Kemayoran': return 1;
    }
  };

  const getPetugasCount = () => {
    switch (selectedZone) {
      case 'Semua Zona': return 312;
      case 'Menteng': return 85;
      case 'Gambir': return 50;
      case 'Senen': return 90;
      case 'Johar': return 30;
      case 'Cempaka': return 32;
      case 'Kemayoran': return 25;
    }
  };

  // Filter list of crew based on Zone selected
  const filteredCrew = crewPerformanceList.filter(crew => {
    if (selectedZone === 'Semua Zona') return true;
    return crew.zone === selectedZone;
  });

  // Filter list of maps pins based on Zone selected
  const filteredPins = initialTpsHeatmapItems.filter(item => {
    if (selectedZone === 'Semua Zona') return true;
    return item.zone === selectedZone;
  });

  // Compute Volume stats multiplier for Monthly vs Weekly
  const multiplier = timeframe === 'MONTHLY' ? 4.2 : 1.0;
  const originalBars = zoneVolumeStats[selectedZone];
  const renderedBars = originalBars.map(val => Math.round(val * multiplier));

  const handleExport = () => {
    setShowExportModal(false);
    triggerToast(`SENSUS EKSPOR: Data rekapitulasi ${selectedZone} berhasil diunduh dalam format PDF/CSV!`);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#1b1c1c] overflow-x-hidden font-sans">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-primary text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-xs">
          <Check className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="flex justify-between items-center w-full px-6 h-16 bg-white border-b border-[#bfcaba] fixed top-0 left-0 z-40 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <Trash2 className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-tight leading-none text-primary">SmartTrash Gov</h1>
            <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider mt-0.5">DLH Command Admin</p>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="flex-1 max-w-md mx-8 hidden md:block">
          <div className="relative flex items-center">
            <Search className="absolute left-3 text-gray-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Cari data sensus, wilayah kecamatan, atau plat nomor petugas..." 
              className="w-full bg-[#efeded] border-none rounded-full py-2 pl-10 pr-4 focus:ring-1 focus:ring-primary text-xs text-[#1b1c1c]"
            />
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-4">
          <button className="p-2 rounded-full hover:bg-gray-100 transition-colors cursor-pointer text-primary relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-600 rounded-full animate-ping" />
          </button>
          
          <button className="p-2 rounded-full hover:bg-gray-100 transition-colors cursor-pointer text-primary">
            <Settings className="w-5 h-5" />
          </button>

          <div className="h-8 w-[1px] bg-gray-200 mx-1 hidden sm:block"></div>

          {/* User Profile Info section */}
          <div className="flex items-center gap-2.5">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-gray-800 leading-tight">Admin Dinas Kebersihan</p>
              <p className="text-[9px] text-[#40493d] font-semibold">Tingkat Super-Admin</p>
            </div>
            <img 
              alt="Administrator Profile" 
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border-2 border-[#bfcaba]" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCnUU95SGE7wuNFD7hVtuoi3aCjymeZCtTb-A60hHbwr2idrcAT73tREvncMM_5KLvtVuPlFmjN_fiylHAD2qqit07ZWFu320J1gD-1FhqKdQ7xKa7N57_GZgO7mzyLh0UM1k1A0jn1h81k7DH5v7JvTLlTPxNO1tUZJXwCqm3_MPVTUSDa6IR1kmNQsb4ZCWLzGoKSj8y6zZiP-GYC2cbMn7aSJG1qIoUXiyWMyAk0n2nYrmaWQLSxBcdfMsmoVIBGugsUAgGoDCg" 
            />
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="pt-16 pb-16 min-h-screen flex">
        
        {/* Left Side menu sidebar (hidden on mobile) */}
        <aside className="hidden md:flex flex-col h-[calc(100vh-64px)] w-64 bg-white border-r border-[#bfcaba] shadow-sm p-4 gap-2 fixed">
          <div className="mb-6 px-3 py-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center gap-3">
            <span className="material-symbols-outlined text-[#0d631b] text-3xl font-bold">domain</span>
            <div>
              <h2 className="font-extrabold text-[#0d631b] text-[13px] leading-tight">DLH Smart City</h2>
              <p className="text-[10px] text-gray-500 font-medium">Government Portal</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1 text-xs text-gray-700 font-semibold">
            <div className="bg-[#0d631b]/10 hover:bg-[#0d631b]/15 text-[#0d631b] rounded-lg px-4 py-3 flex items-center gap-3 transition-colors cursor-pointer shadow-sm border border-[#0d631b]/10">
              <BarChart3 className="w-4 h-4 text-primary" />
              <span>Dashboard Analitik</span>
            </div>

            <button 
              onClick={() => triggerToast('Dialihkan ke sub-modul SENSATOR SIG...')} 
              className="w-full text-left font-semibold text-gray-700 hover:bg-gray-100 rounded-lg px-4 py-3 flex items-center gap-3 cursor-pointer"
            >
              <span>Monitoring Real-time</span>
            </button>
            <button 
              onClick={() => triggerToast('Modul Pemetaan Heatmaps Diperbarui.')} 
              className="w-full text-left font-semibold text-gray-700 hover:bg-gray-100 rounded-lg px-4 py-3 flex items-center gap-3 cursor-pointer"
            >
              <span>Heatmap Sensus</span>
            </button>
            <button 
              onClick={() => triggerToast('Truk & Data Petugas terintegrasi.')} 
              className="w-full text-left font-semibold text-gray-700 hover:bg-gray-100 rounded-lg px-4 py-3 flex items-center gap-3 cursor-pointer"
            >
              <span>Daftar Armada Truk</span>
            </button>
          </nav>

          <div className="border-t border-gray-100 pt-4 mt-auto">
            <button 
              onClick={() => setShowExportModal(true)}
              className="w-full bg-[#0d631b] hover:bg-emerald-800 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 hover:opacity-95 shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Ekspor Rekap Laporan</span>
            </button>

            <button 
              onClick={onBackToHome}
              className="w-full text-center text-[10px] text-gray-500 hover:text-red-700 font-bold mt-4 tracking-wider"
            >
              KEMBALI KE ROLE MENU
            </button>
          </div>
        </aside>

        {/* Main analytical container layout wrapper */}
        <main className="flex-1 md:ml-64 p-4 lg:p-6 text-xs text-gray-700">
          
          {/* Header Title & Filter selectors */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center bg-white p-5 rounded-3xl border border-[#bfcaba] mb-6 gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-gray-900 leading-tight flex items-center gap-2">
                <BarChart3 className="w-5.5 h-5.5 text-primary" />
                Sistem Analitik Kebersihan Wilayah
              </h2>
              <p className="text-[11px] text-gray-500 mt-0.5">Penyajian ringkasan performa truk armada, status TPS kota, dan pelaporan sisa limbah.</p>
            </div>

            {/* Selection Bar filters widgets matches mockup exactly */}
            <div className="flex flex-wrap gap-2.5 items-center">
              
              {/* Zone Filter Select box picker */}
              <div className="flex items-center gap-1 bg-gray-50 border border-[#bfcaba] rounded-xl px-2 py-1.5">
                <Filter className="w-3.5 h-3.5 text-[#0d631b]" />
                <select 
                  value={selectedZone}
                  onChange={e => { setSelectedZone(e.target.value as CityZone); triggerToast(`Wilayah beralih ke: ${e.target.value}`); }}
                  className="bg-transparent border-none text-[11px] font-bold text-gray-800 focus:ring-0 cursor-pointer pr-4 font-sans"
                >
                  <option value="Semua Zona">Semua Zonasi Jakarta</option>
                  <option value="Menteng">Setiabudi &amp; Menteng</option>
                  <option value="Gambir">Gambir &amp; Monas</option>
                  <option value="Senen">Pasar Senen</option>
                  <option value="Johar">Johar Plaza</option>
                  <option value="Cempaka">Cempaka Putih</option>
                  <option value="Kemayoran">Kemayoran</option>
                </select>
              </div>

              {/* Reset filter trigger */}
              {selectedZone !== 'Semua Zona' && (
                <button 
                  onClick={() => { setSelectedZone('Semua Zona'); triggerToast('Filter wilayah direset ke global!'); }}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold px-3 py-2 rounded-xl text-[10px]"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* KPI Dashboard Grid Layout (4 major indicators) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            
            {/* Indic 1: Total Reports */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-[#bfcaba] hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-2">
                <div className="p-2 bg-[#9cf49c] rounded-xl text-primary text-[#002204]">
                  <ShieldAlert className="w-5 h-5 text-primary" />
                </div>
                <span className="text-emerald-700 font-bold flex items-center text-[10px] bg-emerald-50 px-1.5 py-0.5 rounded">
                  <TrendingUp className="w-3 h-3 mr-0.5" /> 12% Naik
                </span>
              </div>
              <p className="text-gray-500 font-medium text-[11px]">Total Luan Masuk Hari Ini</p>
              <h3 className="text-2xl font-black text-gray-950 mt-1">{getLaporanCount()} <span className="text-xs text-gray-400 font-normal">Laporan</span></h3>
            </div>

            {/* Indic 2: Active Roads collection */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-[#bfcaba] hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-2">
                <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
                  <Layers className="w-5 h-5 text-primary" />
                </div>
                <span className="text-gray-500 font-bold text-[10px]">98% Efektif</span>
              </div>
              <p className="text-gray-500 font-medium text-[11px]">Rute Truk Aktif</p>
              <h3 className="text-2xl font-black text-gray-950 mt-1">{getRuteCount()} <span className="text-xs text-gray-400 font-normal">Armada</span></h3>
            </div>

            {/* Indic 3: Critical TPS penuh */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-[#bfcaba] hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-2">
                <div className="p-2 bg-red-100 text-red-800 rounded-xl">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse mr-1" />
                  <span className="text-[#D32F2F] font-bold text-[10px] uppercase">Kritis</span>
                </div>
              </div>
              <p className="text-gray-500 font-medium text-[11px]">TPS Over Capacity (&gt;80%)</p>
              <h3 className="text-2xl font-black text-[#D32F2F] mt-1">{getTpsPenuhCount()} <span className="text-xs text-gray-400 font-normal">Titik Sektor</span></h3>
            </div>

            {/* Indic 4: Sanitation service officers crew online count */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-[#bfcaba] hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-2">
                <div className="p-2 bg-amber-100 text-[#663e00] rounded-xl">
                  <Users className="w-5 h-5 text-amber-700" />
                </div>
                <span className="text-[#19722b] font-bold text-[10px]">95% Tugas</span>
              </div>
              <p className="text-gray-500 font-medium text-[11px]">Petugas Lapangan</p>
              <h3 className="text-2xl font-black text-gray-950 mt-1">{getPetugasCount()} <span className="text-xs text-gray-400 font-normal">Petugas Aktif</span></h3>
            </div>
          </div>

          {/* Bento-Like layout block for GIS heatmap and composition */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
            
            {/* GIS heatmaps interactive selector card */}
            <div className="lg:col-span-8 bg-white rounded-3xl shadow-sm border border-[#bfcaba] overflow-hidden flex flex-col min-h-[480px]">
              
              <div className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 bg-gray-50 gap-2">
                <div>
                  <h4 className="font-extrabold text-sm text-gray-900 leading-tight">Heatmap Status TPS Kota Jakarta</h4>
                  <p className="text-[10px] text-gray-500 mt-0.5">Sistem Sinyal Pemantau real-time volume penampung sampah di kompartemen.</p>
                </div>
                
                {/* Traffic waste dot labels */}
                <div className="flex gap-2 text-[8px] font-bold">
                  <span className="flex items-center gap-1 px-2 py-0.5 bg-white border border-gray-100 rounded-md">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#4CAF50]" /> KOSONG
                  </span>
                  <span className="flex items-center gap-1 px-2 py-0.5 bg-white border border-gray-100 rounded-md">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> SEDANG
                  </span>
                  <span className="flex items-center gap-1 px-2 py-0.5 bg-white border border-gray-100 rounded-md">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" /> PENUH
                  </span>
                </div>
              </div>

              {/* Map background image with pins overlay matching mockup 3 style */}
              <div className="relative flex-1 bg-slate-300 min-h-[300px]">
                <img 
                  className="absolute inset-0 w-full h-full object-cover grayscale opacity-70 hover:grayscale-0 transition-all duration-1000 select-none" 
                  referrerPolicy="no-referrer"
                  alt="City Satellite GIS Base"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBXOlIIWR2YZg7OfY8Enj2Ne7-kXKj8Mo7UxlB2TZYsKMF3dQ4xEMkfyrhGnjFE1eoE2M98URuaAT6t905QyGD8v5DNbV7ilAzhCPzNfvgwBmwtX-ft9jg6IFDbcwuvuNWSKPp7KzNhNcN9Hc71Q8_Y6JtJT7boLc1_Y9xPlwiR8rKkrXGL6XMhSxKMa_Br7wW4xIOVNZA2N_sZwqYejCRLrmO6UJ9p6BsP1Xv3ouiGVM4Utpd_qdq-ABth1YfgbO38dAy8rHwzAGw" 
                />

                {/* Floating GPS Point Sensus Detail card */}
                <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md p-4 rounded-xl shadow-lg border border-gray-200 text-[10px] w-52 pointer-events-auto z-10 transition-all">
                  <p className="font-bold text-gray-500 uppercase tracking-widest text-[8px]">TPS TERPILIH</p>
                  <h5 className="font-extrabold text-xs text-primary leading-tight mt-0.5">{selectedHeatmapItem.name}</h5>
                  <p className="text-[9px] text-[#40493d] mt-1">📍 Kecamatan {selectedHeatmapItem.zone}</p>
                  <p className="text-[9px] text-gray-400">Update: {selectedHeatmapItem.lastUpdate}</p>
                  
                  {/* Status Capacity Bar representation */}
                  <div className="w-full bg-gray-200 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div 
                      className={`h-full ${selectedHeatmapItem.fillPercent > 80 ? 'bg-red-600' : 'bg-amber-500'}`}
                      style={{ width: `${selectedHeatmapItem.fillPercent}%` }}
                    />
                  </div>
                  
                  <div className="flex justify-between items-center mt-2 font-bold">
                    <span>{selectedHeatmapItem.fillPercent}% Kapasitas Terisi</span>
                    <span className={selectedHeatmapItem.fillPercent > 80 ? 'text-red-600' : 'text-amber-600'}>
                      {selectedHeatmapItem.status}
                    </span>
                  </div>
                </div>

                {/* GIS Interative Markers Overlay */}
                {filteredPins.map((item) => {
                  const styleColor = item.status === 'PENUH' ? 'bg-red-600 animate-pulse' : item.status === 'SEDANG' ? 'bg-amber-500' : 'bg-[#4CAF50]';
                  const activeClass = selectedHeatmapItem.id === item.id ? 'ring-4 ring-primary ring-offset-2 scale-110 z-30' : 'hover:scale-105 z-20';
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setSelectedHeatmapItem(item); triggerToast(`GIS: TPS ${item.name} dipilih.`); }}
                      className={`absolute w-6 h-6 rounded-full border-2 border-white shadow-xl flex items-center justify-center transition-all cursor-pointer ${styleColor} ${activeClass}`}
                      style={{ left: `${item.x}%`, top: `${item.y}%` }}
                      title={item.name}
                    >
                      <MapPin className="w-3 h-3 text-white fill-current" />
                    </button>
                  );
                })}

              </div>
            </div>

            {/* Waste Compost Composition donut chart simulation inside card */}
            <div className="lg:col-span-4 bg-white rounded-3xl shadow-sm border border-[#bfcaba] p-5 flex flex-col justify-between">
              <div>
                <h4 className="font-extrabold text-sm text-[#1b1c1c] leading-tight mb-4">Komposisi Jenis Sampah</h4>
                
                {/* Custom simulated layout of a donut chart */}
                <div className="flex justify-center py-6">
                  <div className="relative w-44 h-44 rounded-full border-[18px] border-emerald-100 flex items-center justify-center shadow-inner">
                    
                    {/* Semi circle rotation to mask organic compos percent */}
                    <div className="absolute inset-0 rounded-full border-[18px] border-[#0d631b] border-l-transparent border-t-transparent transform rotate-45 pointer-events-none" />
                    
                    <div className="text-center">
                      <p className="text-2xl font-black text-[#0d631b] leading-none">64%</p>
                      <p className="text-[10px] text-gray-500 font-semibold uppercase mt-1">Organik Basah</p>
                    </div>
                  </div>
                </div>

                {/* Statistics classification classification */}
                <div className="space-y-2.5 mt-2 font-medium">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#0d631b]" />
                      <span>Sampah Organik (Sisa Makanan)</span>
                    </div>
                    <strong>1.2 Ton (64%)</strong>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-300" />
                      <span>Sampah Anorganik (Plastik/Logam)</span>
                    </div>
                    <strong>0.8 Ton (28%)</strong>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#7a4b00]" />
                      <span>Limbah B3 &amp; Kimia</span>
                    </div>
                    <strong>0.2 Ton (8%)</strong>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => triggerToast('Dialihkan ke pelaporan komposisi detail harian...')}
                className="w-full py-2.5 bg-gray-50 border border-gray-200 hover:bg-gray-100 rounded-xl text-xs font-bold text-primary mt-6 transition-colors shadow-sm cursor-pointer"
              >
                Lihat Komposisi Harian
              </button>
            </div>
          </div>

          {/* Second layout row: volume chart and leaderboard tables */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Custom bar chart representation volume per district matching mockup 3 */}
            <div className="lg:col-span-7 bg-white rounded-3xl shadow-sm border border-[#bfcaba] p-5 flex flex-col justify-between">
              
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h4 className="font-extrabold text-sm text-gray-950 leading-tight">Volume Sampah per Kecamatan (Kg)</h4>
                  <p className="text-[10px] text-gray-500 mt-1">Komparasi data historis sisa buangan per wilayah.</p>
                </div>
                
                {/* Timeframe switcher selection pills matches mockup exactly */}
                <div className="flex gap-1.5 p-1 bg-gray-50 border border-gray-200 rounded-lg">
                  <button 
                    onClick={() => { setTimeframe('WEEKLY'); triggerToast('Historis beralih ke Mingguan.'); }}
                    className={`px-2 py-0.5 text-[9px] font-bold rounded-md cursor-pointer ${timeframe === 'WEEKLY' ? 'bg-[#0d631b]/10 text-primary' : 'text-gray-500'}`}
                  >
                    MINGGUAN
                  </button>
                  <button 
                    onClick={() => { setTimeframe('MONTHLY'); triggerToast('Historis beralih ke Bulanan.'); }}
                    className={`px-2 py-0.5 text-[9px] font-bold rounded-md cursor-pointer ${timeframe === 'MONTHLY' ? 'bg-[#0d631b]/10 text-primary' : 'text-gray-500'}`}
                  >
                    BULANAN
                  </button>
                </div>
              </div>

              {/* Hand-drawn customized clean CSS bar chart with dynamic layout */}
              <div className="flex items-end justify-between h-56 gap-3 pt-6 px-2 pb-2">
                {['Menteng', 'Gambir', 'Senen', 'Johar', 'Cempaka', 'Kemayoran'].map((sub, index) => {
                  const barHeightPercent = renderedBars[index] || 50;
                  return (
                    <div key={sub} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                      
                      {/* Hover Tooltip widget showing dynamic kg values */}
                      <span className="opacity-0 group-hover:opacity-100 bg-gray-900 text-white text-[9px] rounded px-1.5 py-0.5 absolute mb-12 translate-y-[-24px] pointer-events-none transition-all">
                        {barHeightPercent * 12} Kg
                      </span>
                      
                      {/* Smooth animation class for bars rendering */}
                      <div 
                        className="w-full bg-[#0d631b] hover:bg-emerald-600 rounded-t-lg transition-all duration-700 shadow-sm"
                        style={{ height: `${barHeightPercent}%` }}
                      />
                      
                      <span className="text-[9px] font-bold text-gray-500 transform rotate-[-35deg] md:rotate-0 whitespace-nowrap mt-1">
                        {sub}
                      </span>
                    </div>
                  );
                })}
              </div>

            </div>

            {/* Crew performance monitoring leaderboard table */}
            <div className="lg:col-span-5 bg-white rounded-3xl overflow-hidden shadow-sm border border-[#bfcaba]">
              
              <div className="p-5 border-b border-gray-100 bg-gray-50">
                <h4 className="font-extrabold text-sm text-[#1b1c1c] leading-tight">Kinerja Petugas Terbaik Sektor</h4>
                <p className="text-[10px] text-gray-500 mt-0.5">Penetapan indeks kepuasan warga serta kecepatan buang sisa.</p>
              </div>

              {/* Leaderboard Table widget */}
              <div className="overflow-x-auto">
                <table className="w-full text-left font-semibold text-xs border-collapse">
                  
                  <thead className="bg-[#f5f3f3] text-gray-500 text-[10px] border-b border-[#bfcaba]">
                    <tr>
                      <th className="px-4 py-2.5 font-medium uppercase text-left">PETUGAS</th>
                      <th className="px-4 py-2.5 font-medium uppercase text-left">ZONA</th>
                      <th className="px-4 py-2.5 font-medium uppercase text-left text-center">RATING</th>
                      <th className="px-4 py-2.5 font-medium uppercase text-right">STATUS</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#efeded]">
                    {filteredCrew.map((crew) => (
                      <tr key={crew.id} className="hover:bg-gray-50 transition-colors">
                        
                        {/* Name Column with initials avatar */}
                        <td className="px-4 py-3 flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-[#bfcaba] text-gray-800 text-[10px] font-bold flex items-center justify-center shrink-0">
                            {crew.initials}
                          </div>
                          <span className="font-bold text-xs text-gray-900 whitespace-nowrap">{crew.name}</span>
                        </td>

                        {/* Zone Column */}
                        <td className="px-4 py-3 text-gray-500 text-[11px] whitespace-nowrap">{crew.zone}</td>

                        {/* Rating stars column */}
                        <td className="px-4 py-3 text-center">
                          <div className="flex justify-center text-amber-500 text-[10px] gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i} 
                                className={`w-3.5 h-3.5 ${i < crew.rating ? 'fill-current' : 'opacity-25'}`} 
                              />
                            ))}
                          </div>
                        </td>

                        {/* Status Column with active dynamic chips */}
                        <td className="px-4 py-3 text-right">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold tracking-wider ${
                            crew.status === 'AKTIF' 
                              ? 'bg-emerald-100 text-[#0d631b]' 
                              : 'bg-gray-100 text-gray-500'
                          }`}>
                            {crew.status}
                          </span>
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>

            </div>
          </div>

        </main>
      </div>

      {/* Export Report modal dialog */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-200">
            
            <div className="p-5 bg-primary text-white flex justify-between items-center">
              <h3 className="font-bold text-sm flex items-center gap-1.5 text-white">
                <Printer className="w-5 h-5 text-[#cbffc2]" />
                Unduh Ringkasan Sensus Wilayah
              </h3>
              <button 
                onClick={() => setShowExportModal(false)}
                className="text-white hover:text-gray-200 text-xs font-bold"
              >
                Tutup
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs text-gray-500 leading-relaxed">
                Anda akan mengekspor dokumen sensus kebersihan untuk sub-wilayah <strong>{selectedZone}</strong> tertanggal {timeframe === 'WEEKLY' ? 'Seminggu Akhir' : 'Sensus Bulanan ini'}.
              </p>

              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>Nama Wilayah Sensus :</span>
                  <strong>{selectedZone}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Total Laporan Masuk :</span>
                  <strong>{getLaporanCount()} Terdaftar</strong>
                </div>
                <div className="flex justify-between">
                  <span>Komposisi Rata-rata :</span>
                  <strong>64% Organik Basah</strong>
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                <button 
                  onClick={handleExport}
                  className="flex-1 bg-primary hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckSquare className="w-4 h-4" />
                  Unduh Spreadsheet CSV
                </button>
                <button 
                  onClick={handleExport}
                  className="flex-1 bg-[#7a4b00] hover:bg-amber-950 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Format PDF Resmi
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Floating Bottom Nav for mobile views */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-2 bg-white border-t border-gray-200 shadow-xl md:hidden">
        <button 
          onClick={onBackToHome}
          className="flex flex-col items-center justify-center py-1 text-gray-500 hover:text-primary transition-colors flex-1"
        >
          <LogOut className="w-5 h-5 mb-0.5" />
          <span className="text-[9px] font-semibold">Tukar Role</span>
        </button>
        <button 
          onClick={() => triggerToast('GIS Satelit diaktifkan pada selular.')}
          className="flex flex-col items-center justify-center py-1 text-gray-500 hover:text-primary transition-colors flex-1"
        >
          <Map className="w-5 h-5 mb-0.5" />
          <span className="text-[9px] font-semibold">Heatmap</span>
        </button>
        <button 
          onClick={() => setShowExportModal(true)}
          className="flex flex-col items-center justify-center py-1 text-gray-500 hover:text-primary transition-colors flex-1"
        >
          <Download className="w-5 h-5 mb-0.5" />
          <span className="text-[9px] font-semibold">Ekspor</span>
        </button>
      </nav>

    </div>
  );
}
