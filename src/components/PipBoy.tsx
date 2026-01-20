import React from "react";
import { Player } from "../types";
import StatBar from "./StatBar";

interface PipBoyProps {
  player: Player;
  isPipBoyActive: boolean;
  setIsPipBoyActive: (active: boolean) => void;
}

const PipBoy: React.FC<PipBoyProps> = ({
  player,
  isPipBoyActive,
  setIsPipBoyActive,
}) => {
  return (
    <aside className="w-full md:w-72 flex-shrink-0 flex flex-col gap-4">
      <button
        onClick={() => setIsPipBoyActive(!isPipBoyActive)}
        className={`fallout-border bg-black/90 p-5 text-green-500 transition-all duration-500 text-left hover:bg-green-500/5 group relative overflow-hidden flex flex-col ${!isPipBoyActive ? "h-32 justify-center items-center" : "flex-1 overflow-hidden"}`}
      >
        {isPipBoyActive ? (
          <div className="w-full h-full flex flex-col">
            <div className="flex justify-between items-center border-b border-green-500 pb-2 mb-3">
              <div className="flex flex-col">
                <span className="text-[9px] text-green-800 uppercase font-black tracking-widest">
                  Utilisateur
                </span>
                <h2 className="text-xl font-black uppercase truncate leading-none">
                  {player.name}
                </h2>
              </div>
              <span className="text-[9px] opacity-40 uppercase font-bold">
                Fermer
              </span>
            </div>

            <div className="flex-1 flex flex-col animate-in fade-in duration-500">
              <StatBar label="PV" current={player.hp} max={player.maxHp} />
              <div className="flex justify-between items-center bg-green-900/10 p-2 border border-green-500/20 my-2">
                <span className="text-[10px] font-bold">CAPSULES</span>
                <span className="text-yellow-400 font-black">
                  {player.caps}
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-[9px] uppercase font-black text-green-900 mb-1 border-b border-green-900">
                  S.P.E.C.I.A.L.
                </h3>
                <div className="grid grid-cols-2 gap-x-4 text-[10px]">
                  {Object.entries(player.stats).map(([stat, val]) => (
                    <div key={stat} className="flex justify-between py-0.5">
                      <span className="opacity-50">
                        {(stat as string).substring(0, 3).toUpperCase()}
                      </span>
                      <span className="font-bold">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex-1 overflow-hidden flex flex-col min-h-0 bg-black/40 p-2 border border-green-900/20">
                <h3 className="text-[9px] uppercase font-black text-green-900 mb-1 border-b border-green-900">
                  INVENTAIRE
                </h3>
                <ul className="text-[10px] space-y-1 overflow-y-auto pr-2 custom-scrollbar font-bold">
                  {player.inventory.length > 0 ? (
                    player.inventory.map((item, i) => (
                      <li
                        key={i}
                        className="hover:text-white transition-colors"
                      >
                        » {item}
                      </li>
                    ))
                  ) : (
                    <li className="italic opacity-30 text-center py-2">Vide</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-2 animate-in fade-in zoom-in duration-500">
            <h2 className="text-lg font-black uppercase text-green-500 border-b border-green-500 pb-1 mb-2 tracking-tighter w-full text-center">
              {player.name}
            </h2>
            <div className="flex items-center space-x-3 opacity-60">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="text-green-500 shadow-[0_0_5px_rgba(0,255,65,0.5)]"
              >
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
              <span className="text-[10px] tracking-widest font-black uppercase animate-pulse">
                Veille
              </span>
            </div>
          </div>
        )}
      </button>
    </aside>
  );
};

export default PipBoy;
