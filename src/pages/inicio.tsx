import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle, BookOpen, ChevronRight, ClipboardList, Coins,
  Map as MapIcon, Package, Radio, ShoppingCart, Sprout, UserCheck, type LucideIcon,
} from 'lucide-react';
import { iconoCultivo } from '../components/cultivos/iconoCultivo';
import { iconoActividad } from '../components/cultivos/iconoActividad';
import { Bar, BarChart as ReBarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Card, StatCard, StatusBadge } from '../components/ui/AgroUI';
import { InicioUsuario } from '../hooks/useAuth';
import { useInicio } from '../hooks/Inicio/useInicio';
import { useNotificacionesContext } from '../context/NotificacionesContext';
import { insumosApi } from '../api/inventario';
import { useEsAdmin, useSolicitudesPendientes } from '../hooks/admin/useDatosAdmin';
import type { Actividad } from '../types/actividades';

// Los colores son los del Figma, no los de Reportes
const COLORES = ['#2d7a3e', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444'];

const ACCESOS: { label: string; path: string; icono: LucideIcon; color: string }[] = [
  { label: 'Unidades Productivas', path: '/unidades-productivas', icono: Sprout, color: 'bg-emerald-100 text-emerald-700' },
  { label: 'Lotes y Sublotes', path: '/territorio', icono: MapIcon, color: 'bg-lime-100 text-lime-700' },
  { label: 'Actividades', path: '/actividades', icono: ClipboardList, color: 'bg-[#FFFAD1] text-[#B08D00]' },
  { label: 'Incidencias', path: '/incidencias', icono: AlertTriangle, color: 'bg-red-100 text-red-700' },
  { label: 'Inventario', path: '/inventario', icono: Package, color: 'bg-[#FFF3E0] text-[#F16C07]' },
  { label: 'Ventas', path: '/ventas', icono: ShoppingCart, color: 'bg-purple-100 text-purple-700' },
  { label: 'Wiki EPA', path: '/wiki-epa', icono: BookOpen, color: 'bg-teal-100 text-teal-700' },
  { label: 'Sensores IoT', path: '/sensores-iot', icono: Radio, color: 'bg-sky-100 text-sky-700' },
];

const fmtPesos = (valor: number) =>
  '$ ' + new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(valor || 0);

const fmtFecha = (fecha: string) =>
  new Date(fecha).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });

function FilaActividad({ actividad }: { actividad: Actividad }) {
  const titulo = actividad.subtipo
    ? `${actividad.tipo} — ${actividad.subtipo}`
    : actividad.nombre || actividad.tipo;

  return (
    <Link
      to={`/actividades/${actividad.id}`}
      className="flex items-center justify-between gap-3 border-b border-border py-2 last:border-0"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {(() => {
          const { icono: Icono, tono } = iconoActividad(actividad.tipo + ' ' + (actividad.subtipo ?? ''));
          return <span className={`shrink-0 rounded-lg p-1.5 ${tono}`}><Icono size={14} /></span>;
        })()}
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{titulo}</p>
          <p className="text-xs text-muted-foreground">{fmtFecha(actividad.fecha)}</p>
        </div>
      </div>
      <StatusBadge status={actividad.estado ?? 'pendiente'} />
    </Link>
  );
}

export default function Inicio() {
  const navigate = useNavigate();
  const { user } = InicioUsuario();
  const displayName = user?.nombre || user?.nombres || user?.name || 'Usuario';
  const primerNombre = displayName.split(' ')[0];
  const nombreFormateado = primerNombre.charAt(0).toUpperCase() + primerNombre.slice(1);

  const { sinLeer } = useNotificacionesContext();
  const {
    unidadesActivas, incidenciasAbiertas, ventasDelMes, sensoresEnLinea, sensoresTotal,
    actividadesRecientes, produccion, cultivos,
    cargandoResumen, cargandoActividades, cargandoProduccion,
  } = useInicio();

  // El aviso de stock bajo del Figma: no lo teníamos
  const bajoStock = useQuery({
    queryKey: ['insumos-bajo-stock'],
    queryFn: async () => (await insumosApi.listarBajoStock()).data,
    staleTime: 60_000,
  });
  const faltantes = bajoStock.data?.length ?? 0;

  // Solo el administrador: las solicitudes de acceso que esperan respuesta
  const { esAdmin } = useEsAdmin();
  const solicitudes = useSolicitudesPendientes(esAdmin);
  const pendientes = esAdmin ? solicitudes.data?.length ?? 0 : 0;

  const [ahora, setAhora] = useState(new Date());
  useEffect(() => {
    const intervalo = setInterval(() => setAhora(new Date()), 60_000);
    return () => clearInterval(intervalo);
  }, []);

  const hora = ahora.getHours();
  const saludo = hora >= 6 && hora < 12 ? 'Buenos días' : hora >= 12 && hora < 18 ? 'Buenas tardes' : 'Buenas noches';
  const fechaHoy = ahora.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });

  // Las últimas tres, como en el Figma
  const ultimaProduccion = produccion.slice(-3);
  // La leyenda muestra solo los cultivos que tienen barras en esos meses
  const colorCultivo = (cultivo: string, i: number) =>
    iconoCultivo(cultivo).hex === '#2d7a3e' ? COLORES[i % COLORES.length] : iconoCultivo(cultivo).hex;
  const cultivosVisibles = cultivos
    .map((cultivo, i) => ({ cultivo, color: colorCultivo(cultivo, i) }))
    .filter(({ cultivo }) => ultimaProduccion.some((fila) => Number((fila as Record<string, unknown>)[cultivo] ?? 0) > 0));

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl p-4 sm:p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">
            {saludo}, {nombreFormateado} 👋
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Resumen de hoy — {fechaHoy}</p>
        </div>

        {pendientes > 0 && (
          <div
            onClick={() => navigate('/solicitudes')}
            className="mb-4 flex cursor-pointer items-center gap-3 rounded-xl border border-[#FFF0A0] bg-[#FFFAD1] p-3 transition hover:bg-[#FFF0A0]"
          >
            <UserCheck size={18} className="shrink-0 text-[#E6B800]" />
            <p className="text-sm font-medium text-[#B89300]">
              {pendientes} {pendientes === 1 ? 'solicitud de acceso espera' : 'solicitudes de acceso esperan'} tu aprobación
            </p>
            <ChevronRight size={16} className="ml-auto text-[#E6B800]" />
          </div>
        )}

        {sinLeer > 0 && (
          <div
            onClick={() => navigate('/notificaciones')}
            className="mb-4 flex cursor-pointer items-center gap-3 rounded-xl border border-[#F16C07]/30 bg-[#FFF3E0] p-3 transition hover:bg-[#FFE0B2]"
          >
            <AlertTriangle size={18} className="shrink-0 text-[#F16C07]" />
            <p className="text-sm font-medium text-[#E65100]">
              Tienes {sinLeer} {sinLeer === 1 ? 'notificación sin leer' : 'notificaciones sin leer'}
            </p>
            <ChevronRight size={16} className="ml-auto text-[#F16C07]" />
          </div>
        )}

        {faltantes > 0 && (
          <div
            onClick={() => navigate('/inventario')}
            className="mb-4 flex cursor-pointer items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-3 transition hover:bg-red-100"
          >
            <Package size={18} className="shrink-0 text-red-600" />
            <p className="text-sm font-medium text-red-800">
              {faltantes} insumo{faltantes === 1 ? '' : 's'} con stock bajo
            </p>
            <ChevronRight size={16} className="ml-auto text-red-400" />
          </div>
        )}

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard
            icon={Sprout} label="Unidades Activas" color="emerald"
            value={cargandoResumen ? '—' : unidadesActivas}
          />
          <StatCard
            icon={AlertTriangle} label="Incidencias Abiertas" color="red"
            value={cargandoResumen ? '—' : incidenciasAbiertas}
          />
          <StatCard
            icon={Coins} label="Ventas del Mes" color="emerald"
            value={cargandoResumen ? '—' : fmtPesos(ventasDelMes)}
          />
          <StatCard
            icon={Radio} label="Sensores Activos" color="sky"
            value={cargandoResumen ? '—' : `${sensoresEnLinea}/${sensoresTotal}`}
          />
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {ACCESOS.map(({ label, path, icono: Icono, color }) => (
            <Link
              key={path}
              to={path}
              className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-4 text-center transition-all hover:shadow-md"
            >
              <div className={`rounded-xl p-3 ${color}`}>
                <Icono size={22} />
              </div>
              <span className="text-xs font-semibold leading-tight text-foreground">{label}</span>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <h3 className="mb-3 font-semibold text-foreground">Actividades recientes</h3>
            {cargandoActividades ? (
              <div className="space-y-2">
                {[1, 2, 3].map((n) => <div key={n} className="h-12 animate-pulse rounded bg-muted" />)}
              </div>
            ) : actividadesRecientes.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Aún no hay actividades registradas.
              </p>
            ) : (
              actividadesRecientes.map((a) => <FilaActividad key={a.id} actividad={a} />)
            )}
          </Card>

          <Card>
            <h3 className="mb-3 font-semibold text-foreground">Producción de los últimos meses (kg)</h3>
            {cargandoProduccion ? (
              <div className="h-[150px] animate-pulse rounded bg-muted" />
            ) : ultimaProduccion.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">No hay datos de producción.</p>
            ) : (
              <ResponsiveContainer width="100%" height={150}>
                <ReBarChart data={ultimaProduccion}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e8f0e6" />
                  <XAxis dataKey="periodo" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  {cultivos.map((cultivo, i) => (
                    <Bar
                      key={cultivo}
                      dataKey={cultivo}
                      name={cultivo}
                      fill={colorCultivo(cultivo, i)}
                      radius={[3, 3, 0, 0]}
                    />
                  ))}
                </ReBarChart>
              </ResponsiveContainer>
            )}
            {cultivosVisibles.length > 0 && (
              <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5">
                {cultivosVisibles.map(({ cultivo, color }) => {
                  const Icono = iconoCultivo(cultivo).icono;
                  return (
                    <span key={cultivo} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span style={{ color }} className="flex"><Icono size={13} /></span>
                      {cultivo}
                    </span>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
