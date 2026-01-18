
export interface AgendaItem {
  id: string;
  siraNo: string;
  gundemSayiNo: string;
  birlesimNo: string;
  tarih: string;
  ilce: string;
  gundemKategori: string;
  gundemMaddesi: string;
  teklifVerenKurum: string;
  aciklama: string;
  pageNumber?: number;
}

export interface GlobalHeaderInfo {
  birlesimNo: string;
  tarih: string;
}

export interface TableStyle {
  id: string;
  name: string;
  headerBg: string;
  headerText: string;
  rowHover: string;
  accentBg: string;
  accentText: string;
  borderColor: string;
  tagBg: string;
  tagText: string;
  selectedBg: string;
}

export interface SavedFile {
  id: string;
  name: string;
  timestamp: number;
  data: AgendaItem[];
  docDate: string;
  themeId: string;
}

export interface ComparisonSummary {
  total: number;
  districtCount: number;
  institutionCount: number;
  categoryCount: number;
  categoryDistribution: Record<string, number>;
  districtDistribution: Record<string, number>;
  institutionDistribution: Record<string, number>;
  districts: [string, number][]; // Geriye dönük uyumluluk için tutuldu
}

export interface ComparisonSlot {
  id: string;
  fileName: string;
  date: string;
  summary: ComparisonSummary | null;
  isLoading: boolean;
}
