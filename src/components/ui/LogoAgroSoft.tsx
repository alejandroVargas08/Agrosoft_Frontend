import emblema from '../../assets/img/logo-agrosoft-emblema.png';

/**
 * Logo de AgroSoft (el que eligió el grupo): la A con el brote, el dron y los
 * surcos. El emblema es una imagen con fondo transparente y el cuadro verde
 * se pinta aquí, así toma el verde del sitio y se aviva en modo nocturno.
 */
export function LogoAgroSoft({ className = 'w-10 h-10' }: { className?: string }) {
    return (
        <div role="img" aria-label="AgroSoft" className={`relative shrink-0 overflow-hidden rounded-[23%] bg-[#2d7a3e] dark:bg-[#3f9d55] ${className}`}>
            <img src={emblema} alt="" className="absolute inset-[14%] h-[72%] w-[72%] object-contain" draggable={false} />
        </div>
    );
}
