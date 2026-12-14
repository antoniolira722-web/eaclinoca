import React, { useState } from 'react';
import { Sparkles, X, Send, Bot, User, Loader2, Copy, Check, HelpCircle, Wrench } from 'lucide-react';
import { useClinic } from '../context/ClinicContext';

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
  const [customPrompt, setCustomPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const selectedPatient = state.pacientes.find(p => p.id === selectedPatientId);

  const handleGenerate = async (overridePrompt?: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    setAiResponse(null);

    const promptToSend = overridePrompt !== undefined ? overridePrompt : customPrompt;

    try {
      const res = await fetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          patientName: selectedPatient?.nome || '',
          queixa: selectedPatient?.queixa || '',
          contextData: selectedPatient || {},
          prompt: promptToSend
        })
      });

      const json = await res.json();
      if (!res.ok || !json.sucesso) {
        throw new Error(json.erro || 'Erro ao consultar assistente Lira');
      }

      setAiResponse(json.resultado);
    } catch (err: any) {
      setErrorMsg(err.message || 'Falha na comunicação com o servidor de IA');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (aiResponse) {
      navigator.clipboard.writeText(aiResponse);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/70 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-3xl bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-inner">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black tracking-tight">
                Assistente Lira (IA, Manual & Suporte)
              </h2>
              <p className="text-xs text-emerald-100 opacity-90">
                Suporte clínico, manual do usuário do sistema e diagnóstico de erros
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1 text-stone-800 dark:text-stone-100">
          
          {/* Controls Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                Modo da Assistente Lira:
              </label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as any)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-medium"
              >
                <option value="geral">Consulta Geral / Dúvida Clínica</option>
                <option value="manual">Manual do Sistema & Suporte Técnico</option>
                <option value="relatorio">Esboço de Laudo / Relatório</option>
                <option value="sessao">Planejamento de Sessão & Atividades</option>
                <option value="plano">Sugestão de Plano de Intervenção (PEI)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                Vincular Paciente (Opcional):
              </label>
              <select
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-medium truncate"
              >
                <option value="">-- Nenhum paciente selecionado --</option>
                {state.pacientes.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.nome} {p.categoria ? `(${p.categoria})` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Selected Patient Preview Card if any */}
          {selectedPatient && mode !== 'manual' && (
            <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs space-y-1">
              <p className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                <span>{selectedPatient.nome}</span>
                <span className="text-[10px] font-normal opacity-75">• Nasc: {selectedPatient.nasc}</span>
              </p>
              <p className="text-stone-600 dark:text-stone-300 line-clamp-2">
                <strong className="text-stone-700 dark:text-stone-200">Queixa:</strong> {selectedPatient.queixa}
              </p>
            </div>
          )}

          {/* Quick Preset Buttons */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
              Ações Rápidas:
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setMode('manual');
                  handleGenerate('Como faço para cadastrar um paciente, adicionar documentos/anexos e emitir laudos no sistema Ninho?');
                }}
                className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-emerald-100 dark:bg-stone-800 dark:hover:bg-emerald-950/50 border border-stone-200 dark:border-stone-700 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <HelpCircle className="w-3.5 h-3.5 text-emerald-600" /> Manual: Como cadastrar e emitir laudos
              </button>
              <button
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setMode('manual');
                  handleGenerate('Como corrigir o erro ER_ACCESS_DENIED_ERROR ou falha de conexão com o banco de dados MariaDB na Hostinger?');
                }}
                className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-emerald-100 dark:bg-stone-800 dark:hover:bg-emerald-950/50 border border-stone-200 dark:border-stone-700 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Wrench className="w-3.5 h-3.5 text-amber-600" /> Suporte: Corrigir erro de conexão MariaDB
              </button>
              <button
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setMode('relatorio');
                  handleGenerate('Elabore uma estrutura completa de laudo psicopedagógico clínico incluindo análise cognitiva, pedagógica, hipótese diagnóstica e orientações para escola e família.');
                }}
                className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-emerald-100 dark:bg-stone-800 dark:hover:bg-emerald-950/50 border border-stone-200 dark:border-stone-700 text-xs font-semibold transition-all cursor-pointer"
              >
                📝 Estruturar Laudo Clínico
              </button>
            </div>
          </div>

          {/* Custom Prompt Input */}
          <div>
            <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
              Pergunte à Lira sobre o sistema ou caso clínico:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !isLoading && customPrompt.trim()) handleGenerate(); }}
                placeholder="Ex: Como configurar os níveis de acesso ou resolver erro na Hostinger?"
                className="flex-1 px-3.5 py-2.5 text-xs rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              />
              <button
                type="button"
                disabled={isLoading || !customPrompt.trim()}
                onClick={() => handleGenerate()}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span className="hidden sm:inline">Perguntar</span>
              </button>
            </div>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 text-rose-700 dark:text-rose-300 text-xs">
              {errorMsg}
            </div>
          )}

          {/* AI Response Area */}
          {aiResponse && (
            <div className="mt-4 p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-stone-700">
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <Bot className="w-4 h-4" /> Resposta da Lira (IA):
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-[11px] font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-100 flex items-center gap-1 cursor-pointer transition-all"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copiado!' : 'Copiar texto'}</span>
                </button>
              </div>

              <div className="text-xs text-stone-800 dark:text-stone-200 whitespace-pre-line leading-relaxed font-sans max-h-72 overflow-y-auto p-1">
                {aiResponse}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-stone-50 dark:bg-stone-800/80 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between flex-shrink-0 text-xs">
          <span className="text-stone-500 text-[11px]">
            Lira AI • Powered by Google Gemini SDK (`gemini-4-hydrogen`)
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-stone-200 dark:bg-stone-700 hover:bg-stone-300 font-semibold text-stone-800 dark:text-stone-200 transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
