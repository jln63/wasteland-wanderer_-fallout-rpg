import { useState } from "react";
import * as gemini from "../services/geminiService";
import * as storage from "../services/storageService";
import { Choice, GameState, Player, SaveData, Scene } from "../types";

export const useGameLogic = () => {
  const [gameState, setGameState] = useState<GameState>("HOME");
  const [player, setPlayer] = useState<Player | null>(null);
  const [currentScene, setCurrentScene] = useState<Scene | null>(null);
  const [bgImage, setBgImage] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [pendingScene, setPendingScene] = useState<Scene | null>(null);
  const [saveStatus, setSaveStatus] = useState<"IDLE" | "SAVING" | "SUCCESS">(
    "IDLE",
  );
  const [activeStatCheck, setActiveStatCheck] = useState<{
    choice: Choice;
    statValue: number;
  } | null>(null);

  const handleCharacterCreated = async (newPlayer: Player) => {
    setPlayer(newPlayer);
    setIsLoading(true);
    try {
      const scene = await gemini.generateInitialScene(newPlayer);
      setPendingScene(scene);
      const image = await gemini.generateBackgroundImage(scene.imagePrompt);
      setBgImage(image);
      setGameState("ADVENTURE");
    } catch (error) {
      console.error("Initial scene error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChoice = async (choice: Choice) => {
    if (!player || !currentScene || isLoading) return;

    if (choice.statCheck) {
      setActiveStatCheck({
        choice,
        statValue: player.stats[choice.statCheck.stat],
      });
    } else {
      await confirmChoice(choice);
    }
  };

  const confirmChoice = async (
    choice: Choice,
    success: boolean = true,
    combatLogger?: (log: string) => void,
  ) => {
    if (!player) return;

    let tempPlayer = { ...player };
    if (choice.statCheck) {
      if (!success) {
        if (combatLogger)
          combatLogger(`[ÉCHEC] Test de ${choice.statCheck.stat} échoué !`);
        tempPlayer.hp -= 10;
        setPlayer(tempPlayer);
      } else {
        if (combatLogger)
          combatLogger(`[RÉUSSITE] Test de ${choice.statCheck.stat} réussi !`);
      }
    }

    setIsLoading(true);
    setHistory((prev) => [...prev, choice.text]);
    setActiveStatCheck(null);

    try {
      const nextScene = await gemini.generateNextScene(
        tempPlayer,
        choice.nextScenePrompt,
        history,
      );
      setPendingScene(nextScene);

      if (nextScene.isCombat && nextScene.enemy) {
        setGameState("COMBAT");
      } else {
        setGameState("ADVENTURE");
      }

      if (nextScene.requiresImageUpdate) {
        const image = await gemini.generateBackgroundImage(
          nextScene.imagePrompt,
        );
        setBgImage(image);
      }
    } catch (error) {
      console.error("Next scene error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = () => {
    if (player && currentScene) {
      setSaveStatus("SAVING");
      storage.saveGame({ player, currentScene, history, bgImage });
      setTimeout(() => {
        setSaveStatus("SUCCESS");
        setTimeout(() => setSaveStatus("IDLE"), 2000);
      }, 800);
    }
  };

  const handleLoadSave = (save: SaveData) => {
    setPlayer(save.player);
    setCurrentScene(save.currentScene);
    setHistory(save.history);
    setBgImage(save.bgImage);
    setGameState("ADVENTURE");
  };

  const handleQuit = () => {
    if (confirm("Voulez-vous sauvegarder avant de retourner à l'accueil ?")) {
      handleSave();
    }
    setGameState("HOME");
    setPlayer(null);
    setCurrentScene(null);
    setBgImage("");
    setHistory([]);
    setPendingScene(null);
  };

  return {
    gameState,
    setGameState,
    player,
    setPlayer,
    currentScene,
    setCurrentScene,
    bgImage,
    isLoading,
    history,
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
  };
};
