import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, ClipboardList, Droplets, Lightbulb, RotateCcw, Star, Sun, Thermometer } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Btn, Card, StatCard, StatusBadge } from '../../components/ui/AgroUI';
import { InicioUsuario } from '../../hooks/useAuth';
import { useMisTareas } from '../../hooks/instructor/useMisTareas';
import { useSensores } from '../../hooks/sensores/useSensores';
import { useNotificacionesContext } from '../../context/NotificacionesContext';
import type { Sensor, TipoSensor } from '../../types/sensor';

const hoyLargo = () =>
    new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });

const haceCuanto = (iso: string) => {
    const ms = Date.now() - new Date(iso).getTime();
    const horas = Math.floor(ms / 3_600_000);
    if (horas < 1) return 'Hace un momento';
    if (horas < 24) return 'Hace ' + horas + 'h';
    return 'Hace ' + Math.floor(ms / 86_400_000) + 'd';
};

/**
 * El Figma arma la tarjeta del clima con cuatro medidas fijas y en este orden:
 * temperatura, humedad, índice UV y luminosidad. El pH no está en esa tarjeta.
 */
const MEDIDAS_DEL_CLIMA: TipoSensor[] = ['temperatura', 'humedad', 'uv', 'luminosidad'];

/** El Figma pone una etiqueta genérica, no el nombre del sensor. */
const ETIQUETA: Partial<Record<TipoSensor, string>> = {
    temperatura: 'Temperatura',
    humedad: 'Humedad',
    uv: 'Índice UV',
    luminosidad: 'Luminosidad',
};

const ICONO: Partial<Record<TipoSensor, typeof Thermometer>> = {
    temperatura: Thermometer,
    humedad: Droplets,
    uv: Sun,
    luminosidad: Lightbulb,
};

/** Cada variable con el color de lo que mide: calor rojo, agua azul, luz amarilla. */
const COLOR_ICONO: Partial<Record<TipoSensor, string>> = {
    temperatura: 'text-red-500',
    humedad: 'text-sky-500',
    luminosidad: 'text-yellow-500',
};

/** El sol del UV toma el color de la escala de la OMS. */
const colorUV = (uv: number) =>
    uv <= 2 ? 'text-green-600' : uv <= 5 ? 'text-yellow-500' : uv <= 7 ? 'text-orange-500' : uv <= 10 ? 'text-red-600' : 'text-violet-600';

/** La escala del índice UV del Figma. */
const nivelUV = (uv: number) =>
    uv <= 2 ? 'Bajo' : uv <= 5 ? 'Moderado' : uv <= 7 ? 'Alto' : uv <= 10 ? 'Muy alto' : 'Extremo';

const num = (valor: number, decimales = 1) =>
    valor.toLocaleString('es-CO', { maximumFractionDigits: decimales });

/**
 * Cada medida lleva su propio formato, el mismo del Figma:
 * 24,5°C · 68% · UV 9 · Muy alto · 88 klx · Pleno sol
 */
const valorSensor = (tipo: TipoSensor, valor: number, unidad: string): string => {
    if (tipo === 'temperatura') return num(valor) + '°C';
    if (tipo === 'humedad') return num(valor) + '%';
    if (tipo === 'uv') return 'UV ' + num(valor, 0) + ' · ' + nivelUV(valor);
    if (tipo === 'luminosidad') {
        const texto = valor >= 100_000
            ? Math.round(valor / 1000) + ' klx'
            : valor >= 1000
                ? num(valor / 1000) + ' klx'
                : num(valor, 0) + ' lx';
        // De noche el Figma dice "Noche", sin mirar el valor
        const hora = new Date().getHours();
        const esDeDia = hora >= 6 && hora < 18;
        const calidad = !esDeDia
            ? 'Noche'
            : valor <= 1000
                ? 'Oscuro'
                : valor <= 10_000
                    ? 'Nublado'
                    : valor <= 50_000
                        ? 'Luz media'
                        : 'Pleno sol';
        return texto + ' · ' + calidad;
    }
    return num(valor, 2) + (unidad ? ' ' + unidad : '');
};

const InicioAprendiz = () => {
    const { user } = InicioUsuario();
    const navigate = useNavigate();
    const { tareas, todas, conteos } = useMisTareas();
    const { sensores } = useSensores(60_000);
    const { notificaciones } = useNotificacionesContext();

    const nombre = (user?.nombre || user?.nombres || user?.name || '').split(' ')[0];

    // La próxima es la primera pendiente: ya vienen ordenadas y con lote y cultivo resueltos
    const proxima = tareas[0] ?? null;

    const porVencer = todas.filter(
        (t) => t.asignacion.estado !== 'APROBADA' &&
            t.diasParaEntregar !== null && t.diasParaEntregar >= 0 && t.diasParaEntregar <= 7,
    ).length;
    const devueltas = todas.filter((t) => t.asignacion.estado === 'DEVUELTA').length;
    const horas = todas.reduce((suma, t) => suma + (t.asignacion.horasTrabajadas ?? 0), 0);

    const ultimas = notificaciones.slice(0, 3);

    // El Figma muestra una sola estación, la del lote del aprendiz. Se agrupa
    // por lote y se toma el que tenga más medidas en línea: esa es la estación
    // completa. Antes se tomaban los primeros cuatro sensores sin importar el
    // lote, así que la tarjeta podía mezclar dos lotes distintos.
    const porLote = new Map<number | null, Sensor[]>();
    for (const sensor of sensores) {
        if (!sensor.enLinea || sensor.valor === null) continue;
        if (!MEDIDAS_DEL_CLIMA.includes(sensor.tipo)) continue;
        const delLote = porLote.get(sensor.loteId) ?? [];
        delLote.push(sensor);
        porLote.set(sensor.loteId, delLote);
    }
    const estacion = [...porLote.values()].sort((a, b) => b.length - a.length)[0] ?? [];

    // Una medida por tipo, en el orden del Figma
    const medidas = MEDIDAS_DEL_CLIMA
        .map((tipo) => estacion.find((sensor) => sensor.tipo === tipo))
        .filter((sensor): sensor is Sensor => sensor !== undefined);

    const uv = medidas.find((sensor) => sensor.tipo === 'uv');

    return (
        <DashboardLayout>
            <div className="max-w-7xl mx-auto p-4 sm:p-6">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-foreground">Hola, {nombre || 'aprendiz'}</h1>
                    <p className="text-sm text-muted-foreground mt-1">{hoyLargo()}</p>
                </div>

                {/* Cada tarjeta con el color de lo que cuenta */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                    <StatCard
                        icon={ClipboardList} label="Tareas pendientes" value={conteos.Pendientes}
                        color="yellow"
                    />
                    <StatCard
                        icon={Calendar} label="Por vencer esta semana" value={porVencer}
                        color="orange"
                    />
                    <StatCard
                        icon={RotateCcw} label="Devueltas" value={devueltas}
                        color="red"
                    />
                    <StatCard icon={Clock} label="Horas acumuladas" value={horas + 'h'} color="violet" />
                </div>

                {proxima && (
                    <Card className="mb-4 border-primary/20 bg-primary/5">
                        <div className="flex items-start justify-between gap-2 mb-2">
                            <h3 className="font-semibold text-foreground flex items-center gap-2">
                                <Star size={16} className="text-amber-500" />Tu próxima tarea
                            </h3>
                            <StatusBadge status={proxima.asignacion.estado} />
                        </div>
                        <p className="text-sm font-medium text-foreground mb-1">{proxima.titulo}</p>
                        <p className="text-xs text-muted-foreground mb-3">
                            {proxima.lote} · {proxima.cultivo}
                        </p>
                        <div className="flex gap-2">
                            <Btn onClick={() => navigate('/mis-tareas')} className="flex-1 justify-center">
                                Continuar
                            </Btn>
                            {proxima.asignacion.actividad && (
                                <Btn
                                    variant="outline"
                                    onClick={() => navigate('/actividades/' + proxima.asignacion.actividad!.id)}
                                    className="flex-1 justify-center"
                                >
                                    Ver actividad
                                </Btn>
                            )}
                        </div>
                    </Card>
                )}

                {medidas.length > 0 && (
                    <Card className="mb-4">
                        <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                            <Thermometer size={16} className="text-red-500" />Clima ahora en tu lote
                        </h3>
                        <div className="flex items-center gap-3 flex-wrap">
                            {medidas.map((sensor) => {
                                const Icono = ICONO[sensor.tipo] ?? Thermometer;
                                return (
                                    <div key={sensor.id} className="flex items-center gap-2 p-3 bg-muted rounded-xl">
                                        <Icono size={18} className={sensor.tipo === 'uv' ? colorUV(sensor.valor!) : COLOR_ICONO[sensor.tipo]} />
                                        <div>
                                            <p className="text-xs text-muted-foreground">{ETIQUETA[sensor.tipo]}</p>
                                            <p className="text-lg font-bold text-foreground">
                                                {valorSensor(sensor.tipo, sensor.valor!, sensor.unidad)}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {uv !== undefined && uv.valor! >= 6 && (
                            <div className="mt-3 p-3 bg-[#FFF3E0] border border-[#F16C07]/30 rounded-xl flex items-start gap-2">
                                <Sun size={14} className="text-[#F16C07] shrink-0 mt-0.5" />
                                <p className="text-xs text-[#E65100]">
                                    UV alto: usa gorra, manga larga y bloqueador antes de salir al campo.
                                </p>
                            </div>
                        )}
                    </Card>
                )}

                <Card>
                    <h3 className="font-semibold text-foreground mb-3">Últimas notificaciones</h3>
                    {ultimas.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-4">
                            No tienes notificaciones recientes.
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {ultimas.map((n) => (
                                <div
                                    key={n.id}
                                    className={`flex items-start gap-3 p-3 rounded-xl ${n.leida ? 'bg-muted/30' : 'bg-primary/5'}`}
                                >
                                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${n.leida ? 'bg-muted-foreground/30' : 'bg-primary'}`} />
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-foreground">{n.titulo}</p>
                                        <p className="text-xs text-muted-foreground">{n.mensaje}</p>
                                        <p className="text-xs text-muted-foreground mt-0.5">{haceCuanto(n.creadoEn)}</p>
                                    </div>
                                </div>
                            ))}
                            {/* El Figma usa un Btn fantasma con text-primary, pero sin tailwind-merge
                                el text-foreground del propio Btn le gana. Mismo resultado visual. */}
                            <button
                                type="button"
                                onClick={() => navigate('/notificaciones')}
                                className="w-full flex items-center justify-center px-3 py-1.5 text-sm font-semibold rounded-lg bg-transparent text-primary hover:bg-muted transition-colors"
                            >
                                Ver todas
                            </button>
                        </div>
                    )}
                </Card>
            </div>
        </DashboardLayout>
    );
};

export default InicioAprendiz;