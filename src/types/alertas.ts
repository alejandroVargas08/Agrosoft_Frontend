// El diseño solo distingue dos: roja y naranja.
export type SeveridadAlerta = 'high' | 'medium' | 'low';
export type TipoAlerta = 'sensor' | 'stock' | 'task';

// Lo que devuelve el backend
export interface SensorAlerta {
    id: number;
    sensorId: number;
    valor: number;
    umbral: number;
    tipo: string;
    fechaAlerta: string;
    loteId: number | null;
    subLoteId: number | null;
    /** 'activa' hasta que una lectura vuelve al rango ('normalizada') o alguien la descarta */
    estado?: 'activa' | 'normalizada' | 'descartada';
    resueltaEn?: string | null;
    valorNormalizado?: number | null;
}

export interface Sensor {
    id: number;
    nombreSensor: string;
    /** Nombre del tipo de sensor; de ahi sale la medicion que se muestra. */
    tipo?: string | null;
    unidad?: string;
    estadoConexion?: string;
}

export interface InsumoBajoStock {
    id: number;
    nombre: string;
    unidadUso: string;
    stockDisponible: number;
    stockMinimo: number;
}

export interface ActividadPendiente {
    id: number;
    nombre: string;
    tipo: string;
    estado: string;
    fecha: string;
    loteId: number;
    cultivoId: number;
}

// Lo que consume la pantalla, ya normalizado
export interface Alerta {
    id: string;
    tipo: TipoAlerta;
    titulo: string;
    descripcion: string;
    fecha: string;
    severidad: SeveridadAlerta;
    idOriginal: number;
    // Las cuatro columnas de la fila del diseño
    origen: string;
    medicion: string;
    valor: string;
    /** Vacío cuando la alerta no se compara contra un umbral */
    umbral: string;
    /** Como el diseño: las de sensor que ya volvieron al rango salen como Normalizada */
    estado: 'Activa' | 'Normalizada';
    /** '<' si el valor quedo por debajo del minimo, '>' si paso el maximo */
    comparador?: '<' | '>';
    /** Solo en las de plazo: dias que faltan (negativo = ya vencio) */
    dias?: number;
}