import { useState } from 'react';
import {
    AlertTriangle, BarChart3, Bell, BookOpen, Check, ClipboardList, GraduationCap, Info, Lock, Map as MapIcon,
    Minus, Package, Plus, Radio, ScanSearch, Shield, ShieldCheck, ShoppingCart, Sprout, Syringe, User, Users,
    type LucideIcon,
} from 'lucide-react';
import { IconoDron } from '../../components/drones/IconoDron';
import type { ComponentType } from 'react';

type Icono = LucideIcon | ComponentType<{ size?: number; className?: string }>;

/** Cada rol con su color de siempre (Usuarios, Perfil, Solicitudes) y su icono. */
const ESTILO_ROL: Record<string, { icono: Icono; tono: string; activo: string }> = {
    Administrador: { icono: ShieldCheck, tono: 'bg-violet-100 text-violet-700', activo: 'bg-violet-50 border-violet-300' },
    Instructor: { icono: GraduationCap, tono: 'bg-sky-100 text-sky-700', activo: 'bg-sky-50 border-sky-300' },
    Aprendiz: { icono: User, tono: 'bg-emerald-100 text-emerald-700', activo: 'bg-emerald-50 border-emerald-300' },
};
const ROL_OTRO = { icono: Shield, tono: 'bg-muted text-muted-foreground', activo: 'bg-muted border-border' };

/** El icono y el color de cada modulo de permisos, los mismos de su pantalla. */
const MODULOS: Record<string, { icono: Icono; tono: string }> = {
    actividades: { icono: ClipboardList, tono: 'bg-[#FFFAD1] text-[#B08D00]' },
    analisis: { icono: ScanSearch, tono: 'bg-blue-100 text-blue-700' },
    cultivos: { icono: Sprout, tono: 'bg-emerald-100 text-emerald-700' },
    drones: { icono: IconoDron, tono: 'bg-sky-100 text-sky-700' },
    vuelos: { icono: IconoDron, tono: 'bg-sky-100 text-sky-700' },
    incidencias: { icono: AlertTriangle, tono: 'bg-red-100 text-red-600' },
    tratamientos: { icono: Syringe, tono: 'bg-violet-100 text-violet-700' },
    inventario: { icono: Package, tono: 'bg-[#FFF3E0] text-[#F16C07]' },
    sensores: { icono: Radio, tono: 'bg-sky-100 text-sky-700' },
    iot: { icono: Radio, tono: 'bg-sky-100 text-sky-700' },
    reportes: { icono: BarChart3, tono: 'bg-violet-100 text-violet-700' },
    usuarios: { icono: Users, tono: 'bg-violet-100 text-violet-700' },
    roles: { icono: Shield, tono: 'bg-violet-100 text-violet-700' },
    ventas: { icono: ShoppingCart, tono: 'bg-purple-100 text-purple-700' },
    wiki: { icono: BookOpen, tono: 'bg-teal-100 text-teal-700' },
    territorio: { icono: MapIcon, tono: 'bg-lime-100 text-lime-700' },
    lotes: { icono: MapIcon, tono: 'bg-lime-100 text-lime-700' },
    notificaciones: { icono: Bell, tono: 'bg-amber-100 text-amber-700' },
};
const modulo = (nombre: string) => MODULOS[nombre.toLowerCase()] ?? { icono: Shield, tono: 'bg-muted text-muted-foreground' };
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Btn, Card, EmptyState, Input, Modal, PageHeader } from '../../components/ui/AgroUI';
import { useRolesPermisos } from '../../hooks/admin/useRolesPermisos';

const RolesPermisos = () => {
    const {
        roles, rolSeleccionado, seleccionar, grupos, tienePermiso, bloqueado, esMiRol,
        cargando, cargandoPermisosDelRol, error, errorAccion, procesando, alternar, crearRol,
    } = useRolesPermisos();

    const [formAbierto, setFormAbierto] = useState(false);
    const [nombre, setNombre] = useState('');
    const [descripcion, setDescripcion] = useState('');

    const guardar = () => {
        if (!nombre.trim()) return;
        crearRol(nombre, descripcion, () => {
            setFormAbierto(false);
            setNombre('');
            setDescripcion('');
        });
    };

    return (
        <DashboardLayout>
            <div className="max-w-7xl mx-auto p-4 sm:p-6">
                <PageHeader
                    title="Roles y Permisos"
                    subtitle="Gestión granular de accesos"
                    action={
                        <Btn size="sm" onClick={() => setFormAbierto(true)}>
                            <Plus size={14} />Nuevo rol
                        </Btn>
                    }
                />

                {(error || errorAccion) && (
                    <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error || errorAccion}
                    </div>
                )}

                {cargando ? (
                    <p className="py-16 text-center text-sm text-muted-foreground">Cargando...</p>
                ) : roles.length === 0 ? (
                    <EmptyState icon={Shield} title="Sin roles" description="Todavía no hay roles registrados." />
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                        <div className="space-y-2">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                                Roles
                            </p>
                            {roles.map((rol) => (
                                <button
                                    key={rol.id}
                                    type="button"
                                    onClick={() => seleccionar(rol.id)}
                                    className={
                                        'w-full flex items-center justify-between gap-3 p-3 rounded-xl border text-left transition-all ' +
                                        (rolSeleccionado?.id === rol.id
                                            ? (ESTILO_ROL[rol.nombre] ?? ROL_OTRO).activo
                                            : 'bg-card border-border hover:bg-muted')
                                    }
                                >
                                    {(() => {
                                        const { icono: Icono, tono } = ESTILO_ROL[rol.nombre] ?? ROL_OTRO;
                                        return <span className={`shrink-0 rounded-lg p-2 ${tono}`}><Icono size={16} /></span>;
                                    })()}
                                    <span className="min-w-0 flex-1 text-foreground">
                                        <span className="block text-sm font-semibold truncate">{rol.nombre}</span>
                                        {rol.esSistema && (
                                            <span className="block text-xs text-muted-foreground">Sistema</span>
                                        )}
                                    </span>
                                    <span
                                        className={
                                            'w-2 h-2 rounded-full shrink-0 ' +
                                            (rol.estado === 'activo' ? 'bg-emerald-500' : 'bg-muted-foreground')
                                        }
                                    />
                                </button>
                            ))}
                        </div>

                        <div className="lg:col-span-3">
                            <Card>
                                <div className="flex items-start justify-between mb-4 gap-2 flex-wrap">
                                    <div>
                                        <h3 className="font-semibold text-foreground">{rolSeleccionado?.nombre}</h3>
                                        {rolSeleccionado?.descripcion && (
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                {rolSeleccionado.descripcion}
                                            </p>
                                        )}
                                    </div>
                                    {esMiRol && (
                                        <span className="text-xs text-[#E65100] font-medium">Es tu rol</span>
                                    )}
                                </div>

                                {rolSeleccionado?.esSistema && (
                                    <div className="mb-4 p-3 bg-[#FFF3E0] border border-amber-200 rounded-xl flex items-start gap-2">
                                        <Lock size={14} className="text-[#F16C07] shrink-0 mt-0.5" />
                                        <p className="text-xs text-[#E65100]">
                                            Es un rol del sistema. Puedes cambiarlo, pero el cambio afecta a todos los
                                            usuarios que lo tengan.
                                        </p>
                                    </div>
                                )}

                                {cargandoPermisosDelRol ? (
                                    <p className="py-8 text-center text-sm text-muted-foreground">
                                        Cargando permisos...
                                    </p>
                                ) : grupos.length === 0 ? (
                                    <p className="py-8 text-center text-sm text-muted-foreground">
                                        No hay permisos registrados en la base de datos.
                                    </p>
                                ) : (
                                    <div className="space-y-5">
                                        {grupos.map((grupo) => (
                                            <div key={grupo.modulo}>
                                                <p className="flex items-center gap-2 text-xs font-semibold text-foreground uppercase tracking-wide mb-2">
                                                    {(() => {
                                                        const { icono: Icono, tono } = modulo(grupo.modulo);
                                                        return <span className={`rounded-md p-1 ${tono}`}><Icono size={13} /></span>;
                                                    })()}
                                                    {grupo.modulo}
                                                    <span className="font-normal normal-case text-muted-foreground">
                                                        · {grupo.permisos.filter((p) => tienePermiso(p)).length} de {grupo.permisos.length}
                                                    </span>
                                                </p>
                                                <div className="space-y-1">
                                                    {grupo.permisos.map((permiso) => {
                                                        const tiene = tienePermiso(permiso);
                                                        const motivo = bloqueado(permiso);
                                                        return (
                                                            <button
                                                                key={permiso.id}
                                                                type="button"
                                                                disabled={procesando || motivo !== null}
                                                                title={motivo ?? undefined}
                                                                onClick={() => alternar(permiso)}
                                                                className={
                                                                    'w-full flex items-center gap-3 p-2.5 rounded-lg text-left transition-colors ' +
                                                                    (motivo !== null
                                                                        ? 'opacity-60 cursor-not-allowed bg-muted/40'
                                                                        : 'hover:bg-muted/60')
                                                                }
                                                            >
                                                                <span
                                                                    className={
                                                                        'w-6 h-6 rounded-md flex items-center justify-center shrink-0 transition-all ' +
                                                                        (tiene
                                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                                                                            : 'bg-muted text-muted-foreground border border-border')
                                                                    }
                                                                >
                                                                    {tiene ? <Check size={12} /> : <Minus size={12} />}
                                                                </span>
                                                                <span className="min-w-0">
                                                                    <span className="block text-sm font-medium font-mono text-foreground">
                                                                        {permiso.nombre}
                                                                    </span>
                                                                    {permiso.descripcion && (
                                                                        <span className="block text-xs text-muted-foreground">
                                                                            {permiso.descripcion}
                                                                        </span>
                                                                    )}
                                                                </span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="mt-4 p-3 bg-muted/50 border border-border rounded-xl flex items-start gap-2">
                                    <Info size={14} className="text-muted-foreground shrink-0 mt-0.5" />
                                    <p className="text-xs text-muted-foreground">
                                        Cada cambio se guarda al instante. Los usuarios con este rol lo notan cuando
                                        vuelven a iniciar sesión, porque los permisos se resuelven al entrar.
                                    </p>
                                </div>
                            </Card>
                        </div>
                    </div>
                )}

                <Modal open={formAbierto} onClose={() => setFormAbierto(false)} title="Nuevo rol">
                    <div className="space-y-3">
                        <Input label="Nombre" value={nombre} onChange={setNombre} required placeholder="Ej: Coordinador" />
                        <Input label="Descripción" value={descripcion} onChange={setDescripcion} placeholder="Para qué sirve este rol" />
                        <p className="text-xs text-muted-foreground">
                            El rol nace sin permisos. Se los asignas después desde esta misma pantalla.
                        </p>
                        <div className="flex gap-3 pt-1">
                            <Btn disabled={procesando || !nombre.trim()} onClick={guardar} className="flex-1 justify-center">
                                {procesando ? 'Guardando...' : 'Crear rol'}
                            </Btn>
                            <Btn variant="outline" onClick={() => setFormAbierto(false)} className="flex-1 justify-center">
                                Cancelar
                            </Btn>
                        </div>
                    </div>
                </Modal>
            </div>
        </DashboardLayout>
    );
};

export default RolesPermisos;
