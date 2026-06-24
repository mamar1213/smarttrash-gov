export type AppRole = 'onboarding' | 'citizen' | 'crew' | 'admin';

export type CitizenTab = 'edu' | 'map' | 'quiz' | 'report';

export interface CrewPickupPoint {
  id: number;
  name: string;
  address: string;
  status: 'DONE' | 'ON ROUTE' | 'PENDING';
  completedTime?: string;
}

export interface TrashReport {
  id: string;
  title: string;
  location: string;
  description: string;
  timestamp: string;
  status: 'Diproses' | 'Ditugaskan' | 'Selesai';
  imageUrl: string;
  likes: number;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export type CityZone = 'Semua Zona' | 'Menteng' | 'Gambir' | 'Senen' | 'Johar' | 'Cempaka' | 'Kemayoran';

export interface TpsHeatmapItem {
  id: number;
  name: string;
  zone: string;
  lastUpdate: string;
  fillPercent: number;
  type: 'Organik' | 'Anorganik' | 'B3 & Lainnya';
  address: string;
  status: 'KOSONG' | 'SEDANG' | 'PENUH';
  x: number; // custom map position x %
  y: number; // custom map position y %
}

export interface CrewPerformance {
  id: number;
  initials: string;
  name: string;
  zone: string;
  rating: number;
  status: 'AKTIF' | 'ISTIRAHAT';
}
