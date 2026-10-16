import { Category, Project, WorkItem } from './types';

export function itemTotal(item: WorkItem): number {
  if (item.volume === null || item.volume === undefined) return 0;
  if (item.hargaSatuan === null || item.hargaSatuan === undefined) return 0;
  return item.volume * item.hargaSatuan;
}

export function categoryTotal(category: Category): number {
  if (!category.items || category.items.length === 0) return 0;
  return category.items.reduce((sum, item) => sum + itemTotal(item), 0);
}

export interface ProjectTotals {
  subtotal: number;
  ppnAmount: number;
  totalRab: number;
  categoryTotals: Record<string, number>;
}

export function projectTotals(project: Project): ProjectTotals {
  const categoryTotals: Record<string, number> = {};
  let subtotal = 0;

  if (project.categories) {
    for (const cat of project.categories) {
      const catTot = categoryTotal(cat);
      categoryTotals[cat.id] = catTot;
      subtotal += catTot;
    }
  }

  const ppnRate = typeof project.ppnPersen === 'number' ? project.ppnPersen : 11;
  const ppnAmount = Math.round((subtotal * ppnRate) / 100);
  const totalRab = subtotal + ppnAmount;

  return {
    subtotal,
    ppnAmount,
    totalRab,
    categoryTotals,
  };
}

export function getCategoryLetter(index: number): string {
  // 0 -> 'A', 1 -> 'B', etc.
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (index < 26) {
    return alphabet[index];
  }
  const first = Math.floor(index / 26) - 1;
  const second = index % 26;
  return `${alphabet[first]}${alphabet[second]}`;
}
