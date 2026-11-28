import React, { useState } from 'react';
import { Compass, Sparkles } from 'lucide-react';
import { CharacterAvatar } from './CharacterAvatar';
import { WantedPoster } from './WantedPoster';

interface OnboardingScreenProps {
  onComplete: (pirateName: string) => void;
}

const SUGGESTED_NAMES = ['Capitán Leo', 'Aventurero Sol', 'Tigre del Sur', 'Corsario Nika'];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (cleaned.length < 2) {
      setError('¡Escribe tu nombre pirata (al menos 2 letras) para zarpar!');
      return;
    }
    onComplete(cleaned);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-74px)] max-w-5xl items-center justify-center px-4 py-6">
      <div className="grid w-full items-center gap-8 rounded-3xl border-4 border-amber-400/70 bg-gradient-to-br from-[#0e3a6d] via-[#104e8b] to-[#0a2a54] p-5 shadow-2xl md:grid-cols-12 md:p-8">
        {/* Left welcome + form */}
        <div className="space-y-5 text-white md:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-4 py-1.5 text-sm font-extrabold text-amber-300 ring-1 ring-amber-300/40">
            <Sparkles className="h-4 w-4" />
            <span>¡Bienvenido a bordo del Thousand Sunny!</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-3xl border-4 border-amber-300 bg-sky-100 p-1 shadow-xl">
              <CharacterAvatar id="luffy" alt="Monkey D. Luffy" className="h-full w-full" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-amber-300 sm:text-4xl">
                ¡Shishishi! ¡Soy Luffy!
              </h1>
              <p className="mt-1 text-base font-semibold text-sky-100 sm:text-lg">
                Busco un nuevo grumete de 4º de Primaria para explorar las 11 islas del conocimiento.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-slate-950/35 p-4 ring-1 ring-white/15 sm:p-5">
            <label htmlFor="pirate-name" className="block text-lg font-extrabold text-amber-200">
              ¿Cómo se llamará tu pirata en el cartel de SE BUSCA?
            </label>

            <input
              id="pirate-name"
              type="text"
              maxLength={24}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Escribe aquí tu nombre o apodo..."
              className="min-h-[56px] w-full rounded-2xl border-2 border-amber-300/70 bg-white px-4 py-3 text-xl font-black text-slate-900 placeholder:font-semibold placeholder:text-slate-400 focus:border-amber-400 focus:outline-none focus:ring-4 focus:ring-amber-300/40"
              autoFocus
            />

            {error && (
              <p className="rounded-xl bg-rose-500/25 px-3 py-2 text-sm font-bold text-rose-200">
                {error}
              </p>
            )}

            <div>
              <p className="mb-2 text-xs font-bold tracking-wider text-sky-200 uppercase">
                O toca una idea rápida:
              </p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_NAMES.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setName(preset);
                      setError('');
                    }}
                    className="min-h-[48px] rounded-xl bg-sky-700/70 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-sky-600 active:scale-95"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="flex min-h-[60px] w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 px-6 py-3.5 text-xl font-black text-amber-950 shadow-xl ring-2 ring-amber-200 transition hover:brightness-105 active:scale-98"
            >
              <Compass className="h-7 w-7" />
              <span>¡IZAR VELAS Y CREAR MI CARTEL!</span>
            </button>
          </form>
        </div>

        {/* Right live Wanted poster preview */}
        <div className="flex flex-col items-center justify-center md:col-span-5">
          <WantedPoster
            pirateName={name.trim() || 'Grumete'}
            characterId="luffy"
            bounty={1000}
            frameId="classic"
          />
          <p className="mt-3 text-center text-sm font-bold text-sky-200">
            ¡Tu recompensa crecerá con cada misión diaria!
          </p>
        </div>
      </div>
    </div>
  );
};
