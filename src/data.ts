import { CrewPickupPoint, QuizQuestion, TpsHeatmapItem, CrewPerformance, TrashReport, CityZone } from './types';

export const initialCrewPickupPoints: CrewPickupPoint[] = [
  { id: 1, name: 'TPS Merdeka Selatan', address: 'Jl. Merdeka No. 12, Gambir', status: 'DONE', completedTime: 'Selesai 08:15 WIB' },
  { id: 2, name: 'TPS Thamrin Park', address: 'Area Parkir Timur, Thamrin', status: 'DONE', completedTime: 'Selesai 08:45 WIB' },
  { id: 3, name: 'TPS Monas Barat', address: 'Pintu Barat, Monumen Nasional', status: 'ON ROUTE' },
  { id: 4, name: 'TPS Kebon Sirih', address: 'Depan Balai Kota, Jakarta Pusat', status: 'PENDING' },
  { id: 5, name: 'TPS Sarinah Plaza', address: 'Jl. MH Thamrin No. 11', status: 'PENDING' }
];

export const initialTpsHeatmapItems: TpsHeatmapItem[] = [
  { id: 1, name: 'TPS Kebon Jeruk', zone: 'Menteng', lastUpdate: '5 menit yang lalu', fillPercent: 85, type: 'Organik', address: 'Jl. Kebon Jeruk No. 4', status: 'PENUH', x: 45, y: 30 },
  { id: 2, name: 'TPS Menteng Park', zone: 'Menteng', lastUpdate: '12 menit yang lalu', fillPercent: 22, type: 'Anorganik', address: 'Taman Menteng, Blok C', status: 'KOSONG', x: 20, y: 60 },
  { id: 3, name: 'TPS Pasar Senen', zone: 'Senen', lastUpdate: '1 jam yang lalu', fillPercent: 65, type: 'Anorganik', address: 'Lobi Timur Pasar Senen', status: 'SEDANG', x: 70, y: 45 },
  { id: 4, name: 'TPS Gambir Baru', zone: 'Gambir', lastUpdate: '10 menit yang lalu', fillPercent: 92, type: 'B3 & Lainnya', address: 'Parkiran Stasiun Gambir', status: 'PENUH', x: 15, y: 20 },
  { id: 5, name: 'TPS Johar Plaza', zone: 'Johar', lastUpdate: '25 menit yang lalu', fillPercent: 44, type: 'Organik', address: 'Belakang Johar Baru Plaza', status: 'SEDANG', x: 55, y: 70 }
];

export const initialQuizQuestions: QuizQuestion[] = [
  {
    id: 1,
    question: 'Di antara sampah berikut, manakah yang merupakan kategori Sampah Organik?',
    options: ['Botol Plastik Bekas', 'Kulit Buah dan Sisa Sayuran', 'Baterai Bekas', 'Koran Bekas'],
    correctAnswerIndex: 1,
    explanation: 'Sampah Organik merupakan sisa makanan, dedaunan, buah, dan sayuran yang berasal dari alam dan mudah terurai kembali menjadi tanah.'
  },
  {
    id: 2,
    question: 'Botol plastik Polyethylene Terephthalate (PET) dikategorikan ke dalam kelomok sampah apa?',
    options: ['Sampah Organik', 'Sampah B3', 'Sampah Anorganik (Dapat Didaur Ulang)', 'Limbah Medis'],
    correctAnswerIndex: 2,
    explanation: 'Botol plastik PET adalah sampah anorganik bernilai ekonomi tinggi yang dapat didaur ulang menjadi serat hias maupun bahan plastik baru.'
  },
  {
    id: 3,
    question: 'Bagaimana penanganan yang benar terhadap limbah B3 (seperti baterai bekas atau lampu neon rusak) di rumah?',
    options: [
      'Dibakar di halaman belakang rumah',
      'Masuk ke wadah organik untuk dijadikan kompos',
      'Dibersihkan dengan air lalu ditaruh di wadah tertutup khusus B3 untuk disetor ke TPS khusus',
      'Langsung dicampur dengan sayuran busuk'
    ],
    correctAnswerIndex: 2,
    explanation: 'Limbah B3 mengandung bahan kimia berbahaya dan beracun. Harus dipisahkan dari sampah harian dan diserahkan ke penampungan bersertifikat.'
  },
  {
    id: 4,
    question: 'Mengapa kita disarankan membilas wadah plastik sebelum membuangnya ke tong sampah Anorganik?',
    options: [
      'Supaya warnanya lebih indah',
      'Mencegah bau busuk dari sisa makanan dan mempermudah proses daur ulang',
      'Agar berat sampah bertambah',
      'Tidak ada gunanya sama sekali'
    ],
    correctAnswerIndex: 1,
    explanation: 'Membilas plastik mencegah tumbuhnya jamur, sisa bakteri, bau tidak sedap, dan mempermudah pemilahan oleh para petugas kebersihan.'
  }
];

export const initialReports: TrashReport[] = [
  {
    id: 'R1',
    title: 'Penumpukan Sampah Liar dekat Flyover',
    location: 'Samping Flyover Senen, Jakarta Pusat',
    description: 'Banyak kantong plastik hitam besar menumpuk di pinggir jalan raya, menimbulkan bau menyengat hingga mengganggu pejalan kaki.',
    timestamp: '2 jam yang lalu',
    status: 'Diproses',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDk_nMN8R__iX_eSdGzkBPXcNJq8tyaoQJEJTYmSvsXLa2mOgUFvVry3vgAhgmEhQqcuwCKi2PHsSXaZ6D8epOEX5YtDg3DMqoNASc3GchRzPI1pqfc5RNjn_FvXt7PcPu_sLFhZnf0ivA8o7KYwK7iBiawvn9lLMzqh0YL0YsBu7lvVjcqJZxL18lqefH3jVcTMJadD13mLMS-JCN8Xo2pov6jI_hOAPIV5_OvuRLPD8KwdL37Ajwgqo30sfMvIj8ebVhYL4rWFbc',
    likes: 5
  },
  {
    id: 'R2',
    title: 'Kapasitas Tong Sampah Taman Menteng Habis',
    location: 'Taman Menteng Area Bermain Anak',
    description: 'Wadah sampah anorganik penuh hingga botol plastik berserakan di bawah bangku taman.',
    timestamp: '4 jam yang lalu',
    status: 'Ditugaskan',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAwMsiSXgLzF7Jwp0AFquPpWFqh8XBGW0UVjRz9195pLgXEFQa9PvnENIUytVwFwAvKgPZK2FMJCboxCpvYFDUamFkItuPqZUdR9WZ8MtFVAwSWfWKjVQSEtDd7RXftiRKghfYg8eKcPdcd1EpRBI8L1hrVixtJ9asFVQWf9Ie57g-tBFb3ARj8gZS2ZsnWEC8Qrk4zgJQONwYNMODzzK4itgAlhZVCBOB161LwldCfaxNLltIm8GgO55zTMJ-LEAGrUNehHNBOM4c',
    likes: 12
  }
];

export const crewPerformanceList: CrewPerformance[] = [
  { id: 1, initials: 'BP', name: 'Budi Pratama', zone: 'Menteng', rating: 4, status: 'AKTIF' },
  { id: 2, initials: 'AM', name: 'Agus Mulyadi', zone: 'Senen', rating: 5, status: 'AKTIF' },
  { id: 3, initials: 'SN', name: 'Siti Nurhaliza', zone: 'Gambir', rating: 4, status: 'ISTIRAHAT' },
  { id: 4, initials: 'DN', name: 'Dani Nugraha', zone: 'Johar', rating: 5, status: 'AKTIF' },
  { id: 5, initials: 'RK', name: 'Rian Kurnia', zone: 'Kemayoran', rating: 4, status: 'AKTIF' }
];

export const zoneVolumeStats: Record<CityZone, number[]> = {
  'Semua Zona': [85, 60, 95, 40, 70, 55],
  'Menteng': [95, 30, 45, 20, 35, 15],
  'Gambir': [40, 75, 50, 60, 40, 30],
  'Senen': [30, 40, 95, 30, 30, 20],
  'Johar': [50, 40, 35, 80, 55, 40],
  'Cempaka': [60, 50, 40, 45, 90, 60],
  'Kemayoran': [45, 35, 60, 35, 50, 85]
};
