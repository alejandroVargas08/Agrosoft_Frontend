import './App.css'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { useTituloPagina } from './hooks/useTituloPagina'
import { Register } from './pages/Register'
import Login from './pages/Login'
import InicioSegunRol from './pages/InicioSegunRol'
import RecuperarPassword from './pages/RecuperarPassword'
import VerificarCodigo from './pages/VerificarCodigo'
import NuevaContrasena from './pages/NuevaContrasena'
import Perfil from './pages/Perfil'
import EditarPerfil from './pages/EditarPerfil'
import Configuracion from './pages/Configuracion'
import CentroAyuda from './pages/CentroAyuda'
import Privacidad from './pages/Privacidad'
import Fichas from './pages/admin/Fichas'
import ConfiguracionSistema from './pages/admin/ConfiguracionSistema'
import AgroBot from './pages/AgroBot'
import LotesSublotes from './pages/LotesSublotes'
import NuevoLote from './pages/NuevoLote'
import EvaluacionTerreno from './pages/terreno/EvaluacionTerreno'
import EditarTerreno from './pages/terreno/EditarTerreno'
import Inventario from './pages/Inventario'
import NuevoInsumo from './pages/NuevoInsumo'
import UnidadesProductivas from './pages/UnidadesProductivas'
import NuevaUnidadProductiva from './pages/NuevaUnidadProductiva'
import DetalleUnidadProductiva from './pages/DetalleUnidadProductiva'
import Incidencias from './pages/Incidencias'
import Tratamientos from './pages/Tratamientos'
import Reportes from './pages/Reportes'
import Ventas from './pages/Ventas'
import Alertas from './pages/Alertas'
import WikiEpa from './pages/WikiEpa'
import SolicitudesAcceso from './pages/SolicitudesAcceso'
import MisFichas from './pages/instructor/MisFichas'
import Revision from './pages/instructor/Revision'
import MisTareas from './pages/instructor/MisTareas'
import InicioInstructor from './pages/instructor/InicioInstructor'
import FichaDetalle from './pages/instructor/FichaDetalle'
import AprendizDetalle from './pages/instructor/AprendizDetalle'
import MisNovedades from './pages/novedades/MisNovedades'
import NovedadesInstructor from './pages/novedades/NovedadesInstructor'
import Programas from './pages/admin/Programas'
import Usuarios from './pages/admin/Usuarios'
import RolesPermisos from './pages/admin/RolesPermisos'
import DashboardAdmin from './pages/admin/DashboardAdmin'
import SensoresPage from './pages/SensorPage'
import Actividades from './pages/actividades/actividades'
import ActividadDetalle from './pages/actividades/ActividadDetalle'
import Cultivos from './pages/cultivos/cultivos'
import Notificaciones from './pages/notificaciones/Notificaciones'
import LayoutConNotificaciones from './components/layout/LayoutConNotificaciones'
import Historial from './pages/historial/historial'
import Drones from './pages/drones/Drones'
import Vuelos from './pages/drones/Vuelos'
import DetalleVuelo from './pages/drones/DetalleVuelo'
import ResultadoAnalisis from './pages/drones/ResultadoAnalisis'

function App() {
  useTituloPagina()
  return (
    <>
      {/* Los avisos de confirmacion del diseño. Toma los colores del tema,
          igual que el wrapper de sonner que trae el Figma. */}
      {/* richColors: cada aviso con su color, difuminado como los botones:
          verde lo que salio bien, rojo lo que se rechazo o fallo,
          naranja las advertencias y azul la informacion. */}
      <Toaster
        position="bottom-right"
        closeButton
        richColors
        style={{
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          '--success-bg': '#ecfdf5',
          '--success-text': '#047857',
          '--success-border': '#a7f3d0',
          '--error-bg': '#fef2f2',
          '--error-text': '#dc2626',
          '--error-border': '#fecaca',
          '--warning-bg': '#FFF3E0',
          '--warning-text': '#C2570A',
          '--warning-border': '#FBD3A9',
          '--info-bg': '#f0f9ff',
          '--info-text': '#0369a1',
          '--info-border': '#bae6fd',
        } as React.CSSProperties}
      />
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/recuperar" element={<RecuperarPassword />} />
      <Route path="/recuperar/verificar" element={<VerificarCodigo />} />
      <Route path="/recuperar/nueva-contrasena" element={<NuevaContrasena />} />

      {/* Pongan las rutas del sidebar aquí */}
      <Route element={<LayoutConNotificaciones />}>
        <Route path="/inicio" element={<InicioSegunRol />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/editar-perfil" element={<EditarPerfil />} />
        <Route path="/configuracion" element={<Configuracion />} />
        <Route path="/ayuda" element={<CentroAyuda />} />
        <Route path="/privacidad" element={<Privacidad />} />
        <Route path="/fichas" element={<Fichas />} />
        <Route path="/ajustes" element={<ConfiguracionSistema />} />
        <Route path="/agrobot" element={<AgroBot />} />
        <Route path="/actividades" element={<Actividades />} />
        <Route path="/actividades/:id" element={<ActividadDetalle />} />
        <Route path="/incidencias" element={<Incidencias />} />
        <Route path="/tratamientos" element={<Tratamientos />} />
        <Route path="/reportes" element={<Reportes />} />
        <Route path="/ventas" element={<Ventas />} />
        <Route path="/alertas" element={<Alertas />} />
        <Route path="/wiki-epa" element={<WikiEpa />} />
        <Route path="/solicitudes" element={<SolicitudesAcceso />} />

        {/* Instructor */}
        <Route path="/panel-instructor" element={<InicioInstructor />} />
        <Route path="/mis-fichas" element={<MisFichas />} />
        <Route path="/mis-fichas/:id" element={<FichaDetalle />} />
        <Route path="/aprendices/:id" element={<AprendizDetalle />} />

        {/* Administración */}
        <Route path="/administracion" element={<DashboardAdmin />} />
        <Route path="/programas" element={<Programas />} />
        <Route path="/usuarios" element={<Usuarios />} />
        <Route path="/roles" element={<RolesPermisos />} />
        <Route path="/por-revisar" element={<Revision />} />
        <Route path="/mis-tareas" element={<MisTareas />} />
        <Route path="/mis-novedades" element={<MisNovedades />} />
        <Route path="/novedades" element={<NovedadesInstructor />} />
        <Route path="/cultivos" element={<Cultivos />} />
        <Route path="/cultivos/:id" element={<Cultivos />} />
        <Route path="/historial" element={<Historial />} />
        <Route path="/unidades-productivas" element={<UnidadesProductivas />} />
        <Route path="/unidades-productivas/nueva" element={<NuevaUnidadProductiva />} />
        <Route path="/unidades-productivas/:id" element={<DetalleUnidadProductiva />} />
        <Route path="/territorio" element={<LotesSublotes />} />
        <Route path="/territorio/nuevo" element={<NuevoLote />} />
        <Route path="/territorio/evaluacion/:id" element={<EvaluacionTerreno />} />
        <Route path="/territorio/editar/:tipo/:id" element={<EditarTerreno />} />
        <Route path="/inventario" element={<Inventario />} />
        <Route path="/inventario/nuevo" element={<NuevoInsumo />} />
        <Route path="/sensores-iot" element={<SensoresPage />} />

        {/*Drones*/}
        <Route path="/drones" element={<Drones />} />
        <Route path="/drones/vuelos" element={<Vuelos />} />
        <Route path="/drones/vuelos/:id" element={<DetalleVuelo />} />
        <Route path="/drones/analisis/:id" element={<ResultadoAnalisis />} />

        <Route path="/notificaciones" element={<Notificaciones />} />
      </Route>

      {/*Las rutas de las que redirigen*/}
      <Route path="/territorio/lotes" element={<Navigate to="/territorio" replace />} />
      <Route path="/territorio/sublotes" element={<Navigate to="/territorio" replace />} />
      <Route path="/inventario/catalogos" element={<Navigate to="/inventario" replace />} />
      <Route path="/inventario/insumos" element={<Navigate to="/inventario" replace />} />
      <Route path="/inventario/movimientos" element={<Navigate to="/inventario" replace />} />
      <Route path="/inventario/reservas" element={<Navigate to="/inventario" replace />} />
      <Route path="/" element={<Navigate to="/inventario" replace />} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
    </>
  )
}

export default App
