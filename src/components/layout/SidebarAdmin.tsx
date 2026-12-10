import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Sprout, Package, Radio, BarChart3, Bell, User, Settings, X, ChevronDown, LogOut, Bot, Leaf, GraduationCap, UserCheck, Users, Shield } from "lucide-react";
import { IconoDron } from '../drones/IconoDron';
import { useSolicitudesPendientes } from "../../hooks/admin/useDatosAdmin";
import logoAgrosoft from "../../assets/img/logo-agrosoft.png";
import { cerrarSesion } from "../../hooks/useAuth";
import { useMenuCompacto } from "../../hooks/useMenuCompacto";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useGloboMenu } from "./GloboMenu";
import { CerrarSesionModal } from "../ui/CerrarSesionModal";

interface SubItem {
    label: string;
    path: string;
}
interface MenuItem {
    icon: React.ElementType;
    label: string;
    path: string;
    children?: SubItem[];
    contador?: number;
    /** Si empieza un grupo, el título pequeño que va encima */
    seccion?: string;
}
interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

const adminItems: MenuItem[] = [
    { icon: LayoutDashboard, label: 'Dashboard Admin', path: '/inicio', seccion: 'Gestión' },
    { icon: UserCheck, label: 'Solicitudes de acceso', path: '/solicitudes' },
    { icon: Users, label: 'Gestión de Usuarios', path: '/usuarios' },
    { icon: Shield, label: 'Roles y Permisos', path: '/roles' },
    { icon: GraduationCap, label: 'Programas SENA', path: '/programas' },
    { icon: Sprout, label: 'Unidades Productivas', path: '/unidades-productivas', seccion: 'Producción' },
    { icon: Leaf, label: 'Cultivos', path: '/cultivos' },
    { icon: Package, label: 'Inventario', path: '/inventario' },
    { icon: Radio, label: 'Sensores IoT', path: '/sensores-iot', seccion: 'Monitoreo' },
    { icon: IconoDron, label: 'Drones', path: '/drones' },
    { icon: BarChart3, label: 'Reportes', path: '/reportes', seccion: 'Consulta' },
    { icon: Bot, label: 'Consultas', path: '/agrobot' },
    { icon: Settings, label: 'Config. Sistema', path: '/ajustes', seccion: 'Sistema' },
];

function useItemsMenu(): MenuItem[] {
    const solicitudes = useSolicitudesPendientes();
    const total = solicitudes.data?.length ?? 0;
    return adminItems.map((item) => (item.path === '/solicitudes' ? { ...item, contador: total } : item));
}

const Contador = ({ valor, compacto = false }: { valor?: number; compacto?: boolean }) =>
    valor ? (
        <span className={compacto
            ? 'absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#F16C07] text-white text-[10px] font-bold flex items-center justify-center'
            : 'ml-auto min-w-5 h-5 px-1.5 rounded-full bg-[#F16C07] text-white text-[11px] font-bold flex items-center justify-center'}
        >
            {valor > 99 ? '99+' : valor}
        </span>
    ) : null;

const main2Items: MenuItem[] = [
    { icon: Bell, label: 'Notificaciones', path: '/notificaciones' },
    { icon: User, label: 'Perfil', path: '/perfil' },
    { icon: Settings, label: 'Configuración', path: '/configuracion' },
];

const linkBase = "flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors";
const linkActive = "bg-[#E8F0EA] text-[#2d7a3e]";
const linkIdle = "text-gray-800 hover:bg-gray-50 hover:text-gray-900";

export default function SidebarAdmin({ isOpen, onClose }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [modalCerrarSesion, setModalCerrarSesion] = useState(false);
  const { compacto, alternar } = useMenuCompacto();
  const globo = useGloboMenu();
  const items = useItemsMenu();

  async function confirmarCerrarSesion() {
    await cerrarSesion();
    setModalCerrarSesion(false);
    onClose();
    navigate('/login', { replace: true });
  }

  return (
    <>
      <aside className={`hidden ${compacto ? '' : 'lg:flex'} w-64 bg-white h-screen fixed left-0 top-0 border-r border-gray-200 flex-col z-30`}>
        {/* Flecha en el borde para ocultar el menú */}
        <button
          type="button"
          onClick={alternar}
          title="Ocultar menú"
          aria-label="Ocultar menú"
          className="flex absolute -right-3 top-[52px] z-40 h-6 w-6 items-center justify-center rounded-full border border-sidebar-border bg-card text-muted-foreground shadow-md transition-colors hover:border-primary/40 hover:bg-primary hover:text-white"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="h-16 px-4 flex items-center justify-between border-b border-sidebar-border shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
              <img src={logoAgrosoft} alt="AgroSoft" className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900 text-lg leading-tight">AgroSoft</h1>
              <span className="text-xs text-gray-500 uppercase tracking-wider">SENA</span>
            </div>
          </div>
        </div>
        <SidebarContent onCerrarSesion={() => setModalCerrarSesion(true)} />
      </aside>

      <aside className={`hidden md:flex ${compacto ? '' : 'lg:hidden'} w-20 bg-white h-screen fixed left-0 top-0 border-r border-gray-200 flex-col items-center pb-4 z-30`}>
        {/* Flecha en el borde para mostrar el menú */}
        <button
          type="button"
          onClick={alternar}
          title="Mostrar menú"
          aria-label="Mostrar menú"
          className="hidden lg:flex absolute -right-3 top-[52px] z-40 h-6 w-6 items-center justify-center rounded-full border border-sidebar-border bg-card text-muted-foreground shadow-md transition-colors hover:border-primary/40 hover:bg-primary hover:text-white"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <div className="h-16 w-full flex items-center justify-center border-b border-sidebar-border mb-3 shrink-0">
          <div className="w-10 h-10 rounded-lg overflow-hidden">
            <img src={logoAgrosoft} alt="AgroSoft" className="w-full h-full object-cover" />
          </div>
        </div>

        <nav className="flex flex-col items-center gap-2 w-full px-2 flex-1 min-h-0 overflow-y-auto barra-delgada">
          {items.map((item) => {
            const target = item.children ? item.children[0].path : item.path;
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.label}
                to={target}
                {...globo.props(item.label)}
                className={`relative w-10 h-10 rounded-xl shrink-0 flex items-center justify-center transition-colors ${isActive ? 'bg-[#E8F0EA] text-[#2d7a3e]' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
              >
                <item.icon className="w-5 h-5" />
                <Contador valor={item.contador} compacto />
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-col items-center gap-2 w-full px-2 pt-2 mt-2 border-t border-gray-200 shrink-0">
          {main2Items.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.label}
                to={item.path}
                {...globo.props(item.label)}
                className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center transition-colors ${isActive ? 'bg-[#E8F0EA] text-[#2d7a3e]' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
              >
                <item.icon className="w-5 h-5" />
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setModalCerrarSesion(true)}
            {...globo.props('Cerrar sesión')}
            className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </aside>

      {isOpen && (
        <>
          <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />

          <aside className="fixed left-0 top-0 h-screen w-64 bg-white z-50 shadow-2xl flex flex-col">
            <div className="h-16 px-4 flex items-center justify-between border-b border-sidebar-border shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                  <img src={logoAgrosoft} alt="AgroSoft" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h1 className="font-bold text-gray-900 text-lg leading-tight">AgroSoft</h1>
                  <span className="text-xs text-gray-500 uppercase tracking-wider">SENA</span>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors"
                aria-label="Cerrar menú"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <SidebarContent
              onNavigate={onClose}
              onCerrarSesion={() => setModalCerrarSesion(true)}
            />
          </aside>
        </>
      )}

      {globo.elemento}

      <CerrarSesionModal
        abierto={modalCerrarSesion}
        onCancelar={() => setModalCerrarSesion(false)}
        onConfirmar={confirmarCerrarSesion}
      />
    </>
  );
}

function SidebarContent({
  onNavigate,
  onCerrarSesion,
}: {
  onNavigate?: () => void;
  onCerrarSesion: () => void;
}) {
  const location = useLocation();
  const mainItems = useItemsMenu();
  const [abierto, setAbierto] = useState<string | null>(() => {
    const actual = mainItems.find(
      (i) => i.children && location.pathname.startsWith(i.path)
    );
    return actual ? actual.label : null;
  });

  useEffect(() => {
    const actual = mainItems.find(
      (i) => i.children && location.pathname.startsWith(i.path)
    );
    if (actual) {
      setAbierto(actual.label);
    }
  }, [location.pathname]);

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <nav className="flex-1 min-h-0 overflow-y-auto barra-delgada py-2">
        {mainItems.map((item) => {
          const titulo = item.seccion && (
            <p className="px-4 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/45">
              {item.seccion}
            </p>
          );
          if (item.children) {
            const estaAbierto = abierto === item.label;
            const grupoActivo = location.pathname.startsWith(item.path);
            return (
              <div key={item.label}>
                <button
                  type="button"
                  onClick={() => setAbierto(estaAbierto ? null : item.label)}
                  className={`${linkBase} w-full justify-between cursor-pointer ${grupoActivo ? linkActive : linkIdle}`}
                >
                  <span className="flex items-center gap-3">
                    <item.icon className="w-5 h-5 shrink-0" />
                    {item.label}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${estaAbierto ? 'rotate-180' : ''}`}
                  />
                </button>

                {estaAbierto && (
                  <div className="ml-9 border-l border-gray-100">
                    {item.children.map((sub) => {
                      const subActivo = location.pathname === sub.path;
                      return (
                        <Link
                          key={sub.path}
                          to={sub.path}
                          onClick={onNavigate}
                          className={`block px-4 py-2 text-sm transition-colors ${subActivo ? 'bg-[#E8F0EA] text-[#2d7a3e] font-medium' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
                        >
                          {sub.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          const isActive = location.pathname.startsWith(item.path);
          return (
            <div key={item.label}>
              {titulo}
              <Link
                to={item.path}
                onClick={onNavigate}
                className={`${linkBase} ${isActive ? linkActive : linkIdle}`}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                {item.label}
                <Contador valor={item.contador} />
              </Link>
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 py-2 border-t border-gray-100">
        {main2Items.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.label}
              to={item.path}
              onClick={onNavigate}
              className={`${linkBase} ${isActive ? linkActive : linkIdle}`}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {item.label}
            </Link>
          );
        })}

        <div className="pt-2 mt-2 border-t border-gray-100">
          <button
            type="button"
            onClick={onCerrarSesion}
            className={`${linkBase} w-full text-red-600 hover:bg-red-50 cursor-pointer`}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  );
}
