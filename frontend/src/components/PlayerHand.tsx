import { useState, useCallback } from 'react';
import { Card, AssetCard, SpellCard, ConditionCard } from 'shared/types';
import './PlayerHand.css';

interface PlayerHandProps {
  cards: Card[];
  onPlayCard?: (card: Card) => void;
  onDiscardCard?: (card: Card) => void;
  maxCards?: number;
  showDetails?: boolean;
}

export function PlayerHand({ 
  cards, 
  onPlayCard, 
  onDiscardCard, 
  maxCards = 10,
  showDetails = false 
}: PlayerHandProps) {
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const handleCardClick = useCallback((card: Card) => {
    if (selectedCard?.id === card.id) {
      setSelectedCard(null);
      if (onPlayCard) {
        onPlayCard(card);
      }
    } else {
      setSelectedCard(card);
    }
  }, [selectedCard, onPlayCard]);

  const handleDiscard = useCallback((e: React.MouseEvent, card: Card) => {
    e.stopPropagation();
    if (onDiscardCard) {
      onDiscardCard(card);
    }
  }, [onDiscardCard]);

  const isOverLimit = cards.length > maxCards;

  return (
    <div className="player-hand-container">
      <div className="player-hand-header">
        <span className="hand-title">📦 Рука ({cards.length}/{maxCards})</span>
        {isOverLimit && (
          <span className="hand-warning">⚠️ Превышен лимит!</span>
        )}
      </div>

      <div className={`player-hand-cards ${isOverLimit ? 'over-limit' : ''}`}>
        {cards.map((card, index) => (
          <div
            key={card.id}
            className={`hand-card-wrapper ${selectedCard?.id === card.id ? 'selected' : ''} ${hoveredCard === card.id ? 'hovered' : ''}`}
            style={{ 
              transform: `rotate(${(index - (cards.length - 1) / 2) * 3}deg) translateY(${hoveredCard === card.id ? '-20px' : '0'})`,
              zIndex: hoveredCard === card.id ? 100 : index,
            }}
            onMouseEnter={() => setHoveredCard(card.id)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={() => handleCardClick(card)}
          >
            <div className="hand-card">
              <div className="card-face">
                <div className="card-type-badge">{getCardTypeIcon(card.type)}</div>
                <div className="card-name-small">{card.name}</div>
                {card.type === 'asset' && (
                  <div className="card-cost-display">💰 {(card as AssetCard).cost ?? '-'}</div>
                )}
                {card.type === 'spell' && (
                  <div className="card-cost-display">🧠 {(card as SpellCard).sanityCost} 💪 {(card as SpellCard).staminaCost}</div>
                )}
              </div>
              
              {onDiscardCard && (
                <button 
                  className="discard-btn"
                  onClick={(e) => handleDiscard(e, card)}
                  title="Сбросить карту"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Expanded view on hover */}
            {hoveredCard === card.id && (
              <div className="card-hover-detail">
                <div className="card-hover-name">{card.name}</div>
                <div className="card-hover-description">{card.description}</div>
                {showDetails && (
                  <div className="card-hover-stats">
                    <div className="stat-row">Тип: {card.type}</div>
                    <div className="stat-row">ID: {card.id}</div>
                  </div>
                )}
                {onPlayCard && (
                  <button className="play-card-btn" onClick={() => onPlayCard(card)}>
                    ▶️ Сыграть
                  </button>
                )}
              </div>
            )}
          </div>
        ))}

        {cards.length === 0 && (
          <div className="empty-hand-message">
            Нет карт в руке
          </div>
        )}
      </div>

      {/* Selected card detail panel */}
      {selectedCard && (
        <div className="selected-card-panel">
          <div className="selected-card-header">
            <span>{getCardTypeIcon(selectedCard.type)} {selectedCard.name}</span>
            <button className="close-btn" onClick={() => setSelectedCard(null)}>✕</button>
          </div>
          <div className="selected-card-body">
            <p className="card-full-description">{selectedCard.description}</p>
            
            {selectedCard.type === 'asset' && (
              <div className="card-extra-info">
                <div>Стоимость: {(selectedCard as AssetCard).cost ?? 'Бесплатно'}</div>
                <div>Требует рук: {(selectedCard as AssetCard).hands}</div>
                {Object.keys((selectedCard as AssetCard).bonuses).length > 0 && (
                  <div>
                    Бонусы:{' '}
                    {Object.entries((selectedCard as AssetCard).bonuses).map(([skill, value]) => (
                      <span key={skill} className="bonus-inline">+{value} {skill}</span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {selectedCard.type === 'spell' && (
              <div className="card-extra-info">
                <div>Стоимость рассудка: {(selectedCard as SpellCard).sanityCost}</div>
                <div>Стоимость здоровья: {(selectedCard as SpellCard).staminaCost}</div>
                {Object.keys((selectedCard as SpellCard).bonuses).length > 0 && (
                  <div>
                    Бонусы:{' '}
                    {Object.entries((selectedCard as SpellCard).bonuses).map(([skill, value]) => (
                      <span key={skill} className="bonus-inline">+{value} {skill}</span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {selectedCard.type === 'condition' && (
              <div className={`card-extra-info ${(selectedCard as ConditionCard).isNegative ? 'negative' : 'positive'}`}>
                <div>
                  {(selectedCard as ConditionCard).isNegative ? '😞 Негативный эффект' : '😊 Позитивный эффект'}
                </div>
                {Object.entries((selectedCard as ConditionCard).penalty).map(([skill, value]) => (
                  <span key={skill} className="penalty-inline">{value}{skill}</span>
                ))}
              </div>
            )}

            <div className="selected-card-actions">
              {onPlayCard && (
                <button className="action-btn-primary" onClick={() => onPlayCard(selectedCard)}>
                  ▶️ Сыграть карту
                </button>
              )}
              {onDiscardCard && (
                <button className="action-btn-secondary" onClick={() => onDiscardCard(selectedCard)}>
                  🗑️ Сбросить
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getCardTypeIcon(type: string): string {
  const icons: Record<string, string> = {
    asset: '📦',
    spell: '✨',
    condition: '⚠️',
    contact: '👤',
    event: '⚡',
    encounter: '🃏',
    mythos: '📜',
    rumor: '🗣️',
    'unique-asset': '⭐',
    character: '🎭',
    research: '🔍',
  };
  return icons[type] || '📄';
}
