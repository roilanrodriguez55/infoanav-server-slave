import { Badge } from '@/components/ui/badge';
import type { Severidad } from '@/services/api/fallasApi';

const ESTILOS: Record<Severidad, { etiqueta: string; clases: string }> = {
  informativa: {
    etiqueta: 'Informativa',
    clases: 'bg-blue-light-50 text-blue-light-700 dark:bg-blue-light-900 dark:text-blue-light-300',
  },
  media: {
    etiqueta: 'Media',
    clases: 'bg-warning-50 text-warning-700 dark:bg-warning-950 dark:text-warning-300',
  },
  alta: {
    etiqueta: 'Alta',
    clases: 'bg-error-50 text-error-700 dark:bg-error-950 dark:text-error-300',
  },
};

// Sin severidad (fallas manuales) no lleva insignia de color.
export function SeveridadBadge({ severidad }: { severidad: Severidad | null | undefined }) {
  if (!severidad) return <span className="text-gray-500 dark:text-gray-400">-</span>;
  const estilo = ESTILOS[severidad];
  return <Badge className={estilo.clases}>{estilo.etiqueta}</Badge>;
}
