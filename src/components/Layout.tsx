import React from "react";

interface LayoutProps {
  bgImage: string;
  isImmersionMode: boolean;
  gameState: string;
  saveStatus: "IDLE" | "SAVING" | "SUCCESS";
  onToggleImmersion: () => void;
  onSave: () => void;
  onQuit: () => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({
  bgImage,
  isImmersionMode,
  gameState,
  saveStatus,
  onToggleImmersion,
  onSave,
  onQuit,
  children,
}) => {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-[#050505] overflow-hidden">
      {/* Background Image Layer */}
      {bgImage && (
        <div
          className={`absolute inset-0 z-0 bg-cover bg-center transition-all duration-1000 ${isImmersionMode ? "opacity-100 scale-110" : "opacity-60 brightness-[0.5] scale-100"}`}
          style={{ backgroundImage: `url(${bgImage})` }}
        />
      )}

      {/* Control Overlay */}
      {gameState !== "HOME" && gameState !== "CHARACTER_CREATION" && (
        <div className="fixed top-4 right-4 z-[100] flex gap-2">
          <button
            onClick={onToggleImmersion}
            className="bg-black/80 border border-green-500 text-green-500 px-3 py-1 text-[10px] uppercase font-black hover:bg-green-500 hover:text-black transition-all shadow-[0_0_10px_rgba(0,255,65,0.2)]"
          >
            {isImmersionMode ? "[ TERMINAL ]" : "[ IMMERSION ]"}
          </button>
          <button
            onClick={onSave}
            className={`border px-3 py-1 text-[10px] uppercase font-black transition-all ${saveStatus === "SUCCESS" ? "bg-yellow-500 text-black border-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.4)]" : "bg-black/80 text-green-500 border-green-500 hover:bg-green-500 hover:text-black"}`}
          >
            {saveStatus === "SAVING"
              ? "SAUVEGARDE..."
              : saveStatus === "SUCCESS"
                ? "SAUVEGARDÉ !"
                : "[ SAUVEGARDER ]"}
          </button>
          <button
            onClick={onQuit}
            className="bg-black/80 border border-red-500 text-red-500 px-3 py-1 text-[10px] uppercase font-black hover:bg-red-500 hover:text-white transition-all shadow-[0_0_10px_rgba(239,68,68,0.2)]"
          >
            [ ACCUEIL ]
          </button>
        </div>
      )}

      <main
        className={`relative z-10 w-full max-w-7xl px-4 py-6 flex flex-col md:flex-row gap-4 h-screen max-h-[900px] transition-all duration-700 ${isImmersionMode ? "opacity-0 scale-95 pointer-events-none" : "opacity-100 scale-100"}`}
      >
        {children}
      </main>

      <footer className="fixed bottom-0 w-full p-2 text-[10px] text-green-900/40 bg-black/40 flex justify-between uppercase z-50 pointer-events-none font-black tracking-widest border-t border-green-900/10 backdrop-blur-sm">
        <div>Vault-Tec OS v4.0.2 - Terminal #99-AF</div>
        <div className="flex gap-4">
          <span>MEM: OK</span>
          <span>SYNC: OK</span>
        </div>
      </footer>
      <div className="scanline pointer-events-none" />
    </div>
  );
};

export default Layout;
