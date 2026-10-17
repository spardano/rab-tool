export type WorkItemStatus = 'draft' | 'filled';

export interface ItemGroup {
  id: string;
  nama: string;
}

export interface WorkItem {
  id: string;
  status: WorkItemStatus;
  ahspId: string | null;
  uraian: string;
  uraianAsli: string;
  satuan: string;
  volume: number | null;
  hargaSatuan: number | null;
  manual: boolean;
  groupId?: string;
  customComponentPrices?: Record<string, number>;
  volumeCalculation?: {
    moduleId: string;
    inputs: Record<string, any>;
    formulaText: string;
  };
}

export interface Category {
  id: string;
  nama: string;
  groups?: ItemGroup[];
  items: WorkItem[];
}

export interface Project {
  id: string;
  nama: string;
  provinsi: string;
  kotaKab: string;
  tahunAnggaran: number;
  daftarHarga: string;
  instansi?: string;
  ppnPersen: number;
  createdAt: string;
  updatedAt: string;
  categories: Category[];
}

export interface CreateProjectInput {
  nama: string;
  provinsi: string;
  kotaKab: string;
  tahunAnggaran: number;
  daftarHarga: string;
  instansi?: string;
  ppnPersen?: number;
}
