import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { InicioUsuario } from './useAuth';
import { usuarioApi } from '../api/usuarios/usuarios';
import { urlArchivo } from '../utils/urlArchivo';

/** La foto de perfil del usuario en sesión (URL lista para <img>), o null si no tiene. */
export function useAvatar(): string | null {
    const { user } = InicioUsuario();
    const consulta = useQuery({
        queryKey: ['mi-avatar', user?.id],
        queryFn: async () => ((await usuarioApi.obtenerPorId(user!.id!)).data?.avatarUrl ?? null) as string | null,
        enabled: !!user?.id,
        staleTime: 5 * 60_000,
    });
    // Al cambiarla en Editar perfil se actualiza al instante, sin recargar
    const [reciente, setReciente] = useState<string | null | undefined>(undefined);
    useEffect(() => {
        const escuchar = (e: Event) => setReciente((e as CustomEvent<string | null>).detail);
        window.addEventListener('agrosoft-avatar', escuchar);
        return () => window.removeEventListener('agrosoft-avatar', escuchar);
    }, []);
    return urlArchivo(reciente !== undefined ? reciente : consulta.data);
}
