import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { Input } from '@/shared/components/ui/Input';
import { useProjectsStore } from '../store/projectsStore';

export const ProjectForm: React.FC = () => {
  const navigate = useNavigate();
  const createProject = useProjectsStore((s) => s.createProject);

  const currentYear = new Date().getFullYear();

  // Form states
  const [nama, setNama] = useState('');
  const [provinsi, setProvinsi] = useState('');
  const [kotaKab, setKotaKab] = useState('');
  const [tahunAnggaran, setTahunAnggaran] = useState(String(currentYear));
  const [daftarHargaSelect, setDaftarHargaSelect] = useState('');
  const [daftarHargaCustom, setDaftarHargaCustom] = useState('');
  const [instansi, setInstansi] = useState('');
  const [ppnPersen, setPpnPersen] = useState('11');

  // Error states
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!nama.trim()) {
      errs.nama = 'Nama proyek wajib diisi.';
    }
    if (!provinsi.trim()) {
      errs.provinsi = 'Provinsi wajib diisi.';
    }
    if (!kotaKab.trim()) {
      errs.kotaKab = 'Kabupaten / Kota wajib diisi.';
    }

    const yearNum = parseInt(tahunAnggaran, 10);
    if (!tahunAnggaran.trim() || isNaN(yearNum) || yearNum < 2000 || yearNum > 2100) {
      errs.tahunAnggaran = 'Tahun anggaran harus berupa 4 digit tahun yang valid.';
    }

    const activeDaftarHarga =
      daftarHargaSelect === 'custom' ? daftarHargaCustom.trim() : daftarHargaSelect.trim();
    if (!activeDaftarHarga || activeDaftarHarga === 'none') {
      errs.daftarHarga = 'Daftar harga satuan dasar wajib dipilih atau ditentukan.';
    }

    const ppnNum = parseFloat(ppnPersen);
    if (isNaN(ppnNum) || ppnNum < 0 || ppnNum > 100) {
      errs.ppnPersen = 'PPN harus berupa angka 0 - 100%.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const resolvedDaftarHarga =
      daftarHargaSelect === 'custom' ? daftarHargaCustom.trim() : daftarHargaSelect.trim();

    const newProject = createProject({
      nama,
      provinsi,
      kotaKab,
      tahunAnggaran: parseInt(tahunAnggaran, 10),
      daftarHarga: resolvedDaftarHarga,
      instansi: instansi.trim() || undefined,
      ppnPersen: parseFloat(ppnPersen) || 11,
    });

    navigate(`/project/${newProject.id}`);
  };

  return (
    <Card className="max-w-4xl mx-auto shadow-sm">
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E2E8F0]">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Proyek baru</h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Data penting diisi sekali. Lokasi dan tahun menentukan daftar harga satuan dasar yang dipakai.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => navigate('/')}
        >
          Batal
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Nama Proyek (Full Width) */}
        <div>
          <Input
            label="Nama proyek"
            requiredMark
            placeholder="Contoh: Rehabilitasi Gedung Kantor Kelurahan"
            value={nama}
            onChange={(e) => {
              setNama(e.target.value);
              if (errors.nama) setErrors((prev) => ({ ...prev, nama: '' }));
            }}
            error={errors.nama}
          />
        </div>

        {/* Provinsi & Kota/Kab (Two Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Provinsi"
            requiredMark
            placeholder="Contoh: Riau"
            value={provinsi}
            onChange={(e) => {
              setProvinsi(e.target.value);
              if (errors.provinsi) setErrors((prev) => ({ ...prev, provinsi: '' }));
            }}
            error={errors.provinsi}
          />

          <Input
            label="Kabupaten / Kota"
            requiredMark
            placeholder="Contoh: Kota Pekanbaru"
            value={kotaKab}
            onChange={(e) => {
              setKotaKab(e.target.value);
              if (errors.kotaKab) setErrors((prev) => ({ ...prev, kotaKab: '' }));
            }}
            error={errors.kotaKab}
          />
        </div>

        {/* Tahun Anggaran & Daftar Harga (Two Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Tahun anggaran"
            requiredMark
            type="number"
            min="2000"
            max="2100"
            value={tahunAnggaran}
            onChange={(e) => {
              setTahunAnggaran(e.target.value);
              if (errors.tahunAnggaran) setErrors((prev) => ({ ...prev, tahunAnggaran: '' }));
            }}
            error={errors.tahunAnggaran}
          />

          <div className="flex flex-col gap-1 w-full text-left">
            <label htmlFor="daftar-harga-select" className="text-xs font-semibold text-slate-700">
              Daftar harga satuan dasar <span className="text-red-500">*</span>
            </label>
            <select
              id="daftar-harga-select"
              value={daftarHargaSelect}
              onChange={(e) => {
                setDaftarHargaSelect(e.target.value);
                if (errors.daftarHarga) setErrors((prev) => ({ ...prev, daftarHarga: '' }));
              }}
              className={`h-9 px-3 py-1.5 text-sm bg-white border rounded-md transition-colors text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0E7490] focus:border-[#0E7490] ${
                errors.daftarHarga ? 'border-red-500 focus:ring-red-400' : 'border-[#E2E8F0]'
              }`}
            >
              <option value="">Belum dipilih</option>
              {kotaKab && tahunAnggaran && (
                <option value={`${kotaKab}, ${tahunAnggaran}`}>
                  {kotaKab}, {tahunAnggaran}
                </option>
              )}
              <option value="custom">Ketik manual / Bebas...</option>
            </select>

            {daftarHargaSelect === 'custom' && (
              <input
                type="text"
                placeholder="Contoh: Standar SSH Pekanbaru 2026"
                value={daftarHargaCustom}
                onChange={(e) => {
                  setDaftarHargaCustom(e.target.value);
                  if (errors.daftarHarga) setErrors((prev) => ({ ...prev, daftarHarga: '' }));
                }}
                className="mt-2 h-9 px-3 py-1.5 text-sm bg-white border border-[#E2E8F0] rounded-md transition-colors text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0E7490]"
              />
            )}

            {errors.daftarHarga && (
              <span className="text-xs font-medium text-red-600">{errors.daftarHarga}</span>
            )}
            <span className="text-xs text-[#64748B]">
              Database harga regional belum tersedia, nilai ini dicatat sebagai acuan SSH/HSPK.
            </span>
          </div>
        </div>

        {/* Pemilik / Instansi & PPN (Two Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Pemilik / instansi"
            placeholder="[Nama instansi]"
            value={instansi}
            onChange={(e) => setInstansi(e.target.value)}
          />

          <Input
            label="PPN (%)"
            type="number"
            min="0"
            max="100"
            step="0.5"
            placeholder="11"
            value={ppnPersen}
            onChange={(e) => {
              setPpnPersen(e.target.value);
              if (errors.ppnPersen) setErrors((prev) => ({ ...prev, ppnPersen: '' }));
            }}
            error={errors.ppnPersen}
          />
        </div>

        {/* Footer buttons */}
        <div className="flex items-center justify-end gap-3 pt-6 border-t border-[#E2E8F0]">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/')}
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
          >
            Buat proyek & mulai
          </Button>
        </div>
      </form>
    </Card>
  );
};
