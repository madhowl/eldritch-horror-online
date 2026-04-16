import type { Card } from 'shared/types';
import './Card.css';

interface CardProps {
  card: Card;
  selected?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}

export function CardComponent({ card, selected = false, onClick, disabled = false }: CardProps) {
  const getCardTypeIcon = (type: string) => {
    switch (type) {
      case 'asset': return '🎒';
      case 'spell': return '✨';
      case 'condition': return '⚠️';
      case 'contact': return '👤';
      case 'encounter': return '⚔️';
      case 'mythos': return '👁️';
      case 'event': return '📅';
      case 'rumor': return '📜';
      default: return '🃏';
    }
  };

  const getCardTypeClass = (type: string) => {
    return `card-type-${type}`;
  };

  return (
    <div 
      className={`card-component ${getCardTypeClass(card.type)} ${selected ? 'selected' : ''} ${disabled ? 'disabled' : ''}`}
      onClick={!disabled ? onClick : undefined}
    >
      <div className="card-header">
        <span className="card-type-icon">{getCardTypeIcon(card.type)}</span>
        <span className="card-name">{card.name}</span>
      </div>
      <div className="card-image">
        <div className="card-art-placeholder">
          {getCardTypeIcon(card.type)}
        </div>
      </div>
      <div className="card-description">{card.description}</div>
      {card.type === 'asset' && card.assetStats && (
        <div className="card-stats">
          {card.assetStats.skill && (
            <div className="card-stat">
              <span className="stat-label">Навык:</span>
              <span className="stat-value">{card.assetStats.skill}</span>
            </div>
          )}
          {card.assetStats.modifier !== undefined && (
            <div className="card-stat">
              <span className="stat-label">Бонус:</span>
              <span className="stat-value">+{card.assetStats.modifier}</span>
            </div>
          )}
          {card.assetStats.price !== undefined && (
            <div className="card-stat">
              <span className="stat-label">Цена:</span>
              <span className="stat-value">${card.assetStats.price}</span>
            </div>
          )}
        </div>
      )}
      {card.type === 'spell' && card.spellStats && (
        <div className="card-stats">
          {card.spellStats.skill !== undefined && (
            <div className="card-stat">
              <span className="stat-label">Сложность:</span>
              <span className="stat-value">{card.spellStats.skill}</span>
            </div>
          )}
          {card.spellStats.combat !== undefined && (
            <div className="card-stat">
              <span className="stat-label">Урон:</span>
              <span className="stat-value">{card.spellStats.combat}</span>
            </div>
          )}
        </div>
      )}
      {card.type === 'condition' && card.conditionStats && (
        <div className="card-stats">
          {card.conditionStats.sanity !== undefined && (
            <div className="card-stat">
              <span className="stat-label">Рассудок:</span>
              <span className={`stat-value ${card.conditionStats.sanity < 0 ? 'negative' : ''}`}>
                {card.conditionStats.sanity > 0 ? '+' : ''}{card.conditionStats.sanity}
              </span>
            </div>
          )}
          {card.conditionStats.stamina !== undefined && (
            <div className="card-stat">
              <span className="stat-label">Здоровье:</span>
              <span className={`stat-value ${card.conditionStats.stamina < 0 ? 'negative' : ''}`}>
                {card.conditionStats.stamina > 0 ? '+' : ''}{card.conditionStats.stamina}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
