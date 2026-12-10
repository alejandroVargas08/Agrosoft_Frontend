import { InicioUsuario } from '../../hooks/useAuth';
import { usePermisos } from '../../hooks/permisos/usePermisos';
import { useAvatar } from '../../hooks/useAvatar';

/** El avatar del usuario en sesión: su foto o sus iniciales con el color del rol. */
export function AvatarSesion({ className = 'w-8 h-8 text-xs', redondo = true }: { className?: string; redondo?: boolean }) {
    const { user } = InicioUsuario();
    const { puede } = usePermisos();
    const foto = useAvatar();

    const nombre = `${user?.nombre || user?.nombres || user?.name || 'Usuario'} ${user?.apellido || user?.apellidos || ''}`.trim();
    const partes = nombre.split(/\s+/);
    const iniciales = ((partes[0]?.charAt(0) ?? '') + (partes.length > 1 ? partes[partes.length - 1].charAt(0) : '')).toUpperCase() || 'U';

    const tono = puede('usuarios.gestionar') ? 'bg-violet-50 border-violet-200 text-violet-700'
        : puede('actividades.asignar') ? 'bg-sky-50 border-sky-200 text-sky-700'
        : 'bg-emerald-50 border-emerald-200 text-emerald-700';

    return (
        <div className={`${redondo ? 'rounded-full' : 'rounded-xl'} border shrink-0 overflow-hidden flex items-center justify-center font-bold ${tono} ${className}`}>
            {foto ? <img src={foto} alt="" className="w-full h-full object-cover" /> : iniciales}
        </div>
    );
}
