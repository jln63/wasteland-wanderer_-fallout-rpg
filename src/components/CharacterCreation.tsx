
import React, { useState } from 'react';
import { Player, SpecialStat, PlayerStats } from '../types';

interface CharacterCreationProps {
  onComplete: (player: Player) => void;
}

const CharacterCreation: React.FC<CharacterCreationProps> = ({ onComplete }) => {
  const [name, setName] = useState('Habitant de l\'Abri');
  // Initialize each stat at 5. Give 10 extra points to distribute.
  const [points, setPoints] = useState(10);
  const [stats, setStats] = useState<PlayerStats>({
    [SpecialStat.STRENGTH]: 5,
    [SpecialStat.PERCEPTION]: 5,
    [SpecialStat.ENDURANCE]: 5,
    [SpecialStat.CHARISMA]: 5,
    [SpecialStat.INTELLIGENCE]: 5,
    [SpecialStat.AGILITY]: 5,
    [SpecialStat.LUCK]: 5,
  });

  const updateStat = (stat: SpecialStat, delta: number) => {
    const currentVal = stats[stat];
    if (delta > 0 && points > 0 && currentVal < 10) {
      setStats({ ...stats, [stat]: currentVal + 1 });
      setPoints(points - 1);
    } else if (delta < 0 && currentVal > 1) { // Minimum 1, but they start at 5
      setStats({ ...stats, [stat]: currentVal - 1 });
      setPoints(points + 1);
    }
  };

  const handleStart = () => {
    onComplete({
      name,
      stats,
      hp: 100 + (stats[SpecialStat.ENDURANCE] * 10),
      maxHp: 100 + (stats[SpecialStat.ENDURANCE] * 10),
      caps: 10 + (stats[SpecialStat.LUCK] * 5),
      level: 1,
      inventory: ['Combinaison de l\'Abri', 'Pip-Boy 3000'],
    });
  };

  return (
    <div className="max-w-2xl mx-auto p-8 fallout-border bg-black/90 backdrop-blur-md animate-in fade-in zoom-in duration-700">
      <div className="flex justify-between items-center mb-6 border-b-2 border-green-500 pb-2">
        <h1 className="text-4xl font-black uppercase tracking-tighter">Initialisation Vault-Tec</h1>
        <div className="text-[10px] text-green-700 animate-pulse font-bold uppercase text-right">
          Statut : En attente de validation<br/>Système : Opérationnel
        </div>
      </div>
      
      <div className="mb-8">
        <label className="block mb-2 text-xs uppercase font-black text-green-800 tracking-widest">Identifiant du Sujet</label>
        <input 
          type="text" 
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-black border-2 border-green-500 p-4 text-green-500 focus:outline-none focus:ring-2 focus:ring-green-400 font-black text-xl uppercase tracking-tighter shadow-[inset_0_0_10px_rgba(0,255,65,0.2)]"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <div>
          <h2 className="text-xl mb-4 font-black uppercase text-yellow-500 tracking-widest border-b border-yellow-900/50 pb-1">Paramètres S.P.E.C.I.A.L.</h2>
          <div className="flex items-center justify-between mb-6 bg-yellow-500/10 p-3 border border-yellow-500/30">
            <span className="text-xs font-black uppercase text-yellow-500">Points Additionnels</span>
            <span className="text-yellow-400 font-black text-2xl drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]">{points}</span>
          </div>
          
          {Object.values(SpecialStat).map(stat => (
            <div key={stat} className="flex items-center justify-between mb-4 border-b border-green-900/30 pb-2 hover:bg-green-500/5 transition-colors px-1">
              <span className="w-24 font-black uppercase text-[11px] tracking-tight">{stat}</span>
              <div className="flex items-center gap-5">
                <button 
                  onClick={() => updateStat(stat, -1)}
                  className="w-8 h-8 flex items-center justify-center border-2 border-green-500 hover:bg-green-500 hover:text-black transition-all font-black active:scale-90"
                >-</button>
                <span className="w-6 text-center text-2xl font-black text-green-400 tabular-nums">{stats[stat]}</span>
                <button 
                  onClick={() => updateStat(stat, 1)}
                  className="w-8 h-8 flex items-center justify-center border-2 border-green-500 hover:bg-green-500 hover:text-black transition-all font-black active:scale-90"
                >+</button>
              </div>
            </div>
          ))}
        </div>
        
        <div className="flex flex-col gap-4">
          <div className="bg-green-500/5 p-5 border border-green-500/20 text-[11px] text-green-300/80 italic space-y-4 leading-relaxed font-bold">
            <p><strong className="text-green-500 uppercase not-italic block mb-1">Force :</strong> Puissance brute. Affecte les dégâts de mêlée et le transport.</p>
            <p><strong className="text-green-500 uppercase not-italic block mb-1">Perception :</strong> Sens aiguisés. Crucial pour la précision au combat.</p>
            <p><strong className="text-green-500 uppercase not-italic block mb-1">Endurance :</strong> Constitution. Détermine vos points de vie maximaux.</p>
            <p><strong className="text-green-500 uppercase not-italic block mb-1">Charisme :</strong> Force de persuasion. Ouvre des portes sans violence.</p>
            <p><strong className="text-green-500 uppercase not-italic block mb-1">Intelligence :</strong> Savoir technique. Utile pour les technologies anciennes.</p>
            <p><strong className="text-green-500 uppercase not-italic block mb-1">Agilité :</strong> Réflexes. Vital pour la fuite et la rapidité d'action.</p>
            <p><strong className="text-green-500 uppercase not-italic block mb-1">Chance :</strong> Le destin. Influence les succès inattendus.</p>
          </div>
          <div className="mt-auto p-4 border border-red-900/30 bg-red-900/5 text-[9px] uppercase tracking-widest text-red-800 text-center font-black">
            Attention : Toute modification est irréversible après validation biométrique.
          </div>
        </div>
      </div>

      <button 
        disabled={points > 0}
        onClick={handleStart}
        className={`w-full p-6 font-black uppercase text-2xl border-4 shadow-xl transition-all transform ${points === 0 ? 'border-green-500 text-green-500 hover:bg-green-500 hover:text-black cursor-pointer active:scale-95 hover:shadow-[0_0_20px_rgba(0,255,65,0.4)]' : 'border-gray-800 text-gray-800 cursor-not-allowed'} `}
      >
        {points > 0 ? `Répartissez les points restants (${points})` : "Valider le profil & Entrer"}
      </button>
    </div>
  );
};

export default CharacterCreation;
