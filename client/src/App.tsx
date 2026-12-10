import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import type { ReactNode } from 'react';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import AppLayout from './layout/AppLayout';
import SignIn from './components/auth/SignInForm';
import ContentArea from './pages/Dashboard/ContentArea';
import SetupPage from './pages/Setup/SetupPage';
import RecuperarPage from './pages/Recuperar/RecuperarPage';
import { useSetupStatus } from './hooks/useSetupStatus';

const FormANAV = lazy(() => import('./pages/Forms/FormAnav'));
const FormFallas = lazy(() => import('./pages/Forms/FormFallas'));
const FormMantenimientos = lazy(() => import('./pages/Forms/FormMantenimientos'));
const SenalDetalle = lazy(() => import('./pages/Detalle/SenalDetalle'));
const FallaDetalle = lazy(() => import('./pages/Detalle/FallaDetalle'));
const MantenimientoDetalle = lazy(() => import('./pages/Detalle/MantenimientoDetalle'));
const UsuariosPage = lazy(() => import('./pages/Usuarios/UsuariosPage'));
const CatalogosPage = lazy(() => import('./pages/Catalogos/CatalogosPage'));
const CalculosPage = lazy(() => import('./pages/Calculos/CalculosPage'));
const EquipamientoPage = lazy(() => import('./pages/Equipamiento/EquipamientoPage'));
const HechosPage = lazy(() => import('./pages/Hechos/HechosPage'));
const DocumentacionPage = lazy(() => import('./pages/Documentacion/DocumentacionPage'));
const FlotaPage = lazy(() => import('./pages/Flota/FlotaPage'));
const EstadisticasPage = lazy(() => import('./pages/Estadisticas/EstadisticasPage'));
const PlanMantenimientoPage = lazy(() => import('./pages/Mantenimientos/PlanMantenimientoPage'));
const EquipoPage = lazy(() => import('./pages/Equipamiento/EquipoPage'));
const ModeloPage = lazy(() => import('./pages/Equipamiento/ModeloPage'));
const LibroPage = lazy(() => import('./pages/Documentacion/LibroPage'));
const PlantaPage = lazy(() => import('./pages/Plantas/PlantaPage'));
const PersonaPage = lazy(() => import('./pages/Flota/PersonaPage'));
const PlanPage = lazy(() => import('./pages/Mantenimientos/PlanPage'));
const UsuarioPage = lazy(() => import('./pages/Usuarios/UsuarioPage'));
const BuquePage = lazy(() => import('./pages/Flota/BuquePage'));
const AlistamientoPage = lazy(() => import('./pages/Flota/AlistamientoPage'));
const HechoPage = lazy(() => import('./pages/Hechos/HechoPage'));
const LmfPage = lazy(() => import('./pages/Detalle/LmfPage'));
const MonitoreoPage = lazy(() => import('./pages/Monitoreo/MonitoreoPage'));
const SensorPage = lazy(() => import('./pages/Monitoreo/SensorPage'));
const MapaPantalla = lazy(() => import('./pages/Monitoreo/MapaPantalla'));
const InformePreview = lazy(() => import('./pages/Informes/InformePreview').then((m) => ({ default: m.InformePreview })));

const ProtectedRoute = () => {
  const { authState } = useAuth();

  if (authState.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return authState.isAuthenticated ? <Outlet /> : <Navigate to="/signin" replace />;
};

const GuestOnlyRoute = ({ children }: { children: ReactNode }) => {
  const { authState } = useAuth();

  if (authState.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (authState.isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const AdminRoute = () => {
  const { authState, isAdmin } = useAuth();

  if (authState.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return isAdmin ? <Outlet /> : <Navigate to="/" replace />;
};

const CatchAllRedirect = () => {
  const { authState } = useAuth();

  if (authState.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (authState.isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Navigate to="/signin" replace />;
};

function App() {
  const { estado, recargar, marcarConfigurado } = useSetupStatus();

  let contenido: ReactNode;
  if (estado === null) {
    contenido = (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  } else if (estado.necesitaAdministrador) {
    // Sin administrador no hay acceso a la app: todas las rutas van a /setup
    contenido = (
      <Routes>
        <Route
          path="/setup"
          element={
            <SetupPage
              empresas={estado.empresas}
              onRecargarEstado={recargar}
              onConfigurado={marcarConfigurado}
            />
          }
        />
        <Route path="*" element={<Navigate to="/setup" replace />} />
      </Routes>
    );
  } else {
    contenido = (
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>}>
        <Routes>
          {/* Rutas públicas */}
          <Route
            path="/signin"
            element={
              <GuestOnlyRoute>
                <SignIn />
              </GuestOnlyRoute>
            }
          />
          <Route
            path="/recuperar"
            element={
              <GuestOnlyRoute>
                <RecuperarPage />
              </GuestOnlyRoute>
            }
          />
          <Route path="/setup" element={<Navigate to="/signin" replace />} />

          {/* Rutas protegidas con layout */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<ContentArea />} />
              <Route path="/dashboard" element={<ContentArea />} />
              <Route path="/gestion-senales" element={<ContentArea />} />
              <Route path="/gestion-fallas" element={<ContentArea />} />
              <Route path="/gestion-mant" element={<ContentArea />} />
              <Route path="/gestion-senales/:id" element={<SenalDetalle />} />
              <Route path="/gestion-fallas/:id" element={<FallaDetalle />} />
              <Route path="/gestion-mant/:id" element={<MantenimientoDetalle />} />
              <Route path="/calculos" element={<CalculosPage />} />
              <Route path="/plan-mantenimiento" element={<PlanMantenimientoPage />} />
              <Route path="/equipamiento" element={<EquipamientoPage />} />
              <Route path="/hechos" element={<HechosPage />} />
              <Route path="/flota" element={<FlotaPage />} />
              <Route path="/estadisticas" element={<EstadisticasPage />} />
              <Route path="/documentacion" element={<DocumentacionPage />} />
              <Route path="/monitoreo" element={<MonitoreoPage />} />
              <Route element={<AdminRoute />}>
                <Route path="/usuarios" element={<UsuariosPage />} />
                <Route path="/catalogos" element={<CatalogosPage />} />
              </Route>
            </Route>
          </Route>

          {/* Rutas protegidas sin layout (formularios pantalla completa) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/informes/:codigo" element={<InformePreview />} />
            <Route path="/gestion-senales/nuevo" element={<FormANAV />} />
            <Route path="/gestion-senales/editar/:id" element={<FormANAV />} />
            <Route path="/gestion-fallas/nuevo" element={<FormFallas />} />
            <Route path="/gestion-fallas/editar/:id" element={<FormFallas />} />
            <Route path="/gestion-mant/nuevo" element={<FormMantenimientos />} />
            <Route path="/gestion-mant/editar/:id" element={<FormMantenimientos />} />
            <Route path="/documentacion/libros/nuevo" element={<LibroPage />} />
            <Route path="/documentacion/libros/editar/:id" element={<LibroPage />} />
            <Route path="/equipamiento/plantas/nuevo" element={<PlantaPage />} />
            <Route path="/equipamiento/plantas/editar/:id" element={<PlantaPage />} />
            <Route path="/gestion-senales/:idSenal/lmf/nuevo" element={<LmfPage />} />
            <Route path="/gestion-senales/:idSenal/lmf/editar/:id" element={<LmfPage />} />
            <Route path="/hechos/nuevo" element={<HechoPage />} />
            <Route path="/hechos/editar/:id" element={<HechoPage />} />
            <Route path="/flota/buques/nuevo" element={<BuquePage />} />
            <Route path="/flota/buques/editar/:id" element={<BuquePage />} />
            <Route path="/flota/alistamiento/nuevo" element={<AlistamientoPage />} />
            <Route path="/flota/personal/nuevo" element={<PersonaPage />} />
            <Route path="/flota/personal/editar/:id" element={<PersonaPage />} />
            <Route path="/plan-mantenimiento/nuevo" element={<PlanPage />} />
            <Route path="/plan-mantenimiento/editar/:id" element={<PlanPage />} />
            <Route path="/equipamiento/equipos/nuevo" element={<EquipoPage />} />
            <Route path="/equipamiento/equipos/editar/:id" element={<EquipoPage />} />
            <Route path="/monitoreo/mapa" element={<MapaPantalla />} />
            <Route element={<AdminRoute />}>
              <Route path="/monitoreo/sensores/nuevo" element={<SensorPage />} />
              <Route path="/monitoreo/sensores/editar/:id" element={<SensorPage />} />
              <Route path="/usuarios/nuevo" element={<UsuarioPage />} />
              <Route path="/usuarios/editar/:id" element={<UsuarioPage />} />
              <Route path="/equipamiento/modelos/nuevo" element={<ModeloPage />} />
              <Route path="/equipamiento/modelos/editar/:id" element={<ModeloPage />} />
            </Route>
          </Route>

          {/* Ruta 404 */}
          <Route path="*" element={<CatchAllRedirect />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <BrowserRouter>
      <AuthProvider>{contenido}</AuthProvider>
    </BrowserRouter>
  );
}

export default App;
