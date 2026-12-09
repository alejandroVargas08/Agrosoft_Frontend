/**
 * El destino de una cosecha como etiqueta de color: venta verde (plata),
 * almacenamiento azul cielo (el color de la bodega), autoconsumo ambar,
 * transformacion violeta y otro gris.
 */
const COLOR_DESTINO: Record<string, string> = {
    Venta: 'bg-emerald-100 text-emerald-700',
    Almacenamiento: 'bg-sky-100 text-sky-700',
    Autoconsumo: 'bg-amber-100 text-amber-800',
    'Transformación': 'bg-violet-100 text-violet-700',
};

export const ChipDestino = ({ destino }: { destino?: string | null }) =>
    destino ? (
        <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold ${COLOR_DESTINO[destino] ?? 'bg-muted text-muted-foreground'}`}>
            {destino}
        </span>
    ) : (
        <span className="text-muted-foreground">—</span>
    );
