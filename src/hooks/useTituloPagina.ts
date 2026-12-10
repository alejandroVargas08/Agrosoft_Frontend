import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Nombre de cada sección para la pestaña del navegador: "Inventario · AgroSoft". */
const TITULOS: [string, string][] = [
    ['/login', 'Iniciar sesión'],
    ['/register', 'Registro'],
    ['/recuperar', 'Recuperar contraseña'],
    ['/inicio', 'Inicio'],
    ['/editar-perfil', 'Editar perfil'],
    ['/perfil', 'Mi perfil'],
    ['/configuracion', 'Configuración'],
    ['/ayuda', 'Centro de ayuda'],
    ['/privacidad', 'Privacidad'],
    ['/ajustes', 'Configuración del sistema'],
    ['/agrobot', 'AgroBot'],
    ['/actividades', 'Actividades'],
    ['/incidencias', 'Incidencias'],
    ['/tratamientos', 'Tratamientos'],
    ['/reportes', 'Reportes'],
    ['/ventas', 'Ventas'],
    ['/alertas', 'Alertas'],
    ['/wiki-epa', 'Wiki EPA'],
    ['/solicitudes', 'Solicitudes de acceso'],
    ['/mis-fichas', 'Mis fichas'],
    ['/fichas', 'Fichas'],
    ['/aprendices', 'Aprendiz'],
    ['/administracion', 'Administración'],
    ['/programas', 'Programas SENA'],
    ['/usuarios', 'Gestión de usuarios'],
    ['/roles', 'Roles y permisos'],
    ['/por-revisar', 'Por revisar'],
    ['/mis-tareas', 'Mis tareas'],
    ['/mis-novedades', 'Mis novedades'],
    ['/novedades', 'Novedades'],
    ['/cultivos', 'Cultivos'],
    ['/historial', 'Historial'],
    ['/unidades-productivas', 'Unidades productivas'],
    ['/territorio', 'Lotes y sublotes'],
    ['/inventario', 'Inventario'],
    ['/sensores-iot', 'Sensores IoT'],
    ['/drones', 'Drones'],
    ['/notificaciones', 'Notificaciones'],
];

export function useTituloPagina() {
    const { pathname } = useLocation();
    useEffect(() => {
        const encontrado = TITULOS.find(([ruta]) => pathname === ruta || pathname.startsWith(ruta + '/'));
        document.title = encontrado ? `${encontrado[1]} · AgroSoft` : 'AgroSoft';
    }, [pathname]);
}
