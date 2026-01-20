import React from "react";
import * as storage from "../../services/storageService";
import { SaveData } from "../../types";

interface HomeSceneProps {
  onLoadSave: (save: SaveData) => void;
  onNewGame: () => void;
}

const HomeScene: React.FC<HomeSceneProps> = ({ onLoadSave, onNewGame }) => {
  const saves = storage.getAllSaves();

  return (
    <div className="max-w-4xl mx-auto p-10 fallout-border bg-black/95 backdrop-blur-xl animate-in zoom-in-95 duration-700 shadow-[0_0_60px_rgba(0,255,65,0.2)]">
      <div className="flex justify-between items-center mb-10 border-b-2 border-green-500 pb-4">
        <div>
          <h1 className="text-5xl font-black uppercase tracking-tighter text-green-500">
            ROBCO TERMINAL
          </h1>
          <p className="text-[10px] text-green-800 uppercase font-black tracking-[0.5em] mt-2">
            Vault-Tec OS v4.0.2 - Login Required
          </p>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-green-700 animate-pulse font-black uppercase">
            Système: Opérationnel
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div>
          <h3 className="text-xs font-black uppercase text-green-800 mb-6 border-b border-green-900 pb-2 tracking-widest">
            Dossiers du Personnel
          </h3>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
            {saves.length > 0 ? (
              saves.map((save) => (
                <div
                  key={save.id}
                  className="group flex flex-col p-4 border border-green-900 bg-green-900/5 hover:bg-green-500/10 hover:border-green-500 transition-all cursor-pointer relative overflow-hidden"
                  onClick={() => onLoadSave(save)}
                >
                  <div className="absolute top-0 right-0 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        storage.deleteSave(save.id);
                        window.location.reload();
                      }}
                      className="text-[8px] text-red-500 hover:text-white uppercase font-black"
                    >
                      [Effacer]
                    </button>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xl font-black uppercase tracking-tighter text-green-400">
                      {save.player.name}
                    </span>
                    <span className="text-[10px] bg-green-500 text-black px-2 py-0.5 font-black uppercase">
                      LVL {save.player.level}
                    </span>
                  </div>
                  <div className="flex justify-between text-[10px] opacity-60 uppercase font-bold">
                    <span>{save.player.caps} Capsules</span>
                    <span>{new Date(save.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-20 text-center border border-dashed border-green-900 opacity-30 italic text-sm">
                AUCUN DOSSIER TROUVÉ
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between">
          <div className="p-6 bg-green-900/5 border border-green-900 text-green-50/70 text-xs leading-relaxed font-bold space-y-4">
            <p>
              Bienvenue sur le terminal de commandement de l'Abri. Veuillez
              sélectionner un profil d'habitant existant ou initialiser un
              nouveau sujet de test.
            </p>
            <p className="text-yellow-600/60 uppercase text-[10px] tracking-widest italic">
              Note de Vault-Tec : Toute perte de vie durant les tests extérieurs
              ne pourra faire l'objet de poursuites judiciaires.
            </p>
          </div>
          <button
            onClick={onNewGame}
            className="mt-10 w-full p-8 border-4 border-green-500 text-green-500 font-black text-2xl uppercase hover:bg-green-500 hover:text-black transition-all shadow-[0_0_20px_rgba(0,255,65,0.3)] active:scale-95"
          >
            Initialiser Nouveau Sujet
          </button>
        </div>
      </div>
    </div>
  );
};

export default HomeScene;
