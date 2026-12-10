import { useState, type ReactNode } from 'react';
import Sidebar from './Sidebar';
import SidebarAdmin from './SidebarAdmin';
import Header from './Header';
import ChatBotFlotante from '../Chatbot/ChatBotFlotante';
import { useNotificacionesContext } from '../../context/NotificacionesContext';
import { useEsAdmin } from '../../hooks/admin/useDatosAdmin';
import { useMenuCompacto } from '../../hooks/useMenuCompacto';

interface DashboardLayoutProps {
  children: ReactNode;
  mostrarChatFlotante?: boolean;
}

export default function DashboardLayout({
  children,
  mostrarChatFlotante = true,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { sinLeer } = useNotificacionesContext();
  // El administrador tiene su propio menu
  const { esAdmin } = useEsAdmin();
  const Menu = esAdmin ? SidebarAdmin : Sidebar;
  const { compacto } = useMenuCompacto();

  return (
    <div className="min-h-screen bg-[#F9FAF7] flex">
      <Menu isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className={`flex-1 min-w-0 ml-0 md:ml-20 ${compacto ? 'lg:ml-20' : 'lg:ml-64'} flex flex-col min-h-screen transition-[margin] duration-200`}>
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          unreadNotifications={sinLeer}
        />

        <main className="entrada-pagina flex-1 pt-16 pb-24 sm:pb-8">{children}</main>
        {mostrarChatFlotante && <ChatBotFlotante />}
      </div>
    </div>
  );
}