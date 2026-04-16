import { useEffect, useRef, useState } from 'react';
import { Application, Container, Graphics, Text } from 'pixi.js';
import { useGameStore } from '../hooks/useGameStore';
import type { ActiveInvestigator, Card } from 'shared/types';
import { CardComponent } from './Card';
import { TokenPool } from './Token';
import { 
  DiceRollAnimation, 
  PhaseTransitionAnimation,
  CardDrawAnimation
} from './Animations';
import './GameBoard.css';

function GameBoard() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const { gameState, drawEncounter, nextPhase, rollDice, playerId } = useGameStore();
  const [showDice, setShowDice] = useState(false);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [showMythosCard, setShowMythosCard] = useState(false);

  const currentInvestigator = gameState?.investigators.find(
    (inv: ActiveInvestigator) => inv.playerId === playerId
  );
  const currentPhase = gameState?.currentPhase || 'mythos';
  const round = gameState?.round || 1;
  const investigators = gameState?.investigators || [];
  const monsters = gameState?.monsters || [];
  const portals = gameState?.portals || [];

  const PHASE_NAMES: Record<string, string> = {
    mythos: 'Мифос', encounter: 'Столкновение', upkeep: 'Подготовка',
    travel: 'Путешествие', action: 'Действие', ancient: 'Древний',
  };

  const LOCATIONS_MAP = [
    { id: 'london', name: 'Лондон', x: 280, y: 130 },
    { id: 'paris', name: 'Париж', x: 340, y: 150 },
    { id: 'rome', name: 'Рим', x: 410, y: 180 },
    { id: 'istanbul', name: 'Стамбул', x: 480, y: 200 },
    { id: 'cairo', name: 'Каир', x: 470, y: 290 },
    { id: 'mecca', name: 'Мекка', x: 540, y: 330 },
    { id: 'kongo', name: 'Конго', x: 430, y: 380 },
    { id: 'moscow', name: 'Москва', x: 540, y: 100 },
    { id: 'petrograd', name: 'Петроград', x: 570, y: 60 },
    { id: 'shanghai', name: 'Шанхай', x: 620, y: 170 },
    { id: 'beijing', name: 'Пекин', x: 660, y: 120 },
    { id: 'tokyo', name: 'Токио', x: 710, y: 150 },
    { id: 'sydney', name: 'Сидней', x: 730, y: 300 },
    { id: 'sanfrancisco', name: 'Сан-Франциско', x: 110, y: 170 },
    { id: 'chicago', name: 'Чикаго', x: 190, y: 150 },
    { id: 'newyork', name: 'Нью-Йорк', x: 260, y: 110 },
    { id: 'arkham', name: 'Аркхэм', x: 300, y: 90 },
    { id: 'mexico', name: 'Мехико', x: 150, y: 300 },
    { id: 'buenosaires', name: 'Буэнос-Айрес', x: 230, y: 420 },
    { id: 'rio', name: 'Рио', x: 280, y: 460 },
    { id: 'honolulu', name: 'Гонолулу', x: 60, y: 250 },
  ];

  const CONNECTIONS = [
    ['london', 'paris'], ['paris', 'rome'], ['rome', 'istanbul'],
    ['london', 'istanbul'], ['istanbul', 'cairo'], ['cairo', 'mecca'],
    ['cairo', 'kongo'], ['istanbul', 'moscow'], ['moscow', 'petrograd'],
    ['shanghai', 'beijing'], ['beijing', 'tokyo'], ['shanghai', 'tokyo'],
    ['tokyo', 'sydney'], ['shanghai', 'sydney'],
    ['sanfrancisco', 'chicago'], ['chicago', 'newyork'], ['newyork', 'arkham'],
    ['sanfrancisco', 'mexico'], ['chicago', 'mexico'],
    ['mexico', 'buenosaires'], ['buenosaires', 'rio'], ['buenosaires', 'kongo'],
    ['sanfrancisco', 'honolulu'], ['honolulu', 'tokyo'],
    ['rome', 'cairo'], ['london', 'newyork'],
  ];

  useEffect(() => {
    if (!canvasRef.current) return;

    const app = new Application();
    app.init({
      width: 800, height: 500, backgroundColor: 0x12121a, antialias: true,
    }).then(() => {
      canvasRef.current?.appendChild(app.canvas);
    });

    const board = new Container();
    app.stage.addChild(board);

    const bg = new Graphics();
    bg.rect(0, 0, 800, 500);
    bg.fill(0x0a0a0f);
    board.addChild(bg);

    // Draw connections
    CONNECTIONS.forEach(([from, to]) => {
      const a = LOCATIONS_MAP.find(l => l.id === from);
      const b = LOCATIONS_MAP.find(l => l.id === to);
      if (a && b) {
        const line = new Graphics();
        line.moveTo(a.x, a.y);
        line.lineTo(b.x, b.y);
        line.stroke({ width: 1, color: 0x3a3a4a });
        board.addChild(line);
      }
    });

    // Draw locations
    LOCATIONS_MAP.forEach(loc => {
      const marker = new Graphics();
      marker.circle(loc.x, loc.y, 14);
      marker.fill(0x1a1a2a);
      marker.stroke({ width: 2, color: 0x8b6914 });
      board.addChild(marker);

      const label = new Text({
        text: loc.name,
        style: { fontSize: 9, fill: 0xe8e4dc, fontFamily: 'Georgia' },
      });
      label.anchor.set(0.5, 0);
      label.x = loc.x;
      label.y = loc.y + 17;
      board.addChild(label);
    });

    // Draw investigators
    investigators.forEach((inv: ActiveInvestigator) => {
      const loc = LOCATIONS_MAP.find(l => l.id === inv.location);
      if (loc) {
        const invMarker = new Graphics();
        invMarker.circle(loc.x, loc.y, 10);
        invMarker.fill(0xc9a227);
        board.addChild(invMarker);

        const invLabel = new Text({
          text: inv.investigator.name.split(' ').pop(),
          style: { fontSize: 8, fill: 0xffffff, fontFamily: 'Georgia' },
        });
        invLabel.anchor.set(0.5, 0);
        invLabel.x = loc.x;
        invLabel.y = loc.y - 18;
        board.addChild(invLabel);
      }
    });

    // Draw monsters
    monsters.forEach((m: { location: string; name: string }) => {
      const loc = LOCATIONS_MAP.find(l => l.id === m.location);
      if (loc) {
        const mMarker = new Graphics();
        mMarker.circle(loc.x + 18, loc.y + 12, 6);
        mMarker.fill(0x8b2942);
        board.addChild(mMarker);
      }
    });

    // Draw portals
    portals.forEach((p: { location: string; monsterCount: number }) => {
      const loc = LOCATIONS_MAP.find(l => l.id === p.location);
      if (loc) {
        const pMarker = new Graphics();
        pMarker.circle(loc.x - 18, loc.y - 12, 8);
        pMarker.fill(0x4a3d6e);
        board.addChild(pMarker);
      }
    });

    appRef.current = app;
    return () => {
      try { app.destroy(true); } catch (e) { /* PixiJS 8 bug */ }
    };
  }, [gameState?.board, investigators, monsters, portals]);

  const handleRollDice = () => {
    const skill = 'luck';
    const difficulty = 4;
    rollDice(3, skill, difficulty);
  };

  const handleDrawCard = () => {
    drawEncounter();
  };

  const handleNextPhase = () => {
    nextPhase();
  };

  return (
    <div className="game-board">
      <div className="board-header">
        <div className="phase-indicator">
          {PHASE_NAMES[currentPhase] || currentPhase} • Раунд {round}
        </div>
        <div className="doom-counter">
          Doom: {gameState?.doom || 0}/{gameState?.doomTrack || 13}
          {gameState?.currentMythosCard && (
            <span className="mythos-card-inline" onClick={() => setShowMythosCard(true)}>
              {' '}📜 {gameState.currentMythosCard.name}
            </span>
          )}
        </div>
      </div>

      {showMythosCard && gameState?.currentMythosCard && (
        <div className="mythos-card-overlay" onClick={() => setShowMythosCard(false)}>
          <div className="mythos-card-detail">
            <h3>{gameState.currentMythosCard.name}</h3>
            <p>{gameState.currentMythosCard.description}</p>
            <p className="mythos-effect">{gameState.currentMythosCard.mythosEffect}</p>
          </div>
        </div>
      )}

      <div className="board-content">
        <div className="board-map" ref={canvasRef}></div>

        <div className="player-panel">
          <div className="panel-header">
            <div className="investigator-name">
              {currentInvestigator?.investigator.name || 'Не выбран'}
            </div>
            <div className="investigator-location">
              {LOCATIONS_MAP.find(l => l.id === currentInvestigator?.location)?.name || '—'}
            </div>
          </div>

          <div className="investigator-stats">
            <div className="stat-box">
              <div className="stat-label">Рассудок</div>
              <div className="stat-value sanity">
                {currentInvestigator?.sanity || 0}/{currentInvestigator?.investigator.maxSanity || 0}
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Здоровье</div>
              <div className="stat-value stamina">
                {currentInvestigator?.stamina || 0}/{currentInvestigator?.investigator.maxStamina || 0}
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Улики</div>
              <div className="stat-value clues">{currentInvestigator?.clues || 0}</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Деньги</div>
              <div className="stat-value money">${currentInvestigator?.money || 0}</div>
            </div>
          </div>

          <div className="player-hand">
            <div className="hand-title">Карты ({currentInvestigator?.hand?.length || 0})</div>
            <div className="cards-list-horizontal">
              {currentInvestigator?.hand?.map((card: Card) => (
                <CardComponent 
                  key={card.id} 
                  card={card} 
                  selected={selectedCard?.id === card.id}
                  onClick={() => setSelectedCard(card)}
                />
              ))}
              {(!currentInvestigator?.hand || currentInvestigator.hand.length === 0) && (
                <div className="card-item empty">Нет карт</div>
              )}
            </div>
          </div>

          <div className="token-section">
            <div className="section-title">Жетоны</div>
            <TokenPool 
              clues={currentInvestigator?.clues || 0}
              money={currentInvestigator?.money || 0}
              doom={gameState?.doom || 0}
            />
          </div>

          {selectedCard && (
            <div className="card-detail">
              <div className="card-detail-name">{selectedCard.name}</div>
              <div className="card-detail-desc">{selectedCard.description}</div>
              <button className="btn-sm" onClick={() => setSelectedCard(null)}>Закрыть</button>
            </div>
          )}

          {gameState?.currentRumor && (
            <div className="rumor-display">
              <div className="rumor-title">📜 Слух: {gameState.currentRumor.name}</div>
              <div className="rumor-desc">{gameState.currentRumor.description}</div>
              <div className="rumor-doom">Doom/ход: {gameState.currentRumor.doomPerTurn}</div>
            </div>
          )}
        </div>
      </div>

      <div className="board-footer">
        <button className="action-btn" onClick={handleRollDice}>🎲 Бросить кубы</button>
        <button className="action-btn" onClick={handleDrawCard}>🃏 Взять карту</button>
        <button className="action-btn" onClick={handleNextPhase}>⏭ Следующая фаза</button>
      </div>
    </div>
  );
}

export default GameBoard;
