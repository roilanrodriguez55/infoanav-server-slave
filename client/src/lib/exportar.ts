export type CeldaExport = string | number | boolean | null | undefined;

export interface ColumnaExport {
  clave: string;
  titulo: string;
}

type Filas = Record<string, CeldaExport>[];

const MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

// Excel no admite los caracteres : \ / ? * [ ] en el nombre de hoja ni mas de 31 caracteres.
const nombreHoja = (titulo: string): string => titulo.replace(/[:\\/?*[\]]/g, ' ').slice(0, 31);

const valorExcel = (valor: CeldaExport): string | number | undefined => {
  if (valor === null || valor === undefined) return undefined;
  if (typeof valor === 'boolean') return valor ? 'Sí' : 'No';
  return valor;
};

const valorPdf = (valor: CeldaExport): string => {
  if (valor === null || valor === undefined) return '';
  if (typeof valor === 'boolean') return valor ? 'Sí' : 'No';
  return String(valor);
};

function descargar(blob: Blob, nombre: string): void {
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

// Las librerias se cargan al exportar para no sumarlas al bundle inicial.
export async function exportarExcel(titulo: string, columnas: ColumnaExport[], filas: Filas, nombreArchivo: string): Promise<void> {
  const ExcelJS = await import('exceljs');
  const libro = new ExcelJS.Workbook();
  const hoja = libro.addWorksheet(nombreHoja(titulo));
  hoja.columns = columnas.map((columna) => ({ header: columna.titulo, key: columna.clave, width: 20 }));
  hoja.getRow(1).font = { bold: true };
  hoja.addRows(
    filas.map((fila) => Object.fromEntries(columnas.map((columna) => [columna.clave, valorExcel(fila[columna.clave])]))),
  );
  const buffer = await libro.xlsx.writeBuffer();
  descargar(new Blob([buffer], { type: MIME_XLSX }), `${nombreArchivo}.xlsx`);
}

async function cargarImagen(url: string): Promise<string | null> {
  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok || !respuesta.headers.get('content-type')?.startsWith('image/')) return null;
    const blob = await respuesta.blob();
    return await new Promise((resolve) => {
      const lector = new FileReader();
      lector.onload = () => resolve(lector.result as string);
      lector.onerror = () => resolve(null);
      lector.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function exportarPdf(titulo: string, columnas: ColumnaExport[], filas: Filas, nombreArchivo: string): Promise<void> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const documento = new jsPDF({ orientation: columnas.length > 6 ? 'landscape' : 'portrait' });
  // Logos de INFOANAV y GEOCUBA en el encabezado; si alguno no carga, el PDF sale sin el.
  const ancho = documento.internal.pageSize.getWidth();
  const [infoanav, geocuba] = await Promise.all([cargarImagen('/logo-completo.png'), cargarImagen('/geocuba.png')]);
  if (infoanav) documento.addImage(infoanav, 'PNG', 14, 8, 13, 14);
  if (geocuba) documento.addImage(geocuba, 'PNG', ancho - 14 - 29, 8, 29, 14);
  documento.setFontSize(14);
  documento.text(titulo, ancho / 2, 17, { align: 'center' });
  autoTable(documento, {
    startY: 26,
    head: [columnas.map((columna) => columna.titulo)],
    body: filas.map((fila) => columnas.map((columna) => valorPdf(fila[columna.clave]))),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [55, 65, 81] },
  });
  documento.save(`${nombreArchivo}.pdf`);
}

// BOM UTF-8 para que Excel detecte los acentos; ';' porque Excel en locale hispano separa asi.
export function exportarCsv(columnas: ColumnaExport[], filas: Filas, nombreArchivo: string): void {
  const escapar = (valor: CeldaExport): string => `"${valorPdf(valor).replace(/"/g, '""')}"`;
  const lineas = [columnas.map((columna) => escapar(columna.titulo)), ...filas.map((fila) => columnas.map((columna) => escapar(fila[columna.clave])))];
  const contenido = '﻿' + lineas.map((linea) => linea.join(';')).join('\r\n');
  descargar(new Blob([contenido], { type: 'text/csv;charset=utf-8' }), `${nombreArchivo}.csv`);
}
