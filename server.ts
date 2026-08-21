import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { calculateTotalStats } from "./src/utils/gameRules";
import { REGIONAL_ENEMIES } from "./src/data/enemies";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "5mb" }));

// Lazy initializer for Gemini API client
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Resilient Gemini Generator with multi-model fallback and retry on 503/429
const CANDIDATE_MODELS = [
  "gemini-3.7-flash",
  "gemini-3.1-flash-lite",
  "gemini-flash-latest"
];

async function generateContentWithFallback(params: {
  contents: string;
  config: any;
}): Promise<string | null> {
  const ai = getAI();
  let lastError: any = null;

  for (const model of CANDIDATE_MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: params.config,
        });
        if (response && response.text) {
          return response.text;
        }
      } catch (err: any) {
        lastError = err;
        const errString = String(err?.message || err || "");
        const isTransient =
          err?.status === 503 ||
          err?.status === 429 ||
          errString.includes("503") ||
          errString.includes("429") ||
          errString.includes("high demand") ||
          errString.includes("UNAVAILABLE") ||
          errString.includes("RESOURCE_EXHAUSTED");

        if (isTransient && attempt === 0) {
          // Short delay before retry on same model
          await new Promise((resolve) => setTimeout(resolve, 600));
          continue;
        }
        // If it failed second attempt or not transient, break to next fallback model
        break;
      }
    }
  }

  console.warn("All candidate models failed, triggering procedural engine:", lastError?.message || lastError);
  return null;
}

// Fallback generator in case of network / key issues to always ensure seamless play
function generateFallbackStart(setting: any, character: any) {
  const isCyber = setting?.genre?.toLowerCase().includes("cyber") || setting?.title?.toLowerCase().includes("neo");
  const isSciFi = setting?.genre?.toLowerCase().includes("sci") || setting?.genre?.toLowerCase().includes("espa");
  const isApoc = setting?.genre?.toLowerCase().includes("apoc") || setting?.genre?.toLowerCase().includes("sobreviv");

  const location = isCyber
    ? "Distrito 09 - Beco das Luzes Quebradas"
    : isSciFi
    ? "Convés de Observação - Estação Érebo"
    : isApoc
    ? "Posto Avançado nas Ruínas de Vidro"
    : "Entrada do Vale das Sombras Antigas";

  const firstItem = isCyber
    ? { id: "item_cyber_1", name: "Injeção Nanomédica", type: "consumable", description: "Restaura 35 pontos de Vida instantaneamente.", value: 25, statsModifier: { hp: 35 } }
    : isSciFi
    ? { id: "item_scifi_1", name: "Célula de Energia Filtrada", type: "consumable", description: "Restaura 30 pontos de Energia.", value: 20, statsModifier: { energy: 30 } }
    : { id: "item_pot_1", name: "Elixir das Folhas Rubras", type: "consumable", description: "Restaura 30 pontos de Vida.", value: 20, statsModifier: { hp: 30 } };

  const secondItem = isCyber
    ? { id: "item_cyber_2", name: "Deck de Intrusão Portátil", type: "artifact", description: "Permite bypass em terminais de segurança básica.", value: 40 }
    : { id: "item_art_1", name: "Amuleto de Proteção Antigo", type: "artifact", description: "Aumenta a confiança e discernimento de perigos.", value: 35 };

  return {
    narration: `### O Despertar da Lenda em **${setting.title || "Terras Desconhecidas"}**\n\nVocê é **${character.name || "Aventureiro"}**, ${character.archetype || "Explorador"}. O ar ao seu redor está carregado de expectativa e perigo iminente.\n\nVocê se encontra em **${location}**. O cenário à sua frente está envolto em mistério, com ecos distantes revelando que forças antagônicas já estão em movimento.\n\nO destino deste mundo agora repousa em suas mãos. Cada ação determinará sua sobrevivência e o equilíbrio entre as facções locais.`,
    location,
    timeOfDay: "Crepúsculo",
    weather: isCyber ? "Chuva ácida persistente" : "Névoa gélida densa",
    impactSummary: ["Você deu seus primeiros passos e sua presença foi notada na região."],
    choices: [
      {
        id: "c1",
        text: "Examinar cautelosamente os arredores procurando rastros, armadilhas ou passagens secretas.",
        type: "action",
        riskLevel: "safe",
        requiredSkill: { attribute: "intelligence", dc: 10 },
        consequenceHint: "Pode revelar suprimentos ocultos ou evitar emboscadas."
      },
      {
        id: "c2",
        text: "Empunhar sua arma e avançar pelo caminho principal com passos firmes.",
        type: "combat",
        riskLevel: "moderate",
        requiredSkill: { attribute: "strength", dc: 12 },
        consequenceHint: "Atitude imponente que intimida rivais, mas chama atenção direta."
      },
      {
        id: "c3",
        text: "Mover-se furtivamente pelas sombras procurando ouvir conversas de sentinelas.",
        type: "stealth",
        riskLevel: "moderate",
        requiredSkill: { attribute: "agility", dc: 11 },
        consequenceHint: "Permite coletar informações valiosas sem ser descoberto."
      },
      {
        id: "c4",
        text: "Tentar canalizar sua energia e intuir a presença de perigos ou magia no ambiente.",
        type: "magic",
        riskLevel: "high",
        requiredSkill: { attribute: "charisma", dc: 13 },
        consequenceHint: "Pode sincronizar com as correntes de poder ou alertar entidades arcanas."
      }
    ],
    hpDelta: 0,
    energyDelta: 0,
    goldDelta: 0,
    itemsGained: [],
    itemsLost: [],
    questsUpdated: [
      {
        id: "q_main_1",
        title: "Primeiros Passos no Desconhecido",
        description: "Explore a área inicial, localize um aliado seguro e descubra o plano das facções rivais.",
        status: "active",
        reward: "60 XP e 30 Moedas de Ouro"
      }
    ],
    npcsMet: [
      {
        id: "npc_1",
        name: isCyber ? "Kaelen Vex, o Traficante de Dados" : "Eldrin, o Vigia Cauteloso",
        role: "Contato Inicial",
        attitude: "neutral",
        note: "Parece disposto a negociar informações vitais se você provar seu valor."
      }
    ],
    
            combatUpdate: {
              type: Type.OBJECT,
              properties: {
                inCombat: { type: Type.BOOLEAN, description: "True se o jogador está em combate no momento" },
                activeEnemies: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      name: { type: Type.STRING },
                      hp: { type: Type.INTEGER },
                      maxHp: { type: Type.INTEGER },
                      statusEffects: { type: Type.ARRAY, items: { type: Type.STRING } },
                      threatLevel: { type: Type.STRING }
                    },
                    required: ["id", "name", "hp", "maxHp", "statusEffects", "threatLevel"]
                  }
                }
              },
              required: ["inCombat", "activeEnemies"]
            },
            reputationChanges: [
      { faction: setting.factions?.[0]?.name || "Habitantes Locais", delta: 2, current: 2 }
    ]
  };
}

function generateFallbackTurn(
  choiceText: string,
  character: any,
  turnNumber: number,
  diceRollResult?: any
) {
  const isCriticalSuccess = diceRollResult?.critical && diceRollResult?.roll === 20;
  const isCriticalFail = diceRollResult?.critical && diceRollResult?.roll === 1;
  const isSuccess = diceRollResult ? diceRollResult.success : true;

  let outcomeNarration = "";
  let hpDelta = 0;
  let energyDelta = -5;
  let goldDelta = 5;
  let xpGained = 30;

  if (isCriticalSuccess) {
    outcomeNarration = `### ★ SUCESSO CRÍTICO MEMORÁVEL!\n\nVocê executa: *"${choiceText}"* com precisão e maestria impressionantes!\n\nSua ação não apenas atinge o objetivo com perfeição absoluta, como também desestabiliza completamente os planos de seus opositores. Um brilho de triunfo ilumina a cena enquanto você encontra recursos valiosos deixados para trás.`;
    hpDelta = 5;
    goldDelta = 25;
    xpGained = 60;
  } else if (isCriticalFail) {
    outcomeNarration = `### ☠ FALHA CRÍTICA PERIGOSA!\n\nAo tentar: *"${choiceText}"*, as coisas saem terrivelmente do controle!\n\nO chão cede ou uma armadilha é acionada no momento mais inoportuno. Você sofre um impacto doloroso e atrai olhares hostis na região antes de conseguir se recompor.`;
    hpDelta = -15;
    energyDelta = -10;
    xpGained = 15;
  } else if (isSuccess) {
    outcomeNarration = `### Consequência da Ação\n\nVocê decide: *"${choiceText}"*.\n\nCom determinação e agilidade, você executa o movimento com sucesso. O ambiente reage às suas escolhas: as testemunhas ao redor reconhecem sua capacidade e novos horizontes táticos se revelam diante de seus olhos.`;
    goldDelta = 10;
    xpGained = 35;
  } else {
    outcomeNarration = `### Desafio Imprevisto\n\nVocê tenta: *"${choiceText}"*, mas encontra uma resistência maior do que o esperado.\n\nApesar do contratempo e do cansaço acumulado, você consegue recuar a tempo de evitar um destino pior, adquirindo experiência com o erro.`;
    hpDelta = -5;
    energyDelta = -8;
    xpGained = 20;
  }

  return {
    narration: outcomeNarration,
    location: "Setor Avançado dos Ecos",
    timeOfDay: turnNumber % 2 === 0 ? "Noite Profunda" : "Alvorecer Dourado",
    weather: "Ventos cortantes entre as estruturas",
    impactSummary: [
      `A decisão de "${choiceText.substring(0, 45)}..." alterou o equilíbrio tático do local.`
    ],
    choices: [
      {
        id: `c_${Date.now()}_1`,
        text: "Avançar rapidamente explorando a brecha aberta na defesa inimiga.",
        type: "action",
        riskLevel: "moderate",
        requiredSkill: { attribute: "strength", dc: 12 },
        consequenceHint: "Pode consolidar uma posição tática vantajosa."
      },
      {
        id: `c_${Date.now()}_2`,
        text: "Procurar um local abrigado para recuperar o fôlego e examinar pistas.",
        type: "action",
        riskLevel: "safe",
        requiredSkill: { attribute: "intelligence", dc: 10 },
        consequenceHint: "Permite recuperar energia e formular um plano seguro."
      },
      {
        id: `c_${Date.now()}_3`,
        text: "Contornar pelas passagens secundárias buscando surpreender sentinelas.",
        type: "stealth",
        riskLevel: "high",
        requiredSkill: { attribute: "agility", dc: 13 },
        consequenceHint: "Grande risco com potencial de emboscada favorável."
      },
      {
        id: `c_${Date.now()}_4`,
        text: "Tentar negociar ou intimidar os presentes usando sua presença imponente.",
        type: "dialogue",
        riskLevel: "moderate",
        requiredSkill: { attribute: "charisma", dc: 11 },
        consequenceHint: "Pode transformar rivais em aliados temporários."
      }
    ],
    hpDelta,
    energyDelta,
    goldDelta,
    xpGained,
    itemsGained: [],
    itemsLost: [],
    questsUpdated: [],
    npcsMet: [],
    
            combatUpdate: {
              type: Type.OBJECT,
              properties: {
                inCombat: { type: Type.BOOLEAN, description: "True se o jogador está em combate no momento" },
                activeEnemies: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      name: { type: Type.STRING },
                      hp: { type: Type.INTEGER },
                      maxHp: { type: Type.INTEGER },
                      statusEffects: { type: Type.ARRAY, items: { type: Type.STRING } },
                      threatLevel: { type: Type.STRING }
                    },
                    required: ["id", "name", "hp", "maxHp", "statusEffects", "threatLevel"]
                  }
                }
              },
              required: ["inCombat", "activeEnemies"]
            },
            reputationChanges: []
  };
}

// 1. START CAMPAIGN
app.post("/api/rpg/start", async (req, res) => {
  try {
    const { setting, character } = req.body;
    if (!setting || !character) {
      return res.status(400).json({ error: "Configuração e personagem são obrigatórios." });
    }

    const ai = getAI();
    
    // Calculate total stats including equipment bonuses
    const totalStats = calculateTotalStats(character);
    
    const systemPrompt = `Você é o MESTRE DE RPG (Dungeon Master) de elite de um RPG textual imersivo em Português.
O mundo é: ${setting.title} (${setting.genre}).
Descrição do mundo: Um universo medieval épico, misturando a atmosfera sombria, heroica e a lore fantástica inspirada em "O Senhor dos Anéis", mas estruturado sob as mecânicas, economia de combate, facções e progressão de itens de "World of Warcraft" (WoW).
Facções existentes: ${JSON.stringify(setting.factions || [])}
Inimigos da Região (${character.race}): ${REGIONAL_ENEMIES[character.race as keyof typeof REGIONAL_ENEMIES] ? JSON.stringify(REGIONAL_ENEMIES[character.race as keyof typeof REGIONAL_ENEMIES]) : "Mundo aberto"}
Personagem: ${character.name} (Raça: ${character.race}, Classe: ${character.charClass})
Atributos Base e Bônus de Equipamento: Poder de Ataque (ATK): ${totalStats.attack}, Defesa (DEF): ${totalStats.defense}, Força: ${totalStats.attributes.strength}, Agilidade: ${totalStats.attributes.agility}, Inteligência: ${totalStats.attributes.intelligence}, Carisma: ${totalStats.attributes.charisma}, Vigor: ${totalStats.attributes.constitution}.

SUA MISSÃO:
Inicie a aventura com uma introdução vívida, atmosférica e envolvente em Markdown. Estabeleça o tom de uma terra em guerra. O jogador DEVE começar exatamente na capital ou cidade inicial de sua raça. Apresente um NPC imediatamente que oferece a primeira Missão (Quest) oficial. Lembre-se de incorporar mecânicas típicas de MMORPGs no flavor text (ex: gerenciamento de mana/energia, aggro, itens divididos por raridade: Incomum, Raro, Épico, Lendário).
Todas as respostas DEVEM ser em Português do Brasil com excelente gramática.

Você DEVE retornar estritamente um JSON com a estrutura especificada.`;

    const prompt = `Crie a cena inicial da campanha para o Herói ${character.name} (${character.race} ${character.charClass}) no cenário "${setting.title}".
Crie a introdução, localização exata (área inicial obrigatória: ${setting.initialScenario}), clima, 1 Missão Inicial (Quest) obrigatória dada por um NPC importante de sua facção natal, não dê nenhum item de inventário inicial (o jogador já possui todos os equipamentos) e crie 3 a 4 escolhas estratégicas (onde aceitar a missão deve ser uma delas).`;

    const text = await generateContentWithFallback({
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            narration: { type: Type.STRING, description: "Texto narrativo em Markdown rico" },
            location: { type: Type.STRING, description: "Nome evocativo do local atual" },
            timeOfDay: { type: Type.STRING, description: "Horário (ex: Alvorada, Meio-dia, Crepúsculo, Meia-noite)" },
            weather: { type: Type.STRING, description: "Condição climática" },
            impactSummary: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Resumo dos primeiros impactos no mundo"
            },
            choices: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  text: { type: Type.STRING, description: "Ação descrita para o jogador escolher" },
                  type: { type: Type.STRING, description: "action, dialogue, magic, stealth, combat" },
                  riskLevel: { type: Type.STRING, description: "safe, moderate, high, deadly" },
                  requiredSkill: {
                    type: Type.OBJECT,
                    properties: {
                      attribute: { type: Type.STRING, description: "strength, agility, intelligence, charisma, constitution" },
                      dc: { type: Type.INTEGER, description: "Dificuldade do teste d20 (8 a 18)" }
                    },
                    required: ["attribute", "dc"]
                  },
                  consequenceHint: { type: Type.STRING, description: "Dica das possíveis consequências" }
                },
                required: ["id", "text", "type", "riskLevel"]
              }
            },
            itemsGained: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  type: { type: Type.STRING, description: "weapon, armor, equipment, consumable, artifact, quest" },
                  slot: { type: Type.STRING, description: "head, chest, hands, legs, boots, weapon, weapon2h, offhand, quiver, accessory, ring1, ring2 (only if type is equipment, weapon, armor)" },
                  description: { type: Type.STRING },
                  value: { type: Type.INTEGER },
                  icon: { type: Type.STRING },
                  bonuses: {
                    type: Type.OBJECT,
                    description: "Bonus stats when equipped",
                    properties: {
                      attack: { type: Type.INTEGER },
                      defense: { type: Type.INTEGER },
                      maxHp: { type: Type.INTEGER },
                      maxEnergy: { type: Type.INTEGER },
                      strength: { type: Type.INTEGER },
                      agility: { type: Type.INTEGER },
                      intelligence: { type: Type.INTEGER },
                      charisma: { type: Type.INTEGER },
                      constitution: { type: Type.INTEGER }
                    }
                  }
                },
                required: ["id", "name", "type", "description", "value"]
              }
            },
            questsUpdated: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  status: { type: Type.STRING, description: "active, completed, failed" },
                  reward: { type: Type.STRING }
                },
                required: ["id", "title", "description", "status"]
              }
            },
            npcsMet: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  role: { type: Type.STRING },
                  attitude: { type: Type.STRING, description: "allied, friendly, neutral, wary, hostile" },
                  note: { type: Type.STRING }
                },
                required: ["id", "name", "role", "attitude", "note"]
              }
            },
            
            combatUpdate: {
              type: Type.OBJECT,
              properties: {
                inCombat: { type: Type.BOOLEAN, description: "True se o jogador está em combate no momento" },
                activeEnemies: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      name: { type: Type.STRING },
                      hp: { type: Type.INTEGER },
                      maxHp: { type: Type.INTEGER },
                      statusEffects: { type: Type.ARRAY, items: { type: Type.STRING } },
                      threatLevel: { type: Type.STRING }
                    },
                    required: ["id", "name", "hp", "maxHp", "statusEffects", "threatLevel"]
                  }
                }
              },
              required: ["inCombat", "activeEnemies"]
            },
            reputationChanges: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  faction: { type: Type.STRING },
                  delta: { type: Type.INTEGER },
                  current: { type: Type.INTEGER }
                },
                required: ["faction", "delta", "current"]
              }
            }
          },
          required: ["narration", "location", "timeOfDay", "weather", "choices", "questsUpdated", "npcsMet"]
        }
      }
    });

    if (!text) {
      return res.json(generateFallbackStart(setting, character));
    }
    const parsed = JSON.parse(text);
    return res.json(parsed);
  } catch (err: any) {
    console.error("Error in /api/rpg/start:", err);
    return res.json(generateFallbackStart(req.body?.setting || {}, req.body?.character || {}));
  }
});

// 2. PROCESS PLAYER TURN (ACTION & CONSEQUENCES)
app.post("/api/rpg/turn", async (req, res) => {
  try {
    const {
      setting,
      character,
      worldState,
      turnHistory,
      playerAction,
      diceRollResult,
      quests,
      npcs,
      bestiary
    } = req.body;

    const ai = getAI();
    const recentHistory = (turnHistory || []).slice(-3).map((t: any) => ({
      turn: t.turnNumber,
      action: t.playerAction,
      outcome: t.narration?.substring(0, 180) + "...",
      impacts: t.impactSummary
    }));

    const totalStats = calculateTotalStats(character);

    const systemPrompt = `Você é o MESTRE DE RPG (Dungeon Master) de um RPG interativo em Português.
CENÁRIO: Um mundo híbrido entre o épico sombrio de O Senhor dos Anéis e as mecânicas, facções e combates de World of Warcraft (WoW).
MUNDO ATUAL: Local: ${worldState.location}, Nível de Tensão: ${worldState.tensionLevel}/10, Facções e Reputações: ${JSON.stringify(worldState.factions || [])}.
INIMIGOS E LOOT REGIONAL: ${REGIONAL_ENEMIES[character.race as keyof typeof REGIONAL_ENEMIES] ? JSON.stringify(REGIONAL_ENEMIES[character.race as keyof typeof REGIONAL_ENEMIES]) : "Mundo aberto"}.
STATUS DE COMBATE: ${worldState.inCombat ? "EM COMBATE! Inimigos: " + JSON.stringify(worldState.activeEnemies || []) : "Fora de combate (Exploração Livre)"}.
PERSONAGEM: ${character.name}, ${character.race} ${character.charClass}, Nível ${character.level}.
STATUS TOTAL (C/ EQUIPAMENTOS): ATK: ${totalStats.attack}, DEF: ${totalStats.defense}, FOR: ${totalStats.attributes.strength}, AGI: ${totalStats.attributes.agility}, INT: ${totalStats.attributes.intelligence}, CAR: ${totalStats.attributes.charisma}, VIG: ${totalStats.attributes.constitution}.
STATUS ATUAL: Vida: ${character.hp}/${totalStats.maxHp}, Energia: ${character.energy}/${totalStats.maxEnergy}, Ouro: ${character.gold}.
INVENTÁRIO ATUAL: ${(character.inventory || []).map((i: any) => i.equipped ? `[EQP] ${i.name}` : i.name).join(", ")}.
MISSÕES ATIVAS: ${(quests || []).filter((q: any) => q.status === "active").map((q: any) => `[ID: ${q.id}] ${q.title} - ${q.description}`).join(" | ")}.
BESTIÁRIO CONHECIDO: ${(bestiary || []).map((c: any) => c.name).join(", ")}.

REGRA FUNDAMENTAL:
MODO DE COMBATE (ESTILO BALDUR'S GATE 3):
Quando o jogador encontrar um inimigo ou iniciar hostilidades, você DEVE retornar combatUpdate.inCombat como true, listar os inimigos atuais em activeEnemies com seus respectivos HPs, e FORÇAR o jogador a tomar ações de combate nas "choices". O combate não acaba até todos os inimigos chegarem a 0 HP ou o jogador fugir (ou morrer).
As opções ("choices") de combate DEVEM ser extremamente criativas, táticas e interativas (como em Baldur's Gate 3):
- Ex 1: "Empurrar o goblin no abismo" (requer Força)
- Ex 2: "Jogar uma garrafa de óleo e acender com magia"
- Ex 3: "Atacar o ponto fraco da carapaça" (ataque padrão, mas narrativo)
- Ex 4: "Fugir acrobaticamente pelas árvores"
O jogador também pode digitar livremente táticas mirabolantes.

Sua narração e o progresso do jogo devem adotar firmemente os tropos de WoW (Raridade de Loot: Comum, Incomum, Raro, Épico, Lendário; Missões (Quests) com objetivos claros; Combate com aggro, stuns, crits). Combine essa estrutura gamificada com a gravidade épica, paisagens grandiosas e os tons ameaçadores de Lord of the Rings.
As ações do jogador DEVEM ter consequências diretas e tangíveis!
${diceRollResult ? `TESTE DE DADO D20 REALIZADO:
- Atributo Testado: ${diceRollResult.attribute}
- Rolagem no D20: ${diceRollResult.roll} + Bônus (${diceRollResult.modifier}) = Total ${diceRollResult.total}
- Classe de Dificuldade (DC): ${diceRollResult.dc}
- Resultado: ${diceRollResult.critical ? (diceRollResult.roll === 20 ? "SUCESSO CRÍTICO!" : "FALHA CRÍTICA!") : (diceRollResult.success ? "SUCESSO!" : "FALHA!")}
Integre explicitamente o resultado desta rolagem na narrativa!` : ""}

Se a ação for perigosa ou falhar, puna o jogador com perda de Vida (hpDelta), Energia ou debuffs.
Se for um sucesso crítico, forneça "Loot Épico" ou descubra atalhos brilhantes.
SISTEMA DE LOOT AUTOMÁTICO: Sempre que um inimigo for derrotado (Comum, Sub-Chefe ou Chefe), você DEVE obrigatoriamente preencher o array "itemsGained" com itens do "lootTematico" fornecido acima, gerando os status do item. Inimigos Comuns = loot comum/incomum; Sub-Chefes = loot raro; Chefes = loot épico/lendário.
Sempre que possível, apresente NPCs oferecendo novas Quests (Missões) ou avance os passos de missões ativas. Para atualizar uma missão (questsUpdated), você DEVE usar o mesmo ID fornecido e alterar o status ("completed", "failed") ou manter "active" e atualizar a description.
Se encontrar um monstro/criatura nova na história, adicione-a OBRIGATORIAMENTE ao bestiário detalhando tipo (ex: Aberração, Fera, Humanóide, Morto-vivo - tipologia WoW), "threatLevel" (Baixa, Média, Alta, Chefe) e fraquezas/resistências.

ATENÇÃO: O MUNDO É EXTREMAMENTE PERIGOSO E LETAL. Se o jogador agir de forma imprudente, lutar contra inimigos fortes e rolar mal, ou falhar em situações de risco alto, ele PODE E DEVE MORRER. Puna severamente erros críticos drenando MUITO HP. 
Se os danos causados por uma escolha ou ataque do inimigo levarem a Vida (HP) do jogador a zero, você DEVE retornar "isGameOver" como true, narrar a morte gloriosa (ou trágica) no campo "narration", e preencher o "gameOverReason" resumindo como o herói pereceu.

Retorne SEMPRE JSON estrito.`;

    const prompt = `AÇÃO DO JOGADOR: "${playerAction}"
Histórico recente: ${JSON.stringify(recentHistory)}
Narre a consequência detalhada em Markdown (com estilo épico LOTR e mecânicas WoW), atualize ou ofereça novas missões de NPCs, conceda loot temático (usando cores ou termos de raridade), modifique status (HP/Energia) dependendo da ação, apresente novas escolhas estratégicas e registre qualquer criatura nova no bestiário.`;

    const text = await generateContentWithFallback({
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            narration: { type: Type.STRING, description: "Consequência narrativa detalhada em Markdown" },
            location: { type: Type.STRING, description: "Local atualizado" },
            timeOfDay: { type: Type.STRING },
            weather: { type: Type.STRING },
            impactSummary: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Lista de 1 a 3 mudanças permanentes causadas pela ação no mundo"
            },
            choices: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  text: { type: Type.STRING },
                  type: { type: Type.STRING },
                  riskLevel: { type: Type.STRING },
                  requiredSkill: {
                    type: Type.OBJECT,
                    properties: {
                      attribute: { type: Type.STRING },
                      dc: { type: Type.INTEGER }
                    },
                    required: ["attribute", "dc"]
                  },
                  consequenceHint: { type: Type.STRING }
                },
                required: ["id", "text", "type", "riskLevel"]
              }
            },
            hpDelta: { type: Type.INTEGER, description: "Mudança na vida (positivo para cura, negativo para dano, 0 se inalterado)" },
            energyDelta: { type: Type.INTEGER, description: "Mudança na energia" },
            goldDelta: { type: Type.INTEGER, description: "Moedas ganhas ou gastas" },
            xpGained: { type: Type.INTEGER, description: "XP ganho pelo jogador (ex: 20 a 100)" },
            itemsGained: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  type: { type: Type.STRING, description: "weapon, armor, equipment, consumable, artifact, quest" },
                  slot: { type: Type.STRING, description: "head, chest, hands, legs, boots, weapon, weapon2h, offhand, quiver, accessory, ring1, ring2 (only if type is equipment, weapon, armor)" },
                  description: { type: Type.STRING },
                  value: { type: Type.INTEGER },
                  icon: { type: Type.STRING },
                  bonuses: {
                    type: Type.OBJECT,
                    description: "Bonus stats when equipped",
                    properties: {
                      attack: { type: Type.INTEGER },
                      defense: { type: Type.INTEGER },
                      maxHp: { type: Type.INTEGER },
                      maxEnergy: { type: Type.INTEGER },
                      strength: { type: Type.INTEGER },
                      agility: { type: Type.INTEGER },
                      intelligence: { type: Type.INTEGER },
                      charisma: { type: Type.INTEGER },
                      constitution: { type: Type.INTEGER }
                    }
                  }
                },
                required: ["id", "name", "type", "description", "value"]
              }
            },
            itemsLost: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Nomes de itens consumidos ou perdidos"
            },
            creaturesEncountered: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  type: { type: Type.STRING },
                  description: { type: Type.STRING },
                  vulnerabilities: { type: Type.ARRAY, items: { type: Type.STRING } },
                  resistances: { type: Type.ARRAY, items: { type: Type.STRING } },
                  threatLevel: { type: Type.STRING, description: "Baixa, Média, Alta, Chefe" },
                  lore: { type: Type.STRING }
                },
                required: ["id", "name", "type", "description", "vulnerabilities", "resistances", "threatLevel", "lore"]
              },
              description: "Novos monstros ou inimigos encontrados ou enfrentados neste turno, se houver"
            },
            questsUpdated: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  status: { type: Type.STRING, description: "active, completed, failed" },
                  reward: { type: Type.STRING }
                },
                required: ["id", "title", "description", "status"]
              }
            },
            npcsMet: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  role: { type: Type.STRING },
                  attitude: { type: Type.STRING },
                  note: { type: Type.STRING }
                },
                required: ["id", "name", "role", "attitude", "note"]
              }
            },
            
            combatUpdate: {
              type: Type.OBJECT,
              properties: {
                inCombat: { type: Type.BOOLEAN, description: "True se o jogador está em combate no momento" },
                activeEnemies: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      name: { type: Type.STRING },
                      hp: { type: Type.INTEGER },
                      maxHp: { type: Type.INTEGER },
                      statusEffects: { type: Type.ARRAY, items: { type: Type.STRING } },
                      threatLevel: { type: Type.STRING }
                    },
                    required: ["id", "name", "hp", "maxHp", "statusEffects", "threatLevel"]
                  }
                }
              },
              required: ["inCombat", "activeEnemies"]
            },
            reputationChanges: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  faction: { type: Type.STRING },
                  delta: { type: Type.INTEGER },
                  current: { type: Type.INTEGER }
                },
                required: ["faction", "delta", "current"]
              }
            },
            isGameOver: { type: Type.BOOLEAN },
            gameOverReason: { type: Type.STRING }
          },
          required: ["narration", "location", "impactSummary", "choices"]
        }
      }
    });

    if (!text) {
      return res.json(generateFallbackTurn(playerAction, character, (turnHistory?.length || 1) + 1, diceRollResult));
    }
    const parsed = JSON.parse(text);
    return res.json(parsed);
  } catch (err: any) {
    console.error("Error in /api/rpg/turn:", err);
    return res.json(generateFallbackTurn(req.body?.playerAction || "Avançar", req.body?.character || {}, (req.body?.turnHistory?.length || 1) + 1, req.body?.diceRollResult));
  }
});

// 4. NPC DIALOGUE SYSTEM
app.post("/api/rpg/dialogue", async (req, res) => {
  try {
    const { npc, playerMessage, history, character, worldState } = req.body;
    
    const text = await generateContentWithFallback({
      contents: `Você é ${npc.name} (${npc.role}), um NPC neste universo de RPG sombrio e épico.
O jogador é ${character.name}, um ${character.race} ${character.charClass}.
Atitude atual em relação ao jogador: ${npc.attitude}.
Local atual: ${worldState.location}.

Histórico da conversa:
${history.map((h: any) => `[${h.speaker}]: ${h.text}`).join("\n")}

O JOGADOR LHE DIZ: "${playerMessage}"

Responda como o NPC no formato JSON estrito, incluindo as próximas escolhas de fala que o jogador poderá ter, e a mudança de afinidade (-10 a +10). Se a resposta revelar uma nova missão ou segredo, inclua em 'newQuest'.
`,
      config: {
        systemInstruction: "Você interpreta personagens de RPG de forma imersiva, dramática e coerente. Use JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            npcResponse: { type: Type.STRING },
            affinityDelta: { type: Type.INTEGER },
            newAttitude: { type: Type.STRING, enum: ['allied', 'friendly', 'neutral', 'wary', 'hostile'] },
            choices: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            newQuest: { 
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING }
              }
            }
          }
        }
      }
    });

    if (!text) throw new Error("Empty AI response");
    const parsed = JSON.parse(text);
    return res.json(parsed);

  } catch (err) {
    console.error("Error in /api/rpg/dialogue:", err);
    return res.json({
      npcResponse: "Não tenho mais nada a dizer. Deixe-me em paz.",
      affinityDelta: 0,
      newAttitude: req.body?.npc?.attitude || 'neutral',
      choices: ["Adeus."]
    });
  }
});

// 3. GENERATE CUSTOM SETTING BY AI PROMPT
app.post("/api/rpg/generate-setting", async (req, res) => {
  try {
    const { userPrompt } = req.body;

    const text = await generateContentWithFallback({
      contents: `Gere um universo de RPG fascinante e completo baseado na seguinte ideia do jogador: "${userPrompt}".
Crie título, gênero, descrição densa de lore, cenário inicial de abertura, 3 facções em conflito, 4 arquétipos recomendados de personagens com atributos sugeridos.`,
      config: {
        systemInstruction: "Você é um criador de universos de RPG (Worldbuilder) premiado. Responda em Português do Brasil em formato JSON estrito.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            genre: { type: Type.STRING },
            description: { type: Type.STRING },
            themeColor: { type: Type.STRING },
            icon: { type: Type.STRING },
            initialScenario: { type: Type.STRING },
            difficulty: { type: Type.STRING, description: "Normal, Desafiador, Hardcore" },
            factions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  reputation: { type: Type.INTEGER }
                },
                required: ["name", "description", "reputation"]
              }
            },
            suggestedArchetypes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  primaryAttribute: { type: Type.STRING },
                  startingItem: { type: Type.STRING }
                },
                required: ["name", "description", "primaryAttribute", "startingItem"]
              }
            }
          },
          required: ["title", "genre", "description", "initialScenario", "factions", "suggestedArchetypes"]
        }
      }
    });

    if (!text) {
      // Fallback custom setting
      return res.json({
        title: userPrompt ? `Crônicas de: ${userPrompt.substring(0, 30)}` : "Reino Esquecido dos Ecos",
        genre: "Fantasia & Mistério",
        description: `Um mundo forjado a partir da visão: "${userPrompt || "Um reino esquecido sob a névoa"}". Tensões antigas e mistérios arcanos definem o destino dos que ousam explorá-lo.`,
        themeColor: "from-amber-900 to-stone-900",
        icon: "compass",
        initialScenario: "Nos portões de uma fortaleza antiga envolta pela penumbra e segredos ancestrais.",
        difficulty: "Normal",
        factions: [
          { name: "Guardiões da Chama", description: "Defensores da ordem tradicional e dos segredos arcanos.", reputation: 5 },
          { name: "Pacto das Sombras", description: "Guilda clandestina de espiões e negociantes do submundo.", reputation: 0 },
          { name: "Povo Livre das Fronteiras", description: "Habitantes independentes que buscam autonomia total.", reputation: 10 }
        ],
        suggestedArchetypes: [
          { name: "Andarilho Arcano", description: "Conjurador pragmático guiado por instinto e saber proibido.", primaryAttribute: "Inteligência", startingItem: "Grimório de Bolso" },
          { name: "Guerreiro Veterano", description: "Combatente disciplinado com cicatrizes de mil batalhas.", primaryAttribute: "Força", startingItem: "Espada de Aço Forjado" },
          { name: "Ladino das Sombras", description: "Especialista em infiltração, venenos e negociação velada.", primaryAttribute: "Agilidade", startingItem: "Gazuas Mestras" },
          { name: "Diplomata Persuasivo", description: "Mestre em influenciar mentes e formar alianças improváveis.", primaryAttribute: "Carisma", startingItem: "Selo de Imunidade" }
        ]
      });
    }

    const parsed = JSON.parse(text);
    return res.json(parsed);
  } catch (err: any) {
    console.error("Error in /api/rpg/generate-setting:", err);
    return res.json({
      title: "Reino dos Ecos Ancestrais",
      genre: "Alta Fantasia",
      description: "Um universo vasto onde ruínas de civilizações perdidas guardam artefatos de poder incalculável.",
      themeColor: "from-purple-900 to-indigo-950",
      icon: "sparkles",
      initialScenario: "Diante de um monólito ressonante que começa a pulsar com sua aproximação.",
      difficulty: "Normal",
      factions: [
        { name: "Ordem do Zênite", description: "Cavaleiros e sábios dedicados à preservação da luz.", reputation: 10 },
        { name: "Irmandade de Ferro", description: "Mercenários práticos que só respeitam ouro e força.", reputation: 0 }
      ],
      suggestedArchetypes: [
        { name: "Cavaleiro do Crepúsculo", description: "Guerreiro versado em lâmina e proteção.", primaryAttribute: "Força", startingItem: "Escudo Blasé" },
        { name: "Místico Errante", description: "Buscador de verdades celestiais.", primaryAttribute: "Inteligência", startingItem: "Orbe Astral" }
      ]
    });
  }
});

// Vite middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`RPG Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
