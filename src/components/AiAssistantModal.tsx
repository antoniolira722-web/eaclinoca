import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Bot, User, Loader2, Copy, Check, HelpCircle, Wrench } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

interface AiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'geral' | 'relatorio' | 'sessao' | 'plano' | 'manual';
  initialPatientId?: string;
}

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'geral',
  initialPatientId
}) => {
  const { state } = useClinic();
  const [mode, setMode] = useState<'geral' | 'relatorio' | 'sessao' | 'plano' | 'manual'>(initialMode);
  const [selectedPatientId, setSelectedPatientId] = useState<string>(initialPatientId || '');
  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Olá! Sou a Lira, sua assistente de IA especialista no sistema Ninho, em psicopedagogia clínica e suporte técnico. Como posso te ajudar hoje?',
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const selectedPatient = state.pacientes.find(p => p.id === selectedPatientId);

  const handleSend = async (overrideText?: string) => {
    const textToSend = overrideText !== undefined ? overrideText : inputPrompt;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (overrideText === undefined) {
      setInputPrompt('');
    }
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          patientName: selectedPatient?.nome || '',
          queixa: selectedPatient?.queixa || '',
          contextData: selectedPatient || {},
          prompt: userMsg.text
        })
      });

      const json = await res.json();
      if (!res.ok || !json.sucesso) {
        throw new Error(json.erro || 'Erro ao consultar assistente Lira');
      }

      const aiMsg: Message = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: json.resultado || 'Sem resposta da IA.',
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      const errorMsg: Message = {
        id: `err_${Date.now()}`,
        sender: 'ai',
        text: `Erro: ${err.message || 'Falha na comunicação com o servidor de IA.'}`,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[450px] bg-white dark:bg-stone-900 border-l border-[#EFE7DC] dark:border-stone-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
      
      {/* Chat Header */}
      <div className="p-4 bg-gradient-to-r from-[#5B826E] to-[#183B2B] text-white flex items-center justify-between flex-shrink-0 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-inner">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-black tracking-tight flex items-center gap-1.5">
              <span>Lira IA</span>
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-400/30 text-[10px] font-bold text-emerald-100">Online</span>
            </h2>
            <p className="text-[11px] text-[#BED5C3] font-medium opacity-95">
              Manual, suporte técnico & assistente clínico
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          title="Fechar chat"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Context Controls bar */}
      <div className="p-3 bg-[#FAF5EE] dark:bg-stone-800/80 border-b border-[#EFE7DC] dark:border-stone-800 flex flex-col gap-2 flex-shrink-0 text-xs">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] font-bold text-stone-600 dark:text-stone-400 mb-0.5">
              Modo:
            </label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as any)}
              className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-white dark:bg-stone-900 border border-[#E5DAC8] dark:border-stone-700 font-medium text-stone-800 dark:text-stone-200"
            >
              <option value="geral">Consulta Geral</option>
              <option value="manual">Manual & Suporte Técnico</option>
              <option value="relatorio">Esboço de Laudo</option>
              <option value="sessao">Planejamento de Sessão</option>
              <option value="plano">Sugestão de PEI</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-stone-600 dark:text-stone-400 mb-0.5">
              Paciente Vinculado:
            </label>
            <select
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-white dark:bg-stone-900 border border-[#E5DAC8] dark:border-stone-700 font-medium text-stone-800 dark:text-stone-200 truncate"
            >
              <option value="">-- Nenhum --</option>
              {state.pacientes.map(p => (
                <option key={p.id} value={p.id}>{p.nome}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => handleSend('Como cadastrar um paciente e emitir laudos no sistema Ninho?')}
            className="px-2.5 py-1 rounded-lg bg-white dark:bg-stone-900 border border-[#E5DAC8] dark:border-stone-700 text-[11px] font-medium text-stone-700 dark:text-stone-300 whitespace-nowrap hover:bg-[#BED5C3]/30 hover:text-[#183B2B] transition-all cursor-pointer"
          >
            Manual do Sistema
          </button>
          <button
            type="button"
            onClick={() => handleSend('Como resolver erro de conexão ER_ACCESS_DENIED_ERROR com o MariaDB na Hostinger?')}
            className="px-2.5 py-1 rounded-lg bg-white dark:bg-stone-900 border border-[#E5DAC8] dark:border-stone-700 text-[11px] font-medium text-stone-700 dark:text-stone-300 whitespace-nowrap hover:bg-[#BED5C3]/30 hover:text-[#183B2B] transition-all cursor-pointer"
          >
            Erro MariaDB
          </button>
          <button
            type="button"
            onClick={() => handleSend('Sugira atividades multissensoriais para consciência fonológica.')}
            className="px-2.5 py-1 rounded-lg bg-white dark:bg-stone-900 border border-[#E5DAC8] dark:border-stone-700 text-[11px] font-medium text-stone-700 dark:text-stone-300 whitespace-nowrap hover:bg-[#BED5C3]/30 hover:text-[#183B2B] transition-all cursor-pointer"
          >
            Atividades
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-[#FAF5EE]/60 dark:bg-stone-950/50">
        {messages.map((m) => {
          const isAi = m.sender === 'ai';
          return (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 ${isAi ? 'justify-start' : 'justify-end'}`}
            >
              {isAi && (
                <div className="w-7 h-7 rounded-full bg-[#5B826E] text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-sm mt-0.5">
                  <Bot className="w-3.5 h-3.5" />
                </div>
              )}

              <div
                className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed shadow-sm relative group ${
                  isAi
                    ? 'bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-100 border border-[#E5DAC8] dark:border-stone-800 rounded-tl-sm'
                    : 'bg-[#5B826E] text-white rounded-tr-sm'
                }`}
              >
                <div className="whitespace-pre-line font-sans">
                  {m.text}
                </div>

                <div className={`mt-1.5 flex items-center justify-between text-[9px] opacity-75 ${isAi ? 'text-stone-400' : 'text-[#BED5C3]'}`}>
                  <span>{m.timestamp}</span>
                  {isAi && (
                    <button
                      type="button"
                      onClick={() => handleCopy(m.id, m.text)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 hover:underline ml-3"
                    >
                      {copiedId === m.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedId === m.id ? 'Copiado' : 'Copiar'}</span>
                    </button>
                  )}
                </div>
              </div>

              {!isAi && (
                <div className="w-7 h-7 rounded-full bg-[#C07A60] text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-sm mt-0.5">
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-[#5B826E] text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-sm">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="p-3 rounded-2xl bg-white dark:bg-stone-900 border border-[#E5DAC8] dark:border-stone-800 text-xs text-stone-500 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#5B826E]" />
              <span>Lira está pensando...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input Bar */}
      <div className="p-3 bg-white dark:bg-stone-900 border-t border-[#EFE7DC] dark:border-stone-800 flex items-center gap-2 flex-shrink-0">
        <input
          type="text"
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !isLoading) handleSend(); }}
          placeholder="Digite sua dúvida ou pedido para a Lira..."
          className="flex-1 px-3.5 py-2.5 text-xs rounded-xl bg-stone-50 dark:bg-stone-800 border border-[#E5DAC8] dark:border-stone-700 font-medium focus:outline-none focus:ring-2 focus:ring-[#5B826E]/30 focus:border-[#5B826E] text-stone-900 dark:text-stone-100"
        />
        <button
          type="button"
          disabled={isLoading || !inputPrompt.trim()}
          onClick={() => handleSend()}
          className="p-2.5 rounded-xl bg-[#5B826E] hover:bg-[#4a6b5a] text-white shadow-md flex items-center justify-center transition-all cursor-pointer disabled:opacity-50 flex-shrink-0"
          title="Enviar mensagem"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>

    </div>
  );
};
