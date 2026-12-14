/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import { ClinicProvider, useClinic } from './context/ClinicContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TabType } from './types';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { LoginScreen } from './components/LoginScreen';
import { DashboardView } from './components/DashboardView';
import { PacientesView } from './components/PacientesView';
import { AgendaView } from './components/AgendaView';
import { SessoesView } from './components/SessoesView';
import { PlanosView } from './components/PlanosView';
import { FinanceiroView } from './components/FinanceiroView';
import { LembretesNotificacoesView } from './components/LembretesNotificacoesView';
import { RelatoriosView } from './components/RelatoriosView';
import { NuvemConfigView } from './components/NuvemConfigView';
import { AiAssistantModal } from './components/AiAssistantModal';

const MainApp: React.FC = () => {
  const { isAuthenticated, currentUser, canAccessTab } = useAuth();
  const { syncState, dbError, recarregarDaNuvem } = useClinic();
  const [activeTab, setActiveTab] = useState<TabType>('painel');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [targetPatientId, setTargetPatientId] = useState<string | null>(null);
  const [showAiModal, setShowAiModal] = useState(false);

  // If user does not have permission to active tab, redirect to permitted tab
  useEffect(() => {
    if (currentUser && !canAccessTab(activeTab)) {
      const tabsOrder: TabType[] = ['painel', 'agenda', 'pacientes', 'sessoes', 'planos', 'lembretes', 'relatorio', 'financeiro', 'configuracoes'];
      const firstAllowed = tabsOrder.find(t => canAccessTab(t)) || 'agenda';
      setActiveTab(firstAllowed);
    }
  }, [currentUser, activeTab, canAccessTab]);

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  const handleOpenNewSession = (pacienteId?: string) => {
    if (pacienteId) setTargetPatientId(pacienteId);
    setActiveTab('sessoes');
  };

  const handleOpenNewAgenda = (pacienteId?: string) => {
    if (pacienteId) setTargetPatientId(pacienteId);
    setActiveTab('agenda');
  };

  const handleOpenFinanceiro = (pacienteId?: string) => {
    if (pacienteId) setTargetPatientId(pacienteId);
    setActiveTab('financeiro');
  };

  const handleOpenRelatorio = (pacienteId?: string) => {
    if (pacienteId) setTargetPatientId(pacienteId);
    setActiveTab('relatorio');
  };

  return (
    <div className="min-h-screen bg-[#FAF5EE] dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col font-sans transition-colors duration-200">
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        toggleSidebar={() => setIsSidebarOpen(prev => !prev)}
        isSidebarOpen={isSidebarOpen}
      />

      <div className="flex flex-1 w-full max-w-[1700px] mx-auto overflow-hidden">
        {/* Left Sidebar & Mobile Drawer */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setIsSidebarOpen(false);
          }}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Main Content Area */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 pb-24 md:pb-8 overflow-y-auto max-w-full">
          {syncState === 'offline' && (
            <div className="mb-4 p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="font-bold">
                  Sem conexão com o banco de dados MariaDB (Modo Offline)
                </p>
                <p className="text-[11px] opacity-90 mt-0.5">
                  {dbError || 'Os dados existentes não puderam ser carregados e novos cadastros não serão gravados permanentemente até o banco conectar.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => recarregarDaNuvem()}
                className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold whitespace-nowrap self-start sm:self-center cursor-pointer"
              >
                Tentar Reconectar
              </button>
            </div>
          )}

          {activeTab === 'painel' && canAccessTab('painel') && (
            <DashboardView
              setActiveTab={setActiveTab}
              onOpenNewSession={handleOpenNewSession}
              onOpenNewAgenda={handleOpenNewAgenda}
              onOpenRelatorio={handleOpenRelatorio}
            />
          )}

          {activeTab === 'pacientes' && canAccessTab('pacientes') && (
            <PacientesView
              setActiveTab={setActiveTab}
              onOpenNewSession={handleOpenNewSession}
              onOpenNewAgenda={handleOpenNewAgenda}
              onOpenFinanceiro={handleOpenFinanceiro}
              onOpenRelatorio={handleOpenRelatorio}
            />
          )}

          {activeTab === 'agenda' && canAccessTab('agenda') && (
            <AgendaView
              setActiveTab={setActiveTab}
              onOpenNewSessionWithPatient={handleOpenNewSession}
              initialPatientId={targetPatientId}
            />
          )}

          {activeTab === 'sessoes' && canAccessTab('sessoes') && (
            <SessoesView
              setActiveTab={setActiveTab}
              initialPatientId={targetPatientId}
            />
          )}

          {activeTab === 'planos' && canAccessTab('planos') && (
            <PlanosView
              setActiveTab={setActiveTab}
              initialPatientId={targetPatientId}
            />
          )}

          {activeTab === 'financeiro' && canAccessTab('financeiro') && (
            <FinanceiroView
              setActiveTab={setActiveTab}
              initialPatientId={targetPatientId}
            />
          )}

          {activeTab === 'lembretes' && canAccessTab('lembretes') && (
            <LembretesNotificacoesView
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'relatorio' && canAccessTab('relatorio') && (
            <RelatoriosView
              setActiveTab={setActiveTab}
              initialPatientId={targetPatientId}
            />
          )}

          {(activeTab === 'configuracoes' || (activeTab as any) === 'nuvem') && canAccessTab('configuracoes') && (
            <NuvemConfigView
              setActiveTab={setActiveTab}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (Fixed for all smartphones) */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setIsSidebarOpen(false);
        }}
        onOpenMenu={() => setIsSidebarOpen(true)}
      />

      {/* Floating Lira AI Button */}
      <div className="fixed bottom-20 md:bottom-6 right-6 z-40">
        <button
          onClick={() => setShowAiModal(true)}
          className="px-4 py-3 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-2xl shadow-emerald-950/40 flex items-center gap-2.5 transition-all transform hover:scale-105 cursor-pointer ring-4 ring-white/80 dark:ring-stone-900/85"
          title="Abrir Assistente Lira (IA, Manual & Suporte)"
        >
          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center animate-pulse">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span>Lira IA</span>
        </button>
      </div>

      <AiAssistantModal isOpen={showAiModal} onClose={() => setShowAiModal(false)} />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <ClinicProvider>
        <AuthProvider>
          <MainApp />
        </AuthProvider>
      </ClinicProvider>
    </ThemeProvider>
  );
}
