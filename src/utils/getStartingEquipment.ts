import { Item } from '../types';

export function getStartingEquipment(classId: string): Item[] {
  const equipment: Item[] = [];
  
  switch (classId) {
    case 'warrior':
      equipment.push(
        { id: 'eq_w_head', name: 'Gorro de Couro Velho', type: 'armor', slot: 'head', description: 'Gorro desgastado.', value: 5, equipped: true, bonuses: { defense: 1 } },
        { id: 'eq_w_chest', name: 'Peitoral Enferrujado', type: 'armor', slot: 'chest', description: 'Uma placa com ferrugem.', value: 15, equipped: true, bonuses: { defense: 2 } },
        { id: 'eq_w_hands', name: 'Luvas de Couro Gasto', type: 'armor', slot: 'hands', description: 'Protegem do frio e do atrito.', value: 3, equipped: true, bonuses: { defense: 0 } },
        { id: 'eq_w_legs', name: 'Calças de Pano Gasto', type: 'armor', slot: 'legs', description: 'Simples calças velhas.', value: 2, equipped: true, bonuses: { defense: 0 } },
        { id: 'eq_w_boots', name: 'Botas de Couro Gasto', type: 'armor', slot: 'boots', description: 'Solas quase no fim.', value: 5, equipped: true, bonuses: { defense: 1 } },
        { id: 'eq_w_weap', name: 'Espada de Ferro', type: 'weapon', slot: 'weapon', description: 'Cega, mas corta.', value: 20, equipped: true, bonuses: { attack: 2 } },
        { id: 'eq_w_off', name: 'Escudo de Madeira', type: 'armor', slot: 'offhand', description: 'Pode estilhaçar no próximo golpe.', value: 10, equipped: true, bonuses: { defense: 1 } }
      );
      break;
    case 'mage':
      equipment.push(
        { id: 'eq_m_head', name: 'Chapéu Puído', type: 'armor', slot: 'head', description: 'Dá um ar misterioso.', value: 5, equipped: true, bonuses: { defense: 0, maxEnergy: 5 } },
        { id: 'eq_m_chest', name: 'Veste de Aprendiz', type: 'armor', slot: 'chest', description: 'Fina demais para proteger.', value: 15, equipped: true, bonuses: { defense: 1, maxEnergy: 10 } },
        { id: 'eq_m_hands', name: 'Luvas de Seda', type: 'armor', slot: 'hands', description: 'Finas e elegantes.', value: 4, equipped: true, bonuses: { defense: 0 } },
        { id: 'eq_m_legs', name: 'Calças de Pano', type: 'armor', slot: 'legs', description: 'Confortáveis.', value: 2, equipped: true, bonuses: { defense: 0 } },
        { id: 'eq_m_boots', name: 'Sapatos Simples', type: 'armor', slot: 'boots', description: 'Sapatos de tecido.', value: 5, equipped: true, bonuses: { defense: 0 } },
        { id: 'eq_m_weap', name: 'Cajado Nodoso', type: 'weapon', slot: 'weapon2h', description: 'Focado para magias menores.', value: 25, equipped: true, bonuses: { attack: 1, intelligence: 1 } }
      );
      break;
    case 'rogue':
      equipment.push(
        { id: 'eq_r_head', name: 'Capuz Desgastado', type: 'armor', slot: 'head', description: 'Ajuda a esconder o rosto.', value: 10, equipped: true, bonuses: { defense: 1, agility: 1 } },
        { id: 'eq_r_chest', name: 'Armadura de Couro', type: 'armor', slot: 'chest', description: 'Couro fino e leve.', value: 20, equipped: true, bonuses: { defense: 1 } },
        { id: 'eq_r_hands', name: 'Luvas de Couro Preto', type: 'armor', slot: 'hands', description: 'Para não deixar digitais.', value: 6, equipped: true, bonuses: { defense: 0, agility: 1 } },
        { id: 'eq_r_legs', name: 'Calças Escuras', type: 'armor', slot: 'legs', description: 'Ideais para a noite.', value: 5, equipped: true, bonuses: { defense: 0 } },
        { id: 'eq_r_boots', name: 'Botas Silenciosas', type: 'armor', slot: 'boots', description: 'Solas macias.', value: 10, equipped: true, bonuses: { defense: 1 } },
        { id: 'eq_r_weap', name: 'Adaga de Ferro Baixo', type: 'weapon', slot: 'weapon', description: 'Rápida e letal.', value: 15, equipped: true, bonuses: { attack: 1 } },
        { id: 'eq_r_off', name: 'Adaga Curta', type: 'armor', slot: 'offhand', description: 'Para parry e cortes ágeis.', value: 10, equipped: true, bonuses: { attack: 1 } }
      );
      break;
    case 'paladin':
      equipment.push(
        { id: 'eq_p_head', name: 'Elmo Amassado', type: 'armor', slot: 'head', description: 'Protetor mas desconfortável.', value: 10, equipped: true, bonuses: { defense: 1 } },
        { id: 'eq_p_chest', name: 'Cota de Malha Velha', type: 'armor', slot: 'chest', description: 'Pesada.', value: 25, equipped: true, bonuses: { defense: 2 } },
        { id: 'eq_p_hands', name: 'Manoplas Enferrujadas', type: 'armor', slot: 'hands', description: 'Pesadas e barulhentas.', value: 10, equipped: true, bonuses: { defense: 1 } },
        { id: 'eq_p_legs', name: 'Calças Acolchoadas', type: 'armor', slot: 'legs', description: 'Para aguentar a cota de malha.', value: 8, equipped: true, bonuses: { defense: 1 } },
        { id: 'eq_p_boots', name: 'Botas de Cobre', type: 'armor', slot: 'boots', description: 'Tinem ao andar.', value: 12, equipped: true, bonuses: { defense: 1 } },
        { id: 'eq_p_weap', name: 'Martelo Simples', type: 'weapon', slot: 'weapon', description: 'Para esmagar crânios hereges.', value: 15, equipped: true, bonuses: { attack: 2 } },
        { id: 'eq_p_off', name: 'Escudo Divino Gasto', type: 'armor', slot: 'offhand', description: 'Símbolo desbotado.', value: 20, equipped: true, bonuses: { defense: 1, maxHp: 5 } }
      );
      break;
    case 'hunter':
      equipment.push(
        { id: 'eq_h_head', name: 'Capuz de Caça', type: 'armor', slot: 'head', description: 'Cheira a floresta.', value: 8, equipped: true, bonuses: { defense: 1 } },
        { id: 'eq_h_chest', name: 'Jaqueta de Pele', type: 'armor', slot: 'chest', description: 'Quente.', value: 18, equipped: true, bonuses: { defense: 1 } },
        { id: 'eq_h_hands', name: 'Luvas de Peles', type: 'armor', slot: 'hands', description: 'Firmes para segurar o arco.', value: 5, equipped: true, bonuses: { defense: 1 } },
        { id: 'eq_h_legs', name: 'Calças de Couro', type: 'armor', slot: 'legs', description: 'Resistentes.', value: 10, equipped: true, bonuses: { defense: 1 } },
        { id: 'eq_h_boots', name: 'Botas de Caminhada', type: 'armor', slot: 'boots', description: 'Para trilhas longas.', value: 10, equipped: true, bonuses: { defense: 1 } },
        { id: 'eq_h_weap', name: 'Arco Curto Velho', type: 'weapon', slot: 'weapon2h', description: 'Não muito tenso.', value: 20, equipped: true, bonuses: { attack: 2 } }
      );
      break;
    default:
      equipment.push(
        { id: 'eq_gen_weap', name: 'Arma Inicial', type: 'weapon', slot: 'weapon', description: 'Uma arma simples.', value: 10, equipped: true, bonuses: { attack: 1 } }
      );
  }

  // All start with 2 basic potions
  equipment.push(
    { id: 'item_start_potion_1', name: 'Poção de Cura Menor', type: 'consumable', description: 'Restaura 30 pontos de Vida.', value: 15, statsModifier: { hp: 30 } },
    { id: 'item_start_potion_2', name: 'Poção de Cura Menor', type: 'consumable', description: 'Restaura 30 pontos de Vida.', value: 15, statsModifier: { hp: 30 } }
  );

  
  // Kit de Sobrevivência
  equipment.push(
    { id: 'item_torch', name: 'Tocha', type: 'equipment', description: 'Ilumina o caminho em cavernas escuras.', value: 5, equipped: false },
    { id: 'item_rations', name: 'Rações de Viagem', type: 'consumable', description: 'Comida seca para dias difíceis. Restaura 10 Energia.', value: 10, statsModifier: { energy: 10 } },
    { id: 'item_bedroll', name: 'Saco de Dormir', type: 'equipment', description: 'Permite descansar e recuperar energia mais rapidamente em acampamentos.', value: 25, equipped: false },
    { id: 'item_flint', name: 'Pederneira', type: 'equipment', description: 'Inicia fogueiras rapidamente.', value: 8, equipped: false }
  );

  return equipment;
}
