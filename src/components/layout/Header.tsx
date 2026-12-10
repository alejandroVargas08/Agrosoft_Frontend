import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, Bell, Menu, Moon, Sun } from 'lucide-react';
import { useTema } from '../../hooks/useTema';
import { useAvatar } from '../../hooks/useAvatar';
import { useMenuCompacto } from '../../hooks/useMenuCompacto';
import { InicioUsuario } from '../../hooks/useAuth';
import { usePermisos } from '../../hooks/permisos/usePermisos';
import { misFichasApi } from '../../api/instructor';
import { Select } from '../ui/AgroUI';

interface HeaderProps {
    onMenuClick: () => void;
    unreadNotifications: number;
}

const GESTIONAR_USUARIOS = 'usuarios.gestionar';
const ASIGNAR_ACTIVIDADES = 'actividades.asignar';
const EJECUTAR_ACTIVIDADES = 'actividades.ejecutar';

export default function Header({ onMenuClick, unreadNotifications }: HeaderProps) {
    const { user } = InicioUsuario();
    const { puede } = usePermisos();
    const navigate = useNavigate();
    const { oscuro, alternar } = useTema();
    const foto = useAvatar();
    const { compacto } = useMenuCompacto();
    // Si estamos dentro de una ficha (/mis-fichas/12), el selector la muestra elegida
    const fichaActual = useLocation().pathname.match(/^\/mis-fichas\/(\d+)/)?.[1] ?? '';

    const displayName = user?.nombre || user?.nombres || user?.name || 'Usuario';
    const apellido = user?.apellido || user?.apellidos || '';
    // "ItsJuan Valencia" -> "IV", igual que en Perfil y Usuarios
    const partes = `${displayName} ${apellido}`.trim().split(/\s+/);
    const initial = ((partes[0]?.charAt(0) ?? '') + (partes.length > 1 ? partes[partes.length - 1].charAt(0) : '')).toUpperCase() || 'U';

    const esAdmin = puede(GESTIONAR_USUARIOS);
    const esInstructor = puede(ASIGNAR_ACTIVIDADES);
    const esAprendiz = puede(EJECUTAR_ACTIVIDADES);
    const rol = esAdmin ? 'Administrador' : esInstructor ? 'Instructor' : esAprendiz ? 'Aprendiz' : 'Usuario';
    const tonoAvatar = esAdmin ? 'bg-violet-50 border-violet-200 text-violet-700'
        : esInstructor ? 'bg-sky-50 border-sky-200 text-sky-700'
        : 'bg-emerald-50 border-emerald-200 text-emerald-700';

    // Comparte caché con la pantalla Mis Fichas: no es una consulta extra
    const fichasQuery = useQuery({
        queryKey: ['mis-fichas'],
        queryFn: async () => (await misFichasApi.listar()).data,
        enabled: esInstructor,
        staleTime: 1000 * 60 * 5,
    });
    const fichas = fichasQuery.data ?? [];

    return (
        <header className={`fixed top-0 right-0 left-0 z-20 flex h-16 items-center justify-between border-b border-border bg-card px-4 md:left-20 ${compacto ? 'lg:left-20' : 'lg:left-64'} lg:px-8 transition-[left] duration-200`}>
            <button
                type="button"
                onClick={onMenuClick}
                className="cursor-pointer rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
                aria-label="Abrir menú de navegación"
            >
                <Menu className="h-5 w-5" />
            </button>

            <div className="hidden lg:block" />

            <div className="flex items-center gap-2 sm:gap-4">
                {/* El aprendiz reporta desde donde esté, sin ir primero a Mis Novedades */}
                {esAprendiz && !esInstructor && (
                    <button
                        type="button"
                        onClick={() => navigate('/mis-novedades?reportar=1')}
                        className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#FFF3E0] px-3 py-1.5 text-sm font-semibold text-[#F16C07] transition-colors hover:bg-[#FFE0B2]"
                    >
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span className="hidden sm:inline">Reportar novedad</span>
                    </button>
                )}

                {/* Salto rápido a una ficha, solo si tiene más de una */}
                {esInstructor && fichas.length > 1 && (
                    // El mismo desplegable redondeado del resto del sitio, no el del navegador
                    <Select
                        value={fichaActual}
                        onChange={(v) => navigate(v ? '/mis-fichas/' + v : '/mis-fichas')}
                        options={[
                            { value: '', label: 'Todas mis fichas' },
                            ...fichas.map((f) => ({ value: String(f.id), label: 'Ficha ' + f.ficha })),
                        ]}
                        className="hidden w-48 text-sm sm:flex"
                    />
                )}

                <button
                    type="button"
                    onClick={alternar}
                    title={oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo nocturno'}
                    aria-label={oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo nocturno'}
                    className={`rounded-lg p-2 transition-colors ${oscuro ? 'text-[#E6B800] hover:bg-[#FFFAD1]' : 'text-violet-600 hover:bg-violet-50'}`}
                >
                    {oscuro ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </button>

                <Link
                    to="/notificaciones"
                    className="relative cursor-pointer rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted"
                    aria-label={`Notificaciones${unreadNotifications > 0 ? `, ${unreadNotifications} sin leer` : ''}`}
                >
                    <Bell className="h-5 w-5" />
                    {unreadNotifications > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white">
                            {unreadNotifications > 99 ? '99+' : unreadNotifications}
                        </span>
                    )}
                </Link>

                <Link
                    to="/perfil"
                    className="group flex cursor-pointer items-center gap-3 rounded-lg border-l border-border p-1.5 pl-3 transition-colors hover:bg-muted sm:pl-4"
                >
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold overflow-hidden ${tonoAvatar}`}>
                        {foto ? <img src={foto} alt="" className="h-full w-full object-cover" /> : initial}
                    </div>
                    <div className="hidden text-left sm:block">
                        <p className="max-w-[150px] truncate text-sm font-semibold text-foreground lg:max-w-[200px]">
                            {displayName}
                        </p>
                        <p className="text-xs text-muted-foreground">{rol}</p>
                    </div>
                </Link>
            </div>
        </header>
    );
}
