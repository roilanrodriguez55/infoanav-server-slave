import { FileText } from 'lucide-react';
import { ModuleTabs } from '@/components/common/ModuleTabs';
import { PageHeader } from '@/components/common/PageHeader';
import { MenuInformes } from '@/components/common/MenuInformes';
import LibrosTab from './LibrosTab';
import PrestamosTab from './PrestamosTab';

export default function DocumentacionPage() {
  return (
    <div className="w-full min-w-0">
      <PageHeader
        icon={<FileText />}
        title="Documentación"
        subtitle="Biblioteca de libros y control de préstamos"
        actions={<MenuInformes pantalla="documentacion" params={{}} />}
      />

      <ModuleTabs
        defaultValue="libros"
        tabs={[
          { value: 'libros', label: 'Libros', content: <LibrosTab /> },
          { value: 'prestamos', label: 'Préstamos', content: <PrestamosTab /> },
        ]}
      />
    </div>
  );
}
