import ExcelJS from 'exceljs';
import { Project, projectTotals, categoryTotal, itemTotal } from '@/features/projects';
import { decimalId } from '@/shared/lib/format';

/**
 * Convert number 1..26 to Roman Numeral (I, II, III, IV, ...) or uppercase letters
 */
export function toRoman(num: number): string {
  const romanNumerals: [number, string][] = [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let result = '';
  let n = num;
  for (const [val, roman] of romanNumerals) {
    while (n >= val) {
      result += roman;
      n -= val;
    }
  }
  return result || String(num);
}

const BORDER_THIN: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
  left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
  bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
  right: { style: 'thin', color: { argb: 'FFD1D5DB' } },
};

const BORDER_DOUBLE_BOTTOM: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FF9CA3AF' } },
  left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
  bottom: { style: 'double', color: { argb: 'FF111827' } },
  right: { style: 'thin', color: { argb: 'FFD1D5DB' } },
};

/**
 * Generate and download an Excel (.xlsx) file containing:
 * - Sheet 1: Rekapitulasi RAB
 * - Sheet 2: Rincian RAB
 */
export async function exportRabToExcel(project: Project): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'RAB Estimator';
  workbook.created = new Date();

  const totals = projectTotals(project);
  const categories = project.categories || [];

  // ==========================================
  // SHEET 1: REKAPITULASI RAB
  // ==========================================
  const sheetRekap = workbook.addWorksheet('Rekapitulasi RAB', {
    pageSetup: { paperSize: 9, orientation: 'portrait' }, // 9 = A4
  });

  sheetRekap.columns = [
    { key: 'no', width: 8 },
    { key: 'uraian', width: 48 },
    { key: 'jumlah', width: 24 },
  ];

  // Title & Metadata
  sheetRekap.mergeCells('A1:C1');
  sheetRekap.getCell('A1').value = 'REKAPITULASI RENCANA ANGGARAN BIAYA (RAB)';
  sheetRekap.getCell('A1').font = { size: 14, bold: true, name: 'Calibri' };
  sheetRekap.getCell('A1').alignment = { horizontal: 'center' };

  if (project.instansi) {
    sheetRekap.mergeCells('A2:C2');
    sheetRekap.getCell('A2').value = project.instansi.toUpperCase();
    sheetRekap.getCell('A2').font = { size: 11, bold: true, name: 'Calibri', color: { argb: 'FF4B5563' } };
    sheetRekap.getCell('A2').alignment = { horizontal: 'center' };
  }

  const metaRowStart = project.instansi ? 4 : 3;
  sheetRekap.getCell(`A${metaRowStart}`).value = 'Pekerjaan';
  sheetRekap.getCell(`B${metaRowStart}`).value = `: ${project.nama}`;
  sheetRekap.getCell(`A${metaRowStart + 1}`).value = 'Lokasi';
  sheetRekap.getCell(`B${metaRowStart + 1}`).value = `: ${project.kotaKab}, ${project.provinsi}`;
  sheetRekap.getCell(`A${metaRowStart + 2}`).value = 'Tahun Anggaran';
  sheetRekap.getCell(`B${metaRowStart + 2}`).value = `: ${project.tahunAnggaran}`;

  for (let r = metaRowStart; r <= metaRowStart + 2; r++) {
    sheetRekap.getCell(`A${r}`).font = { bold: true, size: 10 };
    sheetRekap.getCell(`B${r}`).font = { size: 10 };
  }

  // Table Headers
  const tableHeaderRow = metaRowStart + 4;
  sheetRekap.getRow(tableHeaderRow).values = ['NO', 'URAIAN PEKERJAAN', 'JUMLAH HARGA (Rp)'];
  sheetRekap.getRow(tableHeaderRow).font = { bold: true, size: 10, color: { argb: 'FFFFFFFF' } };
  sheetRekap.getRow(tableHeaderRow).alignment = { vertical: 'middle', horizontal: 'center' };

  ['A', 'B', 'C'].forEach((col) => {
    const cell = sheetRekap.getCell(`${col}${tableHeaderRow}`);
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0F766E' }, // Teal 700
    };
    cell.border = BORDER_THIN;
  });

  // Table Rows (Categories)
  let currentRow = tableHeaderRow + 1;
  categories.forEach((cat, idx) => {
    const roman = toRoman(idx + 1);
    const catTotal = categoryTotal(cat);

    const row = sheetRekap.getRow(currentRow);
    row.values = [roman, cat.nama.toUpperCase(), catTotal];

    sheetRekap.getCell(`A${currentRow}`).alignment = { horizontal: 'center' };
    sheetRekap.getCell(`B${currentRow}`).font = { bold: true, size: 10 };
    sheetRekap.getCell(`C${currentRow}`).numFmt = '#,##0';
    sheetRekap.getCell(`C${currentRow}`).font = { bold: true, size: 10 };

    ['A', 'B', 'C'].forEach((col) => {
      sheetRekap.getCell(`${col}${currentRow}`).border = BORDER_THIN;
    });

    currentRow++;
  });

  // Summary Rows
  const addSummaryRow = (label: string, value: number, isDoubleBorder = false) => {
    sheetRekap.mergeCells(`A${currentRow}:B${currentRow}`);
    sheetRekap.getCell(`A${currentRow}`).value = label;
    sheetRekap.getCell(`A${currentRow}`).alignment = { horizontal: 'right' };
    sheetRekap.getCell(`A${currentRow}`).font = { bold: true, size: 10 };

    sheetRekap.getCell(`C${currentRow}`).value = value;
    sheetRekap.getCell(`C${currentRow}`).numFmt = '#,##0';
    sheetRekap.getCell(`C${currentRow}`).font = { bold: true, size: 10 };

    ['A', 'B', 'C'].forEach((col) => {
      sheetRekap.getCell(`${col}${currentRow}`).border = isDoubleBorder ? BORDER_DOUBLE_BOTTOM : BORDER_THIN;
    });
    currentRow++;
  };

  addSummaryRow('JUMLAH (A)', totals.subtotal);
  addSummaryRow(`PPN ${project.ppnPersen}% (B)`, totals.ppnAmount);
  addSummaryRow('TOTAL ANGGARAN BIAYA (A + B)', totals.totalRab, true);

  // Approval Signatures
  currentRow += 2;
  sheetRekap.getCell(`A${currentRow}`).value = `${project.kotaKab}, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`;
  sheetRekap.getCell(`A${currentRow}`).font = { size: 10, italic: true };
  sheetRekap.mergeCells(`A${currentRow}:C${currentRow}`);
  sheetRekap.getCell(`A${currentRow}`).alignment = { horizontal: 'right' };

  currentRow += 1;
  const sigRow = currentRow;
  sheetRekap.getCell(`A${sigRow}`).value = 'Disetujui Oleh:';
  sheetRekap.getCell(`A${sigRow + 1}`).value = 'Pejabat Pembuat Komitmen';
  sheetRekap.getCell(`A${sigRow}`).font = { bold: true, size: 10 };
  sheetRekap.getCell(`A${sigRow + 1}`).font = { size: 9 };

  sheetRekap.getCell(`C${sigRow}`).value = 'Dibuat Oleh:';
  sheetRekap.getCell(`C${sigRow + 1}`).value = 'Konsultan Perencana / Estimator';
  sheetRekap.getCell(`C${sigRow}`).font = { bold: true, size: 10 };
  sheetRekap.getCell(`C${sigRow + 1}`).font = { size: 9 };
  sheetRekap.getCell(`C${sigRow}`).alignment = { horizontal: 'right' };
  sheetRekap.getCell(`C${sigRow + 1}`).alignment = { horizontal: 'right' };

  currentRow += 6;
  sheetRekap.getCell(`A${currentRow}`).value = '( .................................................. )';
  sheetRekap.getCell(`C${currentRow}`).value = '( .................................................. )';
  sheetRekap.getCell(`C${currentRow}`).alignment = { horizontal: 'right' };

  // ==========================================
  // SHEET 2: RINCIAN RAB
  // ==========================================
  const sheetRincian = workbook.addWorksheet('Rincian RAB', {
    pageSetup: { paperSize: 9, orientation: 'landscape' },
  });

  sheetRincian.columns = [
    { key: 'no', width: 8 },
    { key: 'uraian', width: 44 },
    { key: 'satuan', width: 10 },
    { key: 'volume', width: 12 },
    { key: 'harga', width: 18 },
    { key: 'jumlah', width: 20 },
  ];

  sheetRincian.mergeCells('A1:F1');
  sheetRincian.getCell('A1').value = 'RINCIAN RENCANA ANGGARAN BIAYA (RAB)';
  sheetRincian.getCell('A1').font = { size: 13, bold: true, name: 'Calibri' };
  sheetRincian.getCell('A1').alignment = { horizontal: 'center' };

  sheetRincian.getCell('A3').value = 'Pekerjaan';
  sheetRincian.getCell('B3').value = `: ${project.nama}`;
  sheetRincian.getCell('A4').value = 'Lokasi';
  sheetRincian.getCell('B4').value = `: ${project.kotaKab}, ${project.provinsi}`;
  sheetRincian.getCell('A5').value = 'Tahun Anggaran';
  sheetRincian.getCell('B5').value = `: ${project.tahunAnggaran}`;

  for (let r = 3; r <= 5; r++) {
    sheetRincian.getCell(`A${r}`).font = { bold: true, size: 9 };
    sheetRincian.getCell(`B${r}`).font = { size: 9 };
  }

  // Header Table
  const rincianHeaderRow = 7;
  sheetRincian.getRow(rincianHeaderRow).values = [
    'NO',
    'URAIAN PEKERJAAN',
    'SAT.',
    'VOLUME',
    'HARGA SATUAN (Rp)',
    'JUMLAH HARGA (Rp)',
  ];
  sheetRincian.getRow(rincianHeaderRow).font = { bold: true, size: 9, color: { argb: 'FFFFFFFF' } };
  sheetRincian.getRow(rincianHeaderRow).alignment = { vertical: 'middle', horizontal: 'center' };

  ['A', 'B', 'C', 'D', 'E', 'F'].forEach((col) => {
    const cell = sheetRincian.getCell(`${col}${rincianHeaderRow}`);
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0F766E' },
    };
    cell.border = BORDER_THIN;
  });

  let rRow = rincianHeaderRow + 1;

  categories.forEach((cat, catIdx) => {
    const catLetter = String.fromCharCode(65 + (catIdx % 26));

    // Category Header Row
    sheetRincian.mergeCells(`A${rRow}:F${rRow}`);
    const catHeaderCell = sheetRincian.getCell(`A${rRow}`);
    catHeaderCell.value = `${catLetter}. ${cat.nama.toUpperCase()}`;
    catHeaderCell.font = { bold: true, size: 10, color: { argb: 'FF0F172A' } };
    catHeaderCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFF1F5F9' }, // Slate 100
    };
    ['A', 'B', 'C', 'D', 'E', 'F'].forEach((col) => {
      sheetRincian.getCell(`${col}${rRow}`).border = BORDER_THIN;
    });
    rRow++;

    // Items within category
    const items = cat.items || [];
    const groups = cat.groups || [];
    let itemMainNumber = 0;
    let i = 0;

    while (i < items.length) {
      const it = items[i];
      if (it.status === 'draft') {
        i++;
        continue;
      }

      const groupDef = it.groupId ? groups.find((g) => g.id === it.groupId) : undefined;

      if (!groupDef) {
        // Standalone item
        itemMainNumber++;
        const total = itemTotal(it);

        sheetRincian.getRow(rRow).values = [
          String(itemMainNumber),
          it.uraian,
          it.satuan.toLowerCase(),
          it.volume !== null ? it.volume : 0,
          it.hargaSatuan !== null ? it.hargaSatuan : 0,
          total,
        ];

        sheetRincian.getCell(`A${rRow}`).alignment = { horizontal: 'center' };
        sheetRincian.getCell(`C${rRow}`).alignment = { horizontal: 'center' };
        sheetRincian.getCell(`D${rRow}`).numFmt = '#,##0.00';
        sheetRincian.getCell(`E${rRow}`).numFmt = '#,##0';
        sheetRincian.getCell(`F${rRow}`).numFmt = '#,##0';

        ['A', 'B', 'C', 'D', 'E', 'F'].forEach((col) => {
          sheetRincian.getCell(`${col}${rRow}`).border = BORDER_THIN;
          sheetRincian.getCell(`${col}${rRow}`).font = { size: 9 };
        });

        rRow++;
        i++;
      } else {
        // Group Header (No subtotal, pure header)
        itemMainNumber++;
        const groupNumber = itemMainNumber;
        const currentGroupId = groupDef.id;

        sheetRincian.mergeCells(`B${rRow}:F${rRow}`);
        sheetRincian.getCell(`A${rRow}`).value = String(groupNumber);
        sheetRincian.getCell(`A${rRow}`).alignment = { horizontal: 'center' };
        sheetRincian.getCell(`B${rRow}`).value = groupDef.nama;
        sheetRincian.getCell(`B${rRow}`).font = { bold: true, size: 9 };
        sheetRincian.getRow(rRow).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF8FAFC' },
        };

        ['A', 'B', 'C', 'D', 'E', 'F'].forEach((col) => {
          sheetRincian.getCell(`${col}${rRow}`).border = BORDER_THIN;
        });
        rRow++;

        // Sub items within group
        let subIndex = 1;
        while (i < items.length && items[i].groupId === currentGroupId) {
          const subItem = items[i];
          if (subItem.status !== 'draft') {
            const total = itemTotal(subItem);

            sheetRincian.getRow(rRow).values = [
              `${groupNumber}.${subIndex}`,
              subItem.uraian,
              subItem.satuan.toLowerCase(),
              subItem.volume !== null ? subItem.volume : 0,
              subItem.hargaSatuan !== null ? subItem.hargaSatuan : 0,
              total,
            ];

            sheetRincian.getCell(`A${rRow}`).alignment = { horizontal: 'center' };
            sheetRincian.getCell(`C${rRow}`).alignment = { horizontal: 'center' };
            sheetRincian.getCell(`D${rRow}`).numFmt = '#,##0.00';
            sheetRincian.getCell(`E${rRow}`).numFmt = '#,##0';
            sheetRincian.getCell(`F${rRow}`).numFmt = '#,##0';

            ['A', 'B', 'C', 'D', 'E', 'F'].forEach((col) => {
              sheetRincian.getCell(`${col}${rRow}`).border = BORDER_THIN;
              sheetRincian.getCell(`${col}${rRow}`).font = { size: 9 };
            });

            rRow++;
            subIndex++;
          }
          i++;
        }
      }
    }

    // Category Subtotal Row
    const catTotal = categoryTotal(cat);
    sheetRincian.mergeCells(`A${rRow}:E${rRow}`);
    sheetRincian.getCell(`A${rRow}`).value = `JUMLAH ${catLetter} (${cat.nama.toUpperCase()})`;
    sheetRincian.getCell(`A${rRow}`).alignment = { horizontal: 'right' };
    sheetRincian.getCell(`A${rRow}`).font = { bold: true, size: 9 };

    sheetRincian.getCell(`F${rRow}`).value = catTotal;
    sheetRincian.getCell(`F${rRow}`).numFmt = '#,##0';
    sheetRincian.getCell(`F${rRow}`).font = { bold: true, size: 9 };

    ['A', 'B', 'C', 'D', 'E', 'F'].forEach((col) => {
      sheetRincian.getCell(`${col}${rRow}`).border = BORDER_THIN;
      sheetRincian.getCell(`${col}${rRow}`).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFF1F5F9' },
      };
    });
    rRow++;
  });

  // Overall Totals
  const addRincianTotal = (label: string, val: number, isDouble = false) => {
    sheetRincian.mergeCells(`A${rRow}:E${rRow}`);
    sheetRincian.getCell(`A${rRow}`).value = label;
    sheetRincian.getCell(`A${rRow}`).alignment = { horizontal: 'right' };
    sheetRincian.getCell(`A${rRow}`).font = { bold: true, size: 9 };

    sheetRincian.getCell(`F${rRow}`).value = val;
    sheetRincian.getCell(`F${rRow}`).numFmt = '#,##0';
    sheetRincian.getCell(`F${rRow}`).font = { bold: true, size: 9 };

    ['A', 'B', 'C', 'D', 'E', 'F'].forEach((col) => {
      sheetRincian.getCell(`${col}${rRow}`).border = isDouble ? BORDER_DOUBLE_BOTTOM : BORDER_THIN;
    });
    rRow++;
  };

  addRincianTotal('TOTAL FISIK PEKERJAAN (A)', totals.subtotal);
  addRincianTotal(`PPN ${project.ppnPersen}% (B)`, totals.ppnAmount);
  addRincianTotal('TOTAL RENCANA ANGGARAN BIAYA (A + B)', totals.totalRab, true);

  // Approval Signatures on Rincian
  rRow += 2;
  sheetRincian.getCell(`F${rRow}`).value = `${project.kotaKab}, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`;
  sheetRincian.getCell(`F${rRow}`).font = { size: 9, italic: true };
  sheetRincian.getCell(`F${rRow}`).alignment = { horizontal: 'right' };

  rRow += 1;
  sheetRincian.getCell(`B${rRow}`).value = 'Disetujui Oleh:';
  sheetRincian.getCell(`B${rRow + 1}`).value = 'Pejabat Pembuat Komitmen';
  sheetRincian.getCell(`B${rRow}`).font = { bold: true, size: 9 };
  sheetRincian.getCell(`B${rRow + 1}`).font = { size: 8 };

  sheetRincian.getCell(`F${rRow}`).value = 'Dibuat Oleh:';
  sheetRincian.getCell(`F${rRow + 1}`).value = 'Konsultan Perencana / Estimator';
  sheetRincian.getCell(`F${rRow}`).font = { bold: true, size: 9 };
  sheetRincian.getCell(`F${rRow + 1}`).font = { size: 8 };
  sheetRincian.getCell(`F${rRow}`).alignment = { horizontal: 'right' };
  sheetRincian.getCell(`F${rRow + 1}`).alignment = { horizontal: 'right' };

  rRow += 5;
  sheetRincian.getCell(`B${rRow}`).value = '( .................................................. )';
  sheetRincian.getCell(`F${rRow}`).value = '( .................................................. )';
  sheetRincian.getCell(`F${rRow}`).alignment = { horizontal: 'right' };

  // Write and trigger download in browser
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  const sanitizedName = project.nama.replace(/[^a-zA-Z0-9_\-]/g, '_');
  anchor.download = `RAB_${sanitizedName}_${project.tahunAnggaran}.xlsx`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

