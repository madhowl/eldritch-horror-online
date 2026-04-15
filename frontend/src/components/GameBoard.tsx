import { useEffect, useRef, useState } from 'react';
import { Application, Container, Graphics, Text } from 'pixi.js';
import { useGameStore } from '../hooks/useGameStore';
import type { ActiveInvestigator } from 'shared/types';

function GameBoard() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const { gameState, drawEncounter, nextPhase } = useGameStore();
  const [showDice, setShowDice] = useState(false);
  const [diceResults, setDiceResults] = useState<number[]>([]);

  const currentPlayer = gameState?.players[0];
  const currentInvestigator = gameState?.investigators.find(
    (inv: ActiveInvestigator) => inv.playerId === currentPlayer?.id
  );
  const currentPhase = gameState?.currentPhase || 'mythos';
  const round = gameState?.round || 1;

  useEffect(() => {
    if (!canvasRef.current) return;

    const app = new Application();
    
    app.init({
      width: 800,
      height: 600,
      backgroundColor: 0x12121a,
      antialias: true,
    }).then(() => {
      if (canvasRef.current) {
        canvasRef.current.appendChild(app.canvas);
      }
    });

    const board = new Container();
    app.stage.addChild(board);

    const bg = new Graphics();
    bg.rect(0, 0, 800, 600);
    bg.fill(0x0a0a0f);
    board.addChild(bg);

    const locations = [
      { id: 'london', name: 'Лондон', x: 200, y: 150 },
      { id: 'paris', name: 'Париж', x: 320, y: 150 },
      { id: 'rome', name: 'Рим', x: 440, y: 150 },
      { id: 'beijing', name: 'Пекин', x: 600, y: 200 },
      { id: 'tokio', name: 'Токио', x: 680, y: 280 },
      { id: 'sanfrancisco', name: 'Сан-Франциско', x: 100, y: 300 },
      { id: 'mexico', name: 'Мехико', x: 150, y: 400 },
      { id: 'buenosaires', name: 'Буэнос-Айрес', x: 250, y: 450 },
      { id: 'cairo', name: 'Каир', x: 440, y: 300 },
      { id: 'istanbul', name: 'Стамбул', x: 440, y: 220 },
      { id: 'moscow', name: 'Москва', x: 520, y: 140 },
      { id: 'sydney', name: 'Сидней', x: 700, y: 450 },
    ];

    locations.forEach((loc) => {
      const marker = new Graphics();
      marker.circle(loc.x, loc.y, 20);
      marker.fill(0x1a1a2a);
      marker.stroke({ width: 2, color: 0x8b6914 });
      board.addChild(marker);

      const label = new Text({
        text: loc.name,
        style: {
          fontSize: 11,
          fill: 0xe8e4dc,
        },
      });
      label.x = loc.x - label.width / 2;
      label.y = loc.y + 25;
      board.addChild(label);
    });

    if (currentInvestigator) {
      const invMarker = new Graphics();
      const loc = locations.find((l) => l.id === currentInvestigator.location);
      if (loc) {
        invMarker.circle(loc.x, loc.y, 16);
        invMarker.fill(0xc9a227);
        board.addChild(invMarker);
      }
    }

    appRef.current = app;

    return () => {
      try {
        app.destroy(true);
      } catch (e) { /* PixiJS 8 cleanup bug */ }
    };
  }, []);

  const handleRollDice = () => {
    setShowDice(true);
    const results = Array.from({ length: 3 }, () => Math.floor(Math.random() * 6) + 1);
    setDiceResults(results);
    setTimeout(() => {
      setShowDice(false);
      setDiceResults([]);
    }, 2000);
  };

  return (
    <div className="game-board">
      <div className="board-header">
        <div className="phase-indicator">
          Фаза: {currentPhase === 'mythos' ? 'Мифос' :
                 currentPhase === 'encounter' ? 'Столкновение' :
                 currentPhase === 'upkeep' ? 'Подготовка' :
                 currentPhase === 'travel' ? 'Путешествие' :
                 currentPhase === 'action' ? 'Действие' : 'Древний'}
          {' '}• Раунд {round}
        </div>
        <div className="doom-counter">
          Doom: {gameState?.doom || 0}/{gameState?.doomTrack || 13}
          {gameState?.currentMythosCard && (
            <span className="mythos-card-name"> | {gameState.currentMythosCard.name}</span>
          )}
        </div>
      </div>

      <div className="board-content">
        <div className="board-map" ref={canvasRef}></div>

        <div className="player-panel">
          <div className="panel-header">
            <div className="investigator-name">
              {currentInvestigator?.investigator.name || 'Обследователь'}
            </div>
          </div>

          <div className="investigator-stats">
            <div className="stat-box">
              <div className="stat-label">Воля</div>
              <div className="stat-value health">
                {currentInvestigator?.sanity || 0}/{currentInvestigator?.investigator.maxSanity || 0}
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Вынос</div>
              <div className="stat-value health">
                {currentInvestigator?.stamina || 0}/{currentInvestigator?.investigator.maxStamina || 0}
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Улики</div>
              <div className="stat-value clues">{currentInvestigator?.clues || 0}</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Деньги</div>
              <div className="stat-value money">{currentInvestigator?.money || 0}</div>
            </div>
          </div>

          <div className="player-hand">
            <div className="hand-title">Карты на руке</div>
            <div className="cards-list">
              {currentInvestigator?.hand.map((card: { id: string; name: string }) => (
                <div key={card.id} className="card-item">
                  {card.name}
                </div>
              ))}
              {(!currentInvestigator?.hand || currentInvestigator.hand.length === 0) && (
                <div className="card-item empty">Нет карт</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="board-footer">
        <button className="action-btn" onClick={handleRollDice}>
          Бросить кубы
        </button>
        <button className="action-btn" onClick={drawEncounter}>
          Взять карту
        </button>
        <button className="action-btn" onClick={nextPhase}>
          Следующая фаза
        </button>
      </div>

      {showDice && (
        <div className="dice-overlay">
          <div className="dice-container">
            {diceResults.map((result, index) => (
              <div key={index} className="die">
                {result}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default GameBoard;