import { Fragment, useEffect, useRef, useState } from 'react';
import { CircleMarker, MapContainer, Marker, Polyline, Popup, ScaleControl, TileLayer, ZoomControl, useMap } from 'react-leaflet';
import { Icon, latLngBounds, type LatLngExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapaSenales.css';
import { useNavigate } from 'react-router-dom';
import { Loader2, Maximize2, Minimize2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { distanciaMetros } from '@/lib/geo';
import { cn, etiquetaSenal } from '@/lib/utils';
import { cargarMapaSenales, type MedicionMapa, type SenalMapa } from '@/services/api/mapaApi';

const CENTRO_CUBA: [number, number] = [21.7, -79.5];
const ZOOM_CUBA = 6;
const CLAVE_VISTA = 'monitoreo-mapa-vista';
const METROS_FUERA_POSICION = 15;

interface Vista {
  centro: [number, number];
  zoom: number;
}

// Vista guardada en la sesion para conservar centro y zoom al cambiar de pantalla.
function leerVista(): Vista {
  try {
    const guardada = sessionStorage.getItem(CLAVE_VISTA);
    if (guardada) return JSON.parse(guardada) as Vista;
  } catch {
    // sessionStorage no disponible: se usa la vista por defecto.
  }
  return { centro: CENTRO_CUBA, zoom: ZOOM_CUBA };
}

function GuardarVista() {
  const mapa = useMap();

  useEffect(() => {
    const guardar = () => {
      const centro = mapa.getCenter();
      const vista: Vista = { centro: [centro.lat, centro.lng], zoom: mapa.getZoom() };
      try {
        sessionStorage.setItem(CLAVE_VISTA, JSON.stringify(vista));
      } catch {
        // Sin sessionStorage la vista no se conserva; el mapa sigue funcionando.
      }
    };
    mapa.on('moveend', guardar);
    mapa.on('zoomend', guardar);
    return () => {
      mapa.off('moveend', guardar);
      mapa.off('zoomend', guardar);
    };
  }, [mapa]);

  return null;
}

// La primera vez (sin vista guardada) encuadra todas las señales; despues se respeta la vista del usuario
function AjustarASenales({ senales }: { senales: SenalMapa[] }) {
  const mapa = useMap();
  const pendiente = useRef(
    (() => {
      try {
        return sessionStorage.getItem(CLAVE_VISTA) === null;
      } catch {
        return true;
      }
    })(),
  );

  useEffect(() => {
    if (!pendiente.current || senales.length === 0) return;
    pendiente.current = false;
    mapa.fitBounds(latLngBounds(senales.map((s): [number, number] => [s.latitud, s.longitud])), {
      padding: [60, 60],
      maxZoom: 12,
    });
  }, [mapa, senales]);

  return null;
}

const crearIcono = (archivo: string, tamano: [number, number]): Icon =>
  new Icon({
    iconUrl: `/senales-icons/${archivo}`,
    iconSize: tamano,
    iconAnchor: [12, 41],
    shadowUrl: '/marker-shadow.png',
    shadowSize: [41, 41],
    popupAnchor: [1, -34],
  });

const ICONO_BOYA = crearIcono('boya.png', [40, 45]);
const ICONO_BALIZA = crearIcono('baliza.png', [30, 45]);
const ICONO_FARO_AUTOMATICO = crearIcono('faroA.png', [35, 45]);
const ICONO_FARO_VIGILANCIA = crearIcono('faroV.png', [30, 50]);

const normalizarTipo = (tipo: string | null): string =>
  (tipo ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toUpperCase();

function iconoPara(tipo: string | null): Icon {
  switch (normalizarTipo(tipo)) {
    case 'BOYA':
      return ICONO_BOYA;
    case 'FARO AUTOMATICO':
      return ICONO_FARO_AUTOMATICO;
    case 'FARO CON VIGILANCIA':
      return ICONO_FARO_VIGILANCIA;
    default:
      // BALIZA, ENFILACION, MIXTO y señales sin tipo usan la baliza.
      return ICONO_BALIZA;
  }
}

const valorLegible = (medicion: MedicionMapa): string => {
  if (medicion.valor === 'true') return 'Si';
  if (medicion.valor === 'false') return 'No';
  if (!medicion.valor) return 'N/A';
  return medicion.unidad ? `${medicion.valor} ${medicion.unidad}` : medicion.valor;
};

const fechaLegible = (fecha: string): string =>
  new Date(fecha).toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'America/Havana',
  });

function PopupSenal({ senal, distancia }: { senal: SenalMapa; distancia: number | null }) {
  return (
    <div className="min-w-56 space-y-2 text-sm text-gray-900">
      <h2 className="text-base font-semibold">{etiquetaSenal(senal.codigo_lsm, senal.nombre)}</h2>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {senal.tipo && <Badge variant="secondary">{senal.tipo}</Badge>}
        {senal.es_virtual && <Badge variant="outline">Virtual</Badge>}
      </div>
      {senal.fecha_ultima_medicion && <p>Fecha: {fechaLegible(senal.fecha_ultima_medicion)}</p>}
      <p>¿Es virtual?: {senal.es_virtual ? 'Si' : 'No'}</p>
      {senal.sensores.length === 0 && <p className="text-gray-500">Esta señal aún no envía datos de monitoreo.</p>}
      {distancia !== null && (
        <p>
          Distancia a su posición asignada: {Math.round(distancia)} m
          {distancia > METROS_FUERA_POSICION && (
            <span className="block font-semibold text-red-600">Fuera de posición</span>
          )}
        </p>
      )}
      {senal.sensores.length > 0 && (
        <div>
          <h3 className="font-semibold underline">Sensores</h3>
          {senal.sensores.map((sensor) => (
            <p key={sensor.id_sensor} className="flex justify-between gap-3">
              <span>{sensor.nombre_sensor}</span>
              <span>{valorLegible(sensor)}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

interface MapaSenalesProps {
  pantallaCompleta?: boolean;
}

export default function MapaSenales({ pantallaCompleta = false }: MapaSenalesProps) {
  const navigate = useNavigate();
  const [vista] = useState(leerVista);
  const [senales, setSenales] = useState<SenalMapa[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    cargarMapaSenales()
      .then((lista) => {
        if (activo) setSenales(lista);
      })
      .catch(() => {
        if (activo) setError('No se pudieron cargar las señales del mapa');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  return (
    <div className={cn('relative w-full', pantallaCompleta ? 'h-screen' : 'h-[70vh] min-h-[420px]')}>
      <Button
        variant="outline"
        size="icon"
        className="absolute top-4 right-4 z-[1000] bg-background/90 shadow-md hover:bg-background/95"
        onClick={() => {
          void navigate(pantallaCompleta ? '/monitoreo' : '/monitoreo/mapa');
        }}
        title={pantallaCompleta ? 'Volver a monitoreo' : 'Ver en pantalla completa'}
        aria-label={pantallaCompleta ? 'Volver a monitoreo' : 'Ver en pantalla completa'}
      >
        {pantallaCompleta ? <Minimize2 /> : <Maximize2 />}
      </Button>

      {error && (
        <Alert className="absolute top-4 left-4 z-[1000] max-w-sm border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <AlertDescription className="text-red-700 dark:text-red-300">{error}</AlertDescription>
        </Alert>
      )}

      {cargando && (
        <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-background/60 text-gray-600 dark:text-gray-300">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-icon" />
          Cargando señales...
        </div>
      )}

      <MapContainer
        center={vista.centro}
        zoom={vista.zoom}
        minZoom={5}
        maxZoom={18}
        zoomControl={false}
        style={{ height: '100%', width: '100%', background: '#cce0e0' }}
        className={cn('mapa-senales font-mono', !pantallaCompleta && 'rounded-lg')}
      >
        <GuardarVista />
        <AjustarASenales senales={senales} />

        <TileLayer
          url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://opentopomap.org">OpenTopoMap</a>'
          className="mapa-terreno"
          minZoom={5}
          maxNativeZoom={17}
          maxZoom={18}
        />
        <TileLayer
          url="https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openseamap.org">OpenSeaMap</a>'
          className="mapa-marinas"
          minZoom={5}
          maxZoom={18}
        />

        <ZoomControl position="bottomright" />
        <ScaleControl position="bottomleft" metric imperial={false} />

        {senales.map((senal) => {
          const fija: LatLngExpression = [senal.latitud, senal.longitud];
          const distancia = senal.dinamica
            ? distanciaMetros(senal.latitud, senal.longitud, senal.dinamica.latitud, senal.dinamica.longitud)
            : null;
          return (
            <Fragment key={senal.id_senal}>
              <Marker
                position={senal.dinamica ? [senal.dinamica.latitud, senal.dinamica.longitud] : fija}
                icon={iconoPara(senal.tipo)}
                opacity={senal.es_virtual ? 0.6 : 1}
              >
                <Popup>
                  <PopupSenal senal={senal} distancia={distancia} />
                </Popup>
              </Marker>
              {senal.dinamica && (
                <>
                  <CircleMarker center={fija} radius={4} pathOptions={{ color: '#00316e', weight: 1, fillOpacity: 1 }} />
                  <Polyline
                    positions={[fija, [senal.dinamica.latitud, senal.dinamica.longitud]]}
                    pathOptions={{ color: '#00316e', dashArray: '6 6' }}
                  />
                </>
              )}
            </Fragment>
          );
        })}
      </MapContainer>

      <img
        src="/compass-rose.png"
        alt="Rosa de los vientos"
        className="pointer-events-none absolute bottom-[50px] left-5 z-[500] w-[170px] opacity-85"
      />
    </div>
  );
}
