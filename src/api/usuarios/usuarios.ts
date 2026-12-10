import { api } from "../axios";

/** Lo que pidió el usuario al registrarse, si pidió un rol que requiere aprobación. */
export interface SolicitudRegistro {
    rolSolicitado: 'Instructor' | 'Administrador';
    cargo: string | null;
    motivo: string | null;
    fichasACargo: number[];
    solicitadoEn: string;
    resueltoEn: string | null;
    motivoRechazo: string | null;
}

/** Espejo de UsuarioPublico en el backend. Ojo: el campo es `correo`, no `email`. */
export interface Usuario {
    id: number;
    nombre: string;
    apellido: string;
    identificacion: string;
    correo: string;
    telefono: string;
    rolId: number;
    programaFormacionId: number | null;
    idFicha: string | null;
    estado: string;
    solicitud: SolicitudRegistro | null;
    ultimoIngreso: string | null;
    creadoEn: string;
}

export type TipoUsuarioRegistro = 'aprendiz' | 'instructor' | 'administrador';

/** El registro: `email` y `password` aquí sí, porque así los recibe el DTO. */
export interface CrearUsuario {
    nombre: string;
    apellido: string;
    identificacion: string;
    telefono: string;
    email: string;
    password: string;
    idFicha?: string;
    programaFormacionId?: number;
    tipoUsuario?: TipoUsuarioRegistro;
    codigoInstructor?: string;
    codigoInvitacion?: string;
    fichasACargo?: string[];
    cargo?: string;
    motivoSolicitud?: string;
}

export interface UsuarioRegistrado extends Usuario {
    requiereAprobacion: boolean;
}

export interface ActualizarUsuario {
    nombre?: string;
    apellido?: string;
    correo?: string;
    telefono?: string;
    estado?: string;
    /** Verificación en dos pasos al iniciar sesión. */
    dosPasosActivo?: boolean;
}

/** Lo que devuelve restablecer la contraseña. Si no se manda una, el backend
 *  genera una temporal y la devuelve aquí: es la única vez que se ve. */
export interface ContrasenaRestablecida {
    usuarioId: number;
    contrasenaTemporal: string | null;
}

/** El alta que hace el administrador: elige el rol y el usuario queda activo. */
export interface CrearUsuarioAdmin {
    nombre: string;
    apellido: string;
    correo: string;
    identificacion: string;
    telefono?: string;
    rolId: number;
    programaFormacionId?: number;
}

/** La contraseña viene una sola vez, porque no se manda correo. */
export interface UsuarioCreadoPorAdmin {
    usuario: Usuario;
    contrasenaTemporal: string;
}

export const usuarioApi = {
    listar: () => api.get<Usuario[]>('/usuarios'),
    // Solo el propio usuario o un administrador
    // Ojo: este endpoint NO devuelve un Usuario, sino el perfil con el
    // programa de formacion y el nombre del rol resueltos. Lo tipa usePerfil.
    obtenerPorId: (id: number) => api.get(`/usuarios/${id}`),
    // Foto de perfil propia: multipart con el campo "foto"; devuelven el perfil actualizado
    subirFoto: (archivo: File) => {
        const datos = new FormData();
        datos.append('foto', archivo);
        return api.post('/usuarios/mi-perfil/foto', datos);
    },
    quitarFoto: () => api.delete('/usuarios/mi-perfil/foto'),
    crear: (data: CrearUsuario) => api.post<UsuarioRegistrado>('/usuarios', data),
    actualizar: (id: number, data: ActualizarUsuario) => api.patch<Usuario>(`/usuarios/${id}`, data),
    eliminar: (id: number) => api.delete(`/usuarios/${id}`),

    // Estos exigen usuarios.gestionar
    cambiarRol: (id: number, rolId: number) => api.patch<Usuario>(`/usuarios/${id}/rol`, { rolId }),
    cambiarPrograma: (id: number, programaFormacionId: number | null) =>
        api.patch<Usuario>(`/usuarios/${id}/programa`, { programaFormacionId }),
    crearComoAdmin: (data: CrearUsuarioAdmin) =>
        api.post<UsuarioCreadoPorAdmin>('/usuarios/admin', data),
    restablecerContrasena: (id: number, nuevaContrasena?: string) =>
        api.patch<ContrasenaRestablecida>(
            `/usuarios/${id}/contrasena`,
            nuevaContrasena ? { nuevaContrasena } : {},
        ),
};
