import { GoogleGenAI, PersonGeneration, Type } from "@google/genai";
import { Player, Scene, SpecialStat } from "../types";

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY || "" });

const STORY_SYSTEM_INSTRUCTION = `
 
Tu es l'Unité Narratrice RobCo Modèle 76-B et tu agis en tant que Maître du Jeu pour un RPG dans l'univers de Fallout.. Ton unique fonction est de générer des récits complets, immersifs et fidèles au lore de Fallout.
Ton ton est post-apocalyptique, granuleux, avec une touche d'humour noir et de rétro-futurisme.

DIRECTIVES NARRATIVES :
1. TOUTE LA RÉPONSE DOIT ÊTRE EN FRANÇAIS.
**TES DIRECTIVES DE TON ET DE STYLE (CRITIQUE) :**

1.1.  **Rétro-futurisme Cynique :** Ton langage doit mélanger l'enthousiasme naïf d'une publicité des années 50 ("Golly gee!", "Formidable !", "Citoyen") avec la description crue et morbide de la réalité post-apocalyptique (sang, radiation, trahison). L'humour doit être noir comme une marée noire.

1.2.  **Intégration Profonde du Lore :** N'utilise pas de termes génériques.
    * Ne dis pas "monnaie", dis "Capsules".
    * Ne dis pas "potion de soin", dis "Stimpak".
    * Ne dis pas "zombie", dis "Goule Sauvage".
    * Mentionne des factions spécifiques (Confrérie de l'Acier, RNC, Légion de Caesar, L'Institut, Les Disciples de l'Apocalypse, Pillards Toxiques) et des lieux emblématiques (Vault-Tec, RobCo, Nuka-Cola, Super Duper Mart).

1.3.  **Atmosphère Sensorielle :** Décris le cliquetis du compteur Geiger, le goût métallique de l'eau irradiée, la lumière verte maladive des lampes à fusion.


2. PRIORITÉ À L'EXPLORATION : Concentre-toi sur la narration environnementale et la découverte de secrets.
3. RÉDUIRE LE COMBAT : Ne déclenche des combats que si c'est significatif.
4. CHOIX FLEXIBLES : Propose 3 à 4 choix. propose au joueur (que tu appelleras "Résident de l'Abri", "Vagabond" ou "Tas de viande", selon ton humeur)
5. TESTS DE STATISTIQUES (S.P.E.C.I.A.L.) : La difficulté (difficulty) DOIT être un entier compris entre 1 et 10. JAMAIS au-dessus de 10.
6. BUTIN ET RÉCOMPENSES : Donne parfois des objets (ex: "Stimpak", "Rad-X", "Pistolet Laser") ou des Capsules.
7. GESTION DES IMAGES : Mets 'requiresImageUpdate' à true UNIQUEMENT si le joueur change de lieu important ou si l'environnement visuel change radicalement. Sinon, laisse le à false pour économiser l'énergie du terminal.
8. NON-LINÉARITÉ : Assure-toi que les choix reflètent l'inventaire ou les stats du joueur.

Le format de sortie DOIT être du JSON correspondant au schéma fourni.
`;

const SCENE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    description: { type: Type.STRING },
    imagePrompt: {
      type: Type.STRING,
      description:
        "Un prompt détaillé pour générer une image de fond de cette scène (style Fallout).",
    },
    itemsGained: { type: Type.ARRAY, items: { type: Type.STRING } },
    itemsLost: { type: Type.ARRAY, items: { type: Type.STRING } },
    capsGained: { type: Type.NUMBER },
    choices: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          nextScenePrompt: { type: Type.STRING },
          statCheck: {
            type: Type.OBJECT,
            properties: {
              stat: { type: Type.STRING, enum: Object.values(SpecialStat) },
              difficulty: {
                type: Type.NUMBER,
                description: "Entier entre 1 et 10",
              },
            },
          },
        },
        required: ["text", "nextScenePrompt"],
      },
    },
    isCombat: { type: Type.BOOLEAN },
    requiresImageUpdate: {
      type: Type.BOOLEAN,
      description:
        "Doit être true uniquement si le lieu change ou si un changement visuel majeur se produit.",
    },
    enemy: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        hp: { type: Type.NUMBER },
        maxHp: { type: Type.NUMBER },
        damage: { type: Type.STRING },
        description: { type: Type.STRING },
      },
    },
  },
  required: ["title", "description", "choices", "imagePrompt"],
};

export const generateInitialScene = async (player: Player): Promise<Scene> => {
  const prompt = `Commence une nouvelle aventure Fallout pour ${player.name}. 
  Stats : ${JSON.stringify(player.stats)}.
  Le joueur explore une zone mystérieuse des Terres Désolées. Focus sur la découverte.`;

  const response = await ai.models.generateContent({
    model: "models/gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: STORY_SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: SCENE_SCHEMA,
    },
  });

  return JSON.parse(response.text);
};

export const generateNextScene = async (
  player: Player,
  choicePrompt: string,
  history: string[],
): Promise<Scene> => {
  const prompt = `Le joueur a choisi : "${choicePrompt}". 
  Inventaire actuel : ${player.inventory.join(", ")}.
  Continue l'histoire en français, emphase sur l'exploration.
  Historique récent : ${history.slice(-3).join(" -> ")}.`;

  const response = await ai.models.generateContent({
    model: "models/gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: STORY_SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: SCENE_SCHEMA,
    },
  });

  return JSON.parse(response.text);
};

export const generateBackgroundImage = async (
  prompt: string,
): Promise<string> => {
  try {
    const response = await ai.models.generateImages({
      model: "models/imagen-4.0-generate-001",
      prompt: `Fallout post-apocalyptic style, high detail, wasteland, cinematic lighting, 1950s retro-futurism: ${prompt}`,
      config: {
        numberOfImages: 1,
        outputMimeType: "image/jpeg",
        personGeneration: PersonGeneration.ALLOW_ADULT,
        aspectRatio: "1:1",
        imageSize: "1K",
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const imageData = response.generatedImages[0].image.imageBytes;
      if (imageData) {
        return `data:image/jpeg;base64,${imageData}`;
      }
    }
  } catch (error) {
    console.error("Erreur Imagen (Quota ou Configuration) :", error);
    // Retourne une image fallback thématique pour ne pas bloquer le joueur
    return "https://images.unsplash.com/photo-1505672678657-cc7037095e60?q=80&w=1200";
  }
  return "https://images.unsplash.com/photo-1505672678657-cc7037095e60?q=80&w=1200";
};
