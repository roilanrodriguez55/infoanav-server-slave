import { useEffect, useState, type FormEvent } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { CommandSelect } from '@/components/ui/CommandSelect';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CAMPO_ERROR, CAMPO_PENDIENTE, cn, esVacio } from '@/lib/utils';
import {
  SENSOR_VACIO,
  monitoreoService,
  sensorACampos,
  sensorATexto,
  type SensorRegistro,
  type SensorTexto,
} from '@/services/api/monitoreoApi';
import type { CatalogoItem } from '@/services/api/senalesApi';

type Clave = keyof SensorTexto;
type Errores = Partial<Record<Clave, string>>;

interface SensorFormProps {
  sensor: SensorRegistro | null;
  onTerminado: () => void;
  onCancelar: () => void;
}

// Validacion solo al enviar: los errores se calculan aqui y no mientras el usuario escribe.
function validar(valores: SensorTexto): Errores {
  const errores: Errores = {};
  if (esVacio(valores.nombre)) errores.nombre = 'Escribe el nombre del sensor';
  if (esVacio(valores.clave_medicion)) errores.clave_medicion = 'Escribe la clave de medición';
  if (esVacio(valores.id_categoria_sensor)) errores.id_categoria_sensor = 'Elige una categoría';
  if (esVacio(valores.id_unidad_medida)) errores.id_unidad_medida = 'Elige una unidad';

  const inferior = valores.limite_inferior.trim();
  const superior = valores.limite_superior.trim();
  if (inferior !== '' && Number.isNaN(Number(inferior))) errores.limite_inferior = 'Debe ser un número';
  if (superior !== '' && Number.isNaN(Number(superior))) errores.limite_superior = 'Debe ser un número';
  if (!errores.limite_inferior && !errores.limite_superior && inferior !== '' && superior !== '' && Number(inferior) > Number(superior)) {
    errores.limite_inferior = 'El límite inferior no puede ser mayor que el superior';
  }
  return errores;
}

export default function SensorForm({ sensor, onTerminado, onCancelar }: SensorFormProps) {
  const [valores, setValores] = useState<SensorTexto>(() => (sensor ? sensorATexto(sensor) : SENSOR_VACIO));
  const [categorias, setCategorias] = useState<CatalogoItem[]>([]);
  const [unidades, setUnidades] = useState<CatalogoItem[]>([]);
  const [errores, setErrores] = useState<Errores>({});
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [intentado, setIntentado] = useState(false);
  const [limitesAutomaticos, setLimitesAutomaticos] = useState(sensor?.limites_automaticos ?? true);
  const predeterminado = sensor?.es_predeterminado ?? false;

  useEffect(() => {
    void monitoreoService.listCategoriasSensor().then(setCategorias).catch(() => setError('No se pudieron cargar las categorías'));
    void monitoreoService.listUnidadesMedida().then(setUnidades).catch(() => setError('No se pudieron cargar las unidades'));
  }, []);

  const cambiar = (clave: Clave, valor: string) => {
    setValores((previo) => ({ ...previo, [clave]: valor }));
  };

  const campoTexto = (clave: Clave, etiqueta: string, tipo: 'text' | 'number' = 'text', bloqueado = false) => {
    const error = errores[clave];
    const descripcion = [error && `${clave}-error`, bloqueado && 'nota-predeterminado'].filter(Boolean).join(' ');
    return (
      <div className="space-y-2">
        <Label htmlFor={clave} className="text-sm font-medium">{etiqueta}</Label>
        <Input
          id={clave}
          type={tipo}
          step="any"
          value={valores[clave]}
          onChange={(e) => cambiar(clave, e.target.value)}
          disabled={bloqueado}
          aria-invalid={error ? true : undefined}
          aria-describedby={descripcion || undefined}
          className={cn('dark:border-gray-600 dark:bg-gray-800 dark:text-white', error ? CAMPO_ERROR : esVacio(valores[clave]) && CAMPO_PENDIENTE)}
        />
        {error && <p id={`${clave}-error`} className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      </div>
    );
  };

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    setIntentado(true);
    setError(null);
    const nuevosErrores = validar(valores);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) {
      const primero = Object.keys(nuevosErrores)[0];
      document.getElementById(primero)?.focus();
      return;
    }
    setGuardando(true);
    const campos = sensorACampos(valores, limitesAutomaticos);
    const respuesta = sensor
      ? await monitoreoService.updateSensor(sensor.id_sensor, campos)
      : await monitoreoService.createSensor(campos);
    setGuardando(false);
    if (respuesta.success) {
      onTerminado();
    } else {
      setError(respuesta.message);
    }
  };

  const errorCatalogo = (clave: Clave) =>
    errores[clave] && <p className="text-sm text-red-600 dark:text-red-400">{errores[clave]}</p>;

  return (
    <form onSubmit={(e) => { void guardar(e); }} className="group/form space-y-6" data-intentado={intentado}>
      {error && (
        <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <AlertDescription className="text-red-700 dark:text-red-300">{error}</AlertDescription>
        </Alert>
      )}

      {predeterminado && (
        <p id="nota-predeterminado" className="rounded-md bg-blue-light-50 p-3 text-sm text-blue-light-700 dark:bg-blue-light-900 dark:text-blue-light-300">
          Sensor predeterminado del SMSM: el nombre, la clave de medición y la unidad no se pueden cambiar.
        </p>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {campoTexto('nombre', 'Nombre', 'text', predeterminado)}
        {campoTexto('clave_medicion', 'Clave de medición', 'text', predeterminado)}
        <div className="space-y-2">
          <CommandSelect
            label="Categoría"
            placeholder="Seleccione una categoría"
            searchPlaceholder="Buscar categoría..."
            items={categorias}
            value={valores.id_categoria_sensor}
            onValueChange={(valor) => cambiar('id_categoria_sensor', valor)}
            pendiente={esVacio(valores.id_categoria_sensor) && !errores.id_categoria_sensor}
            required
          />
          {errorCatalogo('id_categoria_sensor')}
        </div>
        <div className="space-y-2">
          <CommandSelect
            label="Unidad"
            placeholder="Seleccione una unidad"
            searchPlaceholder="Buscar unidad..."
            items={unidades}
            value={valores.id_unidad_medida}
            onValueChange={(valor) => cambiar('id_unidad_medida', valor)}
            pendiente={esVacio(valores.id_unidad_medida) && !errores.id_unidad_medida}
            disabled={predeterminado}
            required
          />
          {errorCatalogo('id_unidad_medida')}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-start gap-2">
          <Checkbox
            id="limites_automaticos"
            checked={limitesAutomaticos}
            onCheckedChange={(marcado) => setLimitesAutomaticos(marcado === true)}
            aria-describedby="nota-limites-automaticos"
            className="mt-0.5"
          />
          <div className="space-y-1">
            <Label htmlFor="limites_automaticos" className="cursor-pointer text-sm font-medium">
              Calcular límites automáticamente (IQR)
            </Label>
            <p id="nota-limites-automaticos" className="text-sm text-gray-600 dark:text-gray-300">
              Si está marcada, los límites manuales se sobrescriben cada noche con el cálculo IQR.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {campoTexto('limite_inferior', 'Límite inferior', 'number')}
          {campoTexto('limite_superior', 'Límite superior', 'number')}
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-2 border-t pt-4">
        <div className="ml-auto flex gap-2">
          <Button type="button" variant="outline" onClick={onCancelar} disabled={guardando}>
            Cancelar
          </Button>
          <Button type="submit" variant="brand" disabled={guardando}>
            {guardando ? 'Guardando...' : 'Guardar'}
          </Button>
        </div>
      </div>
    </form>
  );
}
