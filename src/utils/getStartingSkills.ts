import { ClassSkill } from '../types';

export const getStartingSkills = (classId: string): ClassSkill[] => {
  switch (classId) {
    case 'warrior':
      return [
        { id: 'sk_war_1', name: 'Golpe Mortal', description: 'Um ataque brutal com a arma que causa alto dano físico e tem chance de sangramento.', energyCost: 15, type: 'attack', icon: 'Sword' },
        { id: 'sk_war_2', name: 'Grito de Batalha', description: 'Aumenta a Força temporariamente e chama a atenção (aggro) dos inimigos.', energyCost: 10, type: 'buff', icon: 'Flame' }
      ];
    case 'mage':
      return [
        { id: 'sk_mag_1', name: 'Bola de Fogo', description: 'Arremessa uma esfera flamejante explosiva que causa dano em área.', energyCost: 20, type: 'attack', icon: 'Flame' },
        { id: 'sk_mag_2', name: 'Nova Congelante', description: 'Congela inimigos próximos, impedindo que se movam temporariamente.', energyCost: 25, type: 'utility', icon: 'Sparkles' }
      ];
    case 'rogue':
      return [
        { id: 'sk_rog_1', name: 'Ataque Furtivo', description: 'Um golpe rápido no ponto cego do inimigo. Causa dano massivo se estiver oculto.', energyCost: 15, type: 'attack', icon: 'Crosshair' },
        { id: 'sk_rog_2', name: 'Passo das Sombras', description: 'Teleporta para as costas do alvo e aumenta a evasão.', energyCost: 20, type: 'utility', icon: 'Moon' }
      ];
    case 'paladin':
      return [
        { id: 'sk_pal_1', name: 'Golpe do Cruzado', description: 'Ataca com poder sagrado, causando dano e regenerando uma pequena quantidade de HP.', energyCost: 15, type: 'attack', icon: 'Sword' },
        { id: 'sk_pal_2', name: 'Luz Divina', description: 'Cura ferimentos severos de si mesmo ou de um aliado.', energyCost: 30, type: 'heal', icon: 'Shield' }
      ];
    case 'hunter':
      return [
        { id: 'sk_hun_1', name: 'Tiro Quimera', description: 'Um tiro duplo letal que causa dano da natureza.', energyCost: 20, type: 'attack', icon: 'Crosshair' },
        { id: 'sk_hun_2', name: 'Comando de Fera', description: 'Ordena que seu ajudante animal ataque o alvo com ferocidade.', energyCost: 15, type: 'attack', icon: 'User' }
      ];
    default:
      return [
        { id: 'sk_gen_1', name: 'Ataque Básico', description: 'Um ataque padrão utilizando toda a sua força.', energyCost: 5, type: 'attack', icon: 'Sword' }
      ];
  }
};
