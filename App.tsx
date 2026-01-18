
import React, { useState, useEffect, useRef } from 'react';
import { GameState, Player, Scene, Choice, SpecialStat, SaveData } from './types';
import CharacterCreation from './components/CharacterCreation';
import StatBar from './components/StatBar';
import * as gemini from './services/geminiService';
import * as storage from './services/storageService';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('HOME');
  const [player, setPlayer] = useState<Player | null>(null);
  const [currentScene, setCurrentScene] = useState<Scene | null>(null);
  const [bgImage, setBgImage] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [combatLog, setCombatLog] = useState<string[]>([]);
  const [combatEnemyHP, setCombatEnemyHP] = useState(0);
  const [isPipBoyActive, setIsPipBoyActive] = useState(false);
  const [isImmersionMode, setIsImmersionMode] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'IDLE' | 'SAVING' | 'SUCCESS'>('IDLE');
  
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [pendingScene, setPendingScene] = useState<Scene | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [displayedText, combatLog]);

  // Typewriter Effect logic
  useEffect(() => {
    if (pendingScene) {
      setIsTyping(true);
      setDisplayedText("");
      const fullText = pendingScene.description.trim();
      let charIndex = 0;
      const interval = setInterval(() => {
        charIndex++;
        setDisplayedText(fullText.substring(0, charIndex));
        if (charIndex >= fullText.length) {
          clearInterval(interval);
          setIsTyping(false);
          setPlayer(prevPlayer => {
            if (!prevPlayer) return null;
            const updatedInventory = [...prevPlayer.inventory];
            if (pendingScene.itemsGained) {
              pendingScene.itemsGained.forEach(item => {
                if (!updatedInventory.includes(item)) updatedInventory.push(item);
              });
            }
            if (pendingScene.itemsLost) {
              pendingScene.itemsLost.forEach(item => {
                const index = updatedInventory.indexOf(item);
                if (index > -1) updatedInventory.splice(index, 1);
              });
            }
            return {
              ...prevPlayer,
              inventory: updatedInventory,
              caps: prevPlayer.caps + (pendingScene.capsGained || 0)
            };
          });
          setCurrentScene(pendingScene);
          setPendingScene(null);
        }
      }, 10);
      return () => clearInterval(interval);
    }
  }, [pendingScene]);

  const handleSave = () => {
    if (player && currentScene) {
      setSaveStatus('SAVING');
      storage.saveGame({ player, currentScene, history, bgImage });
      setTimeout(() => {
        setSaveStatus('SUCCESS');
        setTimeout(() => setSaveStatus('IDLE'), 2000);
      }, 800);
    }
  };

  const handleLoadSave = (save: SaveData) => {
    setPlayer(save.player);
    setCurrentScene(save.currentScene);
    setHistory(save.history);
    setBgImage(save.bgImage);
    setDisplayedText(save.currentScene.description);
    setGameState('ADVENTURE');
  };

  const handleCharacterCreated = async (newPlayer: Player) => {
    setPlayer(newPlayer);
    setIsLoading(true);
    try {
      const scene = await gemini.generateInitialScene(newPlayer);
      setPendingScene(scene);
      const image = await gemini.generateBackgroundImage(scene.imagePrompt);
      setBgImage(image);
      setGameState('ADVENTURE');
    } catch (error) {
      console.error("Initial scene error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChoice = async (choice: Choice) => {
    if (!player || !currentScene || isTyping || isLoading) return;
    let tempPlayer = { ...player };
    if (choice.statCheck) {
      const playerStat = player.stats[choice.statCheck.stat];
      const roll = Math.floor(Math.random() * 10) + 1;
      const success = (roll + playerStat) >= choice.statCheck.difficulty;
      if (!success) {
        setCombatLog(prev => [...prev, `[ÉCHEC] Test de ${choice.statCheck?.stat} échoué !`]);
        tempPlayer.hp -= 10;
        setPlayer(tempPlayer);
      } else {
        setCombatLog(prev => [...prev, `[RÉUSSITE] Test de ${choice.statCheck?.stat} réussi !`]);
      }
    }
    setIsLoading(true);
    setHistory(prev => [...prev, choice.text]);
    try {
      const nextScene = await gemini.generateNextScene(tempPlayer, choice.nextScenePrompt, history);
      setPendingScene(nextScene);
      if (nextScene.isCombat && nextScene.enemy) {
        setGameState('COMBAT');
        setCombatEnemyHP(nextScene.enemy.hp);
        setCombatLog([`HOSTILE DÉTECTÉ : ${nextScene.enemy.name} !`, nextScene.enemy.description]);
      } else {
        setGameState('ADVENTURE');
      }
      const image = await gemini.generateBackgroundImage(nextScene.imagePrompt);
      setBgImage(image);
    } catch (error) {
      console.error("Next scene error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCombatAction = (action: 'ATTACK' | 'HEAL' | 'RUN') => {
    if (!player || !currentScene?.enemy) return;
    let log: string[] = [];
    let updatedPlayer = { ...player };
    let updatedEnemyHP = combatEnemyHP;
    const hasWeapon = player.inventory.some(item => 
      ['pistolet', 'fusil', 'tuyau', 'couteau', 'épée', 'laser', 'gun', 'weapon', 'pipe', 'arme'].some(key => item.toLowerCase().includes(key))
    );
    if (action === 'ATTACK') {
      const baseDamage = Math.floor(Math.random() * player.stats[SpecialStat.STRENGTH]) + 5;
      const weaponBonus = hasWeapon ? 15 : 0;
      const damage = baseDamage + weaponBonus;
      updatedEnemyHP -= damage;
      log.push(`Coup : ${damage} dégâts infligés.`);
    } else if (action === 'HEAL') {
      const hasStimpak = player.inventory.some(i => i.toLowerCase().includes('stimpak'));
      const heal = hasStimpak ? 45 : 12;
      updatedPlayer.hp = Math.min(updatedPlayer.maxHp, updatedPlayer.hp + heal);
      log.push(`Soins : +${heal} PV.`);
      if (hasStimpak) {
          const idx = updatedPlayer.inventory.findIndex(i => i.toLowerCase().includes('stimpak'));
          updatedPlayer.inventory.splice(idx, 1);
      }
    } else if (action === 'RUN') {
      const escapeChance = Math.random() * 20 + player.stats[SpecialStat.AGILITY];
      if (escapeChance > 16) {
        log.push(`Fuite réussie !`);
        setGameState('ADVENTURE');
        setCombatLog([]);
        return;
      } else {
        log.push(`Fuite impossible !`);
      }
    }
    if (updatedEnemyHP > 0) {
      const enemyDmgStr = currentScene.enemy.damage.split('-').map(Number);
      const enemyDmg = Math.floor(Math.random() * ((enemyDmgStr[1] || 12) - (enemyDmgStr[0] || 6) + 1)) + (enemyDmgStr[0] || 6);
      updatedPlayer.hp -= enemyDmg;
      log.push(`Dégâts subis : ${enemyDmg}.`);
    } else {
      log.push(`Cible neutralisée.`);
      setGameState('ADVENTURE');
      setCombatLog([]);
      updatedPlayer.caps += Math.floor(Math.random() * 40) + 20;
      setPlayer(updatedPlayer);
      return;
    }
    if (updatedPlayer.hp <= 0) setGameState('GAMEOVER');
    setPlayer(updatedPlayer);
    setCombatEnemyHP(updatedEnemyHP);
    setCombatLog(prev => [...prev, ...log]);
  };

  const handleQuit = () => {
    if (confirm("Voulez-vous sauvegarder avant de retourner à l'accueil ?")) {
      handleSave();
    }
    setGameState('HOME');
    setPlayer(null);
    setCurrentScene(null);
    setBgImage('');
    setHistory([]);
    setCombatLog([]);
    setIsPipBoyActive(false);
    setIsImmersionMode(false);
  };

  const renderHome = () => {
    const saves = storage.getAllSaves();
    return (
      <div className="max-w-4xl mx-auto p-10 fallout-border bg-black/95 backdrop-blur-xl animate-in zoom-in-95 duration-700 shadow-[0_0_60px_rgba(0,255,65,0.2)]">
        <div className="flex justify-between items-center mb-10 border-b-2 border-green-500 pb-4">
          <div>
            <h1 className="text-5xl font-black uppercase tracking-tighter text-green-500">ROBCO TERMINAL</h1>
            <p className="text-[10px] text-green-800 uppercase font-black tracking-[0.5em] mt-2">Vault-Tec OS v4.0.2 - Login Required</p>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-green-700 animate-pulse font-black uppercase">Système: Opérationnel</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div>
            <h3 className="text-xs font-black uppercase text-green-800 mb-6 border-b border-green-900 pb-2 tracking-widest">Dossiers du Personnel</h3>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
              {saves.length > 0 ? saves.map(save => (
                <div key={save.id} className="group flex flex-col p-4 border border-green-900 bg-green-900/5 hover:bg-green-500/10 hover:border-green-500 transition-all cursor-pointer relative overflow-hidden" onClick={() => handleLoadSave(save)}>
                  <div className="absolute top-0 right-0 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => { e.stopPropagation(); storage.deleteSave(save.id); window.location.reload(); }} 
                      className="text-[8px] text-red-500 hover:text-white uppercase font-black"
                    >[Effacer]</button>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xl font-black uppercase tracking-tighter text-green-400">{save.player.name}</span>
                    <span className="text-[10px] bg-green-500 text-black px-2 py-0.5 font-black uppercase">LVL {save.player.level}</span>
                  </div>
                  <div className="flex justify-between text-[10px] opacity-60 uppercase font-bold">
                    <span>{save.player.caps} Capsules</span>
                    <span>{new Date(save.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>
              )) : (
                <div className="py-20 text-center border border-dashed border-green-900 opacity-30 italic text-sm">
                  AUCUN DOSSIER TROUVÉ
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between">
            <div className="p-6 bg-green-900/5 border border-green-900 text-green-50/70 text-xs leading-relaxed font-bold space-y-4">
              <p>Bienvenue sur le terminal de commandement de l'Abri. Veuillez sélectionner un profil d'habitant existant ou initialiser un nouveau sujet de test.</p>
              <p className="text-yellow-600/60 uppercase text-[10px] tracking-widest italic">Note de Vault-Tec : Toute perte de vie durant les tests extérieurs ne pourra faire l'objet de poursuites judiciaires.</p>
            </div>
            <button 
              onClick={() => setGameState('CHARACTER_CREATION')}
              className="mt-10 w-full p-8 border-4 border-green-500 text-green-500 font-black text-2xl uppercase hover:bg-green-500 hover:text-black transition-all shadow-[0_0_20px_rgba(0,255,65,0.3)] active:scale-95"
            >
              Initialiser Nouveau Sujet
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-[#050505] overflow-hidden">
      {/* Background Image Layer */}
      {bgImage && (
        <div 
          className={`absolute inset-0 z-0 bg-cover bg-center transition-all duration-1000 ${isImmersionMode ? 'opacity-100 scale-110' : 'opacity-60 brightness-[0.5] scale-100'}`}
          style={{ backgroundImage: `url(${bgImage})` }}
        />
      )}

      {/* Control Overlay */}
      {gameState !== 'HOME' && gameState !== 'CHARACTER_CREATION' && (
        <div className="fixed top-4 right-4 z-[100] flex gap-2">
           <button 
            onClick={() => setIsImmersionMode(!isImmersionMode)}
            className="bg-black/80 border border-green-500 text-green-500 px-3 py-1 text-[10px] uppercase font-black hover:bg-green-500 hover:text-black transition-all shadow-[0_0_10px_rgba(0,255,65,0.2)]"
          >
            {isImmersionMode ? "[ TERMINAL ]" : "[ IMMERSION ]"}
          </button>
          <button 
            onClick={handleSave}
            className={`border px-3 py-1 text-[10px] uppercase font-black transition-all ${saveStatus === 'SUCCESS' ? 'bg-yellow-500 text-black border-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.4)]' : 'bg-black/80 text-green-500 border-green-500 hover:bg-green-500 hover:text-black'}`}
          >
            {saveStatus === 'SAVING' ? "SAUVEGARDE..." : saveStatus === 'SUCCESS' ? "SAUVEGARDÉ !" : "[ SAUVEGARDER ]"}
          </button>
          <button 
            onClick={handleQuit}
            className="bg-black/80 border border-red-500 text-red-500 px-3 py-1 text-[10px] uppercase font-black hover:bg-red-500 hover:text-white transition-all shadow-[0_0_10px_rgba(239,68,68,0.2)]"
          >
            [ ACCUEIL ]
          </button>
        </div>
      )}

      <main className={`relative z-10 w-full max-w-7xl px-4 py-6 flex flex-col md:flex-row gap-4 h-screen max-h-[900px] transition-all duration-700 ${isImmersionMode ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'}`}>
        
        {gameState === 'HOME' && renderHome()}

        {/* Sidebar */}
        {player && gameState !== 'HOME' && (
          <aside className="w-full md:w-72 flex-shrink-0 flex flex-col gap-4">
            <button 
              onClick={() => setIsPipBoyActive(!isPipBoyActive)}
              className={`fallout-border bg-black/90 p-5 text-green-500 transition-all duration-500 text-left hover:bg-green-500/5 group relative overflow-hidden flex flex-col ${!isPipBoyActive ? 'h-32 justify-center items-center' : 'flex-1 overflow-hidden'}`}
            >
              {isPipBoyActive ? (
                <div className="w-full h-full flex flex-col">
                  <div className="flex justify-between items-center border-b border-green-500 pb-2 mb-3">
                    <div className="flex flex-col">
                      <span className="text-[9px] text-green-800 uppercase font-black tracking-widest">Utilisateur</span>
                      <h2 className="text-xl font-black uppercase truncate leading-none">{player.name}</h2>
                    </div>
                    <span className="text-[9px] opacity-40 uppercase font-bold">Fermer</span>
                  </div>
                  
                  <div className="flex-1 flex flex-col animate-in fade-in duration-500">
                    <StatBar label="PV" current={player.hp} max={player.maxHp} />
                    <div className="flex justify-between items-center bg-green-900/10 p-2 border border-green-500/20 my-2">
                      <span className="text-[10px] font-bold">CAPSULES</span>
                      <span className="text-yellow-400 font-black">{player.caps}</span>
                    </div>
                    <div className="mt-4">
                      <h3 className="text-[9px] uppercase font-black text-green-900 mb-1 border-b border-green-900">S.P.E.C.I.A.L.</h3>
                      <div className="grid grid-cols-2 gap-x-4 text-[10px]">
                        {Object.entries(player.stats).map(([stat, val]) => (
                          <div key={stat} className="flex justify-between py-0.5">
                            <span className="opacity-50">{stat.substring(0,3).toUpperCase()}</span>
                            <span className="font-bold">{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mt-4 flex-1 overflow-hidden flex flex-col min-h-0 bg-black/40 p-2 border border-green-900/20">
                      <h3 className="text-[9px] uppercase font-black text-green-900 mb-1 border-b border-green-900">INVENTAIRE</h3>
                      <ul className="text-[10px] space-y-1 overflow-y-auto pr-2 custom-scrollbar font-bold">
                        {player.inventory.length > 0 ? (
                          player.inventory.map((item, i) => (
                            <li key={i} className="hover:text-white transition-colors">» {item}</li>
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
                   <h2 className="text-lg font-black uppercase text-green-500 border-b border-green-500 pb-1 mb-2 tracking-tighter w-full text-center">{player.name}</h2>
                   <div className="flex items-center space-x-3 opacity-60">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="text-green-500 shadow-[0_0_5px_rgba(0,255,65,0.5)]">
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                      </svg>
                      <span className="text-[10px] tracking-widest font-black uppercase animate-pulse">Veille</span>
                   </div>
                </div>
              )}
            </button>
          </aside>
        )}

        {/* Narrative / Main Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {gameState === 'CHARACTER_CREATION' && (
            <div className="flex-1 overflow-y-auto scrollbar-hide">
              <CharacterCreation onComplete={handleCharacterCreated} />
            </div>
          )}

          {gameState === 'ADVENTURE' && (pendingScene || currentScene) && (
            <div className="flex-1 flex flex-col fallout-border bg-black/85 p-6 overflow-hidden shadow-2xl relative">
              <div ref={scrollRef} className="flex-1 overflow-y-auto mb-4 pr-4 custom-scrollbar relative z-10">
                <div className="mb-6">
                  <span className="text-[9px] text-yellow-600 font-black uppercase tracking-widest block mb-1">Localisation : Wasteland</span>
                  <h2 className="text-3xl font-black text-yellow-500 uppercase tracking-tighter leading-none border-l-4 border-yellow-500 pl-4">
                    {pendingScene?.title || currentScene?.title}
                  </h2>
                </div>
                <p className="text-lg leading-relaxed text-green-50/90 whitespace-pre-wrap font-bold mb-4">
                  {displayedText}
                  {isTyping && <span className="animate-pulse inline-block w-2 h-5 bg-green-500 ml-1"></span>}
                </p>
                {!isTyping && currentScene?.itemsGained && currentScene.itemsGained.length > 0 && (
                  <div className="mb-6 p-3 border border-blue-500/30 bg-blue-500/5 animate-in zoom-in duration-500">
                    <h4 className="text-blue-400 text-[9px] font-black uppercase mb-2">Modules identifiés :</h4>
                    <div className="flex flex-wrap gap-2">
                      {currentScene.itemsGained.map((item, i) => (
                        <span key={i} className="px-2 py-1 bg-blue-500/20 text-white border border-blue-500/30 text-[9px] font-black uppercase tracking-widest">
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
                    <span className="text-[10px] font-black uppercase tracking-widest animate-pulse">Calcul des vecteurs...</span>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
                  {!isTyping && !isLoading && currentScene?.choices.map((choice, i) => (
                    <button
                      key={i}
                      disabled={isLoading || isTyping}
                      onClick={() => handleChoice(choice)}
                      className="group relative p-3 border border-green-500/30 bg-green-500/10 hover:bg-green-500/20 hover:border-green-500 text-left transition-all active:scale-98 overflow-hidden min-h-[60px] flex flex-col justify-between shadow-md"
                    >
                      <div className="flex justify-between items-center mb-1 flex-wrap gap-1">
                        <span className="text-[8px] text-green-800 uppercase font-black">DIR-0{i+1}</span>
                        {choice.statCheck && (
                          <span className="text-[8px] bg-yellow-600 text-black px-1 font-black uppercase whitespace-nowrap shadow-[0_0_5px_rgba(202,138,4,0.3)]">
                            {choice.statCheck.stat.toUpperCase()} {choice.statCheck.difficulty}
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
          )}

          {gameState === 'COMBAT' && currentScene?.enemy && (
            <div className="flex-1 flex flex-col fallout-border bg-black/95 p-8 border-red-900 shadow-[0_0_50px_rgba(185,28,28,0.2)]">
               <div className="flex justify-between items-start mb-6 border-b-2 border-red-900 pb-4">
                  <div>
                    <h2 className="text-3xl font-black text-red-600 uppercase italic leading-none">S.V.A.V ACTIVÉ</h2>
                    <p className="text-[10px] text-red-400 font-bold uppercase tracking-widest animate-pulse mt-1">Danger immédiat</p>
                  </div>
                  <div className="w-64 p-3 bg-red-900/10 border border-red-600/30">
                    <StatBar label={currentScene.enemy.name} current={combatEnemyHP} max={currentScene.enemy.maxHp} color="bg-red-600 shadow-[0_0_10px_rgba(220,38,38,0.5)]" />
                  </div>
               </div>
               <div ref={scrollRef} className="flex-1 overflow-y-auto bg-black/60 border border-red-900/30 p-5 mb-6 font-mono text-[11px] space-y-2 custom-scrollbar">
                  {combatLog.map((log, i) => (
                    <div key={i} className={`flex gap-3 ${log.includes('dégâts') || log.includes('subis') ? 'text-red-400 border-l-2 border-red-900 pl-2' : 'text-green-500 border-l-2 border-green-900 pl-2'}`}>
                      <span className="opacity-30">[{new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' })}]</span>
                      <span className="flex-1 font-bold uppercase tracking-tight">{log}</span>
                    </div>
                  ))}
               </div>
               <div className="grid grid-cols-3 gap-4">
                  <button onClick={() => handleCombatAction('ATTACK')} className="p-4 border-2 border-red-600 bg-red-600/10 text-red-500 font-black text-sm sm:text-lg hover:bg-red-600 hover:text-white transition-all uppercase shadow-lg">Attaquer</button>
                  <button onClick={() => handleCombatAction('HEAL')} className="p-4 border-2 border-green-600 bg-green-600/10 text-green-500 font-black text-sm sm:text-lg hover:bg-green-600 hover:text-white transition-all uppercase shadow-lg">Soigner</button>
                  <button onClick={() => handleCombatAction('RUN')} className="p-4 border-2 border-gray-700 bg-gray-700/10 text-gray-400 font-black text-sm sm:text-lg hover:bg-gray-700 hover:text-white transition-all uppercase shadow-lg">Fuir</button>
               </div>
            </div>
          )}

          {gameState === 'GAMEOVER' && (
            <div className="flex-1 flex flex-col items-center justify-center fallout-border bg-black/95 p-16 text-center shadow-[0_0_100px_rgba(220,38,38,0.4)]">
              <h1 className="text-8xl font-black text-red-600 mb-8 tracking-tighter uppercase italic drop-shadow-[0_5px_15px_rgba(220,38,38,0.5)]">WASTED</h1>
              <p className="text-xl mb-12 text-gray-400 max-w-lg font-bold uppercase leading-relaxed">Le désert n'a pas de pitié pour les faibles. Votre histoire s'arrête dans la poussière.</p>
              <button 
                onClick={() => setGameState('HOME')}
                className="px-12 py-6 border-4 border-green-500 text-2xl font-black uppercase text-green-500 hover:bg-green-500 hover:text-black transition-all shadow-[0_0_30px_rgba(0,255,65,0.3)]"
              >RETOUR ACCUEIL</button>
            </div>
          )}
        </div>
      </main>

      <footer className="fixed bottom-0 w-full p-2 text-[10px] text-green-900/40 bg-black/40 flex justify-between uppercase z-50 pointer-events-none font-black tracking-widest border-t border-green-900/10 backdrop-blur-sm">
        <div>Vault-Tec OS v4.0.2 - Terminal #99-AF</div>
        <div className="flex gap-4">
          <span>MEM: OK</span>
          <span>SYNC: OK</span>
        </div>
      </footer>
      <div className="scanline pointer-events-none" />
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #00ff41; border-radius: 10px; opacity: 0.5; }
      `}</style>
    </div>
  );
};

export default App;
