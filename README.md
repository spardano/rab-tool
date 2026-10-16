# RAB Builder

**RAB Builder** adalah aplikasi web untuk menyusun Rencana Anggaran Biaya (RAB) konstruksi berbasis standar AHSP (Analisis Harga Satuan Pekerjaan). Dilengkapi pencarian cerdas berbasis token-overlap, rekomendasi otomatis, pengelompokan kategori pekerjaan otomatis, perhitungan PPN & total RAB secara langsung, dan mode fallback demo offline.

---

## 1. Fitur Utama

- **Penyusunan RAB Terstruktur**: Mengelompokkan item pekerjaan ke dalam kategori (A, B, C, ...) yang terhitung otomatis.
- **Pencarian AHSP Otomatis**: Mengetik uraian pekerjaan hingga 5 karakter langsung menampilkan rekomendasi standar AHSP beserta skor kecocokan.
- **Rincian Koefisien Analisa**: Dilengkapi rincian koefisien tenaga kerja, bahan, dan alat per satuan pekerjaan sesuai standar Permen PUPR.
- **Perhitungan Total & PPN Real-Time**: Perhitungan subtotal per kategori, PPN persentase proyek, dan Grand Total RAB berjalan secara instan.
- **Penyimpanan Lokal Persisten**: Tersimpan di peramban (`localStorage`) menggunakan Zustand Persist, aman dari kehilangan data saat muat ulang.
- **Dukungan Mode Demo Offline**: Otomatis beralih ke mode demo dengan data mock ketika server API eksternal belum tersedia.

---

## 2. Struktur Direktori

```
src/
├── main.tsx                    # Mounts <Providers><RouterProvider/></Providers>
├── app/
│   ├── router.tsx              # Konfigurasi tabel routing hash
│   └── providers.tsx           # Wrapper provider aplikasi
├── pages/
│   ├── HomePage.tsx            # Halaman daftar proyek & status kosong ("/")
│   ├── NewProjectPage.tsx      # Formulir metadata proyek baru ("/new")
│   ├── WorkspacePage.tsx       # Meja kerja penyusunan RAB ("/project/:id")
│   └── NotFoundPage.tsx        # Halaman 404 rute tidak ditemukan ("*")
├── features/
│   ├── projects/               # Manajemen proyek, tipe data, kalkulasi & zustand store
│   │   ├── components/         # ProjectCard, ProjectForm, EmptyProjects
│   │   ├── store/              # projectsStore.ts (mutasi data terpusat + persist)
│   │   ├── selectors.ts        # Pure functions (itemTotal, categoryTotal, projectTotals)
│   │   ├── types.ts            # Tipe TypeScript Project, Category, WorkItem
│   │   └── index.ts            # Public API feature
│   ├── workspace/              # Antarmuka penyusunan RAB & tabel rincian
│   │   ├── components/         # WorkspaceHeader, CategoryList, CategoryCard,
│   │   │                       # AddCategoryBox, ItemsTable, ItemRow, DraftItemRow,
│   │   │                       # ManualItemRow, TotalsSummary, ComponentBreakdown
│   │   ├── context/            # WorkspaceUiContext (state sidebar & baris draf)
│   │   ├── hooks/              # useWorkspaceUi
│   │   └── index.ts            # Public API feature
│   └── ahsp-search/            # Integrasi pencarian & katalog standar AHSP
│       ├── api/                # ahspClient.ts, ahspMock.ts, ahspGateway.ts, schemas.ts
│       ├── components/         # RecommendationSidebar, CandidateCard,
│       │                       # SidebarLoading, SidebarNoMatch, SidebarError
│       ├── hooks/              # useAhspSearch, useItemDetail
│       ├── lib/                # cleanDescription.ts
│       ├── constants.ts        # Ambang batas pencarian, debounce, limit
│       ├── mockData.ts         # Data standar AHSP dan koefisien
│       ├── types.ts            # Tipe hasil pencarian & detail item
│       └── index.ts            # Public API feature
└── shared/
    ├── components/ui/          # Button, Input, Chip, Card, InlineConfirm, Spinner
    ├── hooks/                  # useDebouncedValue
    ├── lib/                    # format.ts (rupiah, decimalId, parseDecimalId), id.ts (uid)
    ├── config/                 # env.ts (akses typed import.meta.env)
    └── styles/                 # index.css (tema Tailwind v4 & palet warna)
tests/                          # Vitest unit test mirroring pure functions
```

---

## 3. Konfigurasi Lingkungan (.env)

Salin `.env.example` ke `.env`:

```bash
# URL server REST API AHSP eksternal (default: http://127.0.0.1:8000)
VITE_API_BASE_URL=http://127.0.0.1:8000

# Paksa mode demo mock offline (true/false)
VITE_USE_MOCK=false
```

---

## 4. Menjalankan Aplikasi & Pengujian

### Instalasi Dependensi
```bash
npm install
```

### Menjalankan Server Pengembangan
```bash
npm run dev
```
Aplikasi dapat diakses di `http://localhost:3000`.

### Menjalankan Unit Test (Vitest)
```bash
npm run test
```

### Validasi TypeScript & Linting
```bash
npm run lint
```

### Membangun Versi Produksi
```bash
npm run build
```
