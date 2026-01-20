import React from "react";

interface GameOverSceneProps {
  onRestart: () => void;
}

const GameOverScene: React.FC<GameOverSceneProps> = ({ onRestart }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center fallout-border bg-black/95 p-16 text-center shadow-[0_0_100px_rgba(220,38,38,0.4)]">
      <h1 className="text-8xl font-black text-red-600 mb-8 tracking-tighter uppercase italic drop-shadow-[0_5px_15px_rgba(220,38,38,0.5)]">
        WASTED
      </h1>
      <p className="text-xl mb-12 text-gray-400 max-w-lg font-bold uppercase leading-relaxed">
        Le désert n'a pas de pitié pour les faibles. Votre histoire s'arrête
        dans la poussière.
      </p>
      <button
        onClick={onRestart}
        className="px-12 py-6 border-4 border-green-500 text-2xl font-black uppercase text-green-500 hover:bg-green-500 hover:text-black transition-all shadow-[0_0_30px_rgba(0,255,65,0.3)]"
      >
        RETOUR ACCUEIL
      </button>
    </div>
  );
};

export default GameOverScene;
