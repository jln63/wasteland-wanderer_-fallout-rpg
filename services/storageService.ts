
import { SaveData } from "../types";

const SAVES_KEY = "wasteland_wanderer_all_saves";

export const saveGame = (data: Omit<SaveData, 'id' | 'timestamp'>) => {
  try {
    const saves = getAllSaves();
    const existingIndex = saves.findIndex(s => s.player.name === data.player.name);
    
    const newSave: SaveData = {
      ...data,
      id: data.player.name,
      timestamp: Date.now()
    };

    if (existingIndex > -1) {
      saves[existingIndex] = newSave;
    } else {
      saves.push(newSave);
    }

    localStorage.setItem(SAVES_KEY, JSON.stringify(saves));
    return true;
  } catch (e) {
    console.error("Erreur lors de la sauvegarde :", e);
    return false;
  }
};

export const getAllSaves = (): SaveData[] => {
  try {
    const data = localStorage.getItem(SAVES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Erreur lors de la lecture des sauvegardes :", e);
    return [];
  }
};

export const deleteSave = (id: string) => {
  try {
    const saves = getAllSaves().filter(s => s.id !== id);
    localStorage.setItem(SAVES_KEY, JSON.stringify(saves));
  } catch (e) {
    console.error("Erreur lors de la suppression :", e);
  }
};
