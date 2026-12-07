import { useQuery } from '@tanstack/react-query';
import { cultivosApi } from '../api/cultivo/cultivos';
import { loteProduccionApi, ventasApi, ventasDetallesApi } from '../api/ventas';

export interface FinanzaCultivo {
    cultivoId: number;
    nombre: string;
    costoEstimado: number;
    egresos: number;
    ingresos: number;
    valorEstimado: number;
    balance: number;
}

export function useDetalleLote(loteId: number | undefined, subLoteId: number | null, conFinanzas: boolean) {
    const habilitado = loteId !== undefined;

    const cultivosQuery = useQuery({
        queryKey: ['cultivos', 'lote', loteId],
        queryFn: async () => (await cultivosApi.listarPorLote(loteId!)).data,
        enabled: habilitado,
    });

    const cosechasQuery = useQuery({
        queryKey: ['lotes-produccion'],
        queryFn: async () => (await loteProduccionApi.listar()).data,
        enabled: habilitado,
    });

    const ventasQuery = useQuery({
        queryKey: ['ventas'],
        queryFn: async () => (await ventasApi.listar()).data,
        enabled: habilitado && conFinanzas,
    });

    const detallesQuery = useQuery({
        queryKey: ['ventas-detalles'],
        queryFn: async () => (await ventasDetallesApi.listar()).data,
        enabled: habilitado && conFinanzas,
    });

    const cultivos = (cultivosQuery.data ?? []).filter(
        (c) => subLoteId === null || c.subLoteId === subLoteId,
    );

    const cosechas = (cosechasQuery.data ?? [])
        .filter((c) => c.loteId === loteId && (subLoteId === null || c.subLoteId === subLoteId))
        .sort((a, b) => (b.fechaCosecha ?? '').localeCompare(a.fechaCosecha ?? ''));

    const idsVentasPagadas = new Set(
        (ventasQuery.data ?? []).filter((v) => v.estado === 'pagada').map((v) => v.id),
    );

    const finanzasPorCultivo: FinanzaCultivo[] = cultivos.map((cultivo) => {
        const ingresos = (detallesQuery.data ?? [])
            .filter((d) => d.cultivoId === cultivo.id && idsVentasPagadas.has(d.ventaId))
            .reduce((suma, d) => suma + d.cantidadKg * d.precioUnitarioKg, 0);
        const valorEstimado = cosechas
            .filter((c) => c.cultivoId === cultivo.id)
            .reduce((suma, c) => suma + (c.cantidadKg || 0) * (c.precioSugeridoKg || 0), 0);
        const egresos = cultivo.costoTotal || 0;
        return {
            cultivoId: cultivo.id,
            nombre: cultivo.nombreCultivo,
            costoEstimado: cultivo.costoEstimado ?? 0,
            egresos,
            ingresos,
            valorEstimado,
            balance: ingresos - egresos,
        };
    });

    const totales = finanzasPorCultivo.reduce(
        (t, f) => ({
            ingresos: t.ingresos + f.ingresos,
            egresos: t.egresos + f.egresos,
            valorEstimado: t.valorEstimado + f.valorEstimado,
            balance: t.balance + f.balance,
        }),
        { ingresos: 0, egresos: 0, valorEstimado: 0, balance: 0 },
    );

    const totalKg = cosechas.reduce((suma, c) => suma + (c.cantidadKg || 0), 0);
    const stockKg = cosechas.reduce((suma, c) => suma + (c.stockDisponibleKg || 0), 0);

    return {
        cultivos,
        cosechas,
        finanzasPorCultivo,
        totales,
        totalKg,
        stockKg,
        nombreCultivo: (id: number) => cultivos.find((c) => c.id === id)?.nombreCultivo ?? `Cultivo #${id}`,
        cargando: cultivosQuery.isLoading || cosechasQuery.isLoading
            || (conFinanzas && (ventasQuery.isLoading || detallesQuery.isLoading)),
        error: cultivosQuery.error || cosechasQuery.error || ventasQuery.error || detallesQuery.error,
    };
}
