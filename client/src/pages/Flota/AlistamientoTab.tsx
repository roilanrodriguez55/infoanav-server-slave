import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CalendarClock, Plus } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ListCard } from '@/components/common/ListCard';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { CommandSelect } from '@/components/ui/CommandSelect';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  ESQUEMA_ALISTAMIENTO,
  aCampos,
  flotaService,
  textosVacios,
  type AlistamientoRegistro,
  type CampoAlistamiento,
  type Texto,
} from '@/services/api/flotaApi';
import type { CatalogoItem } from '@/services/api/senalesApi';
import { CAMPO_ERROR, CAMPO_PENDIENTE, cn, esVacio } from '@/lib/utils';
import { CampoFlota } from './CampoFlota';

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const ETIQUETAS: Record<CampoAlistamiento, string> = {
  id_buque: 'Buque',
  ano: 'Año',
  mes: 'Mes',
  id_tipo_alistamiento: 'Tipo de alistamiento',
  descripcion: 'Descripción',
  observaciones: 'Observaciones',
  fecha_fs: 'Fecha de F/S',
  fecha_alistamiento: 'Fecha de alistamiento',
  dias_mision_mes: 'Días de misión del mes',
  dias_fs_mes: 'Días F/S del mes',
};

const porcentaje = (valor: number | null): string => (valor === null ? '-' : `${valor}%`);

const numeroOGuion = (valor: number | null): string => (valor === null ? '-' : String(valor));

const anoActual = (): number => new Date().getFullYear();

const FORMULARIO_VACIO = (ano: number): Texto<CampoAlistamiento> => ({
  ...textosVacios(ESQUEMA_ALISTAMIENTO),
  ano: String(ano),
  mes: '',
});

interface RegistrarMesProps {
  anoInicial: number;
  onTerminado: () => void;
  onCancelar: () => void;
}

export function RegistrarMes({ anoInicial, onTerminado, onCancelar }: RegistrarMesProps) {
  const [texto, setTexto] = useState<Texto<CampoAlistamiento>>(() => FORMULARIO_VACIO(anoInicial));
  const [buques, setBuques] = useState<CatalogoItem[]>([]);
  const [tipos, setTipos] = useState<CatalogoItem[]>([]);
  const [guardando, setGuardando] = useState(false);
  const [intentado, setIntentado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void flotaService.getBuquesCatalogo().then(setBuques).catch(() => undefined);
    void flotaService.getCatalogos().then((catalogos) => setTipos(catalogos.tiposAlistamiento)).catch(() => undefined);
  }, []);

  const cambiar = (campo: CampoAlistamiento, valor: string) => {
    setTexto((previo) => ({ ...previo, [campo]: valor }));
  };

  const campo = (clave: CampoAlistamiento) => (
    <CampoFlota
      id={clave}
      etiqueta={ETIQUETAS[clave]}
      valor={texto[clave]}
      tipo={ESQUEMA_ALISTAMIENTO[clave]}
      error={clave === 'ano' && intentado && esVacio(texto.ano) ? 'El año es obligatorio' : undefined}
      onCambiar={(valor) => cambiar(clave, valor)}
    />
  );

  const guardar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    setIntentado(true);
    if (esVacio(texto.id_buque) || esVacio(texto.ano) || esVacio(texto.mes)) return;

    setGuardando(true);
    setError(null);
    const respuesta = await flotaService.registrarMes(aCampos(ESQUEMA_ALISTAMIENTO, texto));
    setGuardando(false);

    if (!respuesta.success) {
      setError(respuesta.message);
      return;
    }
    onTerminado();
  };

  return (
    <form onSubmit={(e) => { void guardar(e); }} className="group/form space-y-6" data-intentado={intentado}>
      {error && (
        <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
          <AlertDescription className="text-red-700 dark:text-red-300">{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <CommandSelect
            value={texto.id_buque}
            onValueChange={(valor) => cambiar('id_buque', valor)}
            placeholder="Seleccionar buque"
            searchPlaceholder="Buscar buque..."
            emptyMessage="No se encontraron buques"
            items={buques}
            label="Buque"
            required
            pendiente={esVacio(texto.id_buque)}
          />
          {intentado && esVacio(texto.id_buque) && <p className="text-sm text-red-600 dark:text-red-400">El buque es obligatorio</p>}
        </div>
        <CommandSelect
          value={texto.id_tipo_alistamiento}
          onValueChange={(valor) => cambiar('id_tipo_alistamiento', valor)}
          placeholder="Seleccionar tipo"
          searchPlaceholder="Buscar tipo..."
          emptyMessage="No se encontraron tipos"
          items={tipos}
          label="Tipo de alistamiento"
          pendiente={esVacio(texto.id_tipo_alistamiento)}
        />
        {campo('ano')}
        <div className="space-y-2">
          <Label htmlFor="mes" className="text-sm font-medium text-gray-700 dark:text-gray-300">Mes</Label>
          <Select value={texto.mes || undefined} onValueChange={(valor) => cambiar('mes', valor)}>
            <SelectTrigger id="mes" className={cn('w-full dark:border-gray-600 dark:bg-gray-800 dark:text-white', esVacio(texto.mes) && CAMPO_PENDIENTE, intentado && esVacio(texto.mes) && CAMPO_ERROR)}>
              <SelectValue placeholder="Seleccionar mes" />
            </SelectTrigger>
            <SelectContent>
              {MESES.map((nombre, indice) => (
                <SelectItem key={nombre} value={String(indice + 1)}>{nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {intentado && esVacio(texto.mes) && <p className="text-sm text-red-600 dark:text-red-400">El mes es obligatorio</p>}
        </div>
        {campo('dias_mision_mes')}
        {campo('dias_fs_mes')}
        {campo('fecha_fs')}
        {campo('fecha_alistamiento')}
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="descripcion" className="text-sm font-medium text-gray-700 dark:text-gray-300">Descripción</Label>
          <Input
            id="descripcion"
            value={texto.descripcion}
            onChange={(evento) => cambiar('descripcion', evento.target.value)}
            className={cn('dark:border-gray-600 dark:bg-gray-800 dark:text-white', esVacio(texto.descripcion) && CAMPO_PENDIENTE)}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="observaciones" className="text-sm font-medium text-gray-700 dark:text-gray-300">Observaciones</Label>
          <Input
            id="observaciones"
            value={texto.observaciones}
            onChange={(evento) => cambiar('observaciones', evento.target.value)}
            className={cn('dark:border-gray-600 dark:bg-gray-800 dark:text-white', esVacio(texto.observaciones) && CAMPO_PENDIENTE)}
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-gray-200 pt-4 dark:border-gray-700">
        <Button type="button" variant="outline" onClick={onCancelar} disabled={guardando}>
          Cancelar
        </Button>
        <Button type="submit" variant="brand" disabled={guardando}>
          {guardando ? 'Guardando...' : 'Registrar mes'}
        </Button>
      </div>
    </form>
  );
}

export default function AlistamientoTab() {
  const navigate = useNavigate();
  const [ano, setAno] = useState<number>(anoActual());
  const [carga, setCarga] = useState<{ clave: string; filas: AlistamientoRegistro[]; error: string | null } | null>(null);
  const [tipos, setTipos] = useState<CatalogoItem[]>([]);

  useEffect(() => {
    void flotaService.getCatalogos().then((catalogos) => setTipos(catalogos.tiposAlistamiento)).catch(() => undefined);
  }, []);

  // La carga se identifica por año: mientras no coincida con el actual, se muestra "Cargando".
  const clave = String(ano);

  useEffect(() => {
    let activo = true;
    void flotaService.listarAlistamiento(ano).then((respuesta) => {
      if (!activo) return;
      setCarga({
        clave,
        filas: respuesta.success ? respuesta.data : [],
        error: respuesta.success ? null : respuesta.message,
      });
    });
    return () => {
      activo = false;
    };
  }, [ano, clave]);

  const actual = carga?.clave === clave ? carga : null;
  const cargando = actual === null;
  const filas = actual?.filas ?? [];
  const error = actual?.error ?? null;

  return (
    <div className="space-y-6">
      <div className="w-full md:w-40">
        <Label htmlFor="ano-alistamiento" className="text-sm font-medium text-gray-700 dark:text-gray-300">Año</Label>
        <Input
          id="ano-alistamiento"
          type="number"
          value={ano}
          onChange={(evento) => {
            const valor = Number(evento.target.value);
            if (Number.isInteger(valor) && valor > 0) setAno(valor);
          }}
          className="mt-2 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
        />
      </div>

      {error && (
        <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
          <AlertDescription className="text-red-700 dark:text-red-300">{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Button variant="brand" onClick={() => { void navigate(`/flota/alistamiento/nuevo?ano=${ano}`); }} className="w-full sm:w-auto md:ml-auto">
          <Plus className="mr-2 h-4 w-4" />
          Registrar mes
        </Button>
      </div>

      <ListCard title={`Alistamiento de ${ano}`}>
        {cargando ? (
          <p className="py-12 text-center text-gray-600 dark:text-gray-300">Cargando alistamiento...</p>
        ) : filas.length === 0 ? (
          <EmptyState icon={<CalendarClock />} title={`No hay meses registrados en ${ano}`} />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-100 dark:bg-gray-700">
                  <TableHead className="font-semibold">Buque</TableHead>
                  <TableHead className="font-semibold">Mes</TableHead>
                  <TableHead className="font-semibold">Tipo</TableHead>
                  <TableHead className="font-semibold">Días misión</TableHead>
                  <TableHead className="font-semibold">Días F/S</TableHead>
                  <TableHead className="font-semibold">% mes</TableHead>
                  <TableHead className="font-semibold">Días misión acum.</TableHead>
                  <TableHead className="font-semibold">Días F/S acum.</TableHead>
                  <TableHead className="font-semibold">% acumulado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filas.map((fila) => (
                  <TableRow key={fila.id_alistamiento} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <TableCell className="font-medium">{fila.buque}</TableCell>
                    <TableCell>{MESES[fila.mes - 1] ?? fila.mes}</TableCell>
                    <TableCell>{tipos.find((tipo) => tipo.id === fila.id_tipo_alistamiento)?.nombre ?? '-'}</TableCell>
                    <TableCell>{numeroOGuion(fila.dias_mision_mes)}</TableCell>
                    <TableCell>{numeroOGuion(fila.dias_fs_mes)}</TableCell>
                    <TableCell>{porcentaje(fila.pct_alistamiento_mes)}</TableCell>
                    <TableCell>{numeroOGuion(fila.dias_mision_acum)}</TableCell>
                    <TableCell>{numeroOGuion(fila.dias_fs_acum)}</TableCell>
                    <TableCell>{porcentaje(fila.pct_alistamiento_acum)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </ListCard>
    </div>
  );
}
