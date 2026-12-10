import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, Bug, CloudRain, Leaf, Microscope, Plus, Sprout, type LucideIcon } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Badge, Btn, Card, Input, Modal, PageHeader, Select } from '../components/ui/AgroUI';
import { useIncidencias } from '../hooks/useIncidencias';
import { usePermisos } from '../hooks/permisos/usePermisos';
import { useUnidadesProductivas } from '../hooks/useUnidadesProductivas';
import type { EstadoIncidencia, SeveridadIncidencia } from '../types/incidencias';

const FILTROS: { label: string; estado: EstadoIncidencia | 'Todas' }[] = [
    { label: 'Todas', estado: 'Todas' },
    { label: 'Abiertas', estado: 'open' },
    { label: 'En tratamiento', estado: 'in_treatment' },
    { label: 'Resueltas', estado: 'resolved' },
];

// El filtro elegido, difuminado con el color del estado (abierta amarillo, en tratamiento naranja, resuelta verde)
const FILTRO_ACTIVO: Record<EstadoIncidencia | 'Todas', string> = {
    Todas: 'border border-sky-300 bg-sky-50 text-sky-700',
    open: 'border border-[#E6B800]/50 bg-[#FFFAD1] text-[#B08D00]',
    in_treatment: 'border border-[#F16C07]/40 bg-[#FFF3E0] text-[#F16C07]',
    resolved: 'border border-emerald-300 bg-emerald-50 text-emerald-700',
};

const SIGUIENTE_ESTADO: Record<EstadoIncidencia, EstadoIncidencia> = {
    open: 'in_treatment',
    in_treatment: 'resolved',
    resolved: 'open',
};

const TIPOS = [
    'Enfermedad fúngica', 'Enfermedad bacteriana', 'Plaga de insectos',
    'Arvense', 'Deficiencia nutricional', 'Otro',
];

/** La severidad es un semaforo de riesgo: amarillo, naranja, rojo. */
const SEVERIDAD_COLOR: Record<SeveridadIncidencia, 'yellow' | 'warning' | 'danger'> = {
    low: 'yellow', medium: 'warning', high: 'danger',
};
const SEVERIDAD_ICONO: Record<SeveridadIncidencia, string> = {
    low: 'bg-[#FFFAD1] text-[#E6B800]',
    medium: 'bg-[#FFF3E0] text-[#F16C07]',
    high: 'bg-red-100 text-red-600',
};

/** El estado va en colores frios para no confundirse con la severidad. */
const ESTADO: Record<EstadoIncidencia, { color: 'yellow' | 'warning' | 'success'; texto: string }> = {
    open: { color: 'yellow', texto: 'Abierta' },
    in_treatment: { color: 'warning', texto: 'En tratamiento' },
    resolved: { color: 'success', texto: 'Resuelta' },
};

/** El icono dice que paso: bicho, enfermedad, nutricion, maleza o clima. */
const iconoTipo = (tipo: string): LucideIcon => {
    const t = tipo.toLowerCase();
    if (t.includes('plaga') || t.includes('insect')) return Bug;
    if (t.includes('enfermedad') || t.includes('hongo') || t.includes('fúng') || t.includes('bacter') || t.includes('virus')) return Microscope;
    if (t.includes('nutri')) return Leaf;
    if (t.includes('arvense') || t.includes('maleza')) return Sprout;
    if (t.includes('ambient') || t.includes('clima') || t.includes('lluvia')) return CloudRain;
    return AlertTriangle;
};
const SEVERIDAD_TEXTO: Record<SeveridadIncidencia, string> = {
    low: 'Baja', medium: 'Media', high: 'Alta',
};

const fmtFecha = (fecha: string) => {
    const [anio, mes, dia] = fecha.slice(0, 10).split('-').map(Number);
    return new Date(anio, mes - 1, dia)
        .toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
};

const Incidencias = () => {
    const [showNew, setShowNew] = useState(false);

    const {
        incidencias, cargando, error,
        filtro, setFiltro,
        form, set, crear, creando, errorForm,
        cambiarEstado,
    } = useIncidencias();

    const { unidades } = useUnidadesProductivas();
    const { puede } = usePermisos();

    // El análisis de un vuelo de dron llega aquí para crear la incidencia con datos ya puestos
    const location = useLocation();
    const navigate = useNavigate();
    const desdeDron = (location.state as { nuevaIncidencia?: { cultivoId?: number | null; descripcion?: string } } | null)?.nuevaIncidencia;
    useEffect(() => {
        if (!desdeDron || !puede('incidencias.gestionar')) return;
        if (desdeDron.cultivoId) set('cultivoId')(String(desdeDron.cultivoId));
        if (desdeDron.descripcion) set('descripcion')(desdeDron.descripcion);
        setShowNew(true);
        // Se limpia el estado para que al recargar no se vuelva a abrir
        navigate(location.pathname, { replace: true, state: null });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [desdeDron]);

    return (
        <DashboardLayout>
            <div className="max-w-7xl mx-auto p-4 sm:p-6">
                <PageHeader
                    title="Incidencias"
                    subtitle="Plagas, enfermedades y eventos"
                    action={puede('incidencias.gestionar') ? <Btn onClick={() => setShowNew(true)}><Plus size={16} />Nueva</Btn> : undefined}
                />

                <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
                    {FILTROS.map((f) => (
                        <button
                            key={f.label}
                            onClick={() => setFiltro(f.estado)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${filtro === f.estado ? FILTRO_ACTIVO[f.estado] : 'border border-transparent bg-muted text-muted-foreground'}`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>

                {cargando && <p className="text-sm text-muted-foreground">Cargando incidencias...</p>}
                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 font-medium">{error}</div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {incidencias.map((i) => (
                        <Card key={i.id} className="p-3">
                            <div className="flex items-start justify-between mb-2">
                                {(() => {
                                    const Icono = iconoTipo(i.tipo);
                                    return (
                                        <div className={`p-1.5 rounded-lg ${SEVERIDAD_ICONO[i.severidad]}`} title={i.tipo}>
                                            <Icono size={14} />
                                        </div>
                                    );
                                })()}
                                <button
                                    onClick={() => cambiarEstado(i.id, SIGUIENTE_ESTADO[i.estado])}
                                    disabled={!puede('incidencias.gestionar')}
                                    title={puede('incidencias.gestionar') ? 'Clic para cambiar el estado' : undefined}
                                    className="transition hover:opacity-70 disabled:cursor-default disabled:hover:opacity-100"
                                >
                                    <Badge color={ESTADO[i.estado].color}>{ESTADO[i.estado].texto}</Badge>
                                </button>
                            </div>
                            <p className="font-semibold text-foreground text-sm">{i.titulo}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{i.tipo}</p>
                            <p className="text-xs text-muted-foreground">{fmtFecha(i.fecha)}</p>
                            <div className="mt-2">
                                <Badge color={SEVERIDAD_COLOR[i.severidad]}>Sev. {SEVERIDAD_TEXTO[i.severidad]}</Badge>
                            </div>
                            {i.descripcion && (
                                <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{i.descripcion}</p>
                            )}
                        </Card>
                    ))}
                </div>

                {!cargando && !error && incidencias.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                        {filtro === 'Todas'
                            ? 'Aún no hay incidencias registradas.'
                            : 'Ninguna incidencia coincide con el filtro.'}
                    </p>
                )}
            </div>

            <Modal open={showNew} onClose={() => setShowNew(false)} title="Nueva Incidencia">
                <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); crear(() => setShowNew(false)); }}>
                    {errorForm && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{errorForm}</div>
                    )}

                    <Input label="Título" value={form.titulo} onChange={set('titulo')} required
                        placeholder="Ej: Brote de Mildiu en tomate" />
                    <Select label="Tipo" value={form.tipo} onChange={set('tipo')} options={TIPOS} />
                    <Select
                        label="Severidad" value={form.severidad} onChange={set('severidad')}
                        options={[
                            { value: 'low', label: 'Baja' },
                            { value: 'medium', label: 'Media' },
                            { value: 'high', label: 'Alta' },
                        ]}
                    />
                    <Select
                        label="Unidad productiva" value={form.cultivoId} onChange={set('cultivoId')}
                        options={[
                            { value: '', label: 'Seleccionar...' },
                            ...unidades.map((u) => ({ value: String(u.id), label: u.nombreCultivo })),
                        ]}
                    />
                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-semibold">Descripción</label>
                        <textarea
                            value={form.descripcion}
                            onChange={(e) => set('descripcion')(e.target.value)}
                            rows={3}
                            className="px-3 py-2 rounded-lg border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
                            placeholder="Describe los síntomas observados..."
                        />
                    </div>
                    <div className="flex gap-3 pt-2">
                        <Btn type="submit" disabled={creando} className="flex-1 justify-center">
                            {creando ? 'Guardando...' : 'Registrar'}
                        </Btn>
                        <Btn variant="outline" onClick={() => setShowNew(false)}>Cancelar</Btn>
                    </div>
                </form>
            </Modal>
        </DashboardLayout>
    );
};

export default Incidencias;
