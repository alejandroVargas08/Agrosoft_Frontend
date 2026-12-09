import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { alertasApi } from '../api/alertas';
import type { Alerta, SeveridadAlerta } from '../types/alertas';
import { detectarTipo } from '../services/sensorService';
import { ETIQUETA_MEDIDA } from '../components/sensores/medidas';

// "Hace 15 min", "Hace 2h", "Hace 1 día"
const hace = (iso: string) => {
    if (!iso) return '';
    const minutos = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (minutos < 1) return 'Hace un momento';
    if (minutos < 60) return 'Hace ' + minutos + ' min';
    const horas = Math.floor(minutos / 60);
    if (horas < 24) return 'Hace ' + horas + 'h';
    const dias = Math.floor(horas / 24);
    return 'Hace ' + dias + (dias === 1 ? ' día' : ' días');
};

const num = (n: number) => Number(n).toLocaleString('es-CO', { maximumFractionDigits: 2 });

// Días entre hoy y la fecha de la tarea: negativo = ya venció
const diasHasta = (iso: string) => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fecha = new Date(iso);
    fecha.setHours(0, 0, 0, 0);
    return Math.round((fecha.getTime() - hoy.getTime()) / 86400000);
};

const textoPlazo = (dias: number) => {
    if (dias < -1) return 'Venció hace ' + Math.abs(dias) + ' días';
    if (dias === -1) return 'Venció ayer';
    if (dias === 0) return 'Vence hoy';
    if (dias === 1) return 'Vence mañana';
    return 'Vence en ' + dias + ' días';
};

// "14 de nov de 2026": la fecha real del plazo (el "vence en" ya va en Valor)
const fechaLarga = (iso: string) => {
    const [anio, mes, dia] = iso.slice(0, 10).split('-').map(Number);
    return new Date(anio, mes - 1, dia).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
};

// Solo las que siguen abiertas entran como alerta
const ABIERTAS = ['Pendiente', 'En_progreso'];

// Cuántos días antes del vencimiento empieza a avisar
const AVISO_DIAS = 3;

// Las normalizadas se siguen mostrando unos días, para ver que se resolvieron
const DIAS_NORMALIZADAS = 7;

export function useAlertas() {
    const queryClient = useQueryClient();

    const sensorAlertasQuery = useQuery({
        queryKey: ['sensor-alertas'],
        queryFn: async () => (await alertasApi.sensorAlertas()).data,
    });

    const sensoresQuery = useQuery({
        queryKey: ['sensores'],
        queryFn: async () => (await alertasApi.sensores()).data,
    });

    const bajoStockQuery = useQuery({
        queryKey: ['insumos-bajo-stock'],
        queryFn: async () => (await alertasApi.insumosBajoStock()).data,
    });

    const actividadesQuery = useQuery({
        queryKey: ['actividades-alertas'],
        queryFn: async () => (await alertasApi.actividades()).data,
    });

    const sensores = sensoresQuery.data ?? [];

    // Activas, y las normalizadas de los últimos días. Las descartadas no salen.
    const limiteNormalizadas = Date.now() - DIAS_NORMALIZADAS * 86400000;
    const visibles = (sensorAlertasQuery.data ?? []).filter((a) => {
        const estado = a.estado ?? 'activa';
        if (estado === 'activa') return true;
        return estado === 'normalizada' && !!a.resueltaEn && new Date(a.resueltaEn).getTime() >= limiteNormalizadas;
    });

    // Alertas de sensores: alta si el valor se desvía más del 20% del umbral
    const alertasSensor: Alerta[] = visibles.map((a) => {
        const sensor = sensores.find((s) => s.id === a.sensorId);
        const nombre = sensor?.nombreSensor ?? 'Sensor #' + a.sensorId;
        const desviacion = a.umbral ? Math.abs(a.valor - a.umbral) / Math.abs(a.umbral) : 0;
        // Alta si se pasa mas del 20 %, baja si apenas roza el umbral (menos del 5 %)
        const severidad: SeveridadAlerta = desviacion > 0.2 ? 'high' : desviacion < 0.05 ? 'low' : 'medium';

        // El diseño muestra la medida ("Temperatura", "Indice UV"), no el
        // 'min'/'max' que guarda la alerta: eso va en el umbral.
        const unidad = sensor?.unidad ? ' ' + sensor.unidad : '';
        const medida = ETIQUETA_MEDIDA[detectarTipo(sensor?.tipo ?? nombre)];
        // El backend guarda MINIMO/MAXIMO; los datos de prueba viejos, min/max
        const tipo = a.tipo.toLowerCase();
        const lado = tipo.startsWith('min') ? 'mín ' : tipo.startsWith('max') ? 'máx ' : '';

        return {
            id: 'sensor-' + a.id,
            idOriginal: a.id,
            tipo: 'sensor',
            severidad,
            titulo: nombre + ' fuera de rango',
            descripcion: 'Reporta ' + num(a.valor) + ' (umbral: ' + num(a.umbral) + ')',
            fecha: hace(a.fechaAlerta),
            origen: nombre,
            medicion: medida,
            valor: num(a.valor) + unidad,
            umbral: lado + num(a.umbral) + unidad,
            // Sin min/max en el dato, se deduce comparando valor y umbral
            comparador: (tipo.startsWith('min') || (!tipo.startsWith('max') && a.valor < a.umbral) ? '<' : '>') as '<' | '>',
            estado: (a.estado ?? 'activa') === 'activa' ? 'Activa' : 'Normalizada',
        };
    });

    // Alertas de inventario: alta si el disponible llegó a cero
    const alertasStock: Alerta[] = (bajoStockQuery.data ?? []).map((i) => ({
        id: 'stock-' + i.id,
        idOriginal: i.id,
        tipo: 'stock',
        severidad: i.stockDisponible <= 0 ? 'high' : 'medium',
        titulo: 'Stock bajo: ' + i.nombre,
        descripcion: num(i.stockDisponible) + ' ' + i.unidadUso + ' disponibles, mínimo ' + num(i.stockMinimo) + ' ' + i.unidadUso,
        fecha: '',
        origen: i.nombre,
        medicion: 'Stock',
        valor: num(i.stockDisponible) + ' ' + i.unidadUso,
        umbral: num(i.stockMinimo) + ' ' + i.unidadUso,
        comparador: '<',
        estado: 'Activa',
    }));

    // Alertas de tareas: vencidas en rojo, las de los próximos días en naranja
    const alertasTarea: Alerta[] = (actividadesQuery.data ?? [])
        .filter((a) => ABIERTAS.includes(a.estado))
        .map((a) => ({ actividad: a, dias: diasHasta(a.fecha) }))
        .filter(({ dias }) => dias <= AVISO_DIAS)
        .map(({ actividad, dias }) => ({
            id: 'task-' + actividad.id,
            idOriginal: actividad.id,
            tipo: 'task' as const,
            // Vencida alta, hoy o manana media, y la de 2 o 3 dias baja
            severidad: (dias < 0 ? 'high' : dias <= 1 ? 'medium' : 'low') as SeveridadAlerta,
            titulo: (dias < 0 ? 'Tarea vencida: ' : 'Tarea pendiente: ') + actividad.nombre,
            descripcion: actividad.tipo + ' · Lote ' + actividad.loteId,
            fecha: fechaLarga(actividad.fecha),
            origen: actividad.nombre,
            medicion: 'Plazo',
            valor: textoPlazo(dias),
            // El plazo no se compara contra un umbral numérico
            umbral: '',
            dias,
            estado: 'Activa' as const,
        }));

    // Primero las activas y, dentro de cada grupo, las más graves
    const PESO: Record<SeveridadAlerta, number> = { high: 0, medium: 1, low: 2 };
    const alertas = [...alertasSensor, ...alertasStock, ...alertasTarea].sort(
        (a, b) =>
            Number(a.estado === 'Normalizada') - Number(b.estado === 'Normalizada') ||
            PESO[a.severidad] - PESO[b.severidad],
    );
    const activas = alertas.filter((a) => a.estado === 'Activa').length;

    const descartarMutation = useMutation({
        mutationFn: (id: number) => alertasApi.descartarSensorAlerta(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sensor-alertas'] }),
    });

    return {
        alertas,
        total: activas,
        cargando: sensorAlertasQuery.isLoading || bajoStockQuery.isLoading || actividadesQuery.isLoading,
        error: sensorAlertasQuery.error || bajoStockQuery.error || actividadesQuery.error
            ? 'No se pudieron cargar las alertas.'
            : '',
        descartar: (id: number) => descartarMutation.mutate(id),
    };
}