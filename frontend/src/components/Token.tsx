import './Token.css';

interface TokenProps {
  type: 'clue' | 'money' | 'doom' | 'gate' | 'monster' | 'investigator';
  count?: number;
  onClick?: () => void;
  animated?: boolean;
}

export function Token({ type, count = 1, onClick, animated = false }: TokenProps) {
  const getTokenIcon = () => {
    switch (type) {
      case 'clue': return '🔍';
      case 'money': return '💰';
      case 'doom': return '💀';
      case 'gate': return '🌀';
      case 'monster': return '👹';
      case 'investigator': return '🕵️';
      default: return '🪙';
    }
  };

  const getTokenClass = () => {
    return `token-${type} ${animated ? 'animated' : ''}`;
  };

  return (
    <div 
      className={`token ${getTokenClass()}`}
      onClick={onClick}
    >
      <span className="token-icon">{getTokenIcon()}</span>
      {count > 1 && <span className="token-count">{count}</span>}
    </div>
  );
}

interface TokenPoolProps {
  clues?: number;
  money?: number;
  doom?: number;
  onClueClick?: () => void;
  onMoneyClick?: () => void;
  onDoomClick?: () => void;
}

export function TokenPool({ 
  clues = 0, 
  money = 0, 
  doom = 0,
  onClueClick,
  onMoneyClick,
  onDoomClick
}: TokenPoolProps) {
  return (
    <div className="token-pool">
      {clues > 0 && (
        <Token 
          type="clue" 
          count={clues} 
          onClick={onClueClick}
          animated={true}
        />
      )}
      {money > 0 && (
        <Token 
          type="money" 
          count={money} 
          onClick={onMoneyClick}
          animated={true}
        />
      )}
      {doom > 0 && (
        <Token 
          type="doom" 
          count={doom} 
          onClick={onDoomClick}
          animated={true}
        />
      )}
    </div>
  );
}
