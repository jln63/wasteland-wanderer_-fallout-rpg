import React from "react";
import { Scene } from "../../types";
import StatBar from "../StatBar";

interface CombatSceneProps {
  currentScene: Scene | null;
  combatEnemyHP: number;
  combatLog: string[];
  onAction: (action: "ATTACK" | "HEAL" | "RUN") => void;
  scrollRef: React.RefObject<HTMLDivElement | null>;
}

const CombatScene: React.FC<CombatSceneProps> = ({
  currentScene,
  combatEnemyHP,
  combatLog,
  onAction,
  scrollRef,
}) => {
  if (!currentScene?.enemy) return null;

  return (
    <div className="flex-1 flex flex-col fallout-border bg-black/95 p-8 border-red-900 shadow-[0_0_50px_rgba(185,28,28,0.2)]">
      <div className="flex justify-between items-start mb-6 border-b-2 border-red-900 pb-4">
        <div>
          <h2 className="text-3xl font-black text-red-600 uppercase italic leading-none">
            S.V.A.V ACTIVÉ
          </h2>
          <p className="text-[10px] text-red-400 font-bold uppercase tracking-widest animate-pulse mt-1">
            Danger immédiat
          </p>
        </div>
        <div className="w-64 p-3 bg-red-900/10 border border-red-600/30">
          <StatBar
            label={currentScene.enemy.name}
            current={combatEnemyHP}
            max={currentScene.enemy.maxHp}
            color="bg-red-600 shadow-[0_0_10px_rgba(220,38,38,0.5)]"
          />
        </div>
      </div>
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto bg-black/60 border border-red-900/30 p-5 mb-6 font-mono text-[11px] space-y-2 custom-scrollbar"
      >
        {combatLog.map((log, i) => (
          <div
            key={i}
            className={`flex gap-3 ${log.includes("dégâts") || log.includes("subis") ? "text-red-400 border-l-2 border-red-900 pl-2" : "text-green-500 border-l-2 border-green-900 pl-2"}`}
          >
            <span className="opacity-30">
              [
              {new Date().toLocaleTimeString([], {
                hour12: false,
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
              ]
            </span>
            <span className="flex-1 font-bold uppercase tracking-tight">
              {log}
            </span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-4">
        <button
          onClick={() => onAction("ATTACK")}
          className="p-4 border-2 border-red-600 bg-red-600/10 text-red-500 font-black text-sm sm:text-lg hover:bg-red-600 hover:text-white transition-all uppercase shadow-lg"
        >
          Attaquer
        </button>
        <button
          onClick={() => onAction("HEAL")}
          className="p-4 border-2 border-green-600 bg-green-600/10 text-green-500 font-black text-sm sm:text-lg hover:bg-green-600 hover:text-white transition-all uppercase shadow-lg"
        >
          Soigner
        </button>
        <button
          onClick={() => onAction("RUN")}
          className="p-4 border-2 border-gray-700 bg-gray-700/10 text-gray-400 font-black text-sm sm:text-lg hover:bg-gray-700 hover:text-white transition-all uppercase shadow-lg"
        >
          Fuir
        </button>
      </div>
    </div>
  );
};

export default CombatScene;
