/**
 * Tennis Intro Animation
 * High-performance DOM Physics Engine for Photo-real Tennis Ball & Ground Shadow
 */

class TennisIntroAnimation {
  constructor() {
    this.stage = document.getElementById('ball-stage');
    this.ballEl = document.getElementById('tennis-ball');
    this.shadowEl = document.getElementById('ball-shadow');
    this.heroContent = document.getElementById('hero-reveal-content');
    this.mainHeader = document.getElementById('main-header');
    this.mainContent = document.getElementById('main-content');
    this.skipBtn = document.getElementById('skip-intro-btn');
    this.replayBtn = document.getElementById('replay-btn');

    if (!this.ballEl || !this.shadowEl) return;

    this.animationFrameId = null;
    this.isCompleted = false;
    this.isSettled = false;

    // Physics constants
    this.radius = 22; // 44px diameter
    this.ball = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      gravity: 0.5,
      bounceRestitution: 0.6,
      friction: 0.985,
      bounceCount: 0,
      maxBounces: 4,
      squashX: 1,
      squashY: 1,
      rotation: 0,
      vRot: 6,
      opacity: 1
    };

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
      }, 400);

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
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    // Ground level aligned with court perspective
    this.groundY = Math.min(this.height * 0.72, this.height - 100);
  }

  resetBall() {
    this.isCompleted = false;
    this.isSettled = false;
    this.resize();

    // Start on top-left of screen
    this.ball.x = this.width * 0.16;
    this.ball.y = -60;

    // Horizontal speed tuned so it lands near screen center (50%) after 3-4 bounces
    const targetDistance = (this.width * 0.5) - this.ball.x;
    this.ball.vx = Math.max(2.5, Math.min(5.2, targetDistance / 95));
    this.ball.vy = 2.0;
    this.ball.bounceCount = 0;
    this.ball.squashX = 1;
    this.ball.squashY = 1;
    this.ball.rotation = 0;
    this.ball.vRot = 8;
    this.ball.opacity = 1;

    this.ballEl.style.opacity = '1';
    this.shadowEl.style.opacity = '0';
    this.ballEl.style.display = 'block';
    this.shadowEl.style.display = 'block';

    document.body.classList.add('intro-active');
  }

  updatePhysics() {
    const b = this.ball;
    const ground = this.groundY;

    if (this.isSettled) {
      // Fade out ball & shadow smoothly
      b.opacity = Math.max(0, b.opacity - 0.035);
      this.ballEl.style.opacity = b.opacity.toFixed(3);
      this.shadowEl.style.opacity = (b.opacity * 0.6).toFixed(3);

      if (b.opacity <= 0.01 && !this.isCompleted) {
        this.completeIntro();
      }
      return;
    }

    // Apply gravity
    b.vy += b.gravity;
    b.x += b.vx;
    b.y += b.vy;
    b.rotation += b.vRot;

    // Squash & Stretch Recovery Easing
    b.squashX += (1 - b.squashX) * 0.22;
    b.squashY += (1 - b.squashY) * 0.22;

    // In-flight stretching based on vertical velocity
    if (Math.abs(b.vy) > 3.5 && b.y < ground - this.radius) {
      const stretch = Math.min(1.2, 1 + Math.abs(b.vy) * 0.012);
      b.squashY = stretch;
      b.squashX = 1 / stretch;
    }

    // Ground Collision Check
    if (b.y + this.radius >= ground) {
      b.y = ground - this.radius;
      b.bounceCount++;

      // Squash deformation on impact
      const impactVelocity = Math.abs(b.vy);
      const squashFactor = Math.min(1.4, 1 + impactVelocity * 0.035);
      b.squashX = squashFactor;
      b.squashY = 1 / squashFactor;

      // Bounce restitution and friction
      b.vy = -b.vy * b.bounceRestitution;
      b.vx *= b.friction;
      b.vRot *= 0.85;

      // Settle Condition
      if (Math.abs(b.vy) < 1.4 || b.bounceCount >= b.maxBounces) {
        b.vy = 0;
        b.vx = 0;
        b.vRot = 0;
        b.squashX = 1;
        b.squashY = 1;
        this.isSettled = true;
      }
    }

    // Render DOM positions
    // Ball translation
    this.ballEl.style.transform = `translate3d(${b.x - this.radius}px, ${b.y - this.radius}px, 0) rotate(${b.rotation}deg) scale(${b.squashX}, ${b.squashY})`;

    // Ground shadow sizing and opacity
    const distToGround = Math.max(0, ground - (b.y + this.radius));
    const maxDist = this.height * 0.55;
    const factor = Math.max(0, 1 - (distToGround / maxDist));
    
    const shadowScaleX = (0.7 + (1 - factor) * 0.5) * b.squashX;
    const shadowOpacity = Math.max(0, 0.7 * (factor * factor)) * b.opacity;

    this.shadowEl.style.transform = `translate3d(${b.x - 26}px, ${ground - 7}px, 0) scale(${shadowScaleX}, ${Math.max(0.4, factor)})`;
    this.shadowEl.style.opacity = shadowOpacity.toFixed(3);
  }

  animate() {
    this.updatePhysics();
    this.animationFrameId = requestAnimationFrame(() => this.animate());
  }

  completeIntro() {
    this.isCompleted = true;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }

    this.ballEl.style.display = 'none';
    this.shadowEl.style.display = 'none';

    // Hide skip button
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

    // Trigger scroll reveals
    window.dispatchEvent(new Event('scroll'));
  }

  skip() {
    this.isSettled = true;
    this.ball.opacity = 0;
    this.completeIntro();
  }

  restart() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    if (this.heroContent) {
      this.heroContent.classList.remove('revealed');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      this.resetBall();
      this.animate();
    }, 200);
  }
}

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  window.tennisIntro = new TennisIntroAnimation();
});
