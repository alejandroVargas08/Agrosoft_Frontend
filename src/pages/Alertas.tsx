import {
    AlertTriangle, CheckCircle, Clock, Droplets, FlaskConical, Lightbulb,
    Sun, Thermometer, WifiOff,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { iconoInsumo } from '../components/inventario/iconoInsumo';
import DashboardLayout from '../components/layout/DashboardLayout';
import { EmptyState, PageHeader } from '../components/ui/AgroUI';
import { useAlertas } from '../hooks/useAlertas';
import type { Alerta, SeveridadAlerta } from '../types/alertas';

type Icono = ComponentType<{ size?: number; className?: string }>;

// La fila completa: borde y fondo segun la gravedad.
const COLOR_BORDE: Record<SeveridadAlerta, string> = {
    high: 'border-red-200',
    medium: 'border-amber-200',
    low: 'border-yellow-200',
};

const COLOR_FONDO: Record<SeveridadAlerta, string> = {
    high: 'bg-red-50',
    medium: 'bg-[#FFF3E0]/50',
    low: 'bg-[#FFFAD1]/60',
};

// El icono sale de la medicion, no del tipo de alerta.
// Mismos colores de medida que el Inicio y Sensores IoT.
const ICONO_MEDICION: Record<string, { icono: Icono; color: string }> = {
    Temperatura: { icono: Thermometer, color: 'text-red-500' },
    Humedad: { icono: Droplets, color: 'text-sky-500' },
    'Índice UV': { icono: Sun, color: 'text-[#F59E0B]' },
    Luminosidad: { icono: Lightbulb, color: 'text-yellow-500' },
    pH: { icono: FlaskConical, color: 'text-primary' },
    Desconectada: { icono: WifiOff, color: 'text-red-500' },
};

/** El icono de cada fila: la medida del sensor, el insumo, o un reloj con el color de la urgencia. */
const iconoAlerta = (a: Alerta): { icono: Icono; color: string } => {
    if (ICONO_MEDICION[a.medicion]) return ICONO_MEDICION[a.medicion];
    if (a.tipo === 'stock') {
        const { icono, color } = iconoInsumo(a.origen, '', false);
        return { icono, color: color.split(' ').find((c) => c.startsWith('text-')) ?? 'text-primary' };
    }
    if (a.tipo === 'task') {
        const dias = a.dias ?? 0;
        return { icono: Clock, color: dias < 0 ? 'text-red-600' : dias <= 1 ? 'text-[#F16C07]' : 'text-[#E6B800]' };
    }
    return { icono: AlertTriangle, color: 'text-[#F16C07]' };
};

// En vez de "Activa" en todas, la etiqueta dice que tan grave es.
const ETIQUETA: Record<SeveridadAlerta, { texto: string; clase: string }> = {
    high: { texto: 'Alta', clase: 'bg-red-100 text-red-700' },
    medium: { texto: 'Media', clase: 'bg-[#FFF3E0] text-[#F16C07]' },
    low: { texto: 'Baja', clase: 'bg-[#FFFAD1] text-[#E6B800]' },
};

const Alertas = () => {
    const { alertas, total, cargando, error } = useAlertas();

    return (
        <DashboardLayout>
            <div className="mx-auto max-w-7xl p-4 sm:p-6">
                <PageHeader title="Alertas" subtitle={total + ' alertas activas'} />

                {error && (
                    <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{error}</div>
                )}

                {cargando && <p className="text-sm text-muted-foreground">Cargando alertas...</p>}

                {!cargando && !error && alertas.length === 0 ? (
                    <EmptyState
                        icon={CheckCircle}
                        title="Sin alertas activas"
                        description="Todas las estaciones dentro del rango normal."
                    />
                ) : (
                    <div className="space-y-3">
                        {alertas.map((a) => {
                            const { icono: Icono, color } = iconoAlerta(a);
                            return (
                                <div
                                    key={a.id}
                                    className={`rounded-xl border p-4 ${COLOR_BORDE[a.severidad]} ${COLOR_FONDO[a.severidad]}`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="shrink-0 rounded-lg bg-white/80 p-2">
                                            <Icono size={14} className={color} />
                                        </div>

                                        <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 text-sm sm:grid-cols-4">
                                            <div className="min-w-0">
                                                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                                                    {a.tipo === 'sensor' ? 'Estación' : 'Origen'}
                                                </p>
                                                <p className="truncate text-xs font-semibold text-foreground" title={a.origen}>{a.origen}</p>
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Medición</p>
                                                <p className="truncate text-xs font-semibold text-foreground">{a.medicion}</p>
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                                                    {a.umbral ? 'Valor vs Umbral' : 'Valor'}
                                                </p>
                                                <p className="truncate text-xs font-semibold text-red-700">
                                                    {a.umbral ? a.valor + ' ' + (a.comparador ?? '>') + ' ' + a.umbral : a.valor}
                                                </p>
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Fecha</p>
                                                <p className="truncate text-xs text-muted-foreground">{a.fecha || '—'}</p>
                                            </div>
                                        </div>

                                        <span
                                            className={`w-[84px] shrink-0 rounded-full px-2 py-1 text-center text-[11px] font-semibold ${
                                                a.estado === 'Activa' ? ETIQUETA[a.severidad].clase : 'bg-muted text-muted-foreground'
                                            }`}
                                        >
                                            {a.estado === 'Activa' ? ETIQUETA[a.severidad].texto : a.estado}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default Alertas;
