/* ============================================================
   RISHI'S QUEST — Interactive Portfolio Game
   A mini adventure game embedded in the hero section.
   Navigate through rooms to discover portfolio sections.
   ============================================================ */

(function() {
  'use strict';

  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const hintEl = document.getElementById('game-hint');
  const notifEl = document.getElementById('game-notification');
  const notifTitle = document.getElementById('game-notif-title');
  const notifText = document.getElementById('game-notif-text');
  const skipBtn = document.getElementById('game-skip');

  // ---- High-DPI canvas setup ----
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  let W, H;

  function resizeCanvas() {
    const wrapper = canvas.parentElement;
    const rect = wrapper.getBoundingClientRect();
    W = Math.floor(rect.width);
    H = 360;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // ---- Colors ----
  const COLORS = {
    bg: '#0f172a',
    grid: 'rgba(148, 163, 184, 0.06)',
    violet: '#8b5cf6',
    cyan: '#22d3ee',
    coral: '#ff6b6b',
    amber: '#f59e0b',
    emerald: '#10b981',
    rose: '#f43f5e',
    white: '#f1f5f9',
    muted: '#64748b',
    dark: '#1e293b',
    playerBody: '#8b5cf6',
    playerGlow: 'rgba(139, 92, 246, 0.3)',
  };

  // ---- Rooms (portals scattered across the map) ----
  const ROOMS = [
    { id: 'about',      label: 'About',       emoji: '👤', color: COLORS.violet, sectionId: 'about',      desc: 'Learn about Rishi' },
    { id: 'skills',     label: 'Skills',       emoji: '⚡', color: COLORS.cyan,   sectionId: 'skills',     desc: 'Explore my toolkit' },
    { id: 'experience', label: 'Experience',   emoji: '💼', color: COLORS.amber,  sectionId: 'experience', desc: 'See my journey' },
    { id: 'projects',   label: 'Projects',     emoji: '🚀', color: COLORS.emerald,sectionId: 'projects',   desc: 'View my work' },
    { id: 'sawi',       label: 'SAWI',         emoji: '🔬', color: COLORS.rose,   sectionId: null,         desc: 'UX Case Study', link: 'sawi.html' },
    { id: 'contact',    label: 'Contact',      emoji: '✉️', color: COLORS.coral,  sectionId: 'contact',    desc: 'Get in touch' },
  ];

  // ---- Game state ----
  let roomPositions = [];
  let player = { x: 0, y: 0, size: 16, speed: 3, trail: [] };
  let particles = [];
  let stars = [];
  let keys = {};
  let visitedRooms = new Set();
  let activeNotif = null;
  let notifTimeout = null;
  let gameActive = true;
  let frameCount = 0;
  let touchStart = null;

  // ---- Place rooms in a nice layout ----
  function layoutRooms() {
    roomPositions = [];
    const padX = 60, padY = 55;
    const usableW = W - padX * 2;
    const usableH = H - padY * 2;

    // Arrange in 2 rows of 3
    const cols = 3;
    const rows = 2;
    const cellW = usableW / cols;
    const cellH = usableH / rows;

    ROOMS.forEach((room, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      roomPositions.push({
        ...room,
        x: padX + col * cellW + cellW / 2,
        y: padY + row * cellH + cellH / 2,
        radius: 22,
        pulsePhase: Math.random() * Math.PI * 2,
      });
    });
  }

  // ---- Place player at center ----
  function resetPlayer() {
    player.x = W / 2;
    player.y = H / 2;
    player.trail = [];
  }

  // ---- Generate stars ----
  function generateStars() {
    stars = [];
    for (let i = 0; i < 80; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        size: Math.random() * 1.8 + 0.3,
        twinkle: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.02 + 0.005,
      });
    }
  }

  // ---- Particles ----
  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 2.5 + 0.5;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: Math.random() * 0.03 + 0.015,
        size: Math.random() * 3 + 1,
        color,
      });
    }
  }

  // ---- Input ----
  window.addEventListener('keydown', e => {
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D'].includes(e.key)) {
      e.preventDefault();
      keys[e.key.toLowerCase()] = true;
    }
  });

  window.addEventListener('keyup', e => {
    keys[e.key.toLowerCase()] = false;
  });

  // Touch controls
  canvas.addEventListener('touchstart', e => {
    e.preventDefault();
    const t = e.touches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: false });

  canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    if (!touchStart) return;
    const t = e.touches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    const threshold = 10;
    keys.arrowleft = dx < -threshold;
    keys.arrowright = dx > threshold;
    keys.arrowup = dy < -threshold;
    keys.arrowdown = dy > threshold;
    keys.a = keys.arrowleft;
    keys.d = keys.arrowright;
    keys.w = keys.arrowup;
    keys.s = keys.arrowdown;
  }, { passive: false });

  canvas.addEventListener('touchend', e => {
    touchStart = null;
    keys = {};
  });

  // ---- Skip button ----
  skipBtn.addEventListener('click', () => {
    gameActive = false;
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
      aboutSection.scrollIntoView({ behavior: 'smooth' });
    }
  });

  // ---- Notifications ----
  function showNotification(title, text, duration) {
    notifTitle.textContent = title;
    notifText.textContent = text;
    notifEl.classList.add('show');
    clearTimeout(notifTimeout);
    notifTimeout = setTimeout(() => {
      notifEl.classList.remove('show');
    }, duration || 2000);
  }

  // ---- Check room collision ----
  function checkRoomCollision() {
    for (const room of roomPositions) {
      const dx = player.x - room.x;
      const dy = player.y - room.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < room.radius + player.size && !visitedRooms.has(room.id)) {
        visitedRooms.add(room.id);
        spawnParticles(room.x, room.y, room.color, 25);

        showNotification(
          `${room.emoji} ${room.label}`,
          room.desc,
          2200
        );

        // Navigate
        setTimeout(() => {
          if (room.link) {
            window.location.href = room.link;
          } else if (room.sectionId) {
            const el = document.getElementById(room.sectionId);
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }
        }, 1200);

        // Update hint
        const remaining = ROOMS.length - visitedRooms.size;
        if (remaining > 0) {
          hintEl.textContent = `${remaining} room${remaining > 1 ? 's' : ''} left to explore`;
        } else {
          hintEl.textContent = "🎉 All rooms explored!";
        }
      }
    }
  }

  // ---- Update ----
  function update() {
    if (!gameActive) return;

    frameCount++;

    // Player movement
    let dx = 0, dy = 0;
    if (keys.arrowleft || keys.a) dx -= 1;
    if (keys.arrowright || keys.d) dx += 1;
    if (keys.arrowup || keys.w) dy -= 1;
    if (keys.arrowdown || keys.s) dy += 1;

    // Normalize diagonal
    if (dx !== 0 && dy !== 0) {
      dx *= 0.707;
      dy *= 0.707;
    }

    player.x += dx * player.speed;
    player.y += dy * player.speed;

    // Clamp to bounds
    player.x = Math.max(player.size, Math.min(W - player.size, player.x));
    player.y = Math.max(player.size, Math.min(H - player.size, player.y));

    // Trail
    if (dx !== 0 || dy !== 0) {
      player.trail.push({ x: player.x, y: player.y, alpha: 1 });
      if (player.trail.length > 20) player.trail.shift();

      // Movement particles
      if (frameCount % 3 === 0) {
        spawnParticles(player.x, player.y, COLORS.violet, 1);
      }
    }

    // Fade trail
    player.trail.forEach(t => t.alpha *= 0.92);
    player.trail = player.trail.filter(t => t.alpha > 0.05);

    // Update particles
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.98;
      p.vy *= 0.98;
      p.life -= p.decay;
    });
    particles = particles.filter(p => p.life > 0);

    // Check collisions
    checkRoomCollision();
  }

  // ---- Draw ----
  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 0.5;
    const gridSize = 40;
    for (let x = 0; x < W; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Stars
    stars.forEach(s => {
      s.twinkle += s.speed;
      const alpha = 0.3 + Math.sin(s.twinkle) * 0.3;
      ctx.fillStyle = `rgba(241, 245, 249, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Connection lines between rooms (subtle)
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i < roomPositions.length - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(roomPositions[i].x, roomPositions[i].y);
      ctx.lineTo(roomPositions[i + 1].x, roomPositions[i + 1].y);
      ctx.stroke();
    }

    // Rooms
    roomPositions.forEach(room => {
      const visited = visitedRooms.has(room.id);
      const pulse = Math.sin(frameCount * 0.04 + room.pulsePhase) * 0.15 + 0.85;

      // Outer glow
      const glowRadius = room.radius * 2.5 * pulse;
      const glow = ctx.createRadialGradient(room.x, room.y, 0, room.x, room.y, glowRadius);
      glow.addColorStop(0, visited ? 'rgba(100, 116, 139, 0.1)' : room.color + '22');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(room.x, room.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // Ring
      ctx.strokeStyle = visited ? COLORS.muted : room.color;
      ctx.lineWidth = visited ? 1 : 2;
      ctx.globalAlpha = visited ? 0.3 : 0.8 * pulse;
      ctx.beginPath();
      ctx.arc(room.x, room.y, room.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Inner fill
      ctx.fillStyle = visited ? COLORS.dark : room.color + '18';
      ctx.beginPath();
      ctx.arc(room.x, room.y, room.radius - 2, 0, Math.PI * 2);
      ctx.fill();

      // Emoji
      ctx.font = `${visited ? 12 : 16}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(room.emoji, room.x, room.y - 1);

      // Label
      ctx.font = `500 ${visited ? 9 : 10}px Inter, sans-serif`;
      ctx.fillStyle = visited ? COLORS.muted : COLORS.white;
      ctx.fillText(room.label, room.x, room.y + room.radius + 14);
    });

    // Player trail
    player.trail.forEach(t => {
      ctx.fillStyle = `rgba(139, 92, 246, ${t.alpha * 0.3})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, player.size * 0.5 * t.alpha, 0, Math.PI * 2);
      ctx.fill();
    });

    // Player glow
    const playerGlow = ctx.createRadialGradient(
      player.x, player.y, 0,
      player.x, player.y, player.size * 3
    );
    playerGlow.addColorStop(0, COLORS.playerGlow);
    playerGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = playerGlow;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.size * 3, 0, Math.PI * 2);
    ctx.fill();

    // Player body (diamond shape)
    const ps = player.size;
    const bobY = Math.sin(frameCount * 0.08) * 2;
    ctx.save();
    ctx.translate(player.x, player.y + bobY);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(0, ps * 0.8, ps * 0.6, ps * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    const grad = ctx.createLinearGradient(0, -ps, 0, ps);
    grad.addColorStop(0, COLORS.violet);
    grad.addColorStop(1, COLORS.cyan);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -ps);
    ctx.lineTo(ps * 0.7, 0);
    ctx.lineTo(0, ps * 0.7);
    ctx.lineTo(-ps * 0.7, 0);
    ctx.closePath();
    ctx.fill();

    // Eye
    ctx.fillStyle = COLORS.white;
    ctx.beginPath();
    ctx.arc(0, -2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.bg;
    ctx.beginPath();
    ctx.arc(1, -2, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Particles
    particles.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Progress indicator
    const progressW = 100;
    const progressH = 4;
    const px = W - progressW - 15;
    const py = 15;
    ctx.fillStyle = COLORS.dark;
    ctx.beginPath();
    ctx.roundRect(px, py, progressW, progressH, 2);
    ctx.fill();

    const progress = visitedRooms.size / ROOMS.length;
    if (progress > 0) {
      const progGrad = ctx.createLinearGradient(px, 0, px + progressW, 0);
      progGrad.addColorStop(0, COLORS.violet);
      progGrad.addColorStop(1, COLORS.cyan);
      ctx.fillStyle = progGrad;
      ctx.beginPath();
      ctx.roundRect(px, py, progressW * progress, progressH, 2);
      ctx.fill();
    }

    ctx.font = '500 8px Inter, sans-serif';
    ctx.fillStyle = COLORS.muted;
    ctx.textAlign = 'right';
    ctx.fillText(`${visitedRooms.size}/${ROOMS.length} explored`, px + progressW, py + 16);
  }

  // ---- Game loop ----
  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }

  // ---- Initialize ----
  function init() {
    layoutRooms();
    resetPlayer();
    generateStars();
    loop();

    // Initial hint animation
    setTimeout(() => {
      showNotification("🎮 Rishi's Quest", "Move to the portals to explore!", 3000);
    }, 1800);
  }

  // Handle resizes
  window.addEventListener('resize', () => {
    layoutRooms();
    generateStars();
    // Keep player in bounds
    player.x = Math.max(player.size, Math.min(W - player.size, player.x));
    player.y = Math.max(player.size, Math.min(H - player.size, player.y));
  });

  init();
})();
