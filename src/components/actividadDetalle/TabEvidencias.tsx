import { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, Trash2, Upload, X } from 'lucide-react';
import { useActividadEvidencias } from '../../hooks/Actividades/useActividadEvidencias';
import { Btn, EmptyState, Input, Modal, Cargando } from '../ui/AgroUI';
import type { ActividadEvidencia } from '../../types/actividadDetalle';

// Lo mismo que acepta el backend: JPG, PNG o WEBP de máximo 10 MB
const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'];
const TAMANO_MAXIMO = 10 * 1024 * 1024;

/** Devuelve el problema de la foto, o null si se puede subir. */
const problemaFoto = (foto: File): string | null => {
    if (!TIPOS_FOTO.includes(foto.type)) return 'La foto debe ser JPG, PNG o WEBP.';
    if (foto.size > TAMANO_MAXIMO) return 'La foto pesa más de 10 MB.';
    return null;
};

/** Vista previa de un archivo local; se libera al cambiarlo o cerrar. */
function useVistaPrevia(foto: File | null) {
    const [url, setUrl] = useState<string | null>(null);
    useEffect(() => {
        if (!foto) { setUrl(null); return; }
        const enlace = URL.createObjectURL(foto);
        setUrl(enlace);
        return () => URL.revokeObjectURL(enlace);
    }, [foto]);
    return url;
}

/**
 * Elegir una foto del equipo (o tomarla con la cámara en el celular).
 * Sin foto: un recuadro punteado para hacer clic o arrastrar.
 * Con foto: la vista previa con botones para cambiarla o quitarla.
 */
function SelectorFoto({ foto, onChange, onError }: {
    foto: File | null;
    onChange: (foto: File | null) => void;
    onError: (mensaje: string | null) => void;
}) {
    const entrada = useRef<HTMLInputElement>(null);
    const [encima, setEncima] = useState(false);
    const vista = useVistaPrevia(foto);

    const elegir = (archivo: File | undefined) => {
        if (!archivo) return;
        const problema = problemaFoto(archivo);
        onError(problema);
        if (!problema) onChange(archivo);
    };

    return (
        <div>
            <input
                ref={entrada}
                type="file"
                accept={TIPOS_FOTO.join(',')}
                className="hidden"
                onChange={(e) => { elegir(e.target.files?.[0]); e.target.value = ''; }}
            />
            {vista ? (
                <div className="relative overflow-hidden rounded-xl border border-border">
                    <img src={vista} alt="Vista previa de la foto" className="max-h-56 w-full object-cover" />
                    <div className="flex items-center justify-between gap-2 border-t border-border bg-card px-3 py-2">
                        <p className="min-w-0 truncate text-xs text-muted-foreground">{foto?.name}</p>
                        <div className="flex shrink-0 gap-1">
                            <button
                                type="button"
                                onClick={() => entrada.current?.click()}
                                className="rounded-lg px-2 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
                            >
                                Cambiar
                            </button>
                            <button
                                type="button"
                                onClick={() => onChange(null)}
                                aria-label="Quitar foto"
                                className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => entrada.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); setEncima(true); }}
                    onDragLeave={() => setEncima(false)}
                    onDrop={(e) => { e.preventDefault(); setEncima(false); elegir(e.dataTransfer.files?.[0]); }}
                    className={`flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
                        encima ? 'border-primary bg-primary/5' : 'border-border bg-muted/50 hover:border-primary/50 hover:bg-primary/5'
                    }`}
                >
                    <span className="rounded-full bg-primary/10 p-2.5 text-primary"><Camera size={20} /></span>
                    <span className="text-sm font-semibold text-foreground">Elegir foto</span>
                    <span className="text-xs text-muted-foreground">Haz clic o arrastra una imagen · JPG, PNG o WEBP hasta 10 MB</span>
                </button>
            )}
        </div>
    );
}

/** editable: si se muestran los botones de agregar, editar y quitar (depende del permiso). */
export function TabEvidencias({ actividadId, editable = true }: { actividadId: number | undefined; editable?: boolean }) {
    const {
        evidencias, loading, error,
        registrar, registrando, errorRegistrar,
        agregarImagen, agregandoImagen, errorAgregarImagen,
        eliminar, eliminando,
    } = useActividadEvidencias(actividadId);

    const [subiendo, setSubiendo] = useState(false);
    const [descripcion, setDescripcion] = useState('');
    const [foto, setFoto] = useState<File | null>(null);
    const [validacion, setValidacion] = useState<string | null>(null);

    // La evidencia abierta en grande y la foto que se le suma
    const [abierta, setAbierta] = useState<ActividadEvidencia | null>(null);
    const [fotoNueva, setFotoNueva] = useState<File | null>(null);
    const [errorFotoNueva, setErrorFotoNueva] = useState<string | null>(null);

    // Al sumar una foto, la evidencia abierta se refresca con la lista nueva
    useEffect(() => {
        if (!abierta) return;
        const actual = evidencias.find((e) => e.id === abierta.id);
        if (actual && actual !== abierta) setAbierta(actual);
    }, [evidencias, abierta]);

    const cerrarSubida = () => {
        setSubiendo(false);
        setDescripcion('');
        setFoto(null);
        setValidacion(null);
    };

    const guardar = (e: React.FormEvent) => {
        e.preventDefault();
        if (!descripcion.trim() && !foto) {
            setValidacion('Agrega una descripción o una foto.');
            return;
        }
        setValidacion(null);
        registrar(
            {
                descripcion: descripcion.trim() || undefined,
                foto: foto ?? undefined,
            },
            { onSuccess: cerrarSubida },
        );
    };

    const cerrarDetalle = () => { setAbierta(null); setFotoNueva(null); setErrorFotoNueva(null); };

    const sumarImagen = () => {
        if (!abierta || !fotoNueva) return;
        agregarImagen(abierta.id, fotoNueva);
        setFotoNueva(null);
    };

    const borrar = (id: number) => {
        eliminar(id);
        cerrarDetalle();
    };

    return (
        <div className="space-y-4">
            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
            )}

            {loading ? (
                <Cargando texto="Cargando evidencias…" />
            ) : evidencias.length === 0 ? (
                <EmptyState
                    icon={Camera}
                    title="Sin evidencias"
                    description="Sube una foto o una nota de lo que hiciste en esta actividad."
                />
            ) : (
                <div className="grid grid-cols-2 gap-3">
                    {evidencias.map((e) => (
                        <div
                            key={e.id}
                            onClick={() => setAbierta(e)}
                            className="cursor-pointer overflow-hidden rounded-xl border border-border transition hover:shadow-sm"
                        >
                            {e.imagenes.length > 0 ? (
                                <img src={e.imagenes[0]} alt="" className="h-24 w-full object-cover" />
                            ) : (
                                <div className="flex h-24 items-center justify-center bg-muted">
                                    <Camera size={28} className="text-muted-foreground" />
                                </div>
                            )}
                            <div className="p-2">
                                <p className="text-xs font-medium text-foreground">
                                    {e.descripcion || 'Sin descripción'}
                                </p>
                                {e.imagenes.length > 1 && (
                                    <p className="text-[10px] text-muted-foreground">
                                        {e.imagenes.length} imágenes
                                    </p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {editable && (
                <Btn
                    variant="outline"
                    onClick={() => setSubiendo(true)}
                    disabled={!actividadId}
                >
                    <Upload size={14} />Subir evidencia
                </Btn>
            )}

            <Modal open={subiendo} onClose={cerrarSubida} title="Subir evidencia">
                <form onSubmit={guardar} className="space-y-3">
                    {(validacion || errorRegistrar) && (
                        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                            {validacion ?? errorRegistrar}
                        </div>
                    )}

                    <Input
                        label="Descripción"
                        value={descripcion} onChange={setDescripcion}
                        placeholder="Qué se hizo, dónde, con qué"
                    />
                    <div className="flex flex-col gap-1">
                        <span className="text-sm font-semibold text-foreground">Foto</span>
                        <SelectorFoto foto={foto} onChange={setFoto} onError={setValidacion} />
                    </div>

                    <div className="flex gap-3 pt-1">
                        <Btn type="submit" disabled={registrando} className="flex-1 justify-center">
                            {registrando ? (foto ? 'Subiendo foto…' : 'Guardando…') : 'Guardar'}
                        </Btn>
                        <Btn variant="outline" onClick={cerrarSubida}>Cancelar</Btn>
                    </div>
                </form>
            </Modal>

            <Modal
                open={abierta !== null}
                onClose={cerrarDetalle}
                title={abierta?.descripcion || 'Evidencia'}
            >
                {abierta && (
                    <div className="space-y-3">
                        {abierta.imagenes.length === 0 ? (
                            <div className="flex h-48 items-center justify-center rounded-xl bg-muted">
                                <Camera size={40} className="text-muted-foreground" />
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {abierta.imagenes.map((img) => (
                                    <img key={img} src={img} alt="" className="w-full rounded-xl object-cover" />
                                ))}
                            </div>
                        )}

                        {editable && (
                            <div className="space-y-2">
                                <span className="text-sm font-semibold text-foreground">Agregar otra foto</span>
                                {(errorFotoNueva || errorAgregarImagen) && (
                                    <p className="text-xs text-red-600">{errorFotoNueva ?? errorAgregarImagen}</p>
                                )}
                                <SelectorFoto foto={fotoNueva} onChange={setFotoNueva} onError={setErrorFotoNueva} />
                                {fotoNueva && (
                                    <Btn onClick={sumarImagen} disabled={agregandoImagen} className="w-full justify-center">
                                        <ImagePlus size={14} />{agregandoImagen ? 'Subiendo…' : 'Agregar foto'}
                                    </Btn>
                                )}
                            </div>
                        )}

                        {editable && (
                            <div className="flex justify-end border-t border-border pt-3">
                                <Btn variant="danger" onClick={() => borrar(abierta.id)} disabled={eliminando}>
                                    <Trash2 size={14} />Eliminar evidencia
                                </Btn>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
}
