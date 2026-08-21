export const REGIONAL_ENEMIES: Record<string, { region: string; comuns: string[]; subChefes: string[]; chefes: string[]; lootTematico: { comuns: string[]; subChefes: string[]; chefes: string[] } }> = {
  "Humano": {
    region: "Arredores de Ventobravo",
    comuns: ["Bandido Defias", "Lobo Feroz", "Gnoll do Rio", "Miliciano Corrompido"],
    subChefes: ["Capitão Mercenário Renegado", "Mago das Sombras Menor", "Alfa da Matilha"],
    chefes: ["O Rei dos Ladrões", "Dragão Negro Jovem", "Lorde Necromante"],
    lootTematico: {
      comuns: ["Bandana Defias (Comum)", "Presa de Lobo (Comum)", "Adaga Enferrujada (Comum)", "Poção Menor de Cura (Incomum)"],
      subChefes: ["Manto do Traidor (Raro)", "Cajado do Cultista (Raro)", "Luvas de Cota de Malha Escura (Raro)", "Ouro Roubado (Incomum)"],
      chefes: ["Lâmina do Rei dos Ladrões (Épico)", "Escama Negra Intacta (Épico)", "Tomo da Necromancia (Lendário)"]
    }
  },
  "Elfo": {
    region: "Florestas de Valfenda",
    comuns: ["Aranha Gigante", "Espírito da Árvore Corrompido", "Troll da Floresta", "Morcego Sanguinário"],
    subChefes: ["Ent Decrépito", "Sacerdote Troll Sombrio", "Matriarca Aranha"],
    chefes: ["Rainha Aranha Tecelã das Sombras", "Aparição Élfica Antiga", "Avatar da Corrupção Florestal"],
    lootTematico: {
      comuns: ["Seda de Aranha (Comum)", "Galho Corrompido (Comum)", "Sangue de Morcego (Comum)"],
      subChefes: ["Casca de Árvore Petrificada (Raro)", "Máscara Vodu do Sacerdote (Raro)", "Veneno Paralisante Concentrado (Raro)"],
      chefes: ["Arco de Seda da Rainha (Épico)", "Coroa do Avatar Corrompido (Épico)", "Lágrima da Árvore Mãe (Lendário)"]
    }
  },
  "Anão": {
    region: "Montanhas de Altaforja",
    comuns: ["Trogg Escavador", "Golem Quebrado", "Urso das Neves", "Morcego de Caverna"],
    subChefes: ["Xamã Trogg", "Golem de Cerco Defeituoso", "Yeti Enraivecido"],
    chefes: ["O Rei Trogg", "Dragão Gélido", "Titã de Magma Desperto"],
    lootTematico: {
      comuns: ["Minério de Cobre (Comum)", "Engrenagem Enferrujada (Comum)", "Couro Gélido (Comum)", "Poção de Resistência ao Frio (Incomum)"],
      subChefes: ["Martelo de Pedra Trogg (Raro)", "Núcleo de Energia Defeituoso (Raro)", "Chifre de Yeti (Raro)"],
      chefes: ["Marreta do Rei Trogg (Épico)", "Sopro Engarrafado do Dragão Gélido (Épico)", "Martelo do Titã de Magma (Lendário)"]
    }
  },
  "Orc": {
    region: "Desfiladeiros de Orgrimmar",
    comuns: ["Centauro Saqueador", "Escorpião Gigante", "Javali Espinhoso", "Harpia Furiosa"],
    subChefes: ["Brutamontes Centauro", "Matriarca Escorpião", "Matriarca Harpia"],
    chefes: ["Khan dos Centauros", "Elementalista da Terra Ancestral", "Vorme da Areia Colossal"],
    lootTematico: {
      comuns: ["Ferradura Quebrada (Comum)", "Carapaça de Escorpião (Comum)", "Pena de Harpia (Comum)", "Poção da Fúria (Incomum)"],
      subChefes: ["Machado de Batalha Lascado (Raro)", "Ferrão Envenenado (Raro)", "Garras de Vento (Raro)"],
      chefes: ["Lança do Khan (Épico)", "Cajado da Terra Ancestral (Épico)", "Dente de Vorme Colossal (Lendário)"]
    }
  },
  "Goblin": {
    region: "Vilanova das Engrenagens",
    comuns: ["Pirata Contrabandista", "Rato Mutante Químico", "Robô de Limpeza Assassino", "Mercenário Ganancioso"],
    subChefes: ["Imediato Pirata", "Engenheiro Bombardeiro Maluco", "Mecha-Cão de Guarda"],
    chefes: ["Barão do Comércio Corrupto", "Mecha-Destruidor de Combate", "Kraken Poluído"],
    lootTematico: {
      comuns: ["Moeda Pirata (Comum)", "Fluido Químico Brilhante (Comum)", "Bateria Gasta (Comum)", "Dinamite Goblin (Incomum)"],
      subChefes: ["Sabre Pirata (Raro)", "Óculos de Engenheiro (Raro)", "Núcleo de Cão-Robô (Raro)"],
      chefes: ["Anel de Ouro do Barão (Épico)", "Lança-Chamas Portátil (Épico)", "Tentáculo Biomecânico do Kraken (Lendário)"]
    }
  }
};
