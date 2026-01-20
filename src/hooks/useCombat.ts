import { useState } from "react";
import { Player, Scene, SpecialStat } from "../types";

export const useCombat = (
  player: Player | null,
  setPlayer: (p: Player | null) => void,
  currentScene: Scene | null,
  setGameState: (state: any) => void,
) => {
  const [combatEnemyHP, setCombatEnemyHP] = useState(0);
  const [combatLog, setCombatLog] = useState<string[]>([]);

  const initCombat = (enemyHP: number, initialLog: string[]) => {
    setCombatEnemyHP(enemyHP);
    setCombatLog(initialLog);
  };

  const handleCombatAction = (action: "ATTACK" | "HEAL" | "RUN") => {
    if (!player || !currentScene?.enemy) return;

    let log: string[] = [];
    let updatedPlayer = { ...player };
    let updatedEnemyHP = combatEnemyHP;

    const hasWeapon = player.inventory.some((item) =>
      [
        "pistolet",
        "fusil",
        "tuyau",
        "couteau",
        "épée",
        "laser",
        "gun",
        "weapon",
        "pipe",
        "arme",
      ].some((key) => item.toLowerCase().includes(key)),
    );

    if (action === "ATTACK") {
      const baseDamage =
        Math.floor(Math.random() * player.stats[SpecialStat.STRENGTH]) + 5;
      const weaponBonus = hasWeapon ? 15 : 0;
      const damage = baseDamage + weaponBonus;
      updatedEnemyHP -= damage;
      log.push(`Coup : ${damage} dégâts infligés.`);
    } else if (action === "HEAL") {
      const hasStimpak = player.inventory.some((i) =>
        i.toLowerCase().includes("stimpak"),
      );
      const heal = hasStimpak ? 45 : 12;
      updatedPlayer.hp = Math.min(updatedPlayer.maxHp, updatedPlayer.hp + heal);
      log.push(`Soins : +${heal} PV.`);
      if (hasStimpak) {
        const idx = updatedPlayer.inventory.findIndex((i) =>
          i.toLowerCase().includes("stimpak"),
        );
        updatedPlayer.inventory.splice(idx, 1);
      }
    } else if (action === "RUN") {
      const escapeChance =
        Math.random() * 20 + player.stats[SpecialStat.AGILITY];
      if (escapeChance > 16) {
        log.push(`Fuite réussie !`);
        setGameState("ADVENTURE");
        setCombatLog([]);
        return;
      } else {
        log.push(`Fuite impossible !`);
      }
    }

    if (updatedEnemyHP > 0) {
      const enemyDmgStr = currentScene.enemy.damage.split("-").map(Number);
      const enemyDmg =
        Math.floor(
          Math.random() * ((enemyDmgStr[1] || 12) - (enemyDmgStr[0] || 6) + 1),
        ) + (enemyDmgStr[0] || 6);
      updatedPlayer.hp -= enemyDmg;
      log.push(`Dégâts subis : ${enemyDmg}.`);
    } else {
      log.push(`Cible neutralisée.`);
      setGameState("ADVENTURE");
      setCombatLog([]);
      updatedPlayer.caps += Math.floor(Math.random() * 40) + 20;
      setPlayer(updatedPlayer);
      return;
    }

    if (updatedPlayer.hp <= 0) setGameState("GAMEOVER");

    setPlayer(updatedPlayer);
    setCombatEnemyHP(updatedEnemyHP);
    setCombatLog((prev) => [...prev, ...log]);
  };

  return {
    combatEnemyHP,
    combatLog,
    setCombatLog,
    initCombat,
    handleCombatAction,
  };
};
