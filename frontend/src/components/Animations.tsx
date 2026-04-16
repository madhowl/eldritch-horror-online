import { useEffect, useState } from 'react';
import './Animations.css';

interface DiceRollProps {
  dice: number[];
  skill?: string;
  difficulty?: number;
  onSuccess?: () => void;
  onComplete?: () => void;
}

export function DiceRollAnimation({ dice, skill, difficulty, onSuccess, onComplete }: DiceRollProps) {
  const [rolling, setRolling] = useState(true);
  const [displayDice, setDisplayDice] = useState(dice.map(() => 1));

  useEffect(() => {
    const rollDuration = 1500;
    const intervalTime = 100;
    let elapsed = 0;

    const interval = setInterval(() => {
      elapsed += intervalTime;
      setDisplayDice(dice.map(() => Math.floor(Math.random() * 6) + 1));

      if (elapsed >= rollDuration) {
        clearInterval(interval);
        setDisplayDice(dice);
        setRolling(false);
        
        setTimeout(() => {
          onComplete?.();
        }, 1000);
      }
    }, intervalTime);

    return () => clearInterval(interval);
  }, [dice, onComplete]);

  const successCount = dice.filter(d => d >= (difficulty || 1)).length;
  const isSuccessful = successCount > 0;

  return (
    <div className="dice-roll-overlay">
      <div className="dice-roll-container">
        <div className="dice-roll-info">
          {skill && <span className="skill-name">Навык: {skill}</span>}
          {difficulty && <span className="difficulty">Сложность: {difficulty}</span>}
        </div>
        
        <div className="dice-container">
          {displayDice.map((value, index) => (
            <div 
              key={index} 
              className={`die ${rolling ? 'rolling' : ''} ${!rolling && value >= (difficulty || 1) ? 'success' : 'fail'}`}
            >
              <span className="die-value">{value}</span>
            </div>
          ))}
        </div>

        {!rolling && (
          <div className={`roll-result ${isSuccessful ? 'success' : 'fail'}`}>
            <span className="result-text">
              {isSuccessful ? '✅ Успех!' : '❌ Провал'}
            </span>
            <span className="result-detail">
              Успешных кубов: {successCount}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

interface CombatAnimationProps {
  attacker: string;
  defender: string;
  damage: number;
  onComplete?: () => void;
}

export function CombatAnimation({ attacker, defender, damage, onComplete }: CombatAnimationProps) {
  const [phase, setPhase] = useState<'attack' | 'hit' | 'damage'>('attack');

  useEffect(() => {
    const attackTimeout = setTimeout(() => {
      setPhase('hit');
      
      const hitTimeout = setTimeout(() => {
        setPhase('damage');
        
        const damageTimeout = setTimeout(() => {
          onComplete?.();
        }, 1000);

        return () => clearTimeout(hitTimeout);
      }, 500);

      return () => clearTimeout(hitTimeout);
    }, 800);

    return () => clearTimeout(attackTimeout);
  }, [onComplete]);

  return (
    <div className="combat-animation-overlay">
      <div className="combat-scene">
        <div className={`combatant attacker ${phase === 'attack' ? 'attacking' : ''}`}>
          <span className="combatant-icon">⚔️</span>
          <span className="combatant-name">{attacker}</span>
        </div>

        <div className="combat-effect">
          {phase === 'attack' && <span className="effect-attack">💥</span>}
          {phase === 'hit' && <span className="effect-hit">🎯</span>}
          {phase === 'damage' && (
            <span className="effect-damage">-{damage} ❤️</span>
          )}
        </div>

        <div className={`combatant defender ${phase === 'hit' || phase === 'damage' ? 'hit' : ''}`}>
          <span className="combatant-icon">👹</span>
          <span className="combatant-name">{defender}</span>
          {phase === 'damage' && (
            <span className="damage-indicator">-{damage}</span>
          )}
        </div>
      </div>
    </div>
  );
}

interface PortalOpenAnimationProps {
  location: string;
  onComplete?: () => void;
}

export function PortalOpenAnimation({ location, onComplete }: PortalOpenAnimationProps) {
  const [phase, setPhase] = useState<'appear' | 'open' | 'active'>('appear');

  useEffect(() => {
    const appearTimeout = setTimeout(() => {
      setPhase('open');
      
      const openTimeout = setTimeout(() => {
        setPhase('active');
        
        const activeTimeout = setTimeout(() => {
          onComplete?.();
        }, 1500);

        return () => clearTimeout(activeTimeout);
      }, 1000);

      return () => clearTimeout(openTimeout);
    }, 500);

    return () => clearTimeout(appearTimeout);
  }, [onComplete]);

  return (
    <div className="portal-animation-overlay">
      <div className={`portal ${phase}`}>
        <div className="portal-ring ring-1"></div>
        <div className="portal-ring ring-2"></div>
        <div className="portal-ring ring-3"></div>
        <div className="portal-center">
          <span className="portal-icon">🌀</span>
        </div>
        <div className="portal-location">{location}</div>
      </div>
    </div>
  );
}

interface SanityLossAnimationProps {
  amount: number;
  onComplete?: () => void;
}

export function SanityLossAnimation({ amount, onComplete }: SanityLossAnimationProps) {
  useEffect(() => {
    const timeout = setTimeout(() => {
      onComplete?.();
    }, 2000);

    return () => clearTimeout(timeout);
  }, [onComplete]);

  return (
    <div className="sanity-loss-overlay">
      <div className="sanity-loss-content">
        <span className="brain-icon">🧠</span>
        <span className="loss-amount">-{Math.abs(amount)}</span>
        <span className="loss-label">Рассудок</span>
      </div>
    </div>
  );
}

interface StaminaLossAnimationProps {
  amount: number;
  onComplete?: () => void;
}

export function StaminaLossAnimation({ amount, onComplete }: StaminaLossAnimationProps) {
  useEffect(() => {
    const timeout = setTimeout(() => {
      onComplete?.();
    }, 2000);

    return () => clearTimeout(timeout);
  }, [onComplete]);

  return (
    <div className="stamina-loss-overlay">
      <div className="stamina-loss-content">
        <span className="heart-icon">❤️</span>
        <span className="loss-amount">-{Math.abs(amount)}</span>
        <span className="loss-label">Здоровье</span>
      </div>
    </div>
  );
}

interface CardDrawAnimationProps {
  cardName: string;
  cardType: string;
  onComplete?: () => void;
}

export function CardDrawAnimation({ cardName, cardType, onComplete }: CardDrawAnimationProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    
    const timeout = setTimeout(() => {
      onComplete?.();
    }, 2000);

    return () => clearTimeout(timeout);
  }, [onComplete]);

  return (
    <div className="card-draw-overlay">
      <div className={`card-draw-card ${visible ? 'visible' : ''}`}>
        <div className="card-draw-header">
          <span className="card-type-badge">{cardType}</span>
        </div>
        <div className="card-draw-name">{cardName}</div>
        <div className="card-draw-reveal">Взята карта!</div>
      </div>
    </div>
  );
}

interface PhaseTransitionAnimationProps {
  fromPhase: string;
  toPhase: string;
  onComplete?: () => void;
}

export function PhaseTransitionAnimation({ fromPhase, toPhase, onComplete }: PhaseTransitionAnimationProps) {
  const [phase, setPhase] = useState<'out' | 'in'>('out');

  useEffect(() => {
    const outTimeout = setTimeout(() => {
      setPhase('in');
      
      const inTimeout = setTimeout(() => {
        onComplete?.();
      }, 1000);

      return () => clearTimeout(inTimeout);
    }, 800);

    return () => clearTimeout(outTimeout);
  }, [onComplete]);

  return (
    <div className="phase-transition-overlay">
      <div className={`phase-transition ${phase}`}>
        <div className="phase-out">
          <span className="phase-label">Завершается фаза:</span>
          <span className="phase-name">{fromPhase}</span>
        </div>
        <div className="phase-arrow">➡️</div>
        <div className="phase-in">
          <span className="phase-label">Начинается фаза:</span>
          <span className="phase-name highlight">{toPhase}</span>
        </div>
      </div>
    </div>
  );
}
