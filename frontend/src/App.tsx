import { useState, useEffect } from 'react';
import { useGameStore } from './hooks/useGameStore';
import GameLobby from './components/GameLobby';
import GameBoard from './components/GameBoard';
import './styles/global.css';

function App() {
  const { gameState, connect, disconnect } = useGameStore();
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    connect();
    setIsConnected(true);
    return () => disconnect();
  }, [connect, disconnect]);

  if (!isConnected) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <h1 className="game-title">Eldritch Horror</h1>
          <div className="loading-spinner"></div>
          <p className="loading-text">Загрузка...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {gameState?.status === 'waiting' ? (
        <GameLobby />
      ) : gameState?.status === 'playing' ? (
        <GameBoard />
      ) : (
        <div className="main-menu">
          <h1 className="game-title">Eldritch Horror</h1>
          <p className="game-subtitle">Online</p>
          <div className="menu-buttons">
            <button className="menu-btn" onClick={() => {
              const name = prompt('Введите ваше имя');
              if (name) useGameStore.getState().createRoom(name);
            }}>
              Создать игру
            </button>
            <button className="menu-btn" onClick={() => {
              const name = prompt('Введите ваше имя');
              const code = prompt('Введите код комнаты');
              if (name && code) useGameStore.getState().joinRoom(code, name);
            }}>
              Присоединиться
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;