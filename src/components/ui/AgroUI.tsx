// Componentes compartidos del diseño AgroSoft (Figma Make).
// Se usan en todas las pantallas para que se vean igual al diseño.
import { useEffect, useLayoutEffect, useRef, useState, type ElementType, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, ChevronLeft, Search, X, Leaf } from 'lucide-react';

// ─── Badge ──────────────────────────────────────────────────────────────────
type BadgeColor = 'primary' | 'secondary' | 'success' | 'vivid' | 'progress' | 'warning' | 'danger' | 'info' | 'muted' | 'yellow' | 'sky' | 'violet';

const BADGE_COLORS: Record<BadgeColor, string> = {
    primary: 'bg-chip-bg text-chip-fg',
    secondary: 'bg-chip-bg text-chip-fg',
    success: 'bg-emerald-100 text-emerald-700',
    vivid: 'bg-chip-bg text-chip-fg',
    progress: 'bg-[#FFF3E0] text-[#F16C07]',
    warning: 'bg-[#FFF3E0] text-[#F16C07]',
    danger: 'bg-red-100 text-red-700',
    info: 'bg-blue-100 text-blue-700',
    yellow: 'bg-[#FFFAD1] text-[#E6B800]',
    sky: 'bg-sky-100 text-sky-700',
    violet: 'bg-violet-100 text-violet-700',
    muted: 'bg-muted text-muted-foreground',
};

export const Badge = ({ children, color = 'primary' }: { children: ReactNode; color?: BadgeColor }) => (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${BADGE_COLORS[color]}`}>
        {children}
    </span>
);

// ─── StatusBadge: traduce un estado a color + texto ──────────────────────────
const STATUS_MAP: Record<string, [BadgeColor, string]> = {
    // Estados del backend (espanol)
    activo: ['success', 'Activo'],
    inactivo: ['muted', 'Inactivo'],
    en_preparacion: ['progress', 'En preparación'],
    finalizado: ['muted', 'Finalizado'],
    cancelado: ['danger', 'Cancelado'],
    pagada: ['success', 'Pagada'],
    anulada: ['danger', 'Anulada'],
    agotado: ['danger', 'Agotado'],
    de_baja: ['muted', 'De baja'],
    suspendido: ['danger', 'Suspendido'],
    rechazado: ['danger', 'Rechazado'],
    // Estados del diseno
    active: ['success', 'Activo'], inactive: ['muted', 'Inactivo'],
    finished: ['muted', 'Finalizado'],
    open: ['yellow', 'Abierta'], in_treatment: ['progress', 'En tratamiento'],
    resolved: ['success', 'Resuelta'],
    pending: ['yellow', 'Pendiente'], in_progress: ['progress', 'En progreso'],
    completed: ['success', 'Completada'], scheduled: ['info', 'Programado'],
    applied: ['success', 'Aplicado'],
    paid: ['success', 'Pagada'], cancelled: ['danger', 'Anulada'],
    online: ['success', 'En línea'], offline: ['danger', 'Desconectado'],
    upcoming: ['info', 'Próximo'],
    A: ['success', 'Calidad A'], B: ['progress', 'Calidad B'], C: ['danger', 'Calidad C'],
    low: ['yellow', 'Baja'], medium: ['progress', 'Media'], high: ['danger', 'Alta'],
    plot: ['primary', 'Lote'], subplot: ['info', 'Sublote'],
    assigned: ['yellow', 'Asignada'], delivered: ['progress', 'Entregada'],
    approved: ['success', 'Aprobada'], returned: ['danger', 'Devuelta'],
    overdue: ['danger', 'Vencida'],
    pending_approval: ['progress', 'Pendiente de aprobación'],
    connected: ['success', 'Conectada'], disconnected: ['muted', 'Desconectada'],
    alert: ['danger', 'Con alerta'], registered: ['info', 'Registrado'],
    with_images: ['progress', 'Con imágenes'],
    analyzing: ['progress', 'Analizando'], analyzed: ['success', 'Analizado'],
    error: ['danger', 'Error'],
    // Estados de vuelo (el backend los guarda en mayuscula)
    REGISTRADO: ['info', 'Registrado'],
    CON_IMAGENES: ['progress', 'Con imágenes'],
    ANALIZANDO: ['progress', 'Analizando'],
    ANALIZADO: ['success', 'Analizado'],
    ERROR: ['danger', 'Error'],
    attended: ['success', 'Atendida'], discarded: ['muted', 'Descartada'],
    // Asignaciones de actividades (el backend las guarda en mayuscula)
    ASIGNADA: ['yellow', 'Asignada'],
    EN_PROGRESO: ['progress', 'En progreso'],
    ENTREGADA: ['progress', 'Entregada'],
    APROBADA: ['success', 'Aprobada'],
    DEVUELTA: ['danger', 'Devuelta'],
    // Actividades (el backend las guarda capitalizadas y con guion bajo)
    Pendiente: ['yellow', 'Pendiente'],
    En_progreso: ['progress', 'En progreso'],
    Completada: ['success', 'Completada'],
    // Novedades
    pendiente: ['yellow', 'Pendiente'],
    atendida: ['success', 'Atendida'],
    descartada: ['muted', 'Descartada'],
};

export const StatusBadge = ({ status }: { status: string }) => {
    const [color, label] = STATUS_MAP[status] ?? ['muted', status];
    return <Badge color={color}>{label}</Badge>;
};

// ─── Botón ──────────────────────────────────────────────────────────────────
interface BtnProps {
    children: ReactNode;
    onClick?: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    disabled?: boolean;
    type?: 'button' | 'submit';
    // Texto de ayuda al pasar el mouse; útil en los botones que solo tienen ícono
    title?: string;
}

const BTN_VARIANTS = {
    // Verde difuminado en todo el sitio; las acciones peligrosas (danger) siguen en rojo solido
    primary: 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
    secondary: 'border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100',
    // Acciones secundarias (Ver, Editar, Actualizar...): azul cielo difuminado
    outline: 'border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100',
    ghost: 'border border-transparent bg-transparent text-foreground hover:bg-muted',
    danger: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
};

const BTN_SIZES = { sm: 'px-3 py-1.5 text-sm', md: 'px-4 py-2 text-sm', lg: 'px-6 py-3 text-base' };

/**
 * ¿El boton dice "Cancelar" o "Descartar"? Esos van en rojo difuminado en todo
 * el sitio (index.css), salvo que sean la accion peligrosa de un modal (danger),
 * que va en rojo solido.
 */
const TEXTOS_ROJO_SUAVE = ['Cancelar', 'Descartar'];
const esCancelar = (children: ReactNode): boolean => {
    const partes = Array.isArray(children) ? children : [children];
    return partes.some((p) => typeof p === 'string' && TEXTOS_ROJO_SUAVE.includes(p.trim()));
};

export const Btn = ({
    children, onClick, variant = 'primary', size = 'md', className = '', disabled = false, type = 'button', title,
}: BtnProps) => (
    <button
        data-cancelar={(variant !== 'danger' && esCancelar(children)) || undefined}
        type={type}
        onClick={onClick}
        disabled={disabled}
        title={title}
        aria-label={title}
        data-variant={variant}
        className={`inline-flex items-center gap-2 rounded-lg font-semibold transition-all hover:shadow-sm active:scale-[0.98] ${BTN_VARIANTS[variant]} ${BTN_SIZES[size]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
        {children}
    </button>
);

// ─── Card ───────────────────────────────────────────────────────────────────
export const Card = ({ children, className = '', onClick }: { children: ReactNode; className?: string; onClick?: () => void }) => {
    // Sin tailwind-merge, las clases por defecto le ganan a las del className
    // (manda el orden del CSS, no el del atributo). Asi que cada default solo
    // se pone si quien usa la Card no trajo el suyo.
    const traePadding = /(^|\s)p-[\w.[\]/-]+/.test(className);
    const traeFondo = /(^|\s)bg-/.test(className);
    const traeBorde = /(^|\s)border-(?!0|2|4|8|t|r|b|l|x|y)/.test(className);
    const base = [
        traeFondo ? '' : 'bg-card',
        'rounded-xl border',
        traeBorde ? '' : 'border-border',
        'shadow-sm',
        traePadding ? '' : 'p-4',
        onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : '',
        className,
    ].filter(Boolean).join(' ');
    return <div onClick={onClick} className={base}>{children}</div>;
};

// ─── StatCard (tarjeta de resumen con ícono) ───────────────────────────────────
const STAT_COLORS = {
    primary: 'bg-primary/10 text-primary',
    amber: 'bg-amber-100 text-amber-700',
    emerald: 'bg-emerald-100 text-emerald-700',
    red: 'bg-red-100 text-red-700',
    blue: 'bg-blue-100 text-blue-700',
    violet: 'bg-violet-100 text-violet-700',
    sky: 'bg-sky-100 text-sky-700',
    orange: 'bg-[#FFF3E0] text-[#F16C07]',
    yellow: 'bg-[#FFF0A0] text-[#E6B800]',
    gray: 'bg-gray-100 text-gray-500',
};

interface StatCardProps {
    icon: ElementType;
    label: string;
    value: ReactNode;
    sub?: string;
    color?: keyof typeof STAT_COLORS;
}

export const StatCard = ({ icon: Icon, label, value, sub, color = 'primary' }: StatCardProps) => (
    <Card className="flex items-center gap-3">
        <div className={`p-2.5 rounded-lg ${STAT_COLORS[color]}`}><Icon size={20} /></div>
        <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-lg font-bold text-foreground leading-tight">{value}</p>
            {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
        </div>
    </Card>
);

// ─── Modal ──────────────────────────────────────────────────────────────────
interface ModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
}

export const Modal = ({ open, onClose, title, children }: ModalProps) => {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="absolute inset-0 bg-black/40" onClick={onClose} />
            {/* data-modal: dentro de un modal los botones principales van difuminados (index.css) */}
            <div data-modal className="relative bg-card rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-lg max-h-[92vh] overflow-y-auto">
                <div className="sticky top-0 z-10 flex items-center justify-between bg-card p-4 border-b border-border">
                    <h3 className="font-semibold text-foreground">{title}</h3>
                    <button onClick={onClose} className="p-1 rounded-lg hover:bg-muted text-muted-foreground"><X size={18} /></button>
                </div>
                <div className="p-4">{children}</div>
            </div>
        </div>
    );
};

// ─── EmptyState (cuando no hay datos) ─────────────────────────────────────────
interface EmptyStateProps {
    icon?: ElementType;
    title: string;
    description: string;
    action?: ReactNode;
}

export const EmptyState = ({ icon: Icon = Leaf, title, description, action }: EmptyStateProps) => (
    <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="p-4 bg-muted rounded-2xl mb-4"><Icon size={32} className="text-muted-foreground" /></div>
        <h3 className="font-semibold text-foreground mb-1">{title}</h3>
        <p className="text-sm text-muted-foreground max-w-xs mb-4">{description}</p>
        {action}
    </div>
);

// ─── PageHeader (título de cada pantalla) ────────────────────────────────────
interface PageHeaderProps {
    title: string;
    subtitle?: string;
    onBack?: () => void;
    action?: ReactNode;
}

export const PageHeader = ({ title, subtitle, onBack, action }: PageHeaderProps) => (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-6">
        <div className="flex items-start gap-3">
            {onBack && (
                <button onClick={onBack} className="mt-0.5 p-2 rounded-lg hover:bg-muted text-muted-foreground transition-colors shrink-0">
                    <ChevronLeft size={20} />
                </button>
            )}
            <div>
                <h1 className="text-xl font-bold text-foreground">{title}</h1>
                {subtitle && <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>}
            </div>
        </div>
        {action && <div className="sm:shrink-0">{action}</div>}
    </div>
);

// ─── SearchBar ──────────────────────────────────────────────────────────────
interface SearchBarProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}

export const SearchBar = ({ value, onChange, placeholder = 'Buscar...' }: SearchBarProps) => (
    <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
        />
    </div>
);

// ─── Tab (pestañas) ─────────────────────────────────────────────────────────
interface TabProps {
    tabs: string[];
    active: string;
    onChange: (tab: string) => void;
}

export const Tab = ({ tabs, active, onChange }: TabProps) => (
    // Barra segmentada en verde difuminado, como la de Cultivos
    <div className="flex gap-1 bg-primary/10 p-1 rounded-xl mb-4 overflow-x-auto">
        {tabs.map((t) => (
            <button
                key={t}
                onClick={() => onChange(t)}
                className={`flex-1 min-w-fit py-2 px-2 text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${active === t ? 'bg-white text-primary shadow-sm border border-primary/10' : 'border border-transparent text-primary/60 hover:text-primary/80'}`}
            >
                {t}
            </button>
        ))}
    </div>
);

// ─── Campos de formulario ───────────────────────────────────────────────────
const FIELD_CLASS =
    'px-3 py-2 rounded-lg border border-border bg-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition';

interface InputProps {
    label?: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
    placeholder?: string;
    required?: boolean;
    className?: string;
    step?: string;
    /** Para campos de credenciales que no son el login: sin esto Chrome mete
     *  ahí el usuario y la contraseña guardados del sitio. */
    autoComplete?: string;
}

export const Input = ({
    label, value, onChange, type = 'text', placeholder = '', required = false, className = '', step, autoComplete,
}: InputProps) => (
    <div className={`flex flex-col gap-1 ${className}`}>
        {label && (
            <label className="text-sm font-semibold text-foreground">
                {label}{required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
        )}
        <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            required={required}
            step={step}
            autoComplete={autoComplete}
            className={FIELD_CLASS}
        />
    </div>
);

type SelectOption = string | { value: string; label: string };

interface SelectProps {
    label?: string;
    value: string;
    onChange: (value: string) => void;
    options: SelectOption[];
    className?: string;
}

/**
 * Lista desplegable propia, redondeada como el resto del diseño. La nativa
 * del navegador sale cuadrada y con el azul del sistema, y no se puede pintar.
 * La lista va en un portal con posicion fija para que no la recorte un modal,
 * y siempre abre hacia abajo.
 */
export const Select = ({ label, value, onChange, options, className = '' }: SelectProps) => {
    const [abierto, setAbierto] = useState(false);
    const [resaltado, setResaltado] = useState(-1);
    const [posicion, setPosicion] = useState<{ top: number; left: number; width: number; alto: number }>();
    const boton = useRef<HTMLButtonElement>(null);
    const lista = useRef<HTMLUListElement>(null);

    const opciones = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
    const elegida = opciones.find((o) => o.value === value);

    const ubicar = () => {
        const r = boton.current?.getBoundingClientRect();
        if (!r) return;
        // Siempre abre hacia abajo; si queda poco espacio, la lista se acorta y se desplaza
        const alto = Math.max(120, Math.min(240, window.innerHeight - r.bottom - 12));
        setPosicion({ top: r.bottom + 4, left: r.left, width: r.width, alto });
    };

    useLayoutEffect(() => {
        if (abierto) ubicar();
    }, [abierto]);

    useEffect(() => {
        if (!abierto) return;
        const fuera = (e: MouseEvent) => {
            const t = e.target as Node;
            if (!boton.current?.contains(t) && !lista.current?.contains(t)) setAbierto(false);
        };
        document.addEventListener('mousedown', fuera);
        window.addEventListener('resize', ubicar);
        window.addEventListener('scroll', ubicar, true);
        return () => {
            document.removeEventListener('mousedown', fuera);
            window.removeEventListener('resize', ubicar);
            window.removeEventListener('scroll', ubicar, true);
        };
    }, [abierto]);

    const elegir = (v: string) => {
        onChange(v);
        setAbierto(false);
        boton.current?.focus();
    };

    const teclado = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') { setAbierto(false); return; }
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (!abierto) { setAbierto(true); setResaltado(Math.max(0, opciones.findIndex((o) => o.value === value))); return; }
            const paso = e.key === 'ArrowDown' ? 1 : -1;
            setResaltado((i) => (i + paso + opciones.length) % opciones.length);
        }
        if ((e.key === 'Enter' || e.key === ' ') && abierto && resaltado >= 0) {
            e.preventDefault();
            elegir(opciones[resaltado].value);
        }
    };

    return (
        <div className={`flex flex-col gap-1 ${className}`}>
            {label && <label className="text-sm font-semibold text-foreground">{label}</label>}
            <button
                ref={boton}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={abierto}
                onClick={() => { setAbierto((a) => !a); setResaltado(opciones.findIndex((o) => o.value === value)); }}
                onKeyDown={teclado}
                className={`${FIELD_CLASS} flex items-center justify-between gap-2 text-left ${abierto ? 'border-primary ring-2 ring-primary/30' : ''}`}
            >
                <span className={`truncate ${elegida ? '' : 'text-muted-foreground'}`}>{elegida?.label ?? 'Seleccionar...'}</span>
                <ChevronDown size={16} className={`shrink-0 text-muted-foreground transition-transform ${abierto ? 'rotate-180' : ''}`} />
            </button>

            {abierto && posicion && createPortal(
                <ul
                    ref={lista}
                    role="listbox"
                    style={{
                        position: 'fixed', left: posicion.left, width: posicion.width,
                        top: posicion.top, maxHeight: posicion.alto,
                    }}
                    className="z-[1100] overflow-y-auto rounded-xl border border-border bg-white p-1 shadow-lg"
                >
                    {opciones.map((o, i) => {
                        const activa = o.value === value;
                        return (
                            <li
                                key={o.value}
                                role="option"
                                aria-selected={activa}
                                onMouseEnter={() => setResaltado(i)}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => elegir(o.value)}
                                className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                                    activa ? 'bg-primary/10 font-semibold text-primary'
                                        : i === resaltado ? 'bg-muted text-foreground' : 'text-foreground'
                                }`}
                            >
                                <span className="truncate">{o.label}</span>
                                {activa && <Check size={14} className="shrink-0" />}
                            </li>
                        );
                    })}
                </ul>,
                document.body,
            )}
        </div>
    );
};

interface TextareaProps {
    label?: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    rows?: number;
    required?: boolean;
    className?: string;
}

export const Textarea = ({ label, value, onChange, placeholder = '', rows = 3, required = false, className = '' }: TextareaProps) => (
    <div className="flex flex-col gap-1">
        {label && (
            <label className="text-sm font-semibold text-foreground">
                {label}{required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
        )}
        <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={rows}
            required={required}
            className={`${FIELD_CLASS} resize-none ${className}`}
        />
    </div>
);

/**
 * Barra de progreso con movimiento: al aparecer se llena desde cero hasta su
 * valor, y si cambia avanza suave. Mientras no esta completa lleva franjas que
 * se mueven; al llegar al 100 % se queda quieta y verde.
 */
export const BarraProgreso = ({ porcentaje, className = '' }: { porcentaje: number; className?: string }) => {
    const [ancho, setAncho] = useState(0);
    useEffect(() => {
        // Un cuadro despues de montar, para que el navegador anime desde 0
        const t = requestAnimationFrame(() => setAncho(Math.max(0, Math.min(100, porcentaje))));
        return () => cancelAnimationFrame(t);
    }, [porcentaje]);
    const completa = porcentaje >= 100;
    return (
        <div
            role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(porcentaje)}
            className={`h-1.5 w-full overflow-hidden rounded-full bg-muted ${className}`}
        >
            <div
                className={`h-full rounded-full transition-[width] duration-1000 ease-out ${
                    completa ? 'bg-primary' : 'bg-primary/90 barra-en-curso'
                }`}
                style={{ width: ancho + '%' }}
            />
        </div>
    );
};

/** Mientras carga: bloques grises animados con la forma de una lista, en vez de solo texto. */
export const Cargando = ({ texto = 'Cargando...', filas = 3 }: { texto?: string; filas?: number }) => (
    <div role="status" aria-live="polite" className="space-y-3">
        <span className="sr-only">{texto}</span>
        {Array.from({ length: filas }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
                <div className="h-10 w-10 shrink-0 animate-pulse rounded-lg bg-muted" />
                <div className="flex-1 space-y-2">
                    <div className="h-3 animate-pulse rounded bg-muted" style={{ width: `${60 - i * 10}%` }} />
                    <div className="h-2.5 animate-pulse rounded bg-muted/70" style={{ width: `${40 - i * 5}%` }} />
                </div>
            </div>
        ))}
    </div>
);
