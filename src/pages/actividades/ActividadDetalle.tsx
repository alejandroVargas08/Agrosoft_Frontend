import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { TabEvidencias } from '../../components/actividadDetalle/TabEvidencias';
import { TabHerramientas } from '../../components/actividadDetalle/TabHerramientas';
import { TabUsos } from '../../components/actividadDetalle/TabUsos';
import { TabInsumos } from '../../components/actividadDetalle/TabInsumos';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { TabCostos } from '../../components/actividadDetalle/TabCostos';
import { TabHistorial } from '../../components/actividadDetalle/TabHistorial';
import { TabAprendices } from '../../components/actividadDetalle/TabAprendices';
import { useQuery } from '@tanstack/react-query';
import { actividadesApi } from '../../api/actividades/actividades';
import { misTareasApi } from '../../api/instructor';
import { usePermisos } from '../../hooks/permisos/usePermisos';
import { iconoActividad } from '../../components/cultivos/iconoActividad';
import { fechaCorta } from '../../utils/fechaCorta';


const PESTAÑAS = [
    // Estas son las del Figma, en su mismo orden. Reservas y Servicios no
    // aparecen allá, así que no se muestran aunque el backend los soporte.
    { id: 'costos', label: 'Costos' },
    { id: 'insumos', label: 'Insumos' },
    { id: 'herramientas', label: 'Herramientas' },
    { id: 'aprendices', label: 'Aprendices' },
    { id: 'evidencias', label: 'Evidencias' },
    { id: 'usos', label: 'Insumos usados' },
    { id: 'historial', label: 'Historial' },
] as const;

type PestañaId = (typeof PESTAÑAS)[number]['id'];

const ASIGNAR_ACTIVIDADES = 'actividades.asignar';

const ActividadDetalle = () => {
    // La ruta es /actividades/:id, asi que el parametro se llama id. Buscarlo
    // como actividadId lo dejaba siempre en undefined: la consulta al backend
    // quedaba deshabilitada y la pagina solo servia si alguien pasaba la
    // actividad por state al navegar.
    const { id } = useParams<{ id: string }>();
    const actividadIdNum = id ? Number(id) : undefined;
    const navigate = useNavigate();

    const location = useLocation();
    const { puede } = usePermisos();
    const puedeAsignar = puede(ASIGNAR_ACTIVIDADES);

    // Quien gestiona actividades edita todo. El aprendiz (actividades.ejecutar)
    // registra insumos, herramientas y evidencias solo en una tarea suya que
    // siga abierta, igual que lo exige el backend; los insumos usados no.
    const puedeGestionar = puede('actividades.gestionar');
    const esEjecutor = !puedeGestionar && puede('actividades.ejecutar');
    const misTareasQuery = useQuery({
        queryKey: ['mis-tareas'],
        queryFn: async () => (await misTareasApi.listar()).data,
        enabled: esEjecutor,
    });
    const tareaAbierta = esEjecutor && (misTareasQuery.data ?? []).some(
        (t) => t.actividad?.id === actividadIdNum && ['ASIGNADA', 'EN_PROGRESO', 'DEVUELTA'].includes(t.estado),
    );
    const editaRegistros = puedeGestionar || tareaAbierta;

    // Al recargar la página se pierde el state, así que se pide al backend
    const actividadDelState = location.state?.actividad;
    const actividadQuery = useQuery({
        queryKey: ['actividad', actividadIdNum],
        queryFn: async () => (await actividadesApi.obtenerPorId(actividadIdNum!)).data,
        enabled: actividadIdNum !== undefined && !actividadDelState,
    });
    const actividad = actividadDelState ?? actividadQuery.data ?? null;

    const pestañas = PESTAÑAS.filter((p) => p.id !== 'aprendices' || puedeAsignar);

    const [pestañaActiva, setPestañaActiva] = useState<PestañaId>('costos');
    const getEstadoBadge = (estado?: string) => {

        switch (estado) {
        case 'Completada': 
        case 'Finalizada':
            return 'bg-[#e2f4ed] text-[#0d5433]';

        case 'En_progreso':
            return 'bg-[#FFF3E0] text-[#F16C07]';

        case 'Pendiente':
            return 'bg-[#FFFAD1] text-[#E6B800]';
        default:
            return 'bg-[#e2f4ed] text-[#0d5433]';
    }
}
    return (
    <DashboardLayout>
        <div className="p-6 max-w-5xl mx-auto">

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-start gap-3">
                    <button
                    onClick={() => navigate(-1)}
                    className="mt-1 p-1.5 rounded-full hover:bg-neutral-100 text-neutral-600 transition-colors"
                    title="Regresar"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                            </svg>
                    </button>

                    <div>
                        <h1 className="flex items-center gap-3 text-2xl sm:text-3xl font-bold text-neutral-900">
                            {actividad && (() => {
                                const { icono: Icono, tono } = iconoActividad(actividad.tipo + ' ' + (actividad.subtipo ?? ''));
                                return <span className={`rounded-xl p-2 ${tono}`}><Icono size={22} /></span>;
                            })()}
                            { actividad ? `${actividad?.tipo} ${actividad?.subtipo ? `— ${actividad.subtipo}`: ''}` : `Actividad #${id}`}
                        </h1>
                        <p className="text-sm text-neutral-400 mt-0.5">
                            { actividad?.fecha ? fechaCorta(actividad.fecha) : 'Sin fecha registrada'}
                        </p>
                    </div>
                </div>

                <div className="self-start sm:self-auto">
                        <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${getEstadoBadge(actividad?.estado)}`}>
                            {actividad?.estado ? actividad.estado.replace('_', ' ') : 'Cargando...'}
                        </span>
                </div>
            </div>

            <div className="flex gap-2 p-1.5 bg-[#f0f4f1] rounded-2xl mb-8 overflow-x-auto">
                    {pestañas.map((p) => (
                        <button
                            key={p.id}
                            onClick={() => setPestañaActiva(p.id)}
                            className={`flex-1 min-w-[120px] py-2.5 px-4 text-sm font-semibold rounded-xl transition-all ${
                                pestañaActiva === p.id
                                    ? 'bg-white text-neutral-900 shadow-sm'
                                    : 'text-neutral-500 hover:text-neutral-800 hover:bg-white/50'
                            }`}
                        >
                            {p.label}
                        </button>
                    ))}
            </div>

            <div>
                {pestañaActiva === 'costos' && <TabCostos actividadId={actividadIdNum} actividad={actividad} />}
                {pestañaActiva === 'historial' && <TabHistorial actividadId={actividadIdNum} />}
                {pestañaActiva === 'aprendices' && puedeAsignar && <TabAprendices actividadId={actividadIdNum} />}
                {pestañaActiva === 'insumos' && <TabInsumos actividadId={actividadIdNum} editable={editaRegistros} />}
                {pestañaActiva === 'usos' && <TabUsos actividadId={actividadIdNum} editable={puedeGestionar} />}
                {pestañaActiva === 'herramientas' && <TabHerramientas actividadId={actividadIdNum} editable={editaRegistros} />}
                {pestañaActiva === 'evidencias' && <TabEvidencias actividadId={actividadIdNum} editable={editaRegistros} />}
            </div>
        </div>
    </DashboardLayout>
    );
};

export default ActividadDetalle;