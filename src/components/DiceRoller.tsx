import React, { useState } from "react";
import { SpecialStat } from "../types";

interface DiceRollerProps {
  stat: SpecialStat;
  statValue: number;
  difficulty: number;
  onRollComplete: (roll: number, total: number, success: boolean) => void;
}

const DiceRoller: React.FC<DiceRollerProps> = ({
  stat,
  statValue,
  difficulty,
  onRollComplete,
}) => {
  const [isRolling, setIsRolling] = useState(false);
  const [currentRoll, setCurrentRoll] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);

  const startRoll = () => {
    if (isRolling) return;
    setIsRolling(true);
    setShowResult(false);

    let count = 0;
    const maxCounts = 20;
    const interval = setInterval(() => {
      setCurrentRoll(Math.floor(Math.random() * 10) + 1);
      count++;
      if (count >= maxCounts) {
        clearInterval(interval);
        const finalRoll = Math.floor(Math.random() * 10) + 1;
        setCurrentRoll(finalRoll);
        setIsRolling(false);
        setShowResult(true);

        const total = finalRoll + statValue;
        const success = total >= difficulty;

        setTimeout(() => {
          onRollComplete(finalRoll, total, success);
        }, 1500);
      }
    }, 50);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300 p-4">
      <div className="w-full max-w-md fallout-border bg-black p-8 text-center shadow-[0_0_50px_rgba(0,255,65,0.2)]">
        <div className="mb-6 flex flex-col items-center">
          <span className="text-[10px] text-green-800 uppercase font-black tracking-[0.4em] mb-2">
            Test de Compétence
          </span>
          <h2 className="text-3xl font-black text-green-500 uppercase tracking-tighter border-b-2 border-green-500 pb-2 mb-4 w-full">
            {stat}
          </h2>

          <div className="grid grid-cols-2 gap-4 w-full mb-8">
            <div className="bg-green-900/10 p-4 border border-green-500/20">
              <span className="text-[9px] block mb-1 opacity-50 uppercase font-bold">
                Votre Niveau
              </span>
              <span className="text-2xl font-black text-green-400">
                {statValue}
              </span>
            </div>
            <div className="bg-red-900/10 p-4 border border-red-500/20">
              <span className="text-[9px] block mb-1 opacity-50 uppercase font-bold">
                Difficulté
              </span>
              <span className="text-2xl font-black text-red-500">
                {difficulty}
              </span>
            </div>
          </div>
        </div>

        <div className="relative h-48 flex items-center justify-center mb-8">
          <div
            className={`text-7xl font-black transition-all duration-300 ${isRolling ? "scale-110 blur-[1px] animate-bounce" : "scale-100"} ${showResult ? (currentRoll! + statValue >= difficulty ? "text-green-500 drop-shadow-[0_0_15px_rgba(0,255,65,0.5)]" : "text-red-600 drop-shadow-[0_0_15px_rgba(220,38,38,0.5)]") : "text-green-800"}`}
          >
            {currentRoll || "?"}
          </div>

          {showResult && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 animate-in zoom-in duration-300">
              <div className="mt-20">
                <span className="text-xs font-bold uppercase tracking-widest opacity-60">
                  Total : {currentRoll! + statValue}
                </span>
                <div
                  className={`text-4xl font-black uppercase tracking-tighter mt-1 ${currentRoll! + statValue >= difficulty ? "text-green-400" : "text-red-500"}`}
                >
                  {currentRoll! + statValue >= difficulty
                    ? "RÉUSSITE"
                    : "ÉCHEC"}
                </div>
              </div>
            </div>
          )}
        </div>

        {!showResult && !isRolling && (
          <button
            onClick={startRoll}
            className="w-full py-4 border-2 border-green-500 text-green-500 font-black text-xl uppercase hover:bg-green-500 hover:text-black transition-all shadow-[0_0_20px_rgba(0,255,65,0.3)] active:scale-95"
          >
            Lancer le dé (D10)
          </button>
        )}

        {(isRolling || showResult) && (
          <div className="py-4 text-green-500/30 text-[10px] font-black uppercase tracking-widest animate-pulse">
            Calcul des probabilités en cours...
          </div>
        )}
      </div>
    </div>
  );
};

export default DiceRoller;
