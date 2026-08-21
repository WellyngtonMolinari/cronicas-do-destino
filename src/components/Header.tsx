import React from 'react';
import { 
  BookOpen, 
  Save, 
  PlusCircle, 
  Shield, 
  Compass, 
  MapPin,
  Skull,
  Settings,
  LogOut
} from 'lucide-react';
import { sound } from '../utils/audio';
import { CampaignSetting } from '../types';

interface HeaderProps {
  setting: CampaignSetting;
  turnNumber: number;
  location: string;
  onOpenSaves: () => void;
  onNewGame: () => void;
  onOpenWorldPanel: () => void;
  onOpenInventory: () => void;
  onOpenBestiary: () => void;
  onOptions: () => void;
  onReturnToMenu: () => void;
  inventoryCount: number;
  activeQuestsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  setting,
  turnNumber,
  location,
  onOpenSaves,
  onNewGame,
  onOpenWorldPanel,
  onOpenInventory,
  onOpenBestiary,
  onOptions,
  onReturnToMenu,
  inventoryCount,
  activeQuestsCount
}) => {
  return (
    <header className="sticky top-0 z-30 w-full bg-stone-950/90 backdrop-blur-md border-b border-stone-800/80 px-4 py-2.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Left: App Logo & Setting Name */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-600 to-amber-900 flex items-center justify-center shadow-lg shadow-amber-950/50 border border-amber-500/30 shrink-0">
            <BookOpen className="w-5 h-5 text-amber-100" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold tracking-wide text-stone-100 uppercase truncate">
                {setting.title}
              </h1>
              <span className="hidden sm:inline-block text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-medium whitespace-nowrap">
                {setting.genre}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-stone-400">
              <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="truncate max-w-[120px] sm:max-w-xs">{location || 'Em jornada...'}</span>
              <span className="text-stone-600 shrink-0">•</span>
              <span className="text-amber-400 font-mono font-medium shrink-0">Turno {turnNumber}</span>
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
          
          <button
            onClick={() => { sound.playButtonClick(); onOpenWorldPanel(); }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-800 text-xs text-stone-300 transition-colors relative shrink-0"
            title="Diário de Missões & Facções"
          >
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Mundo</span>
            {activeQuestsCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-amber-600 text-white">
                {activeQuestsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => { sound.playInventoryOpen(); onOpenInventory(); }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-800 text-xs text-stone-300 transition-colors relative shrink-0"
            title="Inventário"
          >
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Inventário</span>
            <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-stone-800 text-stone-300 border border-stone-700">
              {inventoryCount}
            </span>
          </button>

          <button
            onClick={() => { sound.playButtonClick(); onOpenBestiary(); }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-800 text-xs text-stone-300 transition-colors relative shrink-0"
            title="Bestiário"
          >
            <Skull className="w-3.5 h-3.5 text-rose-500/80" />
            <span className="hidden md:inline text-rose-400">Bestiário</span>
          </button>

          <div className="w-px h-6 bg-stone-800 mx-1 shrink-0"></div>

          <button
            onClick={() => { sound.playButtonClick(); onOptions(); }}
            className="p-2 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 transition-colors shrink-0"
            title="Opções"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            onClick={() => { sound.playButtonClick(); onReturnToMenu(); }}
            className="p-2 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 transition-colors shrink-0"
            title="Voltar ao Menu Principal"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
          </button>

        </div>
      </div>
    </header>
  );
};
