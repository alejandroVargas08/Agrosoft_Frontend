import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { urlArchivo } from '../utils/urlArchivo';
import { usePerfil } from '../hooks/usePerfil';
import { InicioUsuario } from '../hooks/useAuth';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Btn, Card, Input, PageHeader } from '../components/ui/AgroUI';
import { mensajeError } from '../api/errores/errores';

function inicial(nombre?: string) {
    return nombre?.trim()?.charAt(0)?.toUpperCase() || 'U';
}

// Separa un nombre completo cuando el apellido viene vacío
function separarNombreCompleto(nombreCompleto: string, apellidoExistente?: string) {
    if (apellidoExistente && apellidoExistente.trim().length > 0) {
        return { nombre: nombreCompleto.trim(), apellido: apellidoExistente.trim() };
    }

    const partes = nombreCompleto.trim().split(/\s+/);
    if (partes.length <= 1) return { nombre: partes[0] || '', apellido: '' };
    if (partes.length === 2) return { nombre: partes[0], apellido: partes[1] };
    // Con 3 o más palabras: "Manuel Vargas Noriega" → "Manuel" + "Vargas Noriega"
    return {
        nombre: partes.slice(0, -2).join(' ') || partes[0],
        apellido: partes.slice(-2).join(' '),
    };
}

export default function EditarPerfil() {
    const navigate = useNavigate();
    const { user } = InicioUsuario();
    const { perfil, cargando, actualizarPerfil, cambiarFoto } = usePerfil();
    const selectorFoto = useRef<HTMLInputElement>(null);
    const [subiendoFoto, setSubiendoFoto] = useState(false);
    const foto = urlArchivo(perfil?.avatarUrl);

    // JPG, PNG o WEBP de máximo 5 MB, lo mismo que valida el backend
    async function elegirFoto(e: React.ChangeEvent<HTMLInputElement>) {
        const archivo = e.target.files?.[0];
        e.target.value = '';
        if (!archivo) return;
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type)) {
            toast.error('La foto debe ser JPG, PNG o WEBP');
            return;
        }
        if (archivo.size > 5 * 1024 * 1024) {
            toast.error('La foto pesa más de 5 MB');
            return;
        }
        setSubiendoFoto(true);
        try {
            await cambiarFoto(archivo);
            toast.success('Foto de perfil actualizada');
        } catch (err) {
            toast.error(mensajeError(err, 'No se pudo subir la foto'));
        } finally {
            setSubiendoFoto(false);
        }
    }

    async function quitarFoto() {
        setSubiendoFoto(true);
        try {
            await cambiarFoto(null);
            toast.success('Foto de perfil eliminada');
        } catch (err) {
            toast.error(mensajeError(err, 'No se pudo quitar la foto'));
        } finally {
            setSubiendoFoto(false);
        }
    }

    const sesionNombre = user?.nombre || user?.nombres || user?.name || '';

    const [nombre, setNombre] = useState('');
    const [apellido, setApellido] = useState('');
    const [telefono, setTelefono] = useState('');
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const volver = () => navigate('/perfil');

    useEffect(() => {
        const fuente = perfil?.nombre ? perfil.nombre : sesionNombre;
        const { nombre: n, apellido: a } = separarNombreCompleto(fuente, perfil?.apellido || '');
        setNombre(n);
        setApellido(a);
        if (perfil?.telefono) setTelefono(perfil.telefono);
    }, [perfil, sesionNombre]);

    async function handleGuardar(e: React.FormEvent) {
        e.preventDefault();
        setGuardando(true);
        setError(null);
        try {
            await actualizarPerfil({ nombre, apellido, telefono });
            volver();
        } catch (err: unknown) {
            setError(mensajeError(err, 'No se pudo guardar los cambios. Intenta de nuevo.'));
        } finally {
            setGuardando(false);
        }
    }

    return (
        <DashboardLayout>
            <div className="max-w-lg mx-auto p-4 sm:p-6">
                <PageHeader title="Editar Perfil" onBack={volver} />

                {cargando ? (
                    <p className="text-sm text-muted-foreground">Cargando tu perfil...</p>
                ) : (
                    <Card>
                        <div className="text-center mb-6">
                            <button
                                type="button"
                                onClick={() => selectorFoto.current?.click()}
                                disabled={subiendoFoto}
                                title="Cambiar foto"
                                className="group relative w-24 h-24 rounded-full mx-auto mb-3 overflow-hidden border-2 border-primary/20 bg-primary/10 flex items-center justify-center text-3xl font-bold text-primary"
                            >
                                {foto ? <img src={foto} alt="Foto de perfil" className="w-full h-full object-cover" /> : inicial(nombre || sesionNombre)}
                                <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 transition-opacity group-hover:opacity-100">
                                    <Camera size={20} />
                                </span>
                            </button>
                            <input ref={selectorFoto} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={elegirFoto} />
                            <div className="flex justify-center gap-2">
                                <Btn variant="outline" size="sm" onClick={() => selectorFoto.current?.click()} disabled={subiendoFoto}>
                                    <Camera size={14} />{subiendoFoto ? 'Subiendo...' : foto ? 'Cambiar foto' : 'Subir foto'}
                                </Btn>
                                {foto && (
                                    <Btn variant="outline" size="sm" onClick={quitarFoto} disabled={subiendoFoto} className="!border-red-200 !bg-red-50 !text-red-600 hover:!bg-red-100">
                                        <Trash2 size={14} />Quitar
                                    </Btn>
                                )}
                            </div>
                            <p className="mt-2 text-xs text-muted-foreground">JPG, PNG o WEBP de máximo 5 MB</p>
                        </div>

                        <form className="space-y-4" onSubmit={handleGuardar}>
                            <Input label="Nombre" value={nombre} onChange={setNombre} required placeholder="Ingresa tu nombre" />
                            <Input label="Apellido" value={apellido} onChange={setApellido} required placeholder="Ingresa tu apellido" />
                            <Input label="Teléfono" value={telefono} onChange={setTelefono} type="tel" placeholder="Ingresa tu teléfono" />

                            {error && (
                                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>
                            )}

                            <div className="flex gap-3 pt-2">
                                <Btn type="submit" disabled={guardando} className="flex-1 justify-center">
                                    {guardando ? 'Guardando...' : 'Guardar cambios'}
                                </Btn>
                                <Btn variant="outline" onClick={volver}>Cancelar</Btn>
                            </div>
                        </form>
                    </Card>
                )}
            </div>
        </DashboardLayout>
    );
}
