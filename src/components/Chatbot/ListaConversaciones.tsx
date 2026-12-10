import { useEffect, useState } from 'react';
import { Plus, MessageCircle, Sparkles, Trash2 } from 'lucide-react';
import { tiempoRelativo } from '../../utils/tiempoRelativo';
import { listarConversaciones, eliminarConversacion } from '../../services/iaService';
import type { ConversacionIA } from '../../services/iaService';

interface ListaConversacionesProps {
  usuarioId: number;
  conversacionActivaId: number | null;
  onSeleccionar: (id: number | null) => void;
  onNuevaConversacion: () => void;
  refrescarSenal: number;
}

export function ListaConversaciones({
  usuarioId,
  conversacionActivaId,
  onSeleccionar,
  onNuevaConversacion,
  refrescarSenal,
}: ListaConversacionesProps) {
  const [conversaciones, setConversaciones] = useState<ConversacionIA[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError(null);

    listarConversaciones(usuarioId)
      .then((data) => {
        if (activo) setConversaciones(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error('Error cargando conversaciones:', err);
        if (activo) {
          setConversaciones([]);
          setError('No se pudieron cargar las conversaciones.');
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [usuarioId, refrescarSenal]);

  async function handleEliminar(e: React.MouseEvent, id: number) {
    e.stopPropagation();
    try {
      await eliminarConversacion(id);
      setConversaciones((prev) => prev.filter((c) => c.id !== id));
      if (conversacionActivaId === id) onSeleccionar(null);
    } catch (err) {
      console.error('Error eliminando conversación:', err);
      setError('No se pudo eliminar la conversación.');
    }
  }

  return (
    <div className="w-full h-full flex flex-col">
      <div className="p-3">
        <button
          onClick={onNuevaConversacion}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-emerald-200 bg-emerald-50 text-emerald-700 font-semibold text-sm rounded-xl hover:bg-emerald-100 transition-colors"
        >
          <Plus size={16} />
          Nueva conversación
        </button>
      </div>
      <div className="border-t border-border" />

      <div className="flex-1 overflow-y-auto">
        {cargando && (
          <p className="text-xs text-muted-foreground text-center py-4">Cargando conversaciones...</p>
        )}
        {error && <p className="text-xs text-red-600 text-center py-4">{error}</p>}
        {!cargando && !error && conversaciones.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-4">Aún no tienes conversaciones.</p>
        )}
        {Array.isArray(conversaciones) &&
          conversaciones.map((c) => (
            <button
              key={c.id}
              onClick={() => onSeleccionar(c.id)}
              className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors border-b border-border last:border-b-0 group"
            >
              {/* Las que ya tienen tema van en verde; las que siguen vacias, en gris */}
              {(() => {
                const vacia = !c.titulo || c.titulo === 'Nueva conversación';
                return (
                  <>
                    <span className={`shrink-0 rounded-lg p-1.5 ${vacia ? 'bg-muted text-muted-foreground' : 'bg-emerald-50 text-emerald-700'}`}>
                      {vacia ? <MessageCircle size={15} /> : <Sparkles size={15} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-sm ${vacia ? 'text-muted-foreground italic' : 'text-foreground'}`}>
                        {vacia ? 'Conversación sin mensajes' : c.titulo}
                      </span>
                      <span className="block text-[11px] text-muted-foreground">
                        {tiempoRelativo(c.actualizadoEn || c.creadoEn)}
                      </span>
                    </span>
                  </>
                );
              })()}
              {/* Borrar no está en el diseño: se deja oculto hasta pasar el mouse */}
              <span
                role="button"
                onClick={(e) => handleEliminar(e, c.id)}
                className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-600 transition-opacity"
                aria-label="Eliminar conversación"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
      </div>
    </div>
  );
}
