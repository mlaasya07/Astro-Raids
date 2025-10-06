import React, { useRef, useEffect, useState } from "react";

// AstroRaids - Nostalgic Space Arcade Game
// A retro-styled hybrid combining Brick Breaker and Space Invaders
// Controls: ArrowLeft/ArrowRight to move paddle, Mouse to move, SPACE to shoot, S to pause, A for Plasma Blast

export default function AstroRaids() {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const pressedRef = useRef({});
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [message, setMessage] = useState("PRESS SPACE TO BEGIN MISSION");
  const [tabPaused, setTabPaused] = useState(false);
  const [imagesLoaded, setImagesLoaded] = useState({ spaceship: false, ufo: false });
  
  // Preload images
  const spaceshipImg = useRef(null);
  const ufoImg = useRef(null);
  
  useEffect(() => {
    spaceshipImg.current = new Image();
    ufoImg.current = new Image();
    
    spaceshipImg.current.onload = () => {
      setImagesLoaded(prev => ({ ...prev, spaceship: true }));
    };
    spaceshipImg.current.onerror = () => {
      setImagesLoaded(prev => ({ ...prev, spaceship: false }));
    };
    
    ufoImg.current.onload = () => {
      setImagesLoaded(prev => ({ ...prev, ufo: true }));
    };
    ufoImg.current.onerror = () => {
      setImagesLoaded(prev => ({ ...prev, ufo: false }));
    };
    
    spaceshipImg.current.src = '/spaceship.png';
    ufoImg.current.src = '/ufo.png';
  }, []);

  // Nostalgic retro color palette
  const COLORS = {
    bg: "#4C4B63",
    text: "#F4E87C",
    paddle: "#F72C25",
    alien: "#FF4444",
    bullet: "#F4E87C",
    levelText: "#F4E87C",
    border: "#F72C25",
    ui: "#F72C25",
    spaceship: "#EA3546",
    confetti: ["#F72C25", "#4C4B63", "#F4E87C", "#EA3546", "#FF4444"]
  };

  // Game configuration
  const GAME = useRef({
    width: 800,
    height: 560,
    paddleWidth: 120,
    paddleHeight: 16,
    paddleSpeed: 10,
    bulletSpeed: 9,
    alienRows: 1,
    alienCols: 5,
    alienPadding: 12,
    alienOffsetTop: 80,
    alienOffsetLeft: 50,
    alienHGap: 20,
    alienVGap: 18,
    alienSpeedX: 0.8,
    alienDropY: 25,
  });

  const stateRef = useRef({
    paddle: { x: 0, y: 0, w: GAME.current.paddleWidth, h: GAME.current.paddleHeight },
    bullets: [],
    aliens: [],
    spaceships: [],
    confetti: [],
    alienDir: 1, // 1 => right, -1 => left
    lastShot: 0,
    shotCooldown: 200, // ms
    lives: 3,
    levelUpFlash: 0,
    lastSpaceshipSpawn: 0,
    spaceshipCooldown: 20000, // 20 seconds
    plasmaBlastCooldown: 0,
  });

  // Initialize canvas size and game objects
  useEffect(() => {
    const c = canvasRef.current;
    const ratio = Math.min(1, window.devicePixelRatio || 1);
    GAME.current.width = Math.min(920, Math.max(640, window.innerWidth - 80));
    GAME.current.height = Math.floor((GAME.current.width * 0.7));
    c.width = GAME.current.width * ratio;
    c.height = GAME.current.height * ratio;
    c.style.width = GAME.current.width + "px";
    c.style.height = GAME.current.height + "px";
    const ctx = c.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    
    // Disable anti-aliasing for pixelated look
    ctx.imageSmoothingEnabled = false;

    resetLevel(level);

    function onKey(e) {
      pressedRef.current[e.code] = e.type === "keydown";
      // start on space
      if (e.type === "keydown") {
        if (!running && e.code === "Space") {
          setRunning(true);
          setMessage("");
        }
        if (e.code === "KeyS") {
          setPaused((p) => !p);
        }
        if (e.code === "KeyA") {
          // Plasma Blast: clear board if score is multiple of 1000
          if (score > 0 && score % 1000 === 0 && running && !paused && stateRef.current.plasmaBlastCooldown <= 0) {
            // Create massive explosion effect
            const G = GAME.current;
            for (let i = 0; i < 100; i++) {
              stateRef.current.confetti.push({
                x: Math.random() * G.width,
                y: Math.random() * G.height * 0.7,
                dx: (Math.random() - 0.5) * 15,
                dy: (Math.random() - 0.5) * 15 - 3,
                color: COLORS.confetti[Math.floor(Math.random() * COLORS.confetti.length)],
                size: 4 + Math.random() * 8,
                life: 3000 + Math.random() * 2000
              });
            }
            
            stateRef.current.aliens = [];
            stateRef.current.bullets = [];
            stateRef.current.spaceships = [];
            stateRef.current.plasmaBlastCooldown = 120; // 2 second cooldown
            setScore(prevScore => prevScore + 1000);
            
            // Flash effect
            stateRef.current.levelUpFlash = 60;
          }
        }
        // Resume from tab pause with ESC or SPACE
        if (tabPaused && (e.code === "Escape" || e.code === "Space")) {
          setTabPaused(false);
          setPaused(false);
        }
      }
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);

    // Tab visibility change detection
    function onVisibilityChange() {
      if (document.hidden && running && !paused) {
        setTabPaused(true);
        setPaused(true);
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    function onMouseMove(e) {
      const rect = c.getBoundingClientRect();
      const x = e.clientX - rect.left;
      stateRef.current.paddle.x = clamp(x - stateRef.current.paddle.w / 2, 0, GAME.current.width - stateRef.current.paddle.w);
    }

    c.addEventListener("mousemove", onMouseMove);

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      c.removeEventListener("mousemove", onMouseMove);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Game loop
  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");

    let last = performance.now();

    function loop(now) {
      const dt = now - last;
      last = now;
      if (!paused && !tabPaused && running) {
        update(dt);
      }
      render(ctx);
      rafRef.current = requestAnimationFrame(loop);
    }

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, paused, tabPaused, level, score]);

  // Level reset / create aliens with controlled UFO count
  function resetLevel(levelNum) {
    const G = GAME.current;
    const S = stateRef.current;
    S.paddle.w = Math.max(60, G.paddleWidth - Math.min(50, (levelNum - 1) * 3));
    S.paddle.h = G.paddleHeight;
    S.paddle.x = (G.width - S.paddle.w) / 2;
    S.paddle.y = G.height - 50;
    S.bullets = [];
    S.spaceships = [];
    S.confetti = [];
    S.alienDir = 1;
    S.lastShot = 0;
    S.lastSpaceshipSpawn = 0;
    S.plasmaBlastCooldown = 0;
    S.lives = Math.max(1, 4 - Math.floor((levelNum - 1) / 4));
    S.levelUpFlash = 80;

    // Controlled UFO count: 5 base + 5 every 3 levels, max 25
    const baseUFOs = 5;
    const bonusUFOs = Math.floor((levelNum - 1) / 3) * 5;
    const totalUFOs = Math.min(25, baseUFOs + bonusUFOs);
    
    // Calculate optimal grid layout
    const cols = Math.min(5, totalUFOs);
    const rows = Math.ceil(totalUFOs / cols);
    
    // Update game config for this level
    G.alienCols = cols;
    G.alienRows = rows;

    // Build aliens with proper spacing
    const aliens = [];
    const totalWidth = cols * 38 + (cols - 1) * G.alienHGap;
    const startX = (G.width - totalWidth) / 2;
    
    let alienCount = 0;
    for (let r = 0; r < rows && alienCount < totalUFOs; r++) {
      for (let c = 0; c < cols && alienCount < totalUFOs; c++) {
        const x = startX + c * (38 + G.alienHGap);
        const y = G.alienOffsetTop + r * (22 + G.alienVGap);
        aliens.push({ 
          x, y, w: 38, h: 22, 
          row: r, col: c, hp: 1,
          glowPhase: Math.random() * Math.PI * 2
        });
        alienCount++;
      }
    }
    S.aliens = aliens;
    
    if (levelNum === 1) setScore(0);
  }

  function update(dt) {
    const S = stateRef.current;
    const G = GAME.current;
    const now = performance.now();

    // Update cooldowns
    if (S.plasmaBlastCooldown > 0) S.plasmaBlastCooldown--;

    // Paddle control - only arrow keys
    if (pressedRef.current.ArrowLeft) {
      S.paddle.x -= G.paddleSpeed;
    }
    if (pressedRef.current.ArrowRight) {
      S.paddle.x += G.paddleSpeed;
    }
    S.paddle.x = clamp(S.paddle.x, 0, G.width - S.paddle.w);

    // Shooting
    if (pressedRef.current.Space) {
      if (now - S.lastShot > S.shotCooldown) {
        S.lastShot = now;
        S.bullets.push({ 
          x: S.paddle.x + S.paddle.w / 2 - 3, 
          y: S.paddle.y - 12, 
          w: 6, h: 14, 
          dy: -G.bulletSpeed 
        });
      }
    }

    // Spawn bonus spaceship occasionally
    if (now - S.lastSpaceshipSpawn > S.spaceshipCooldown && Math.random() < 0.2) {
      S.lastSpaceshipSpawn = now;
      const side = Math.random() < 0.5 ? 'left' : 'right';
      const x = side === 'left' ? -80 : G.width + 20;
      const direction = side === 'left' ? 1 : -1;
      S.spaceships.push({
        x: x,
        y: 60 + Math.random() * 80,
        w: 60,
        h: 30,
        dx: direction * 1.5,
        points: 100
      });
    }

    // Move bullets
    for (let i = S.bullets.length - 1; i >= 0; i--) {
      const b = S.bullets[i];
      b.y += b.dy;
      if (b.y + b.h < 0) S.bullets.splice(i, 1);
    }

    // Move spaceships
    for (let i = S.spaceships.length - 1; i >= 0; i--) {
      const ship = S.spaceships[i];
      ship.x += ship.dx;
      if (ship.x < -100 || ship.x > G.width + 100) {
        S.spaceships.splice(i, 1);
      }
    }

    // Update confetti
    for (let i = S.confetti.length - 1; i >= 0; i--) {
      const c = S.confetti[i];
      c.x += c.dx;
      c.y += c.dy;
      c.dy += 0.3; // gravity
      c.life -= dt;
      if (c.life <= 0 || c.y > G.height) {
        S.confetti.splice(i, 1);
      }
    }

    // Update alien glow phases
    for (let a of S.aliens) {
      a.glowPhase += 0.05;
    }

    // Move aliens horizontally; if edge hit, drop them and reverse
    let hitEdge = false;
    const speed = G.alienSpeedX + (level - 1) * 0.04;
    for (let a of S.aliens) {
      a.x += speed * S.alienDir * (dt / 16);
      if (a.x + a.w > G.width - 25 || a.x < 20) hitEdge = true;
    }
    if (hitEdge) {
      S.alienDir *= -1;
      for (let a of S.aliens) {
        a.y += G.alienDropY;
      }
    }

    // Check collisions bullet <-> alien and spaceship
    for (let i = S.bullets.length - 1; i >= 0; i--) {
      const b = S.bullets[i];
      
      // Check alien collisions
      for (let j = S.aliens.length - 1; j >= 0; j--) {
        const a = S.aliens[j];
        if (rectsOverlap(b, a)) {
          // Create small explosion
          for (let k = 0; k < 8; k++) {
            S.confetti.push({
              x: a.x + a.w / 2,
              y: a.y + a.h / 2,
              dx: (Math.random() - 0.5) * 6,
              dy: (Math.random() - 0.5) * 6 - 2,
              color: COLORS.alien,
              size: 2 + Math.random() * 3,
              life: 1000 + Math.random() * 500
            });
          }
          
          S.aliens.splice(j, 1);
          S.bullets.splice(i, 1);
          setScore((s) => s + 15 + (level - 1) * 3);
          break;
        }
      }
      
      // Check spaceship collisions
      if (S.bullets[i]) { // bullet might have been removed
        for (let j = S.spaceships.length - 1; j >= 0; j--) {
          const ship = S.spaceships[j];
          if (rectsOverlap(b, ship)) {
            S.spaceships.splice(j, 1);
            S.bullets.splice(i, 1);
            
            // Create confetti explosion
            for (let k = 0; k < 25; k++) {
              S.confetti.push({
                x: ship.x + ship.w / 2,
                y: ship.y + ship.h / 2,
                dx: (Math.random() - 0.5) * 10,
                dy: (Math.random() - 0.5) * 10 - 3,
                color: COLORS.confetti[Math.floor(Math.random() * COLORS.confetti.length)],
                size: 3 + Math.random() * 5,
                life: 2000 + Math.random() * 1000
              });
            }
            setScore(prevScore => prevScore + ship.points);
            break;
          }
        }
      }
    }

    // Aliens reach paddle area -> lose life or end
    for (let a of S.aliens) {
      if (a.y + a.h >= S.paddle.y - 10) {
        // penalty
        S.lives -= 1;
        // remove the alien(s) that reached
        S.aliens = S.aliens.filter((x) => x.y + x.h < S.paddle.y - 10);
        if (S.lives <= 0) {
          // game over
          setMessage("MISSION FAILED — PRESS SPACE TO RETRY");
          setRunning(false);
        }
        break;
      }
    }

    // Victory check
    if (S.aliens.length === 0) {
      // Create level-up confetti
      for (let i = 0; i < 60; i++) {
        S.confetti.push({
          x: G.width / 2 + (Math.random() - 0.5) * 300,
          y: G.height / 2 + (Math.random() - 0.5) * 150,
          dx: (Math.random() - 0.5) * 15,
          dy: (Math.random() - 0.5) * 15 - 5,
          color: COLORS.confetti[Math.floor(Math.random() * COLORS.confetti.length)],
          size: 5 + Math.random() * 8,
          life: 4000 + Math.random() * 2000
        });
      }
      
      setLevel((L) => L + 1);
      // create a small flash timer for "NEXT WAVE"
      S.levelUpFlash = 120;
      // small delay then reset
      setTimeout(() => {
        resetLevel(level + 1);
      }, 800);
    }

    if (S.levelUpFlash > 0) S.levelUpFlash -= 1;
  }

  function render(ctx) {
    const S = stateRef.current;
    const G = GAME.current;

    // Clear background with enhanced starfield effect
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, G.width, G.height);
    
    // Enhanced starfield with twinkling
    ctx.fillStyle = COLORS.text;
    for (let i = 0; i < 40; i++) {
      const x = (i * 47) % G.width;
      const y = (i * 83 + performance.now() * 0.003) % G.height;
      const twinkle = Math.sin(performance.now() * 0.01 + i) * 0.3 + 0.7;
      ctx.globalAlpha = twinkle * 0.4;
      ctx.fillRect(x, y, 1, 1);
    }
    ctx.globalAlpha = 1;

    // Draw enhanced header with better styling
    ctx.fillStyle = COLORS.border;
    ctx.font = "bold 20px 'Roboto Mono', monospace";
    ctx.textAlign = "left";
    ctx.shadowColor = COLORS.border;
    ctx.shadowBlur = 5;
    ctx.fillText(`SCORE: ${score.toString().padStart(6, '0')}`, 20, 35);
    ctx.textAlign = "center";
    ctx.fillText(`◄ SECTOR ${level.toString().padStart(2, '0')} ►`, G.width / 2, 35);
    ctx.textAlign = "right";
    ctx.fillText(`LIVES: ${stateRef.current.lives}`, G.width - 20, 35);
    ctx.shadowBlur = 0;

    // Draw enhanced retro grid lines
    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.2;
    for (let i = 0; i < G.width; i += 80) {
      ctx.beginPath();
      ctx.moveTo(i, 55);
      ctx.lineTo(i, G.height - 25);
      ctx.stroke();
    }
    for (let i = 55; i < G.height - 25; i += 60) {
      ctx.beginPath();
      ctx.moveTo(15, i);
      ctx.lineTo(G.width - 15, i);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Draw paddle with enhanced 3D effect
    ctx.shadowColor = COLORS.paddle;
    ctx.shadowBlur = 8;
    pixelRect(ctx, S.paddle.x, S.paddle.y, S.paddle.w, S.paddle.h, COLORS.paddle);
    ctx.shadowBlur = 0;

    // Draw bullets with enhanced glow effect
    for (let b of S.bullets) {
      ctx.shadowColor = COLORS.bullet;
      ctx.shadowBlur = 12;
      pixelRect(ctx, b.x, b.y, b.w, b.h, COLORS.bullet);
      ctx.shadowBlur = 0;
    }

    // Draw aliens with enhanced visibility and glow
    for (let a of S.aliens) {
      const glowIntensity = Math.sin(a.glowPhase) * 0.3 + 0.7;
      ctx.shadowColor = COLORS.alien;
      ctx.shadowBlur = 15 * glowIntensity;
      
      if (imagesLoaded.ufo && ufoImg.current && ufoImg.current.complete) {
        ctx.globalAlpha = glowIntensity;
        ctx.drawImage(ufoImg.current, a.x, a.y, a.w, a.h);
        ctx.globalAlpha = 1;
      } else {
        // Enhanced fallback with better visibility
        ctx.font = "36px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = COLORS.alien;
        ctx.globalAlpha = glowIntensity;
        ctx.fillText("🛸", a.x + a.w / 2, a.y + a.h - 2);
        ctx.globalAlpha = 1;
      }
      ctx.shadowBlur = 0;
    }

    // Draw bonus spaceships with enhanced effects
    for (let ship of S.spaceships) {
      if (imagesLoaded.spaceship && spaceshipImg.current && spaceshipImg.current.complete) {
        ctx.shadowColor = COLORS.spaceship;
        ctx.shadowBlur = 12;
        ctx.drawImage(spaceshipImg.current, ship.x, ship.y, ship.w, ship.h);
        ctx.shadowBlur = 0;
      } else {
        // Enhanced fallback design
        ctx.fillStyle = COLORS.spaceship;
        ctx.shadowColor = COLORS.spaceship;
        ctx.shadowBlur = 12;
        pixelRect(ctx, ship.x, ship.y, ship.w, ship.h, COLORS.spaceship);
        ctx.shadowBlur = 0;
        
        // Spaceship details
        ctx.fillStyle = COLORS.text;
        ctx.fillRect(ship.x + 12, ship.y + 10, 10, 6);
        ctx.fillRect(ship.x + ship.w - 22, ship.y + 10, 10, 6);
        ctx.fillRect(ship.x + ship.w / 2 - 6, ship.y + 6, 12, 12);
      }
      
      // Enhanced points indicator
      ctx.fillStyle = COLORS.levelText;
      ctx.font = "bold 14px 'Roboto Mono', monospace";
      ctx.textAlign = "center";
      ctx.shadowColor = COLORS.levelText;
      ctx.shadowBlur = 5;
      ctx.fillText("100", ship.x + ship.w / 2, ship.y - 10);
      ctx.shadowBlur = 0;
    }

    // Draw enhanced confetti
    for (let c of S.confetti) {
      ctx.fillStyle = c.color;
      ctx.globalAlpha = Math.max(0, c.life / 3000);
      ctx.shadowColor = c.color;
      ctx.shadowBlur = 3;
      ctx.fillRect(c.x, c.y, c.size, c.size);
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;

    // Draw enhanced level-up flash
    if (S.levelUpFlash > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = COLORS.levelText;
      const alpha = Math.min(1, S.levelUpFlash / 100);
      ctx.globalAlpha = alpha;
      ctx.font = `bold ${50 + (S.levelUpFlash / 2)}px 'Roboto Mono', monospace`;
      ctx.textAlign = "center";
      ctx.shadowColor = COLORS.levelText;
      ctx.shadowBlur = 20;
      ctx.fillText("◄ NEXT SECTOR ►", G.width / 2, G.height / 2);
      ctx.restore();
    }

    // Draw central message with enhanced styling
    if (!running) {
      ctx.fillStyle = COLORS.border;
      ctx.font = "bold 26px 'Roboto Mono', monospace";
      ctx.textAlign = "center";
      ctx.shadowColor = COLORS.border;
      ctx.shadowBlur = 12;
      ctx.fillText(message, G.width / 2, G.height / 2 - 30);
      ctx.shadowBlur = 0;
      
      ctx.font = "18px 'Roboto Mono', monospace";
      ctx.fillStyle = COLORS.text;
      const powerText = score > 0 && score % 1000 === 0 ? "   PLASMA: A (CLEAR)" : "";
      ctx.fillText(`MOVE: ◄ ►   FIRE: SPACE   PAUSE: S${powerText}`, G.width / 2, G.height / 2 + 10);
    }

    // Enhanced paused overlay
    if (paused || tabPaused) {
      ctx.fillStyle = "rgba(0,0,0,0.85)";
      ctx.fillRect(0, 0, G.width, G.height);
      ctx.fillStyle = COLORS.ui;
      ctx.font = "bold 36px 'Roboto Mono', monospace";
      ctx.textAlign = "center";
      ctx.shadowColor = COLORS.ui;
      ctx.shadowBlur = 18;
      if (tabPaused) {
        ctx.fillText("◄ GAME PAUSED ►", G.width / 2, G.height / 2 - 25);
        ctx.font = "20px 'Roboto Mono', monospace";
        ctx.fillText("PRESS ESC OR SPACEBAR TO CONTINUE", G.width / 2, G.height / 2 + 25);
      } else {
        ctx.fillText("◄ PAUSED ►", G.width / 2, G.height / 2);
      }
      ctx.shadowBlur = 0;
    }

    // Enhanced retro border with corner decorations
    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = 4;
    ctx.shadowColor = COLORS.border;
    ctx.shadowBlur = 8;
    ctx.strokeRect(12, 55, G.width - 24, G.height - 70);
    ctx.shadowBlur = 0;
    
    // Enhanced corner decorations
    ctx.fillStyle = COLORS.border;
    const corners = [[12,55], [G.width-12,55], [12,G.height-15], [G.width-12,G.height-15]];
    corners.forEach(([x,y]) => {
      ctx.fillRect(x-4, y-4, 8, 8);
    });

    // Plasma Blast indicator
    if (score > 0 && score % 1000 === 0 && S.plasmaBlastCooldown <= 0) {
      ctx.fillStyle = COLORS.levelText;
      ctx.font = "bold 16px 'Roboto Mono', monospace";
      ctx.textAlign = "center";
      ctx.shadowColor = COLORS.levelText;
      ctx.shadowBlur = 8;
      const flash = Math.sin(performance.now() * 0.01) * 0.5 + 0.5;
      ctx.globalAlpha = flash;
      ctx.fillText("PLASMA BLAST READY - PRESS A", G.width / 2, G.height - 35);
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    }
  }

  // Utility: clamp
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  // Utility: rect collision
  function rectsOverlap(a, b) {
    return !(a.x + a.w < b.x || a.x > b.x + b.w || a.y + a.h < b.y || a.y > b.y + b.h);
  }

  // Utility: enhanced pixelated rectangle
  function pixelRect(ctx, x, y, w, h, fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
    
    // Enhanced 3D effect with multiple highlights
    ctx.fillStyle = fillColor + '60';
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), 3);
    ctx.fillRect(Math.floor(x), Math.floor(y), 3, Math.floor(h));
    
    ctx.fillStyle = fillColor + '20';
    ctx.fillRect(Math.floor(x), Math.floor(y + h - 2), Math.floor(w), 2);
    ctx.fillRect(Math.floor(x + w - 2), Math.floor(y), 2, Math.floor(h));
  }

  // Input handlers for UI buttons
  function handleStartRestart() {
    if (!running) {
      setRunning(true);
      setMessage("");
      resetLevel(1);
      setLevel(1);
    }
  }

  function togglePause() {
    if (tabPaused) {
      setTabPaused(false);
      setPaused(false);
    } else {
      setPaused((p) => !p);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center font-mono">
      <div className="flex items-center gap-4 mb-4 p-4 bg-black bg-opacity-50 rounded-lg border border-pink-500 border-opacity-30">
        <button 
          onClick={handleStartRestart} 
          className="font-bold py-2 px-4 rounded font-mono tracking-wide transition-all duration-200 border-2 shadow-lg"
          style={{
            backgroundColor: '#4C4B63',
            borderColor: '#F72C25',
            color: '#F4E87C',
            boxShadow: '0 4px 6px rgba(76, 75, 99, 0.3)'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#5A5968';
            e.target.style.boxShadow = '0 6px 8px rgba(76, 75, 99, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#4C4B63';
            e.target.style.boxShadow = '0 4px 6px rgba(76, 75, 99, 0.3)';
          }}
        >
          ◄ START MISSION ►
        </button>
        <button 
          onClick={togglePause} 
          className="font-bold py-2 px-4 rounded font-mono tracking-wide transition-all duration-200 border-2 shadow-lg"
          style={{
            backgroundColor: '#4C4B63',
            borderColor: '#F72C25',
            color: '#F4E87C',
            boxShadow: '0 4px 6px rgba(76, 75, 99, 0.3)'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#5A5968';
            e.target.style.boxShadow = '0 6px 8px rgba(76, 75, 99, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#4C4B63';
            e.target.style.boxShadow = '0 4px 6px rgba(76, 75, 99, 0.3)';
          }}
        >
          {paused ? '► RESUME' : '⏸ PAUSE'}
        </button>
      </div>

      <canvas 
        ref={canvasRef} 
        className="rounded-lg shadow-2xl border-2 border-pink-500 border-opacity-50" 
        style={{ 
          boxShadow: '0 0 30px rgba(255,20,147,0.3), inset 0 0 20px rgba(0,0,0,0.5)',
          imageRendering: 'pixelated'
        }} 
      />

    </div>
  );
}