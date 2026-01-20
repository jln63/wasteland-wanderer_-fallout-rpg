import React, { useCallback, useEffect, useRef, useState } from "react";
import CharacterCreation from "./components/CharacterCreation";
import DiceRoller from "./components/DiceRoller";
import Layout from "./components/Layout";
import PipBoy from "./components/PipBoy";
import AdventureScene from "./components/scenes/AdventureScene";
import CombatScene from "./components/scenes/CombatScene";
import GameOverScene from "./components/scenes/GameOverScene";
import HomeScene from "./components/scenes/HomeScene";
import { useCombat } from "./hooks/useCombat";
import { useGameLogic } from "./hooks/useGameLogic";
import { useTypewriter } from "./hooks/useTypewriter";
import { Player, Scene } from "./types";

const App: React.FC = () => {
  const {
    gameState,
    setGameState,
    player,
    setPlayer,
    currentScene,
    setCurrentScene,
    bgImage,
    isLoading,
    pendingScene,
    setPendingScene,
    saveStatus,
    activeStatCheck,
    handleCharacterCreated,
    handleChoice,
    confirmChoice,
    handleSave,
    handleLoadSave,
    handleQuit,
  } = useGameLogic();

  const {
    combatEnemyHP,
    combatLog,
    setCombatLog,
    initCombat,
    handleCombatAction,
  } = useCombat(player, setPlayer, currentScene, setGameState);

  const onTypewriterComplete = useCallback(
    (scene: Scene) => {
      setPlayer((prevPlayer: Player | null) => {
        if (!prevPlayer) return null;
        const updatedInventory = [...prevPlayer.inventory];
        if (scene.itemsGained) {
          scene.itemsGained.forEach((item) => {
            if (!updatedInventory.includes(item)) updatedInventory.push(item);
          });
        }
        if (scene.itemsLost) {
          scene.itemsLost.forEach((item) => {
            const index = updatedInventory.indexOf(item);
            if (index > -1) updatedInventory.splice(index, 1);
          });
        }
        return {
          ...prevPlayer,
          inventory: updatedInventory,
          caps: prevPlayer.caps + (scene.capsGained || 0),
        };
      });
      setCurrentScene(scene);
      setPendingScene(null);

      if (scene.isCombat && scene.enemy) {
        initCombat(scene.enemy.hp, [
          `HOSTILE DÉTECTÉ : ${scene.enemy.name} !`,
          scene.enemy.description,
        ]);
      }
    },
    [setPlayer, setCurrentScene, setPendingScene, initCombat],
  );

  const { displayedText, isTyping, setDisplayedText } = useTypewriter({
    pendingScene,
    onComplete: onTypewriterComplete,
  });

  const [isPipBoyActive, setIsPipBoyActive] = useState(false);
  const [isImmersionMode, setIsImmersionMode] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [displayedText, combatLog]);

  // Handle load state specific text
  useEffect(() => {
    if (gameState === "ADVENTURE" && currentScene && !displayedText) {
      setDisplayedText(currentScene.description);
    }
  }, [gameState, currentScene, displayedText, setDisplayedText]);

  const wrappedHandleLoadSave = (save: any) => {
    handleLoadSave(save);
    setDisplayedText(save.currentScene.description);
  };

  const addCombatLog = (msg: string) => setCombatLog((prev) => [...prev, msg]);

  return (
    <Layout
      bgImage={bgImage}
      isImmersionMode={isImmersionMode}
      gameState={gameState}
      saveStatus={saveStatus}
      onToggleImmersion={() => setIsImmersionMode(!isImmersionMode)}
      onSave={handleSave}
      onQuit={handleQuit}
    >
      {gameState === "HOME" && (
        <HomeScene
          onLoadSave={wrappedHandleLoadSave}
          onNewGame={() => setGameState("CHARACTER_CREATION")}
        />
      )}

      {player && gameState !== "HOME" && (
        <PipBoy
          player={player}
          isPipBoyActive={isPipBoyActive}
          setIsPipBoyActive={setIsPipBoyActive}
        />
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        {gameState === "CHARACTER_CREATION" && (
          <div className="flex-1 overflow-y-auto scrollbar-hide">
            <CharacterCreation onComplete={handleCharacterCreated} />
          </div>
        )}

        {gameState === "ADVENTURE" && (
          <AdventureScene
            currentScene={currentScene}
            pendingScene={pendingScene}
            displayedText={displayedText}
            isTyping={isTyping}
            isLoading={isLoading}
            onChoice={handleChoice}
            scrollRef={scrollRef}
          />
        )}

        {activeStatCheck && (
          <DiceRoller
            stat={activeStatCheck.choice.statCheck!.stat}
            statValue={activeStatCheck.statValue}
            difficulty={activeStatCheck.choice.statCheck!.difficulty}
            onRollComplete={(roll, total, success) =>
              confirmChoice(activeStatCheck.choice, success, addCombatLog)
            }
          />
        )}

        {gameState === "COMBAT" && (
          <CombatScene
            currentScene={currentScene}
            combatEnemyHP={combatEnemyHP}
            combatLog={combatLog}
            onAction={handleCombatAction}
            scrollRef={scrollRef}
          />
        )}

        {gameState === "GAMEOVER" && (
          <GameOverScene onRestart={() => setGameState("HOME")} />
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #00ff41; border-radius: 10px; opacity: 0.5; }
      `}</style>
    </Layout>
  );
};

export default App;
