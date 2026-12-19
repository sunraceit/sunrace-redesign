export type ProductCategory = 'Semua' | 'Sepeda listrik' | 'Kendaraan niaga';

export type Product = {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'Semua'>;
  categoryEn: string;
  eyebrow: string;
  eyebrowEn: string;
  image: string;
  imageAlt: string;
  imageAltEn: string;
  description: string;
  descriptionEn: string;
};

export const products: Product[] = [
  {
    id: 'strada',
    name: 'Strada',
    category: 'Sepeda listrik',
    categoryEn: 'Electric bike',
    eyebrow: 'Koleksi perkotaan',
    eyebrowEn: 'Urban collection',
    image: 'https://static.wixstatic.com/media/bc101c_2bf8dab6c7d14a03a5ce0497245d9c17~mv2.png/v1/fill/w_1400%2Ch_1400%2Cal_c%2Cq_90%2Cenc_avif%2Cquality_auto/bc101c_2bf8dab6c7d14a03a5ce0497245d9c17~mv2.png',
    imageAlt: 'Produk SunRace Strada',
    imageAltEn: 'SunRace Strada product',
    description: 'Temukan karakter dan fitur Strada untuk kebutuhan mobilitas sehari-hari.',
    descriptionEn: 'Discover Strada’s character and features for everyday mobility.',
  },
  {
    id: 'velora',
    name: 'Velora',
    category: 'Sepeda listrik',
    categoryEn: 'Electric bike',
    eyebrow: 'Koleksi kenyamanan',
    eyebrowEn: 'Comfort collection',
    image: 'https://static.wixstatic.com/media/bc101c_8828dba0230848ecb124eed711e2c30d~mv2.png/v1/fill/w_1400%2Ch_1400%2Cal_c%2Cq_90%2Cenc_avif%2Cquality_auto/bc101c_8828dba0230848ecb124eed711e2c30d~mv2.png',
    imageAlt: 'Produk SunRace Velora',
    imageAltEn: 'SunRace Velora product',
    description: 'Jelajahi desain, kenyamanan, dan detail fitur Velora.',
    descriptionEn: 'Explore Velora’s design, comfort, and feature details.',
  },
  {
    id: 'terra',
    name: 'TERRA',
    category: 'Kendaraan niaga',
    categoryEn: 'Utility vehicle',
    eyebrow: 'Koleksi utilitas',
    eyebrowEn: 'Utility collection',
    image: 'https://static.wixstatic.com/media/bc101c_5ce1d98094904c439c92bf5fff4da4e1~mv2.png/v1/fill/w_1400%2Ch_1400%2Cal_c%2Cq_90%2Cenc_avif%2Cquality_auto/bc101c_5ce1d98094904c439c92bf5fff4da4e1~mv2.png',
    imageAlt: 'Produk SunRace TERRA',
    imageAltEn: 'SunRace TERRA product',
    description: 'Solusi mobilitas listrik yang dirancang untuk mendukung kebutuhan usaha.',
    descriptionEn: 'An electric mobility option designed to support business needs.',
  },
  {
    id: 'atlas',
    name: 'Atlas',
    category: 'Sepeda listrik',
    categoryEn: 'Electric bike',
    eyebrow: 'Koleksi keseharian',
    eyebrowEn: 'Everyday collection',
    image: 'https://static.wixstatic.com/media/c38c85_127cd1008a5b48058345e8dc99c83084~mv2.png/v1/fill/w_1080%2Ch_1080%2Cal_c%2Cq_90%2Cenc_avif%2Cquality_auto/c38c85_127cd1008a5b48058345e8dc99c83084~mv2.png',
    imageAlt: 'Produk SunRace Atlas',
    imageAltEn: 'SunRace Atlas product',
    description: 'Kenali lebih dekat Atlas dan pilihan yang sesuai dengan aktivitas Anda.',
    descriptionEn: 'Get to know Atlas and find an option that suits your daily activities.',
  },
];

export const navigation = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Produk', href: '#produk' },
  { label: 'Tentang Kami', href: '#tentang' },
  { label: 'Dealer', href: '#dealer' },
  { label: 'Dukungan', href: '#dukungan' },
];
