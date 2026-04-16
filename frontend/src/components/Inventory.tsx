import { useState, useCallback } from 'react';
import { Card, AssetCard, SpellCard, ConditionCard, ContactCard } from 'shared/types';
import './Inventory.css';

interface InventoryProps {
  possessions: AssetCard[];
  spells: SpellCard[];
  conditions: ConditionCard[];
  contacts?: ContactCard[];
  clues: number;
  money: number;
  onUseItem?: (item: AssetCard | SpellCard) => void;
  onDiscardItem?: (item: AssetCard | SpellCard) => void;
  onRemoveCondition?: (condition: ConditionCard) => void;
}

export function Inventory({
  possessions,
  spells,
  conditions,
  contacts = [],
  clues,
  money,
  onUseItem,
  onDiscardItem,
  onRemoveCondition,
}: InventoryProps) {
  const [selectedTab, setSelectedTab] = useState<'possessions' | 'spells' | 'conditions' | 'contacts'>('possessions');
  const [selectedItem, setSelectedItem] = useState<AssetCard | SpellCard | ConditionCard | ContactCard | null>(null);

  const handleItemClick = useCallback((item: AssetCard | SpellCard | ConditionCard | ContactCard) => {
    if (selectedItem?.id === item.id) {
      setSelectedItem(null);
    } else {
      setSelectedItem(item);
    }
  }, [selectedItem]);

  const tabs = [
    { id: 'possessions', label: 'Вещи', icon: '📦', count: possessions.length },
    { id: 'spells', label: 'Заклинания', icon: '✨', count: spells.length },
    { id: 'conditions', label: 'Состояния', icon: '⚠️', count: conditions.length },
    { id: 'contacts', label: 'Контакты', icon: '👤', count: contacts.length },
  ] as const;

  return (
    <div className="inventory-container">
      {/* Resource Display */}
      <div className="inventory-resources">
        <div className="resource-item clue">
          <span className="resource-icon">🔍</span>
          <span className="resource-value">{clues}</span>
          <span className="resource-label">Улики</span>
        </div>
        <div className="resource-item money">
          <span className="resource-icon">💰</span>
          <span className="resource-value">${money}</span>
          <span className="resource-label">Деньги</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="inventory-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`inventory-tab ${selectedTab === tab.id ? 'active' : ''}`}
            onClick={() => setSelectedTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
            <span className="tab-count">{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="inventory-content">
        {selectedTab === 'possessions' && (
          <div className="inventory-grid">
            {possessions.map(item => (
              <div
                key={item.id}
                className={`inventory-item ${selectedItem?.id === item.id ? 'selected' : ''}`}
                onClick={() => handleItemClick(item)}
              >
                <div className="item-icon">📦</div>
                <div className="item-name">{item.name}</div>
                {item.cost !== undefined && (
                  <div className="item-cost">💰 {item.cost}</div>
                )}
                {item.hands > 0 && (
                  <div className="item-hands">👐 {item.hands}</div>
                )}
                {Object.keys(item.bonuses).length > 0 && (
                  <div className="item-bonuses">
                    {Object.entries(item.bonuses).map(([skill, value]) => (
                      <span key={skill} className="bonus-badge">+{value}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {possessions.length === 0 && (
              <div className="empty-inventory-message">Нет вещей</div>
            )}
          </div>
        )}

        {selectedTab === 'spells' && (
          <div className="inventory-grid">
            {spells.map(item => (
              <div
                key={item.id}
                className={`inventory-item spell ${selectedItem?.id === item.id ? 'selected' : ''}`}
                onClick={() => handleItemClick(item)}
              >
                <div className="item-icon">✨</div>
                <div className="item-name">{item.name}</div>
                <div className="spell-costs">
                  {item.sanityCost > 0 && (
                    <span className="cost-sanity">🧠 {item.sanityCost}</span>
                  )}
                  {item.staminaCost > 0 && (
                    <span className="cost-stamina">💪 {item.staminaCost}</span>
                  )}
                </div>
                {Object.keys(item.bonuses).length > 0 && (
                  <div className="item-bonuses">
                    {Object.entries(item.bonuses).map(([skill, value]) => (
                      <span key={skill} className="bonus-badge">+{value}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {spells.length === 0 && (
              <div className="empty-inventory-message">Нет заклинаний</div>
            )}
          </div>
        )}

        {selectedTab === 'conditions' && (
          <div className="inventory-grid">
            {conditions.map(item => (
              <div
                key={item.id}
                className={`inventory-item condition ${item.isNegative ? 'negative' : 'positive'} ${selectedItem?.id === item.id ? 'selected' : ''}`}
                onClick={() => handleItemClick(item)}
              >
                <div className="item-icon">{item.isNegative ? '😞' : '😊'}</div>
                <div className="item-name">{item.name}</div>
                <div className="condition-penalties">
                  {Object.entries(item.penalty).map(([skill, value]) => (
                    <span key={skill} className="penalty-badge">{value}</span>
                  ))}
                </div>
              </div>
            ))}
            {conditions.length === 0 && (
              <div className="empty-inventory-message">Нет состояний</div>
            )}
          </div>
        )}

        {selectedTab === 'contacts' && (
          <div className="inventory-grid">
            {contacts.map(item => (
              <div
                key={item.id}
                className={`inventory-item contact ${selectedItem?.id === item.id ? 'selected' : ''}`}
                onClick={() => handleItemClick(item)}
              >
                <div className="item-icon">👤</div>
                <div className="item-name">{item.name}</div>
                <div className="contact-location">📍 {item.location}</div>
                <div className="contact-bonus">{item.provideBonus}</div>
              </div>
            ))}
            {contacts.length === 0 && (
              <div className="empty-inventory-message">Нет контактов</div>
            )}
          </div>
        )}
      </div>

      {/* Selected Item Detail Panel */}
      {selectedItem && (
        <div className="inventory-detail-panel">
          <div className="detail-header">
            <span className="detail-title">
              {'type' in selectedItem && (
                <>
                  {selectedItem.type === 'asset' || selectedItem.type === 'unique-asset' ? '📦' : ''}
                  {selectedItem.type === 'spell' ? '✨' : ''}
                  {selectedItem.type === 'condition' ? '⚠️' : ''}
                  {selectedItem.type === 'contact' ? '👤' : ''}
                </>
              )}
              {selectedItem.name}
            </span>
            <button className="detail-close" onClick={() => setSelectedItem(null)}>✕</button>
          </div>
          
          <div className="detail-body">
            <p className="detail-description">{selectedItem.description}</p>
            
            {'cost' in selectedItem && selectedItem.cost !== undefined && (
              <div className="detail-stat">
                <strong>Стоимость:</strong> {selectedItem.cost}
              </div>
            )}
            
            {'hands' in selectedItem && (
              <div className="detail-stat">
                <strong>Требует рук:</strong> {selectedItem.hands}
              </div>
            )}
            
            {'sanityCost' in selectedItem && (
              <div className="detail-stat">
                <strong>Рассудок:</strong> {selectedItem.sanityCost}
              </div>
            )}
            
            {'staminaCost' in selectedItem && (
              <div className="detail-stat">
                <strong>Здоровье:</strong> {selectedItem.staminaCost}
              </div>
            )}
            
            {'bonuses' in selectedItem && Object.keys(selectedItem.bonuses).length > 0 && (
              <div className="detail-section">
                <strong>Бонусы:</strong>
                <div className="bonus-list">
                  {Object.entries(selectedItem.bonuses).map(([skill, value]) => (
                    <span key={skill} className="bonus-tag">+{value} {skill}</span>
                  ))}
                </div>
              </div>
            )}
            
            {'penalty' in selectedItem && Object.keys(selectedItem.penalty).length > 0 && (
              <div className="detail-section">
                <strong>Эффекты:</strong>
                <div className="penalty-list">
                  {Object.entries(selectedItem.penalty).map(([skill, value]) => (
                    <span key={skill} className="penalty-tag">{value} {skill}</span>
                  ))}
                </div>
              </div>
            )}
            
            {'location' in selectedItem && (
              <div className="detail-stat">
                <strong>Локация:</strong> {selectedItem.location}
              </div>
            )}
            
            {'provideBonus' in selectedItem && (
              <div className="detail-stat">
                <strong>Бонус:</strong> {selectedItem.provideBonus}
              </div>
            )}
          </div>
          
          <div className="detail-actions">
            {onUseItem && ('type' in selectedItem && (selectedItem.type === 'asset' || selectedItem.type === 'spell' || selectedItem.type === 'unique-asset')) && (
              <button 
                className="action-use" 
                onClick={() => onUseItem(selectedItem as AssetCard | SpellCard)}
              >
                ▶️ Использовать
              </button>
            )}
            {onDiscardItem && ('type' in selectedItem && (selectedItem.type === 'asset' || selectedItem.type === 'spell' || selectedItem.type === 'unique-asset')) && (
              <button 
                className="action-discard" 
                onClick={() => onDiscardItem(selectedItem as AssetCard | SpellCard)}
              >
                🗑️ Сбросить
              </button>
            )}
            {onRemoveCondition && ('type' in selectedItem && selectedItem.type === 'condition') && (
              <button 
                className="action-remove" 
                onClick={() => onRemoveCondition(selectedItem as ConditionCard)}
              >
                ✨ Снять
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
