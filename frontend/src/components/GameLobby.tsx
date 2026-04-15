import { useState } from 'react';
import { useGameStore } from '../hooks/useGameStore';

function GameLobby() {
  const { gameState, createRoom, joinRoom, startGame, leaveRoom } = useGameStore();
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);

  const handleCreateRoom = () => {
    if (playerName.trim()) {
      createRoom(playerName.trim());
      setShowCreateModal(false);
      setPlayerName('');
    }
  };

  const handleJoinRoom = () => {
    if (roomCode.trim() && playerName.trim()) {
      joinRoom(roomCode.trim(), playerName.trim());
      setShowJoinModal(false);
      setRoomCode('');
      setPlayerName('');
    }
  };

  const currentPlayer = gameState?.players[0];
  const roomId = gameState?.id || '';

  const handleNameCreate = (e: React.FormEvent) => {
    e.preventDefault();
    handleCreateRoom();
  };

  const handleNameJoin = (e: React.FormEvent) => {
    e.preventDefault();
    handleJoinRoom();
  };

  return (
    <div className="lobby">
      {!gameState ? (
        <>
          <div className="main-menu">
            <h1 className="game-title">Eldritch Horror</h1>
            <p className="game-subtitle">Online</p>
            <div className="menu-buttons">
              <button className="menu-btn" onClick={() => setShowCreateModal(true)}>
                Создать игру
              </button>
              <button className="menu-btn" onClick={() => setShowJoinModal(true)}>
                Присоединиться
              </button>
            </div>
          </div>

          {showCreateModal && (
            <div className="modal-overlay">
              <div className="modal">
                <h2 className="modal-title">Создать игру</h2>
                <form onSubmit={handleNameCreate}>
                  <div className="modal-content">
                    <input
                      type="text"
                      placeholder="Ваше имя"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      className="input"
                      autoFocus
                    />
                  </div>
                  <div className="modal-actions">
                    <button type="button" className="action-btn" onClick={() => setShowCreateModal(false)}>
                      Отмена
                    </button>
                    <button type="submit" className="action-btn" disabled={!playerName.trim()}>
                      Создать
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {showJoinModal && (
            <div className="modal-overlay">
              <div className="modal">
                <h2 className="modal-title">Присоединиться</h2>
                <form onSubmit={handleNameJoin}>
                  <div className="modal-content">
                    <input
                      type="text"
                      placeholder="Код комнаты"
                      value={roomCode}
                      onChange={(e) => setRoomCode(e.target.value)}
                      className="input"
                      autoFocus
                    />
                    <input
                      type="text"
                      placeholder="Ваше имя"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      className="input"
                    />
                  </div>
                  <div className="modal-actions">
                    <button type="button" className="action-btn" onClick={() => setShowJoinModal(false)}>
                      Отмена
                    </button>
                    <button type="submit" className="action-btn" disabled={!roomCode.trim() || !playerName.trim()}>
                      Присоединиться
                    </button>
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
            {gameState.players.map((player: { id: string; name: string; isHost: boolean }) => (
              <div key={player.id} className={`player-card ${player.isHost ? 'host' : ''}`}>
                <div className="player-icon">🎭</div>
                <span className="player-name">{player.name}</span>
                {player.isHost && <span className="host-badge">Хост</span>}
              </div>
            ))}
          </div>

          <div className="lobby-actions">
            {currentPlayer?.isHost && (
              <button
                className="action-btn"
                onClick={startGame}
                disabled={gameState.players.length < 1}
              >
                Начать игру
              </button>
            )}
            <button className="action-btn" onClick={leaveRoom}>
              Выйти
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default GameLobby;