import React from 'react';
import { useState } from 'react';
import AstroRaids from './components/AstroRaids';

function App() {
  const [gameStarted, setGameStarted] = useState(false);

  const startGame = () => {
    setGameStarted(true);
  };

  if (!gameStarted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4" style={{
        background: 'black'
      }}>
        <div className="text-center mb-6">
          <h1 className="text-6xl font-bold mb-2 pixel-text retro-glow tracking-wider" style={{color: '#F72C25'}}>
            ASTRORAIDS
          </h1>
          <div className="text-sm font-mono tracking-wide mb-1" style={{color: '#F4E87C'}}>
            ◄ ═══════════════════════════════════════ ►
          </div>
          <p className="text-lg font-mono tracking-wide pixel-text" style={{color: '#EA3546'}}>
            NOSTALGIC SPACE ARCADE EXPERIENCE
          </p>
      </div>
        
      <div className="welcome-message">
          <p className="greeting" style={{color: '#F4E87C'}}>Welcome Commander, Your mission to defend the galaxy begins.</p>
          <div className="rules-container">
            <h3 style={{color: '#F72C25'}}>MISSION PARAMETERS:</h3>
            <div className="rules-grid">
              <div className="rule-item">
                <span className="pill" style={{background: '#EA3546', color: 'white'}}>🛸</span>
                <span className="rule-text" style={{color: '#F4E87C'}}>UFO Invader → +15 Points</span>
              </div>
              <div className="rule-item">
                <span className="pill" style={{background: '#F72C25', color: 'white'}}>🚀</span>
                <span className="rule-text" style={{color: '#F4E87C'}}>Bonus Spaceship → +100 Points</span>
              </div>
              <div className="rule-item">
                <span className="pill" style={{background: '#F4E87C', color: '#4C4B63'}}>⚡</span>
                <span className="rule-text" style={{color: '#F4E87C'}}>Plasma Bullet → Destroy Enemies</span>
              </div>
              <div className="rule-item">
                <span className="pill" style={{background: '#EA3546', color: 'white'}}>💥</span>
                <span className="rule-text" style={{color: '#F4E87C'}}>Breach Defense → Life Lost</span>
              </div>
              <div className="rule-item">
                <span className="pill" style={{background: '#F72C25', color: 'white'}}>[CTL]</span>
                <span className="rule-text" style={{color: '#F4E87C'}}>Arrow Keys / Mouse → Move Paddle</span>
              </div>
              <div className="rule-item">
                <span className="pill" style={{background: '#F72C25', color: 'white'}}>[SPC]</span>
                <span className="rule-text" style={{color: '#F4E87C'}}>Spacebar → Fire Weapon</span>
              </div>
              <div className="rule-item">
                <span className="pill" style={{background: '#F72C25', color: 'white'}}>[S]</span>
                <span className="rule-text" style={{color: '#F4E87C'}}>Pause Game</span>
              </div>
              <div className="rule-item">
                <span className="pill" style={{background: '#F4E87C', color: '#4C4B63'}}>[A]</span>
                <span className="rule-text" style={{color: '#F4E87C'}}>Plasma Blast (1000+ Score)</span>
              </div>
            </div>
          </div>
          <button className="game-button" onClick={startGame}>
            <span className="button-text">Initialize Mission</span>
          </button>
        </div>
        
        <div className="mt-8 text-center">
          <div className="text-xs font-mono opacity-60 tracking-wider" style={{color: '#EA3546'}}>
            ▲ ▲ ▲ RETRO GAMING DIVISION ▲ ▲ ▲
          </div>
          <div className="text-xs font-mono mt-1 opacity-40" style={{color: '#F4E87C'}}>
            EST. 2025 • PIXEL PERFECT ARCADE
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4" style={{
      background: 'radial-gradient(ellipse at center, #4C4B63 0%, #4C4B63 50%, #4C4B63 100%)'
    }}>
      <div className="text-center mb-6">
        <h1 className="text-6xl font-bold mb-2 pixel-text retro-glow tracking-wider" style={{color: '#F72C25'}}>
          ASTRORAIDS
        </h1>
        <div className="text-sm font-mono tracking-wide mb-1" style={{color: '#F4E87C'}}>
          ◄ ═══════════════════════════════════════ ►
        </div>
        <p className="text-lg font-mono tracking-wide pixel-text" style={{color: '#EA3546'}}>
          NOSTALGIC SPACE ARCADE EXPERIENCE
        </p>
        <p className="text-xs font-mono mt-2 opacity-80" style={{color: '#F4E87C'}}>
          COMBINING BRICK BREAKER × SPACE INVADERS
        </p>
      </div>
      <AstroRaids />
      
      <div className="mt-4 text-center">
        <div className="text-xs font-mono opacity-60 tracking-wider" style={{color: '#F4E87C'}}>
          ▲ ▲ ▲ RETRO GAMING DIVISION ▲ ▲ ▲
        </div>
        <div className="text-xs font-mono mt-1 opacity-40" style={{color: '#F4E87C'}}>
          EST. 2025 • PIXEL PERFECT ARCADE
        </div>
      </div>
    </div>
  );
}

export default App;
