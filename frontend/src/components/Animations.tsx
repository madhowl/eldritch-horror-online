import { useState, useEffect } from 'react';
import './Animations.css';

interface AnimationProps {
  children?: React.ReactNode;
  type?: 'fadeIn' | 'slideIn' | 'zoomIn' | 'bounce' | 'pulse' | 'shake' | 'glow';
  duration?: number;
  delay?: number;
  onAnimationEnd?: () => void;
  repeat?: boolean;
}

export function Animated({ 
  children, 
  type = 'fadeIn', 
  duration = 0.3, 
  delay = 0,
  onAnimationEnd,
  repeat = false
}: AnimationProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay * 1000);
    return () => clearTimeout(timer);
  }, [delay]);

  const animationClass = `animate-${type}`;
  const style = {
    animationDuration: `${duration}s`,
    animationIterationCount: repeat ? 'infinite' : '1',
  };

  return (
    <div
      className={`${animationClass} ${isVisible ? 'visible' : 'hidden'}`}
      style={style}
      onAnimationEnd={onAnimationEnd}
    >
      {children}
    </div>
  );
}

interface DiceAnimationProps {
  diceCount: number;
  results?: number[];
  isRolling?: boolean;
  onComplete?: () => void;
}

export function DiceAnimation({ diceCount, results = [], isRolling = false, onComplete }: DiceAnimationProps) {
  const [displayedResults, setDisplayedResults] = useState<number[]>([]);
  const [rolling, setRolling] = useState(isRolling);

  useEffect(() => {
    if (isRolling) {
      setRolling(true);
      setDisplayedResults([]);
      
      // Simulate rolling animation
      const rollInterval = setInterval(() => {
        setDisplayedResults(
          Array(diceCount).fill(0).map(() => Math.floor(Math.random() * 6) + 1)
        );
      }, 100);

      // Stop rolling and show final results
      setTimeout(() => {
        clearInterval(rollInterval);
        setDisplayedResults(results.length > 0 ? results : Array(diceCount).fill(6));
        setRolling(false);
        if (onComplete) {
          setTimeout(onComplete, 500);
        }
      }, 1500);
    }
  }, [isRolling, diceCount, results, onComplete]);

  return (
    <div className="dice-animation-container">
      {Array(diceCount).fill(0).map((_, index) => (
        <div
          key={index}
          className={`die ${rolling ? 'rolling' : ''} ${displayedResults[index] >= 4 ? 'success' : 'failure'}`}
        >
          {rolling ? '?' : displayedResults[index]}
        </div>
      ))}
    </div>
  );
}

interface TokenAnimationProps {
  type: 'clue' | 'doom' | 'health' | 'sanity' | 'money';
  count: number;
  onChange?: (newCount: number) => void;
  animated?: boolean;
}

export function TokenAnimation({ type, count, onChange, animated = true }: TokenAnimationProps) {
  const [displayCount, setDisplayCount] = useState(count);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (count !== displayCount) {
      setAnimating(true);
      const diff = count - displayCount;
      const step = diff > 0 ? 1 : -1;
      const steps = Math.abs(diff);
      
      let currentStep = 0;
      const interval = setInterval(() => {
        currentStep++;
        setDisplayCount(prev => prev + step);
        
        if (currentStep >= steps) {
          clearInterval(interval);
          setAnimating(false);
        }
      }, 100);

      return () => clearInterval(interval);
    }
  }, [count, displayCount]);

  return (
    <div className={`token-animation-wrapper ${animating && animated ? 'animating' : ''}`}>
      <div className={`token ${type}`}>
        {type === 'clue' && '🔍'}
        {type === 'doom' && '💀'}
        {type === 'health' && '❤️'}
        {type === 'sanity' && '🧠'}
        {type === 'money' && '💰'}
      </div>
      <span className="token-count">{displayCount}</span>
    </div>
  );
}

interface CardDrawAnimationProps {
  cardName?: string;
  cardType?: string;
  onComplete?: () => void;
}

export function CardDrawAnimation({ cardName = 'Карта', cardType = '', onComplete }: CardDrawAnimationProps) {
  const [stage, setStage] = useState<'enter' | 'reveal' | 'done'>('enter');

  useEffect(() => {
    const revealTimer = setTimeout(() => setStage('reveal'), 400);
    const doneTimer = setTimeout(() => {
      setStage('done');
      if (onComplete) onComplete();
    }, 1200);

    return () => {
      clearTimeout(revealTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div className={`card-draw-animation ${stage}`}>
      <div className="card-draw-inner">
        <div className="card-back-face">
          <div className="mystic-eye">👁️</div>
        </div>
        {stage !== 'enter' && (
          <div className="card-front-face">
            <div className="card-type-label">{cardType}</div>
            <div className="card-name-label">{cardName}</div>
          </div>
        )}
      </div>
    </div>
  );
}

interface DamageAnimationProps {
  amount: number;
  type: 'damage' | 'heal' | 'sanity-loss' | 'sanity-gain';
  targetRef?: React.RefObject<HTMLElement>;
  onComplete?: () => void;
}

export function DamageAnimation({ amount, type, targetRef, onComplete }: DamageAnimationProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onComplete) onComplete();
    }, 1000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className={`damage-animation ${type}`}>
      <span className="damage-amount">
        {type.includes('loss') || type === 'damage' ? '-' : '+'}{Math.abs(amount)}
      </span>
      {type === 'damage' && <span className="damage-icon">⚔️</span>}
      {type === 'heal' && <span className="damage-icon">💚</span>}
      {type === 'sanity-loss' && <span className="damage-icon">🌀</span>}
      {type === 'sanity-gain' && <span className="damage-icon">✨</span>}
    </div>
  );
}

interface PhaseTransitionProps {
  fromPhase?: string;
  toPhase: string;
  onComplete?: () => void;
}

export function PhaseTransition({ fromPhase, toPhase, onComplete }: PhaseTransitionProps) {
  const [showing, setShowing] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowing(false);
      if (onComplete) setTimeout(onComplete, 300);
    }, 2000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className={`phase-transition ${showing ? 'active' : 'exiting'}`}>
      <div className="phase-content">
        {fromPhase && (
          <div className="phase-old animate-fadeOut">
            {fromPhase}
          </div>
        )}
        <div className="phase-divider">→</div>
        <div className="phase-new animate-slideInUp">
          {toPhase}
        </div>
      </div>
    </div>
  );
}

// Utility hook for managing animations
export function useAnimation(trigger: any, duration: number = 1000) {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (trigger) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), duration);
      return () => clearTimeout(timer);
    }
  }, [trigger, duration]);

  return isAnimating;
}

// Preset animation configurations
export const ANIMATION_PRESETS = {
  cardDraw: { type: 'slideIn' as const, duration: 0.4, delay: 0 },
  cardPlay: { type: 'zoomIn' as const, duration: 0.3, delay: 0 },
  damage: { type: 'shake' as const, duration: 0.5, delay: 0 },
  heal: { type: 'pulse' as const, duration: 0.6, delay: 0 },
  phaseChange: { type: 'fadeIn' as const, duration: 0.5, delay: 0.2 },
  tokenGain: { type: 'bounce' as const, duration: 0.4, delay: 0 },
  doomIncrease: { type: 'glow' as const, duration: 0.8, delay: 0, repeat: true },
};
