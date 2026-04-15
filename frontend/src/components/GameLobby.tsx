import { useState } from 'react';
import { useGameStore } from '../hooks/useGameStore';
import type { Player, Investigator } from '../../shared/types';

function GameLobby() {
  const {
    gameState, createRoom, joinRoom, startGame, leaveRoom,
    selectInvestigator, selectedInvestigator, availableInvestigators, error, clearError,
  } = useGameStore();
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);

  const currentPlayer = gameState?.players[0];
  const roomId = gameState?.id || '';
  const myInvestigator = gameState?.investigators.find((inv: { playerId: string }) => inv.playerId === useGameStore.getState().playerId);
  const hasSelectedInvestigator = !!myInvestigator;

  const handleCreateRoom = () => {
    if (playerName.trim()) {
      createRoom(playerName.trim());
      setShowCreateModal(false);
    }
  };

  const handleJoinRoom = () => {
    if (roomCode.trim() && playerName.trim()) {
      joinRoom(roomCode.trim(), playerName.trim());
      setShowJoinModal(false);
    }
  };

  return (
    <div className="lobby">
      {error && (
        <div className="error-banner" onClick={clearError}>
          {error} <span className="error-close">✕</span>
        </div>
      )}

      {!gameState ? (
        <>
          <div className="main-menu">
            <h1 className="game-title">Eldritch Horror</h1>
            <p className="game-subtitle">Online</p>
            <div className="menu-buttons">
              <button className="menu-btn" onClick={() => setShowCreateModal(true)}>Создать игру</button>
              <button className="menu-btn" onClick={() => setShowJoinModal(true)}>Присоединиться</button>
            </div>
          </div>

          {showCreateModal && (
            <div className="modal-overlay">
              <div className="modal">
                <h2 className="modal-title">Создать игру</h2>
                <form onSubmit={(e) => { e.preventDefault(); handleCreateRoom(); }}>
                  <div className="modal-content">
                    <input type="text" placeholder="Ваше имя" value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)} className="input" autoFocus />
                  </div>
                  <div className="modal-actions">
                    <button type="button" className="action-btn" onClick={() => setShowCreateModal(false)}>Отмена</button>
                    <button type="submit" className="action-btn" disabled={!playerName.trim()}>Создать</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {showJoinModal && (
            <div className="modal-overlay">
              <div className="modal">
                <h2 className="modal-title">Присоединиться</h2>
                <form onSubmit={(e) => { e.preventDefault(); handleJoinRoom(); }}>
                  <div className="modal-content">
                    <input type="text" placeholder="Код комнаты" value={roomCode}
                      onChange={(e) => setRoomCode(e.target.value)} className="input" autoFocus />
                    <input type="text" placeholder="Ваше имя" value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)} className="input" />
                  </div>
                  <div className="modal-actions">
                    <button type="button" className="action-btn" onClick={() => setShowJoinModal(false)}>Отмена</button>
                    <button type="submit" className="action-btn" disabled={!roomCode.trim() || !playerName.trim()}>Присоединиться</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="lobby-room">
          <div className="lobby-header">
            <h2>Комната ожидания</h2>
            <div className="lobby-code">{roomId}</div>
          </div>

          <div className="players-list">
            {gameState.players.map((player: Player) => {
              const inv = gameState.investigators.find((i: { playerId: string }) => i.playerId === player.id);
              return (
                <div key={player.id} className={`player-card ${player.isHost ? 'host' : ''}`}>
                  <div className="player-icon">{inv ? '🕵️' : '🎭'}</div>
                  <span className="player-name">{player.name}</span>
                  {inv && <span className="player-investigator">{inv.investigator.name}</span>}
                  {player.isHost && <span className="host-badge">Хост</span>}
                </div>
              );
            })}
          </div>

          {!hasSelectedInvestigator && (
            <div className="investigator-selection">
              <h3>Выберите исследователя</h3>
              <div className="investigator-grid">
                {availableInvestigators.map((inv: Investigator) => (
                  <button key={inv.id} className={`investigator-card ${selectedInvestigator === inv.id ? 'selected' : ''}`}
                    onClick={() => selectInvestigator(inv.id)}>
                    <div className="inv-name">{inv.name}</div>
                    <div className="inv-stats">
                      <span>🧠{inv.maxSanity}</span>
                      <span>❤️{inv.maxStamina}</span>
                    </div>
                    <div className="inv-skills">
                      {Object.entries(inv.stats).map(([skill, val]) => (
                        <span key={skill} className="skill">{skill[0].toUpperCase()}: {val}</span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {hasSelectedInvestigator && (
            <div className="investigator-selected-msg">
              ✅ Вы играете за: <strong>{myInvestigator?.investigator.name}</strong>
            </div>
          )}

          <div className="lobby-actions">
            {currentPlayer?.isHost && (
              <button className="action-btn" onClick={startGame}
                disabled={gameState.players.length < 1 || gameState.investigators.length < gameState.players.length}>
                Начать игру
              </button>
            )}
            <button className="action-btn" onClick={leaveRoom}>Выйти</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default GameLobby;
