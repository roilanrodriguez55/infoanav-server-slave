import { useState } from 'react';
import { Radio } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { PillTabs } from '@/components/common/PillTabs';
import { Card, CardContent } from '@/components/ui/card';
import FallasMonitoreoTab from './FallasMonitoreoTab';
import MapaSenales from './MapaSenales';
import SenalesMonitoreoTab from './SenalesMonitoreoTab';
import SensoresTab from './SensoresTab';

const PESTANAS = [
  { value: 'mapa', label: 'Mapa' },
  { value: 'sensores', label: 'Sensores' },
  { value: 'senales', label: 'Señales monitoreadas' },
  { value: 'fallas', label: 'Fallas automáticas' },
];

export default function MonitoreoPage() {
  const [pestana, setPestana] = useState('mapa');

  return (
    <div className="w-full min-w-0 space-y-6">
      <PageHeader
        icon={<Radio />}
        title="Monitoreo"
        subtitle="Sensores de las señales, sus últimas mediciones y las fallas que detecta el sistema."
      >
        <PillTabs aria-label="Secciones de monitoreo" tabs={PESTANAS} value={pestana} onChange={setPestana} />
      </PageHeader>

      <Card className="shadow-xl border-blue-200 dark:border-gray-700 dark:bg-gray-800">
        <CardContent className="pt-6">
          {pestana === 'mapa' && <MapaSenales />}
          {pestana === 'sensores' && <SensoresTab />}
          {pestana === 'senales' && <SenalesMonitoreoTab />}
          {pestana === 'fallas' && <FallasMonitoreoTab />}
        </CardContent>
      </Card>
    </div>
  );
}
