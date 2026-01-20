import React from "react";
import { Choice, Scene } from "../../types";

interface AdventureSceneProps {
  currentScene: Scene | null;
  pendingScene: Scene | null;
  displayedText: string;
  isTyping: boolean;
  isLoading: boolean;
  onChoice: (choice: Choice) => void;
  scrollRef: React.RefObject<HTMLDivElement | null>;
}

const AdventureScene: React.FC<AdventureSceneProps> = ({
  currentScene,
  pendingScene,
  displayedText,
  isTyping,
  isLoading,
  onChoice,
  scrollRef,
}) => {
  if (!pendingScene && !currentScene) return null;

  return (
    <div className="flex-1 flex flex-col fallout-border bg-black/85 p-6 overflow-hidden shadow-2xl relative">
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto mb-4 pr-4 custom-scrollbar relative z-10"
      >
        <div className="mb-6">
          <span className="text-[9px] text-yellow-600 font-black uppercase tracking-widest block mb-1">
            Localisation : Wasteland
          </span>
          <h2 className="text-3xl font-black text-yellow-500 uppercase tracking-tighter leading-none border-l-4 border-yellow-500 pl-4">
            {pendingScene?.title || currentScene?.title}
          </h2>
        </div>
        <p className="text-lg leading-relaxed text-green-50/90 whitespace-pre-wrap font-bold mb-4">
          {displayedText}
          {isTyping && (
            <span className="animate-pulse inline-block w-2 h-5 bg-green-500 ml-1"></span>
          )}
        </p>
        {!isTyping &&
          currentScene?.itemsGained &&
          currentScene.itemsGained.length > 0 && (
            <div className="mb-6 p-3 border border-blue-500/30 bg-blue-500/5 animate-in zoom-in duration-500">
              <h4 className="text-blue-400 text-[9px] font-black uppercase mb-2">
                Modules identifiés :
              </h4>
              <div className="flex flex-wrap gap-2">
                {currentScene.itemsGained.map((item, i) => (
                  <span
                    key={i}
                    className="px-2 py-1 bg-blue-500/20 text-white border border-blue-500/30 text-[9px] font-black uppercase tracking-widest"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}
      </div>
      <div className="flex-none bg-black/40 border-t border-green-900/30 pt-4 relative z-20 min-h-[160px]">
        {isLoading && (
          <div className="mb-4 flex items-center gap-2 text-green-500">
            <div className="w-3 h-3 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-[10px] font-black uppercase tracking-widest animate-pulse">
              Calcul des vecteurs...
            </span>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
          {!isTyping &&
            !isLoading &&
            currentScene?.choices.map((choice, i) => (
              <button
                key={i}
                disabled={isLoading || isTyping}
                onClick={() => onChoice(choice)}
                className="group relative p-3 border border-green-500/30 bg-green-500/10 hover:bg-green-500/20 hover:border-green-500 text-left transition-all active:scale-98 overflow-hidden min-h-[60px] flex flex-col justify-between shadow-md"
              >
                <div className="flex justify-between items-center mb-1 flex-wrap gap-1">
                  <span className="text-[8px] text-green-800 uppercase font-black">
                    DIR-0{i + 1}
                  </span>
                  {choice.statCheck && (
                    <span className="text-[8px] bg-yellow-600 text-black px-1 font-black uppercase whitespace-nowrap shadow-[0_0_5px_rgba(202,138,4,0.3)]">
                      {choice.statCheck.stat.toUpperCase()}{" "}
                      {choice.statCheck.difficulty}
                    </span>
                  )}
                </div>
                <span className="text-[13px] font-bold text-green-100 group-hover:text-green-400 leading-tight">
                  {choice.text}
                </span>
              </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default AdventureScene;
