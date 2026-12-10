import { Fragment, useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { format } from 'date-fns';
import { AlertCircle, ArrowLeft, FileDown, FileQuestion, FileSpreadsheet, FileText, Pencil, Printer, SearchX } from 'lucide-react';
import PageMeta from '@/components/common/PageMeta';
import { EmptyState } from '@/components/common/EmptyState';
import { DatePickerField } from '@/components/common/DatePickerField';
import { FilterField } from '@/components/common/FilterBar';
import { CommandSelect } from '@/components/ui/CommandSelect';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PARAMETROS } from '@/informes/parametros';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DEFINICIONES } from '@/informes/registro';
import { LISTAS } from '@/informes/pantallas';
import { exportarCsv, exportarExcel, exportarPdf } from '@/lib/exportar';
import { cn } from '@/lib/utils';
import {
  aplanarHoja,
  construirHoja,
  formatearCelda,
  type Bloque,
  type ColumnaInforme,
  type DefinicionInforme,
  type Hoja,
  type Parametro,
  type Parametros,
} from '@/informes/definiciones';
import {
  UMBRAL_CONFIRMACION,
  contarFilas,
  leerFilas,
  listarCatalogoOpciones,
  listarSenalesOpciones,
  type OpcionCatalogo,
} from '@/services/api/informesApi';

// Los parametros viven en la URL para que el informe se pueda reabrir o compartir.
const leerParametros = (query: string, definicion?: DefinicionInforme): Parametros => {
  const params = new URLSearchParams(query);
  return Object.fromEntries(
    Object.keys(definicion?.parametros ?? {}).flatMap((clave) => {
      const valor = params.get(clave);
      return valor ? [[clave, valor]] : [];
    }),
  );
};

const faltantes = (definicion: DefinicionInforme, parametros: Parametros): Parametro[] =>
  Object.keys(definicion.parametros).filter((clave) => definicion.parametros[clave] === 'obligatorio' && !parametros[clave]);

const fechaCorta = (iso?: string): string | undefined => (iso ? format(new Date(`${iso}T00:00:00`), 'dd/MM/yyyy') : undefined);

// Opciones ya cargadas por parametro (señal, empresa, zona...).
type Catalogos = Record<string, OpcionCatalogo[]>;

const nombreDe = (clave: string, valor: string, catalogos: Catalogos): string => {
  const def = PARAMETROS[clave];
  if (def?.tipo === 'fijo') return def.opciones.find((o) => o.id === valor)?.nombre ?? valor;
  if (def?.tipo === 'fecha') return fechaCorta(valor) ?? valor;
  return catalogos[clave]?.find((o) => o.id === valor)?.nombre ?? valor;
};

const textoParametros = (parametros: Parametros, catalogos: Catalogos): string => {
  const periodo = parametros.desde || parametros.hasta
    ? `Período: ${fechaCorta(parametros.desde) ?? '…'} al ${fechaCorta(parametros.hasta) ?? '…'}`
    : null;
  const otros = Object.entries(parametros)
    .filter(([clave, valor]) => valor && clave !== 'desde' && clave !== 'hasta')
    .map(([clave, valor]) => `${PARAMETROS[clave]?.etiqueta ?? clave}: ${nombreDe(clave, valor ?? '', catalogos)}`);
  return [periodo, ...otros].filter(Boolean).join(' · ');
};

type Estado =
  | { tipo: 'cargando' }
  | { tipo: 'error'; mensaje: string }
  | { tipo: 'confirmar'; total: number }
  | { tipo: 'listo'; hoja: Hoja };

const alineacion = (formato: ColumnaInforme['formato']) => (formato === 'texto' || formato === 'fechahora' ? 'text-left' : 'text-right');

// Estilos de impresion: orientacion de la hoja y tabla con cabecera repetida y filas sin cortar.
const estiloImpresion = (apaisada: boolean) => `
@page { size: A4 ${apaisada ? 'landscape' : 'portrait'}; margin: 12mm; }
@media print {
  html, body { background: #fff !important; }
  .hoja-tabla thead { display: table-header-group; }
  .hoja-tabla tr { break-inside: avoid; }
}`;

function FormularioParametros({
  definicion,
  inicial,
  catalogos,
  onAplicar,
  onCancelar,
}: {
  definicion: DefinicionInforme;
  inicial: Parametros;
  catalogos: Catalogos;
  onAplicar: (parametros: Parametros) => void;
  onCancelar?: () => void;
}) {
  const [valores, setValores] = useState<Parametros>(inicial);
  const set = (clave: Parametro, valor: string) => setValores((previos) => ({ ...previos, [clave]: valor }));
  const pendientes = faltantes(definicion, valores);

  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    if (pendientes.length === 0) onAplicar(valores);
  };

  return (
    <form onSubmit={enviar} className="print:hidden mx-auto flex max-w-[297mm] flex-wrap items-end gap-4 rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/10">
      {Object.keys(definicion.parametros).map((clave) => {
        const def = PARAMETROS[clave];
        if (!def) return null;
        const requerido = definicion.parametros[clave] === 'obligatorio';
        const etiqueta = `${def.etiqueta}${requerido ? ' *' : ''}`;
        if (def.tipo === 'fecha') {
          return (
            <FilterField key={clave} label={etiqueta}>
              <DatePickerField value={valores[clave] ?? ''} onChange={(valor) => set(clave, valor)} aria-label={def.etiqueta} />
            </FilterField>
          );
        }
        if (def.tipo === 'texto') {
          return (
            <FilterField key={clave} label={etiqueta} className="w-full md:w-60">
              <Input value={valores[clave] ?? ''} onChange={(e) => set(clave, e.target.value)} aria-label={def.etiqueta} />
            </FilterField>
          );
        }
        const items = def.tipo === 'fijo' ? def.opciones : (catalogos[clave] ?? []);
        return (
          <FilterField key={clave} label={etiqueta} className="w-full md:w-80">
            <CommandSelect
              hideLabel
              label={def.etiqueta}
              value={valores[clave] ?? ''}
              onValueChange={(valor) => set(clave, valor)}
              items={items}
              placeholder={requerido ? 'Seleccione' : 'Todos'}
              searchPlaceholder={`Buscar ${def.etiqueta.toLowerCase()}...`}
              required={requerido}
            />
          </FilterField>
        );
      })}
      <div className="flex gap-2">
        <Button type="submit" variant="brand" disabled={pendientes.length > 0}>
          Ver informe
        </Button>
        {onCancelar && (
          <Button type="button" variant="outline" onClick={onCancelar}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}

// Fila de subtotal o total: el texto ocupa las columnas previas a la primera suma.
function FilaResumen({ etiqueta, valores, columnas, className }: { etiqueta: string; valores: Record<string, number>; columnas: ColumnaInforme[]; className: string }) {
  const primera = columnas.findIndex((columna) => columna.clave in valores);
  const corte = Math.max(primera === -1 ? columnas.length : primera, 1);
  return (
    <tr className={className}>
      <td colSpan={corte} className="px-1.5 py-1">{etiqueta}</td>
      {columnas.slice(corte).map((columna) => (
        <td key={columna.clave} className={cn('px-1.5 py-1', alineacion(columna.formato))}>
          {columna.clave in valores ? formatearCelda(valores[columna.clave], columna.formato) : ''}
        </td>
      ))}
    </tr>
  );
}

function HojaInforme({ hoja, subtitulo, apaisada }: { hoja: Hoja; subtitulo: string; apaisada: boolean }) {
  const { columnas, bloques } = hoja;
  return (
    <article className={cn(
      'hoja mx-auto bg-white p-8 text-black shadow-sm ring-1 ring-gray-200 print:p-0 print:shadow-none print:ring-0',
      apaisada ? 'max-w-[297mm]' : 'max-w-[210mm]',
    )}>
      <header className="mb-4 flex items-center justify-between gap-4 border-b-2 border-black pb-2">
        <img src="/logo-completo.png" alt="INFOANAV" className="h-14 w-auto" />
        <div className="text-center">
          <h1 className="text-lg font-bold uppercase">{hoja.titulo}</h1>
          {subtitulo && <p className="mt-1 text-xs">{subtitulo}</p>}
        </div>
        <img src="/geocuba.png" alt="GEOCUBA" className="h-14 w-auto" />
      </header>

      {hoja.encabezado.length > 0 && (
        <dl className="mb-4 grid grid-cols-[max-content_1fr] gap-x-3 gap-y-0.5 text-xs">
          {hoja.encabezado.map(([etiqueta, valor]) => (
            <Fragment key={etiqueta}>
              <dt className="font-semibold">{etiqueta}</dt>
              <dd>{valor}</dd>
            </Fragment>
          ))}
        </dl>
      )}

      <table className="hoja-tabla w-full border-collapse text-xs">
        <thead>
          <tr className="border-b-2 border-black">
            {columnas.map((columna) => (
              <th key={columna.clave} scope="col" className={cn('px-1.5 py-1 font-bold', alineacion(columna.formato))}>
                {columna.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {bloques.map((bloque: Bloque, indice) => {
            if (bloque.tipo === 'grupo') {
              return (
                <tr key={indice} className="bg-gray-100 font-semibold">
                  <td colSpan={columnas.length} className="px-1.5 py-1" style={{ paddingLeft: `${0.5 + bloque.nivel * 1.25}rem` }}>
                    {bloque.etiqueta}
                  </td>
                </tr>
              );
            }
            if (bloque.tipo === 'subtotal') {
              return <FilaResumen key={indice} etiqueta={bloque.etiqueta} valores={bloque.valores} columnas={columnas} className="border-t border-gray-500 font-semibold" />;
            }
            return (
              <tr key={indice} className="border-b border-gray-200 align-top">
                {columnas.map((columna) => (
                  <td key={columna.clave} className={cn('break-words px-1.5 py-1', alineacion(columna.formato))}>
                    {formatearCelda(bloque.valores[columna.clave], columna.formato)}
                  </td>
                ))}
              </tr>
            );
          })}
          <FilaResumen etiqueta={hoja.total.etiqueta} valores={hoja.total.valores} columnas={columnas} className="border-t-2 border-black font-bold" />
        </tbody>
      </table>

      <footer className="hidden print:fixed print:bottom-0 print:left-0 print:right-0 print:block text-[9px] text-gray-600">
        Emitido el {format(new Date(), 'dd/MM/yyyy HH:mm')}
      </footer>
    </article>
  );
}

export function InformePreview() {
  const { codigo = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const definicion = DEFINICIONES[codigo] as DefinicionInforme | undefined;
  const navigate = useNavigate();
  // Siempre al listado de la pantalla de origen, sin depender del historial.
  const volver = () => void navigate(definicion ? LISTAS[definicion.pantalla] : '/');
  const qs = searchParams.toString();
  const clave = `${codigo}?${qs}`;
  const parametros = leerParametros(qs, definicion);

  const [estado, setEstado] = useState<Estado>({ tipo: 'cargando' });
  const [confirmadoPara, setConfirmadoPara] = useState<string | null>(null);
  const [catalogos, setCatalogos] = useState<Catalogos>({});
  const [editando, setEditando] = useState(false);
  const [exportando, setExportando] = useState(false);
  const [errorExport, setErrorExport] = useState<string | null>(null);

  useEffect(() => {
    if (!definicion) return;
    let activo = true;
    const claves = Object.keys(definicion.parametros).filter((c) => PARAMETROS[c]?.tipo === 'senal' || PARAMETROS[c]?.tipo === 'catalogo');
    // Cada catalogo carga por separado: si uno falla, los demas desplegables siguen funcionando.
    claves.forEach((clave) => {
      const def = PARAMETROS[clave];
      const carga = def.tipo === 'catalogo' ? listarCatalogoOpciones(def.tabla, def.id, def.nombre) : listarSenalesOpciones();
      carga
        .then((opciones) => {
          if (activo) setCatalogos((previos) => ({ ...previos, [clave]: opciones }));
        })
        .catch((error: unknown) => console.error(`Error cargando catalogo ${clave}:`, error));
    });
    return () => {
      activo = false;
    };
  }, [definicion]);

  useEffect(() => {
    if (!definicion) return;
    const params = leerParametros(qs, definicion);
    if (faltantes(definicion, params).length > 0) return;

    let activo = true;
    const filtros = definicion.filtros(params);
    const cargar = async () => {
      setEstado({ tipo: 'cargando' });
      const conteo = await contarFilas(definicion.vista, filtros);
      if (!activo) return;
      if (!conteo.success || conteo.data === null) {
        setEstado({ tipo: 'error', mensaje: conteo.message });
        return;
      }
      if (conteo.data > UMBRAL_CONFIRMACION && confirmadoPara !== clave) {
        setEstado({ tipo: 'confirmar', total: conteo.data });
        return;
      }
      const filas = await leerFilas(definicion.vista, filtros);
      if (!activo) return;
      if (!filas.success || filas.data === null) {
        setEstado({ tipo: 'error', mensaje: filas.message });
        return;
      }
      setEstado({ tipo: 'listo', hoja: construirHoja(definicion, filas.data, params) });
    };
    void cargar();
    return () => {
      activo = false;
    };
  }, [definicion, qs, clave, confirmadoPara]);

  const aplicar = (nuevos: Parametros) => {
    const params = new URLSearchParams();
    Object.keys(definicion?.parametros ?? {}).forEach((campo) => {
      const valor = nuevos[campo];
      if (valor) params.set(campo, valor);
    });
    setEditando(false);
    setSearchParams(params);
  };

  const exportar = async (formato: 'excel' | 'pdf' | 'csv') => {
    if (estado.tipo !== 'listo') return;
    const { columnas, filas } = aplanarHoja(estado.hoja);
    setExportando(true);
    setErrorExport(null);
    try {
      if (formato === 'excel') await exportarExcel(estado.hoja.titulo, columnas, filas, codigo);
      else if (formato === 'pdf') await exportarPdf(estado.hoja.titulo, columnas, filas, codigo);
      else exportarCsv(columnas, filas, codigo);
    } catch (error: unknown) {
      console.error('Error exportando informe:', error);
      setErrorExport('No se pudo generar el archivo');
    } finally {
      setExportando(false);
    }
  };

  if (!definicion) {
    return (
      <div className="px-4 py-8">
        <PageMeta title="Informe no encontrado" description="El informe solicitado no existe" />
        <EmptyState
          icon={<FileQuestion />}
          title="Informe no encontrado"
          description={`No existe un informe con el código "${codigo}".`}
          action={<Button variant="neutral" onClick={volver}>Volver</Button>}
        />
      </div>
    );
  }

  const verInforme = faltantes(definicion, parametros).length === 0 && !editando;
  const subtitulo = textoParametros(parametros, catalogos);
  const hoja = estado.tipo === 'listo' ? estado.hoja : null;

  const contenido = () => {
    if (!verInforme) {
      return (
        <FormularioParametros
          definicion={definicion}
          inicial={parametros}
          catalogos={catalogos}
          onAplicar={aplicar}
          onCancelar={editando ? () => setEditando(false) : undefined}
        />
      );
    }
    if (estado.tipo === 'cargando') return <p role="status" className="py-12 text-center text-muted-foreground">Cargando informe...</p>;
    if (estado.tipo === 'error') {
      return (
        <Alert className="mx-auto max-w-[297mm] bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800">
          <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
          <AlertDescription>No se pudo cargar el informe: {estado.mensaje}</AlertDescription>
        </Alert>
      );
    }
    if (estado.tipo === 'confirmar') {
      return (
        <Alert className="mx-auto max-w-[297mm]">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            <span>
              El informe tiene {estado.total} filas (más de {UMBRAL_CONFIRMACION}). La carga puede tardar. ¿Cargarlas todas?
            </span>
            <Button variant="brand" onClick={() => setConfirmadoPara(clave)}>Cargar todas</Button>
          </AlertDescription>
        </Alert>
      );
    }
    if (estado.hoja.cantidad === 0) {
      return <EmptyState icon={<SearchX />} title="Sin datos" description="No hay registros para estos parámetros." />;
    }
    return <HojaInforme hoja={estado.hoja} subtitulo={subtitulo} apaisada={estado.hoja.columnas.length > 7} />;
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-4 print:bg-white print:p-0 dark:bg-gray-900">
      <PageMeta title={`${definicion.titulo} | Informes`} description={definicion.titulo} />
      {hoja && <style>{estiloImpresion(hoja.columnas.length > 7)}</style>}

      <div className="print:hidden mx-auto mb-4 flex max-w-[297mm] flex-wrap items-center gap-2">
        <Button variant="ghost" onClick={volver}>
          <ArrowLeft className="mr-1 h-4 w-4" />
          Volver
        </Button>
        <Button variant="outline" onClick={() => setEditando(true)} disabled={!verInforme}>
          <Pencil className="mr-1 h-4 w-4" />
          Parámetros
        </Button>
        <div className="ml-auto flex flex-wrap gap-2">
          <Button variant="neutral" size="sm" onClick={() => window.print()} disabled={!hoja}>
            <Printer className="mr-1 h-4 w-4" />
            Imprimir
          </Button>
          <Button variant="neutral" size="sm" onClick={() => void exportar('pdf')} disabled={!hoja || exportando}>
            <FileText className="mr-1 h-4 w-4" />
            PDF
          </Button>
          <Button variant="neutral" size="sm" onClick={() => void exportar('excel')} disabled={!hoja || exportando}>
            <FileSpreadsheet className="mr-1 h-4 w-4" />
            Excel
          </Button>
          <Button variant="neutral" size="sm" onClick={() => void exportar('csv')} disabled={!hoja || exportando}>
            <FileDown className="mr-1 h-4 w-4" />
            CSV
          </Button>
        </div>
      </div>

      {errorExport && (
        <Alert className="print:hidden mx-auto mb-4 max-w-[297mm] bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800">
          <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
          <AlertDescription>{errorExport}</AlertDescription>
        </Alert>
      )}

      {contenido()}
    </div>
  );
}
