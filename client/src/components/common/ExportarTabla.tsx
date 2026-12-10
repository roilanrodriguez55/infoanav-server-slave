import { useState } from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { exportarExcel, exportarPdf, type CeldaExport, type ColumnaExport } from '@/lib/exportar';

export type { CeldaExport, ColumnaExport } from '@/lib/exportar';

interface ExportarTablaProps {
  titulo: string;
  columnas: ColumnaExport[];
  filas: Record<string, CeldaExport>[];
  nombreArchivo: string;
}

export function ExportarTabla({ titulo, columnas, filas, nombreArchivo }: ExportarTablaProps) {
  const [exportando, setExportando] = useState<'excel' | 'pdf' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const sinFilas = filas.length === 0;

  const ejecutar = async (formato: 'excel' | 'pdf') => {
    setExportando(formato);
    setError(null);
    try {
      if (formato === 'excel') await exportarExcel(titulo, columnas, filas, nombreArchivo);
      else await exportarPdf(titulo, columnas, filas, nombreArchivo);
    } catch (err) {
      console.error('Error exportando tabla:', err);
      setError('No se pudo generar el archivo');
    } finally {
      setExportando(null);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="neutral" size="sm" disabled={sinFilas || exportando !== null} onClick={() => void ejecutar('excel')}>
        <FileSpreadsheet className="mr-1 h-4 w-4" />
        {exportando === 'excel' ? 'Generando...' : 'Exportar Excel'}
      </Button>
      <Button variant="neutral" size="sm" disabled={sinFilas || exportando !== null} onClick={() => void ejecutar('pdf')}>
        <FileText className="mr-1 h-4 w-4" />
        {exportando === 'pdf' ? 'Generando...' : 'Exportar PDF'}
      </Button>
      {error && <span className="text-sm text-red-600 dark:text-red-400">{error}</span>}
    </div>
  );
}
