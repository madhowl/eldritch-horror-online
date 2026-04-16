import { Card, AssetCard, SpellCard, ConditionCard, ContactCard } from 'shared/types';
import './CardDisplay.css';

interface CardDisplayProps {
  card: Card;
  selected?: boolean;
  onClick?: () => void;
  size?: 'small' | 'medium' | 'large';
  showDetails?: boolean;
}

export function CardDisplay({ card, selected = false, onClick, size = 'medium', showDetails = false }: CardDisplayProps) {
  const getCardTypeIcon = (type: string) => {
    switch (type) {
      case 'asset': return '📦';
      case 'spell': return '✨';
      case 'condition': return '⚠️';
      case 'contact': return '👤';
      case 'event': return '⚡';
      case 'encounter': return '🃏';
      case 'mythos': return '📜';
      case 'rumor': return '🗣️';
      case 'unique-asset': return '⭐';
      case 'character': return '🎭';
      case 'research': return '🔍';
      default: return '📄';
    }
  };

  const getCardBorderColor = (type: string) => {
    switch (type) {
      case 'asset': return '#c9a227';
      case 'spell': return '#8b4d6e';
      case 'condition': return '#8b2942';
      case 'contact': return '#4a6e8b';
      case 'event': return '#6e4a8b';
      case 'encounter': return '#8b6914';
      case 'mythos': return '#4a3d6e';
      case 'rumor': return '#6e8b4a';
      default: return '#8b6914';
    }
  };

  const sizeClasses = {
    small: 'card-small',
    medium: 'card-medium',
    large: 'card-large',
  };

  const isAsset = card.type === 'asset' || card.type === 'unique-asset';
  const assetCard = card as AssetCard;
  const spellCard = card as SpellCard;
  const conditionCard = card as ConditionCard;
  const contactCard = card as ContactCard;

  return (
    <div
      className={`card-display ${sizeClasses[size]} ${selected ? 'selected' : ''}`}
      style={{ borderColor: getCardBorderColor(card.type) }}
      onClick={onClick}
    >
      <div className="card-header">
        <span className="card-type-icon">{getCardTypeIcon(card.type)}</span>
        <span className="card-type">{card.type}</span>
      </div>
      
      <div className="card-name">{card.name}</div>
      
      <div className="card-description">{card.description}</div>
      
      {isAsset && assetCard.cost !== undefined && (
        <div className="card-cost">💰 {assetCard.cost}</div>
      )}
      
      {isAsset && assetCard.hands > 0 && (
        <div className="card-hands">👐 {assetCard.hands}</div>
      )}
      
      {card.type === 'spell' && (
        <div className="card-spell-cost">
          {spellCard.sanityCost > 0 && <span className="sanity-cost">🧠 {spellCard.sanityCost}</span>}
          {spellCard.staminaCost > 0 && <span className="stamina-cost">💪 {spellCard.staminaCost}</span>}
        </div>
      )}
      
      {(isAsset || card.type === 'spell') && (
        <div className="card-bonuses">
          {Object.entries(assetCard.bonuses || spellCard.bonuses || {}).map(([skill, value]) => (
            <span key={skill} className="bonus-tag">
              {value > 0 ? '+' : ''}{value} {skill}
            </span>
          ))}
        </div>
      )}
      
      {card.type === 'condition' && (
        <div className={`card-condition ${conditionCard.isNegative ? 'negative' : 'positive'}`}>
          {conditionCard.isNegative ? '😞' : '😊'}
          {Object.entries(conditionCard.penalty).map(([skill, value]) => (
            <span key={skill} className="penalty-tag">
              {value}{skill}
            </span>
          ))}
        </div>
      )}
      
      {card.type === 'contact' && (
        <div className="card-contact-location">📍 {contactCard.location}</div>
      )}
      
      {showDetails && (
        <div className="card-details-expanded">
          <div className="card-id">ID: {card.id}</div>
        </div>
      )}
    </div>
  );
}
