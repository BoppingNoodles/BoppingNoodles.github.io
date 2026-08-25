/**
 * Tennis Court & Bouncing Ball Intro Animation
 * High-performance 60fps Canvas 2D animation with physics, squash/stretch,
 * court rendering, and smooth hero transition.
 */

class TennisIntroAnimation {
  constructor() {
    this.canvas = document.getElementById('tennis-canvas');
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.heroContent = document.getElementById('hero-reveal-content');
    this.mainHeader = document.getElementById('main-header');
    this.mainContent = document.getElementById('main-content');
    this.skipBtn = document.getElementById('skip-intro-btn');
    this.replayBtn = document.getElementById('replay-btn');

    this.animationFrameId = null;
    this.isCompleted = false;
    this.isSettled = false;

    // Ball Physics State
    this.ball = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      radius: 14,
      gravity: 0.48,
      bounceRestitution: 0.62,
      friction: 0.985,
      bounceCount: 0,
      maxBounces: 4,
      squashX: 1,
      squashY: 1,
      rotation: 0,
      vRot: 0.08,
      opacity: 1,
      glowRadius: 0,
      glowOpacity: 0
    };

    // Court Geometry
    this.groundY = 0;
    this.netX = 0;
    this.netHeight = 0;
    this.trail = [];
    this.shockwaves = [];

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());

    // Skip Button Handler
    if (this.skipBtn) {
      setTimeout(() => {
        if (!this.isCompleted) {
          this.skipBtn.classList.add('visible');
        }
      }, 500);

      this.skipBtn.addEventListener('click', () => this.skip());
    }

    // Replay Button Handler
    if (this.replayBtn) {
      this.replayBtn.addEventListener('click', () => this.restart());
    }

    this.resetBall();
    this.animate();
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    this.ctx.scale(dpr, dpr);

    // Dynamic Court Ground & Net Position
    this.groundY = Math.min(this.height * 0.76, this.height - 90);
    this.netX = this.width * 0.5;
    this.netHeight = Math.max(50, Math.min(75, this.height * 0.1));

    // Dynamic Ball Size
    this.ball.radius = Math.max(12, Math.min(18, this.width * 0.015));
  }

  resetBall() {
    this.isCompleted = false;
    this.isSettled = false;
    this.trail = [];
    this.shockwaves = [];

    // Start high on the left side of court
    this.ball.x = this.width * 0.15;
    this.ball.y = -40;
    
    // Horizontal speed calculated to land near center after 3-4 bounces
    const targetDistance = (this.width * 0.5) - this.ball.x;
    this.ball.vx = Math.max(2.8, Math.min(4.8, targetDistance / 95));
    this.ball.vy = 2.5;
    this.ball.bounceCount = 0;
    this.ball.squashX = 1;
    this.ball.squashY = 1;
    this.ball.rotation = 0;
    this.ball.vRot = 0.12;
    this.ball.opacity = 1;
    this.ball.glowRadius = 0;
    this.ball.glowOpacity = 0;

    document.body.classList.add('intro-active');
  }

  drawCourt() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const ground = this.groundY;

    // 1. Draw Court Horizon & Gradient
    const courtGrad = ctx.createLinearGradient(0, ground - 120, 0, h);
    courtGrad.addColorStop(0, 'rgba(8, 28, 48, 0.4)');
    courtGrad.addColorStop(0.3, 'rgba(10, 40, 68, 0.85)');
    courtGrad.addColorStop(1, 'rgba(6, 22, 38, 0.98)');
    ctx.fillStyle = courtGrad;
    ctx.fillRect(0, ground - 60, w, h - (ground - 60));

    // 2. Perspective Court Floor Lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2;

    // Main baseline / ground line
    ctx.beginPath();
    ctx.moveTo(0, ground);
    ctx.lineTo(w, ground);
    ctx.stroke();

    // Baseline thick white court tape
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, ground);
    ctx.lineTo(w, ground);
    ctx.stroke();

    // Side Court Perspective Markings
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    
    // Left sideline
    ctx.beginPath();
    ctx.moveTo(w * 0.08, ground);
    ctx.lineTo(w * 0.18, h);
    ctx.stroke();

    // Right sideline
    ctx.beginPath();
    ctx.moveTo(w * 0.92, ground);
    ctx.lineTo(w * 0.82, h);
    ctx.stroke();

    // Service line
    const serviceY = ground + (h - ground) * 0.45;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.12, serviceY);
    ctx.lineTo(w * 0.88, serviceY);
    ctx.stroke();

    // Center Service Line
    ctx.beginPath();
    ctx.moveTo(w * 0.5, ground);
    ctx.lineTo(w * 0.5, serviceY);
    ctx.stroke();

    // 3. Side-View Tennis Net
    this.drawNet(ctx, ground);
  }

  drawNet(ctx, ground) {
    const netX = this.netX;
    const netH = this.netHeight;
    const netTop = ground - netH;

    // Net Posts
    ctx.fillStyle = '#64748b';
    ctx.fillRect(netX - 3, netTop - 6, 6, netH + 6);

    // Net Cord / Top White Band
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(netX - 28, netTop, 56, 4);

    // Net Mesh Texture
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1;

    for (let y = netTop + 4; y < ground; y += 5) {
      ctx.beginPath();
      ctx.moveTo(netX - 24, y);
      ctx.lineTo(netX + 24, y);
      ctx.stroke();
    }

    for (let x = netX - 24; x <= netX + 24; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x, netTop);
      ctx.lineTo(x, ground);
      ctx.stroke();
    }

    // Net Post Base Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(netX, ground + 2, 10, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawBallShadow() {
    const ctx = this.ctx;
    const b = this.ball;
    const ground = this.groundY;
    
    // Calculate shadow size & opacity based on distance to ground
    const distToGround = Math.max(0, ground - b.y);
    const maxDist = this.height * 0.7;
    const factor = Math.max(0, 1 - (distToGround / maxDist));
    
    const shadowWidth = (b.radius * 1.5 + (1 - factor) * 10) * b.squashX;
    const shadowHeight = Math.max(2, (b.radius * 0.4) * factor);
    const shadowOpacity = Math.max(0.08, 0.55 * factor) * b.opacity;

    ctx.fillStyle = `rgba(2, 6, 12, ${shadowOpacity})`;
    ctx.beginPath();
    ctx.ellipse(b.x, ground + 2, shadowWidth, shadowHeight, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawTrail() {
    const ctx = this.ctx;
    if (this.trail.length < 2) return;

    for (let i = 0; i < this.trail.length; i++) {
      const p = this.trail[i];
      const ratio = i / this.trail.length;
      ctx.fillStyle = `rgba(204, 255, 0, ${ratio * 0.25 * this.ball.opacity})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, this.ball.radius * (0.4 + ratio * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawShockwaves() {
    const ctx = this.ctx;
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += sw.speed;
      sw.opacity *= 0.94;

      ctx.strokeStyle = `rgba(204, 255, 0, ${sw.opacity})`;
      ctx.lineWidth = sw.lineWidth;
      ctx.beginPath();
      ctx.ellipse(sw.x, sw.y, sw.radius, sw.radius * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (sw.opacity <= 0.01) {
        this.shockwaves.splice(i, 1);
      }
    }
  }

  drawBall() {
    const ctx = this.ctx;
    const b = this.ball;

    if (b.opacity <= 0.001) return;

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rotation);
    ctx.scale(b.squashX, b.squashY);
    ctx.globalAlpha = b.opacity;

    // Outer Glow / Felt Halo
    const glowGrad = ctx.createRadialGradient(0, 0, b.radius * 0.5, 0, 0, b.radius * 1.6);
    glowGrad.addColorStop(0, 'rgba(204, 255, 0, 0.4)');
    glowGrad.addColorStop(1, 'rgba(204, 255, 0, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, b.radius * 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Ball Base Color & Shading
    const ballGrad = ctx.createRadialGradient(
      -b.radius * 0.35, -b.radius * 0.35, b.radius * 0.1,
      0, 0, b.radius
    );
    ballGrad.addColorStop(0, '#f2ff66');    // bright yellow highlight
    ballGrad.addColorStop(0.6, '#ccff00');  // standard tennis volt
    ballGrad.addColorStop(1, '#8fad00');    // edge shadow
    
    ctx.fillStyle = ballGrad;
    ctx.beginPath();
    ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
    ctx.fill();

    // Tennis Ball Seam (Curved White Line)
    ctx.strokeStyle = 'rgba(240, 255, 255, 0.85)';
    ctx.lineWidth = Math.max(1.8, b.radius * 0.12);
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.arc(0, 0, b.radius * 0.7, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, b.radius * 0.7, 1.2 * Math.PI, 1.8 * Math.PI);
    ctx.stroke();

    ctx.restore();

    // Radiant Settled Glow
    if (b.glowRadius > 0 && b.glowOpacity > 0) {
      const radiantGrad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.glowRadius);
      radiantGrad.addColorStop(0, `rgba(204, 255, 0, ${b.glowOpacity})`);
      radiantGrad.addColorStop(0.4, `rgba(204, 255, 0, ${b.glowOpacity * 0.5})`);
      radiantGrad.addColorStop(1, 'rgba(204, 255, 0, 0)');

      ctx.fillStyle = radiantGrad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.glowRadius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  updatePhysics() {
    const b = this.ball;
    const ground = this.groundY;

    if (this.isSettled) {
      // Glow and Fade Out Phase
      if (b.glowOpacity < 0.85 && b.opacity > 0.3) {
        b.glowRadius += 4.5;
        b.glowOpacity = Math.min(0.9, b.glowOpacity + 0.05);
      } else {
        b.glowRadius += 3;
        b.glowOpacity = Math.max(0, b.glowOpacity - 0.035);
        b.opacity = Math.max(0, b.opacity - 0.035);
      }

      if (b.opacity <= 0 && !this.isCompleted) {
        this.completeIntro();
      }
      return;
    }

    // Apply gravity
    b.vy += b.gravity;
    b.x += b.vx;
    b.y += b.vy;
    b.rotation += b.vRot;

    // Squash & Stretch Recovery
    b.squashX += (1 - b.squashX) * 0.25;
    b.squashY += (1 - b.squashY) * 0.25;

    // In-flight velocity stretching
    if (Math.abs(b.vy) > 4 && b.y < ground - b.radius) {
      const stretch = Math.min(1.25, 1 + Math.abs(b.vy) * 0.015);
      b.squashY = stretch;
      b.squashX = 1 / stretch;
    }

    // Trail recording
    this.trail.push({ x: b.x, y: b.y });
    if (this.trail.length > 8) {
      this.trail.shift();
    }

    // Check Ground Collision
    if (b.y + b.radius >= ground) {
      b.y = ground - b.radius;
      b.bounceCount++;

      // Squash on Impact
      const impactVelocity = Math.abs(b.vy);
      const squashFactor = Math.min(1.5, 1 + impactVelocity * 0.04);
      b.squashX = squashFactor;
      b.squashY = 1 / squashFactor;

      // Reverse and diminish vertical velocity
      b.vy = -b.vy * b.bounceRestitution;
      b.vx *= b.friction;
      b.vRot *= 0.85;

      // Spawn subtle ground shockwave
      this.shockwaves.push({
        x: b.x,
        y: ground,
        radius: b.radius * 0.8,
        speed: Math.max(2, impactVelocity * 0.6),
        opacity: Math.min(0.6, impactVelocity * 0.06),
        lineWidth: 2
      });

      // Settle Condition: small remaining bounce energy or reach max bounces
      if (Math.abs(b.vy) < 1.2 || b.bounceCount >= b.maxBounces) {
        b.vy = 0;
        b.vx = 0;
        b.vRot = 0;
        b.squashX = 1;
        b.squashY = 1;
        this.isSettled = true;
      }
    }
  }

  animate() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    this.drawCourt();
    this.drawShockwaves();
    this.drawTrail();
    this.drawBallShadow();
    this.drawBall();

    this.updatePhysics();

    this.animationFrameId = requestAnimationFrame(() => this.animate());
  }

  completeIntro() {
    this.isCompleted = true;
    
    // Fade out skip button
    if (this.skipBtn) {
      this.skipBtn.classList.remove('visible');
      this.skipBtn.classList.add('hidden');
    }

    // Reveal Hero Text
    if (this.heroContent) {
      this.heroContent.classList.add('revealed');
    }

    // Reveal Header Navbar
    if (this.mainHeader) {
      this.mainHeader.classList.add('visible');
    }

    // Reveal Main Content & Allow Scrolling
    if (this.mainContent) {
      this.mainContent.classList.add('content-ready');
    }

    document.body.classList.remove('intro-active');
    document.body.classList.add('intro-complete');

    // Trigger initial scroll reveals
    window.dispatchEvent(new Event('scroll'));
  }

  skip() {
    this.isSettled = true;
    this.ball.opacity = 0;
    this.completeIntro();
  }

  restart() {
    if (this.heroContent) {
      this.heroContent.classList.remove('revealed');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      this.resetBall();
    }, 200);
  }
}

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  window.tennisIntro = new TennisIntroAnimation();
});
