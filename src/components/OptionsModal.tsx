import React, { useState, useEffect } from 'react';
import { X, Volume2, VolumeX, Music, Settings, Save, Sparkles } from 'lucide-react';
import { sound } from '../utils/audio';

interface OptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OptionsModal: React.FC<OptionsModalProps> = ({ isOpen, onClose }) => {
  const [masterVolume, setMasterVolume] = useState(1);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [ambienceEnabled, setAmbienceEnabled] = useState(true);
  const [animationsEnabled, setAnimationsEnabled] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setMasterVolume(sound.masterVolume);
      setSfxEnabled(sound.soundEffectsEnabled);
      setAmbienceEnabled(sound.ambienceEnabled);
      const isAnimationsDisabled = document.body.classList.contains('disable-animations');
      setAnimationsEnabled(!isAnimationsDisabled);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setMasterVolume(val);
    sound.setMasterVolume(val);
  };

  const toggleSfx = () => {
    const val = !sfxEnabled;
    setSfxEnabled(val);
    sound.soundEffectsEnabled = val;
    if (val) sound.playButtonClick();
  };

  const toggleAmbience = () => {
    const val = !ambienceEnabled;
    setAmbienceEnabled(val);
    if (val) {
      sound.ambienceEnabled = true;
      sound.startAmbience('fantasy', 'neutral');
    } else {
      sound.ambienceEnabled = false;
      sound.stopAmbience();
    }
    sound.playButtonClick();
  };

  const toggleAnimations = () => {
    const val = !animationsEnabled;
    setAnimationsEnabled(val);
    if (val) {
      document.body.classList.remove('disable-animations');
    } else {
      document.body.classList.add('disable-animations');
    }
    sound.playButtonClick();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-stone-900 border border-stone-800 rounded-xl p-6 shadow-2xl relative">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-stone-400" />
            <h2 className="text-xl font-bold text-stone-100 font-serif">Opções</h2>
          </div>
          <button onClick={() => { sound.playButtonClick(); onClose(); }} className="text-stone-500 hover:text-stone-300 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          
          {/* Audio Settings */}
          <div className="space-y-4 bg-stone-950/50 p-4 rounded-lg border border-stone-800">
            <h3 className="text-sm font-bold text-stone-300 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-amber-500" />
              Configurações de Áudio
            </h3>
            
            {/* Master Volume */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-stone-400 font-bold">
                <span>Volume Principal</span>
                <span>{Math.round(masterVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={masterVolume}
                onChange={handleVolumeChange}
                className="w-full accent-amber-500"
              />
            </div>

            <div className="pt-4 flex flex-col gap-3">
              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-2 text-sm text-stone-300 font-bold group-hover:text-stone-100 transition-colors">
                  <Music className="w-4 h-4 text-emerald-500" />
                  Música / Ambientes
                </div>
                <div className={`w-12 h-6 rounded-full transition-colors relative ${ambienceEnabled ? 'bg-emerald-600' : 'bg-stone-700'}`} onClick={toggleAmbience}>
                  <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${ambienceEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
                </div>
              </label>

              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-2 text-sm text-stone-300 font-bold group-hover:text-stone-100 transition-colors">
                  {sfxEnabled ? <Volume2 className="w-4 h-4 text-blue-500" /> : <VolumeX className="w-4 h-4 text-stone-500" />}
                  Efeitos Sonoros (SFX)
                </div>
                <div className={`w-12 h-6 rounded-full transition-colors relative ${sfxEnabled ? 'bg-blue-600' : 'bg-stone-700'}`} onClick={toggleSfx}>
                  <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${sfxEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
                </div>
              </label>
            </div>
          </div>

          {/* Visual Settings */}
          <div className="space-y-4 bg-stone-950/50 p-4 rounded-lg border border-stone-800">
            <h3 className="text-sm font-bold text-stone-300 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              Configurações Visuais
            </h3>
            
            <div className="flex flex-col gap-3">
              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-2 text-sm text-stone-300 font-bold group-hover:text-stone-100 transition-colors">
                  Efeitos de Tela / Animações
                </div>
                <div className={`w-12 h-6 rounded-full transition-colors relative ${animationsEnabled ? 'bg-purple-600' : 'bg-stone-700'}`} onClick={toggleAnimations}>
                  <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${animationsEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
                </div>
              </label>
            </div>
          </div>

          <button
            onClick={() => { sound.playButtonClick(); onClose(); }}
            className="w-full py-3 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-900 font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <Save className="w-4 h-4" />
            Salvar e Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
