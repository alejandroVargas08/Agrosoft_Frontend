import { useState } from 'react';
import { Coins, Crop, Leaf, Scale, Sprout, TrendingDown, TrendingUp, Wallet, Warehouse, Wheat } from 'lucide-react';
import { Card, EmptyState, StatCard, StatusBadge, Tab } from '../ui/AgroUI';
import { useDetalleLote } from '../../hooks/useDetalleLote';
import { useVistaPorRol } from '../../hooks/permisos/useVistaPorRol';
import { mensajeError } from '../../api/errores/errores';
import { ChipDestino } from '../cultivos/ChipDestino';
import { iconoCultivo } from '../cultivos/iconoCultivo';

/** El nombre del cultivo con su fruto al lado. */
const ConIcono = ({ nombre }: { nombre: string }) => {
    const { icono: Icono, tono } = iconoCultivo(nombre);
    return (
        <span className="inline-flex items-center gap-2">
            <span className={`rounded-md p-1 ${tono}`}><Icono size={12} /></span>{nombre}
        </span>
    );
};

interface Props {
    loteId: number;
    nombreLote: string;
    subLoteId: number | null;
    nombreSublote?: string;
}

const ETIQUETA_CALIDAD: Record<string, string> = { A: 'Primera', B: 'Segunda', C: 'Tercera' };
const COLOR_CALIDAD: Record<string, string> = {
    A: 'bg-emerald-100 text-emerald-700',
    B: 'bg-[#FFF3E0] text-[#F16C07]',
    C: 'bg-red-100 text-red-700',
};

const pesos = (valor: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor || 0);
const numero = (valor: number) => new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(valor || 0);
const fecha = (valor?: string | null) =>
    valor ? new Date(valor).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—';

const PanelDetalleLote = ({ loteId, nombreLote, subLoteId, nombreSublote }: Props) => {
    const { verFinanzas } = useVistaPorRol();
    const pestanas = verFinanzas ? ['Cultivos', 'Cosechas', 'Finanzas'] : ['Cultivos', 'Cosechas'];
    const [elegida, setElegida] = useState('Cultivos');
    const pestana = pestanas.includes(elegida) ? elegida : 'Cultivos';

    const {
        cultivos, cosechas, finanzasPorCultivo, totales, totalKg, stockKg, nombreCultivo, cargando, error,
    } = useDetalleLote(loteId, subLoteId, verFinanzas);

    const titulo = nombreSublote ? `${nombreLote} › ${nombreSublote}` : nombreLote;

    return (
        <Card className="p-0 overflow-hidden">
            <div className="p-3 bg-muted text-[13px] font-semibold flex items-center gap-2">
                <Leaf size={13} className="text-primary" />
                Detalle de {titulo}
            </div>

            <div className="p-3 sm:p-4">
                <Tab tabs={pestanas} active={pestana} onChange={setElegida} />

                {cargando && <p className="text-sm text-muted-foreground">Cargando información...</p>}
                {error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 font-medium">
                        {mensajeError(error, 'No se pudo cargar la información del lote')}
                    </div>
                )}

                {!cargando && !error && pestana === 'Cultivos' && (
                    cultivos.length === 0 ? (
                        <EmptyState icon={Crop} title="Sin cultivos" description="Este lote todavía no tiene cultivos registrados" />
                    ) : (
                        <div className="overflow-x-auto rounded-xl border border-border bg-card">
                            <table className="w-full text-sm min-w-[560px]">
                                <thead>
                                    <tr className="bg-muted border-b border-border">
                                        {['Cultivo', 'Tipo', 'Siembra', 'Fin', 'Estado'].map((col) => (
                                            <th key={col} className="text-left px-3 py-2.5 text-xs font-semibold text-muted-foreground whitespace-nowrap">{col}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {cultivos.map((c, i) => (
                                        <tr key={c.id} className={`border-b border-border last:border-0 ${i % 2 === 0 ? 'bg-white' : 'bg-muted/20'}`}>
                                            <td className="px-3 py-2.5 text-xs font-bold"><ConIcono nombre={c.nombreCultivo} /></td>
                                            <td className="px-3 py-2.5 text-xs text-muted-foreground">{c.tipoCultivo}</td>
                                            <td className="px-3 py-2.5 text-xs whitespace-nowrap">{fecha(c.fechaSiembra)}</td>
                                            <td className="px-3 py-2.5 text-xs whitespace-nowrap">{fecha(c.fechaFinalizacion)}</td>
                                            <td className="px-3 py-2.5"><StatusBadge status={c.estado} /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )
                )}

                {!cargando && !error && pestana === 'Cosechas' && (
                    cosechas.length === 0 ? (
                        <EmptyState icon={Scale} title="Sin cosechas" description="Este lote todavía no tiene cosechas registradas" />
                    ) : (
                        <div className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <StatCard icon={Wheat} color="orange" label="Total cosechado" value={`${numero(totalKg)} kg`} sub={`${cosechas.length} registro${cosechas.length !== 1 ? 's' : ''}`} />
                                <StatCard icon={Warehouse} label="Stock disponible" value={`${numero(stockKg)} kg`} color="sky" />
                                <StatCard icon={Sprout} label="Cultivos con cosecha" value={new Set(cosechas.map((c) => c.cultivoId)).size} color="emerald" />
                            </div>
                            <div className="overflow-x-auto rounded-xl border border-border bg-card">
                                <table className="w-full text-sm min-w-[620px]">
                                    <thead>
                                        <tr className="bg-muted border-b border-border">
                                            {['Fecha', 'Cultivo', 'Cantidad (kg)', 'Calidad', 'Responsable', 'Destino'].map((col) => (
                                                <th key={col} className="text-left px-3 py-2.5 text-xs font-semibold text-muted-foreground whitespace-nowrap">{col}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {cosechas.map((h, i) => (
                                            <tr key={h.id} className={`border-b border-border last:border-0 ${i % 2 === 0 ? 'bg-white' : 'bg-muted/20'}`}>
                                                <td className="px-3 py-2.5 text-xs whitespace-nowrap">{fecha(h.fechaCosecha)}</td>
                                                <td className="px-3 py-2.5 text-xs font-bold"><ConIcono nombre={nombreCultivo(h.cultivoId)} /></td>
                                                <td className="px-3 py-2.5 text-xs font-bold">{numero(h.cantidadKg)}</td>
                                                <td className="px-3 py-2.5">
                                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${COLOR_CALIDAD[h.calidad] ?? 'bg-muted text-muted-foreground'}`}>
                                                        {ETIQUETA_CALIDAD[h.calidad] ?? h.calidad}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-2.5 text-xs text-muted-foreground">{h.responsable || '—'}</td>
                                                <td className="px-3 py-2.5 text-xs"><ChipDestino destino={h.destino} /></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )
                )}

                {!cargando && !error && verFinanzas && pestana === 'Finanzas' && (
                    finanzasPorCultivo.length === 0 ? (
                        <EmptyState icon={Wallet} title="Sin movimientos" description="Este lote no tiene cultivos con movimientos financieros" />
                    ) : (
                        <div className="space-y-3">
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                                <StatCard icon={TrendingUp} label="Ingresos" value={pesos(totales.ingresos)} sub="Ventas pagadas" color="emerald" />
                                <StatCard icon={TrendingDown} label="Egresos" value={pesos(totales.egresos)} sub="Costo de los cultivos" color="red" />
                                <StatCard icon={Wallet} label="Balance" value={pesos(totales.balance)} color={totales.balance >= 0 ? 'primary' : 'red'} />
                                <StatCard icon={Coins} label="Valor estimado" value={pesos(totales.valorEstimado)} sub="Cosechas al precio sugerido" color="amber" />
                            </div>
                            <div className="overflow-x-auto rounded-xl border border-border bg-card">
                                <table className="w-full text-sm min-w-[620px]">
                                    <thead>
                                        <tr className="bg-muted border-b border-border">
                                            {['Cultivo', 'Costo estimado', 'Egresos', 'Ingresos', 'Balance'].map((col) => (
                                                <th key={col} className="text-left px-3 py-2.5 text-xs font-semibold text-muted-foreground whitespace-nowrap">{col}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {finanzasPorCultivo.map((f, i) => (
                                            <tr key={f.cultivoId} className={`border-b border-border last:border-0 ${i % 2 === 0 ? 'bg-white' : 'bg-muted/20'}`}>
                                                <td className="px-3 py-2.5 text-xs font-bold">{f.nombre}</td>
                                                <td className="px-3 py-2.5 text-xs text-muted-foreground">{f.costoEstimado > 0 ? pesos(f.costoEstimado) : '—'}</td>
                                                <td className="px-3 py-2.5 text-xs">{pesos(f.egresos)}</td>
                                                <td className="px-3 py-2.5 text-xs">{pesos(f.ingresos)}</td>
                                                <td className={`px-3 py-2.5 text-xs font-bold ${f.balance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{pesos(f.balance)}</td>
                                            </tr>
                                        ))}
                                        <tr className="bg-primary/5 border-t-2 border-primary/20">
                                            <td className="px-3 py-2.5 text-xs font-bold text-primary">Total</td>
                                            <td />
                                            <td className="px-3 py-2.5 text-xs font-bold text-primary">{pesos(totales.egresos)}</td>
                                            <td className="px-3 py-2.5 text-xs font-bold text-primary">{pesos(totales.ingresos)}</td>
                                            <td className="px-3 py-2.5 text-xs font-bold text-primary">{pesos(totales.balance)}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )
                )}
            </div>
        </Card>
    );
};

export default PanelDetalleLote;
