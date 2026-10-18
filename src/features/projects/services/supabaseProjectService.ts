import { supabase, isSupabaseConfigured } from '@/shared/lib/supabaseClient';
import { Project } from '../types';

export interface SupabaseProjectRow {
  id: string;
  user_id: string;
  nama: string;
  provinsi: string;
  kota_kab: string;
  tahun_anggaran: number;
  instansi: string | null;
  daftar_harga: string | null;
  ppn_persen: number;
  data: Project;
  created_at: string;
  updated_at: string;
}

export async function fetchUserProjects(userId: string): Promise<Project[]> {
  if (!isSupabaseConfigured || !userId) return [];

  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (error) {
      console.warn('Error fetching projects from Supabase:', error.message);
      return [];
    }

    if (!data || data.length === 0) return [];

    return data.map((row: SupabaseProjectRow) => {
      // Reconstitute project object
      const baseProject: Project = row.data || {
        id: row.id,
        nama: row.nama,
        provinsi: row.provinsi,
        kotaKab: row.kota_kab,
        tahunAnggaran: row.tahun_anggaran,
        instansi: row.instansi || undefined,
        daftarHarga: row.daftar_harga || 'Umum',
        ppnPersen: row.ppn_persen,
        categories: [],
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };

      return {
        ...baseProject,
        id: row.id,
        nama: row.nama,
        provinsi: row.provinsi,
        kotaKab: row.kota_kab,
        tahunAnggaran: row.tahun_anggaran,
        instansi: row.instansi || undefined,
        daftarHarga: row.daftar_harga || baseProject.daftarHarga || 'Umum',
        ppnPersen: row.ppn_persen,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    });
  } catch (err) {
    console.error('Failed to fetch user projects:', err);
    return [];
  }
}

export async function syncProjectToSupabase(
  project: Project,
  userId: string
): Promise<boolean> {
  if (!isSupabaseConfigured || !userId) return false;

  try {
    const { error } = await supabase.from('projects').upsert({
      id: project.id,
      user_id: userId,
      nama: project.nama,
      provinsi: project.provinsi,
      kota_kab: project.kotaKab,
      tahun_anggaran: project.tahunAnggaran,
      instansi: project.instansi || null,
      daftar_harga: project.daftarHarga || null,
      ppn_persen: project.ppnPersen,
      data: project,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      console.warn('Failed to sync project to Supabase:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Error syncing project to Supabase:', err);
    return false;
  }
}

export async function deleteProjectFromSupabase(
  projectId: string,
  userId: string
): Promise<boolean> {
  if (!isSupabaseConfigured || !userId) return false;

  try {
    const { error } = await supabase
      .from('projects')
      .delete()
      .match({ id: projectId, user_id: userId });

    if (error) {
      console.warn('Failed to delete project from Supabase:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Error deleting project from Supabase:', err);
    return false;
  }
}
