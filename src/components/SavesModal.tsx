import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  Download, 
  Upload, 
  Trash2, 
  Play, 
  Clock, 
  MapPin, 
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import { GameSession } from '../types';
import { sound } from '../utils/audio';

interface SavesModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSession: GameSession | null;
  onLoadSession: (session: GameSession) => void;
  onSaveCurrentSession: (saveName: string) => void;
}

export const SavesModal: React.FC<SavesModalProps> = ({
  isOpen,
  onClose,
  currentSession,
  onLoadSession,
  onSaveCurrentSession
}) => {
  const [saves, setSaves] = useState<GameSession[]>([]);
  const [newSaveName, setNewSaveName] = useState('');

  const loadSavesFromStorage = () => {
    try {
      const stored = localStorage.getItem('rpg_chronicles_saves');
      if (stored) {
        setSaves(JSON.parse(stored));
      } else {
        setSaves([]);
      }
    } catch {
      setSaves([]);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadSavesFromStorage();
      if (currentSession) {
        setNewSaveName(`${currentSession.character.name} - ${currentSession.setting.title}`);
      }
    }
  }, [isOpen, currentSession]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSaveName.trim() || !currentSession) return;
    sound.playButtonClick();
    onSaveCurrentSession(newSaveName.trim());
    loadSavesFromStorage();
  };

  const handleDelete = (id: string) => {
    sound.playButtonClick();
    try {
      const updated = saves.filter((s) => s.id !== id);
      localStorage.setItem('rpg_chronicles_saves', JSON.stringify(updated));
      setSaves(updated);
    } catch {}
  };

  const handleExport = (session: GameSession) => {
    sound.playButtonClick();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(session, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `rpg_save_${session.character.name}_turn${session.turnHistory.length}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.character && parsed.turnHistory) {
          onLoadSession(parsed);
          sound.playLevelUp();
          onClose();
        }
      } catch (err) {
        alert('Arquivo de save inválido.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-2xl bg-stone-900 border border-stone-800 rounded-2xl p-5 sm:p-6 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Save className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-100">
                Campanhas e Sagas
              </h3>
              <p className="text-xs text-stone-400">
                O progresso da sua saga é <strong>salvo automaticamente</strong> a cada turno (Ironman). Você não pode retornar no tempo.
              </p>
            </div>
          </div>
          <button
            onClick={() => { sound.playButtonClick(); onClose(); }}
            className="p-1.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-400 hover:text-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        

        {/* Saved Slots List */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 block mb-2">
            Campanhas em Progresso ({saves.length})
          </span>

          {saves.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-stone-950 border border-stone-800 text-stone-500 text-xs italic">
              Nenhuma campanha em progresso encontrada no armazenamento local.
            </div>
          ) : (
            saves.map((save) => {
              const dateStr = new Date(save.updatedAt).toLocaleString('pt-BR');
              return (
                <div
                  key={save.id}
                  className="p-3.5 rounded-xl bg-stone-950/80 border border-stone-800 hover:border-stone-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-stone-100 truncate">
                        {save.name}
                      </h4>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 font-medium">
                        Nível {save.character.level} {save.character.archetype}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-stone-400">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-amber-500" />
                        <span className="truncate max-w-[150px]">{save.worldState?.location || 'Mundo'}</span>
                      </span>
                      <span>•</span>
                      <span>Turno {save.turnHistory?.length || 1}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-stone-500">
                        <Clock className="w-3 h-3" />
                        {dateStr}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => {
                        sound.playLevelUp();
                        onLoadSession(save);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-stone-950 font-bold text-xs flex items-center gap-1 transition-all"
                      title="Carregar esta aventura"
                    >
                      <Play className="w-3 h-3" />
                      <span>Carregar</span>
                    </button>

                    <button
                      onClick={() => handleExport(save)}
                      className="p-2 rounded-lg bg-stone-900 border border-stone-800 text-stone-300 hover:text-white transition-colors"
                      title="Exportar como arquivo JSON"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleDelete(save.id)}
                      className="p-2 rounded-lg bg-stone-900 border border-stone-800 text-rose-400 hover:bg-rose-950/40 hover:border-rose-800 transition-colors"
                      title="Excluir save"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Import */}
        <div className="pt-3 mt-3 border-t border-stone-800 flex items-center justify-between text-xs text-stone-400">
          <label className="cursor-pointer flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-950 hover:bg-stone-800 border border-stone-800 text-stone-300 transition-colors">
            <Upload className="w-3.5 h-3.5 text-amber-400" />
            <span>Importar Save JSON</span>
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          <span className="text-[11px]">Armazenamento seguro no navegador</span>
        </div>
      </div>
    </div>
  );
};
