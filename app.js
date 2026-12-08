/* ==========================================================================
   AETHERON — Hybrid Vertical Editorial + Sticky Horizontal Work Showcase
   ========================================================================== */

let lenisInstance = null;

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initNavbarScroll();
  initMenuOverlay();
  initHeroCanvas();
  initLiquidChromePortrait();
  initStickyHorizontalWork();
  initSignatures();
  initLenisAndHeroScroll();
  initScrollReveal();
  initProjectFilters();
  initCaseStudyModal();
  initContactForm();
});

/* --------------------------------------------------------------------------
   1. Preloader
   -------------------------------------------------------------------------- */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  const counter = document.getElementById('preloaderCounter');
  const bar = document.getElementById('preloaderBar');
  const status = document.getElementById('preloaderStatus');
  if (!preloader) return;

  const statuses = [
    'INITIALIZING TELEMETRY...',
    'LOADING LARAVEL & LIVEWIRE...',
    'SYNCING GLOBAL EDGE...',
    'SYSTEMS NOMINAL // READY'
  ];

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.floor(Math.random() * 14) + 8;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      if (status) status.textContent = statuses[3];
      setTimeout(() => {
        preloader.classList.add('is-done');
      }, 220);
    } else {
      const idx = Math.min(Math.floor(progress / 30), statuses.length - 1);
      if (status) status.textContent = statuses[idx];
    }

    if (counter) counter.textContent = `${String(progress).padStart(3, '0')}%`;
    if (bar) bar.style.width = `${progress}%`;
  }, 45);
}

/* --------------------------------------------------------------------------
   2. Navbar Scroll State & Fullscreen Menu Overlay
   -------------------------------------------------------------------------- */
function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  const onScroll = () => {
    navbar.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initMenuOverlay() {
  const overlay = document.getElementById('menuOverlay');
  const openBtn = document.getElementById('menuOpenBtn');
  const closeBtn = document.getElementById('menuCloseBtn');
  const links = document.querySelectorAll('.menu-nav-link');

  if (!overlay || !openBtn || !closeBtn) return;

  const openMenu = () => {
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lenisInstance) lenisInstance.stop();
  };

  const closeMenu = () => {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lenisInstance) lenisInstance.start();
  };

  openBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', closeMenu);
  links.forEach((link) => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
      closeMenu();
    }
  });
}

/* --------------------------------------------------------------------------
   4b. Interactive Liquid Metallic Chrome Portrait (WebGL Mercury + Tap-to-Lock)
   -------------------------------------------------------------------------- */
function initLiquidChromePortrait() {
  const frame = document.getElementById('chromePortraitFrame');
  const canvas = document.getElementById('chromePortraitCanvas');
  const statusChip = document.getElementById('chromeStatusChip');
  if (!frame || !canvas) return;

  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
  if (!gl) return;

  const heroSection = document.getElementById('hero');
  const lockBtn = document.getElementById('heroLockBtn');

  // Full head (hair, face, ears, neck) in native 1024 / 779 container coordinates
  const HEAD_CX = 0.478;
  const HEAD_CY = 0.520;
  const HEAD_RX = 0.194;
  const HEAD_RY = 0.340;

  const vsSource = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = vec2(a_pos.x * 0.5 + 0.5, 1.0 - (a_pos.y * 0.5 + 0.5));
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const fsSource = `
    precision highp float;
    varying vec2 v_uv;

    uniform sampler2D u_chromeTex;
    uniform float u_time;
    uniform float u_hover;
    uniform vec2 u_mouse;
    uniform vec2 u_velocity;
    uniform vec2 u_resolution;
    uniform vec2 u_rippleOrigin;
    uniform float u_rippleAge;

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float noise2(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));
      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    float fbm2(vec2 p) {
      float v = 0.0;
      float amp = 0.5;
      v += amp * noise2(p); p *= 2.03; amp *= 0.5;
      v += amp * noise2(p); p *= 2.01; amp *= 0.5;
      v += amp * noise2(p);
      return v;
    }

    vec2 mapChromeUV(vec2 uv) {
      return vec2(
        0.501 + (uv.x - 0.478) * 1.433,
        0.566 + (uv.y - 0.556) * 1.430
      );
    }

    void main() {
      vec2 headCenter = vec2(${HEAD_CX.toFixed(3)}, ${HEAD_CY.toFixed(3)});
      vec2 headRadii = vec2(${HEAD_RX.toFixed(3)}, ${HEAD_RY.toFixed(3)});

      vec2 dHead = (v_uv - headCenter) / headRadii;
      float headDist = length(dHead);
      float headBounds = 1.0 - smoothstep(0.95, 1.15, headDist);

      // Exact V-collar guard mask in native 1024/779 coords (y=0.740 down to apex at 0.483, 0.844)
      float vMaxHalfW = max(0.0, (0.844 - v_uv.y) * 1.187);
      float collarMask = v_uv.y < 0.740
        ? 1.0
        : (1.0 - smoothstep(vMaxHalfW - 0.010, vMaxHalfW + 0.008, abs(v_uv.x - 0.483)))
          * (1.0 - smoothstep(0.834, 0.848, v_uv.y));

      if (headBounds * collarMask < 0.004 || u_hover < 0.002) {
        gl_FragColor = vec4(0.0);
        return;
      }

      float aspect = u_resolution.x / max(u_resolution.y, 1.0);
      vec2 cursorDelta = (v_uv - u_mouse) * vec2(aspect, 1.0);
      float cursorDist = length(cursorDelta);

      // Organic liquid mercury noise & entry/tap shockwave ripple
      float flowNoise = fbm2(v_uv * 9.0 + vec2(u_time * 0.45, -u_time * 0.35));
      float waveX = sin(v_uv.y * 22.0 + u_time * 2.3 + flowNoise * 3.0);
      float waveY = cos(v_uv.x * 20.0 - u_time * 2.0 + flowNoise * 2.6);

      vec2 ripDelta = (v_uv - u_rippleOrigin) * vec2(aspect, 1.0);
      float ripDist = length(ripDelta);
      float ripRadius = u_rippleAge * 0.95;
      float ripEnv = exp(-abs(ripDist - ripRadius) * 14.0) * exp(-u_rippleAge * 2.2);
      float shockwave = sin((ripDist - ripRadius) * 42.0) * ripEnv;

      float hoverRipple = sin(cursorDist * 30.0 - u_time * 5.2) * exp(-cursorDist * 6.5);

      vec2 liquidOffset = vec2(waveX, waveY) * 0.0022 * u_hover;
      liquidOffset += (cursorDelta / max(cursorDist, 0.001)) * hoverRipple * 0.0075 * u_hover;
      liquidOffset += (ripDelta / max(ripDist, 0.001)) * shockwave * 0.012 * u_hover;
      liquidOffset += u_velocity * 0.014 * u_hover;

      // Liquid-mercury shoreline reveal expanding organically from cursor
      float noisyDist = cursorDist + (flowNoise - 0.5) * 0.22;
      float revealEdge = u_hover * 1.25;
      float revealWave = smoothstep(noisyDist - 0.14, noisyDist + 0.14, revealEdge);
      float edgeGleam = exp(-abs(noisyDist - revealEdge) * 18.0) * u_hover * (1.0 - smoothstep(0.85, 1.0, u_hover));

      vec2 chromeUV = mapChromeUV(v_uv) + liquidOffset;
      if (chromeUV.x < 0.0 || chromeUV.x > 1.0 || chromeUV.y < 0.0 || chromeUV.y > 1.0) {
        gl_FragColor = vec4(0.0);
        return;
      }

      vec4 chromeSample = texture2D(u_chromeTex, chromeUV);
      float alpha = chromeSample.a * headBounds * collarMask * revealWave * smoothstep(0.0, 0.22, u_hover);

      if (alpha < 0.004) {
        gl_FragColor = vec4(0.0);
        return;
      }

      // Compute surface normal from chrome luminance gradients + fluid waves
      float texelOffset = 0.0035;
      float lumL = dot(texture2D(u_chromeTex, clamp(chromeUV - vec2(texelOffset, 0.0), 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));
      float lumR = dot(texture2D(u_chromeTex, clamp(chromeUV + vec2(texelOffset, 0.0), 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));
      float lumD = dot(texture2D(u_chromeTex, clamp(chromeUV - vec2(0.0, texelOffset), 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));
      float lumU = dot(texture2D(u_chromeTex, clamp(chromeUV + vec2(0.0, texelOffset), 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));

      vec3 normal = normalize(vec3(
        (lumL - lumR) * 2.2 + waveX * 0.18 + u_velocity.x * 0.4,
        (lumD - lumU) * 2.2 + waveY * 0.18 + u_velocity.y * 0.4,
        1.0
      ));

      // Micro chromatic dispersion on specular crests for liquid mercury feel
      float dispAmt = 0.0014 * u_hover * (0.4 + abs(shockwave) * 1.5);
      float rCh = texture2D(u_chromeTex, clamp(chromeUV + normal.xy * dispAmt, 0.0, 1.0)).r;
      float bCh = texture2D(u_chromeTex, clamp(chromeUV - normal.xy * dispAmt, 0.0, 1.0)).b;
      vec3 baseChrome = vec3(rCh, chromeSample.g, bCh);

      // Studio softbox mirror reflection bands following mouse
      vec3 viewDir = vec3(0.0, 0.0, 1.0);
      vec3 lightDir = normalize(vec3((u_mouse.x - v_uv.x) * 2.4, (v_uv.y - u_mouse.y) * 2.4, 0.72));
      vec3 halfVec = normalize(lightDir + viewDir);

      float specSharp = pow(max(dot(normal, halfVec), 0.0), 28.0) * 0.42;
      float specSoft = pow(max(dot(normal, halfVec), 0.0), 6.0) * 0.14;
      float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0) * 0.25;

      vec3 reflDir = reflect(-viewDir, normal);
      float band = smoothstep(-0.15, 0.65, sin(reflDir.x * 5.0 + reflDir.y * 3.5 + u_time * 0.7));
      vec3 envReflect = mix(vec3(0.05, 0.06, 0.08), vec3(0.95, 0.97, 1.0), band) * 0.18;

      vec3 silver = baseChrome * (0.94 + specSoft)
                  + envReflect
                  + vec3(0.96, 0.98, 1.0) * (specSharp + fresnel + edgeGleam * 0.75);

      gl_FragColor = vec4(clamp(silver, 0.0, 1.0), clamp(alpha, 0.0, 1.0));
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('LiquidChrome shader error:', gl.getShaderInfoLog(s));
    }
    return s;
  }

  const vs = compile(gl.VERTEX_SHADER, vsSource);
  const fs = compile(gl.FRAGMENT_SHADER, fsSource);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('LiquidChrome program link error:', gl.getProgramInfoLog(prog));
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );
  const aPos = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uHover = gl.getUniformLocation(prog, 'u_hover');
  const uMouse = gl.getUniformLocation(prog, 'u_mouse');
  const uVelocity = gl.getUniformLocation(prog, 'u_velocity');
  const uResolution = gl.getUniformLocation(prog, 'u_resolution');
  const uRippleOrigin = gl.getUniformLocation(prog, 'u_rippleOrigin');
  const uRippleAge = gl.getUniformLocation(prog, 'u_rippleAge');

  const tex = gl.createTexture();
  let texReady = false;
  const chromeImg = new Image();
  chromeImg.src = 'assets/portrait-chrome.png';
  chromeImg.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, chromeImg);
    texReady = true;
    if (targetHover > 0 || currentHover > 0.002) {
      ensureLoop();
    }
  };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = frame.clientWidth;
    const h = frame.clientHeight;
    canvas.width = Math.max(1, w * dpr);
    canvas.height = Math.max(1, h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize();
  window.addEventListener('resize', resize);

  let resizeObserver = null;
  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(frame);
  }

  let targetHover = 0;
  let currentHover = 0;
  let isLocked = false;
  let suppressedUntilLeave = false;
  let mouseX = HEAD_CX;
  let mouseY = HEAD_CY;
  let smoothX = HEAD_CX;
  let smoothY = HEAD_CY;
  let velX = 0;
  let velY = 0;
  let rippleOriginX = HEAD_CX;
  let rippleOriginY = HEAD_CY;
  let rippleAge = 10.0;

  let isVisible = true;
  let rafId = null;
  let lastTime = performance.now();
  const startTime = lastTime;

  const isInsideFaceZone = (nx, ny) => {
    const dx = (nx - HEAD_CX) / (HEAD_RX * 1.15);
    const dy = (ny - HEAD_CY) / (HEAD_RY * 1.1);
    return dx * dx + dy * dy <= 1.0;
  };

  const syncChipUI = () => {
    const isActive = isLocked || targetHover > 0.5;
    frame.classList.toggle('is-chrome-active', isActive);
    frame.classList.toggle('is-chrome-locked', isLocked);
    if (heroSection) {
      heroSection.classList.toggle('is-chrome-active', isActive);
      heroSection.classList.toggle('is-chrome-locked', isLocked);
    }
    if (lockBtn) {
      lockBtn.setAttribute('aria-pressed', isLocked ? 'true' : 'false');
    }
    if (statusChip) {
      if (isLocked) {
        statusChip.textContent = 'LOCKED · TAP TO UNLOCK';
      } else {
        statusChip.textContent = 'TAP TO LOCK';
      }
    }
  };

  if (lockBtn) {
    lockBtn.addEventListener('click', () => {
      isLocked = !isLocked;
      triggerRipple(HEAD_CX, HEAD_CY);
      if (isLocked) {
        mouseX = HEAD_CX;
        mouseY = HEAD_CY;
        targetHover = 1;
        suppressedUntilLeave = false;
      } else {
        targetHover = 0;
        suppressedUntilLeave = false;
      }
      syncChipUI();
      ensureLoop();
    });
  }

  const triggerRipple = (nx, ny) => {
    rippleOriginX = nx;
    rippleOriginY = ny;
    rippleAge = 0.0;
  };

  const ensureLoop = () => {
    if (rafId !== null || document.hidden || !isVisible) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(render);
  };

  frame.addEventListener('pointermove', (e) => {
    const rect = frame.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    mouseX = nx;
    mouseY = ny;

    if (e.pointerType === 'touch') {
      if (isLocked) ensureLoop();
      return;
    }

    if (isLocked) {
      ensureLoop();
      return;
    }

    const overFace = isInsideFaceZone(nx, ny);
    if (overFace && !suppressedUntilLeave) {
      if (targetHover === 0) {
        triggerRipple(nx, ny);
      }
      targetHover = 1;
      syncChipUI();
      ensureLoop();
    } else if (!overFace) {
      suppressedUntilLeave = false;
      if (targetHover !== 0) {
        targetHover = 0;
        syncChipUI();
        ensureLoop();
      }
    }
  });

  frame.addEventListener('pointerleave', () => {
    suppressedUntilLeave = false;
    if (!isLocked) {
      targetHover = 0;
      syncChipUI();
      ensureLoop();
    }
  });

  frame.addEventListener('pointerdown', (e) => {
    const rect = frame.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    mouseX = nx;
    mouseY = ny;

    const canToggle = e.pointerType === 'touch' || isInsideFaceZone(nx, ny);
    if (!canToggle) return;

    isLocked = !isLocked;
    triggerRipple(nx, ny);

    if (isLocked) {
      targetHover = 1;
      suppressedUntilLeave = false;
    } else {
      targetHover = 0;
      suppressedUntilLeave = e.pointerType === 'mouse';
    }

    syncChipUI();
    ensureLoop();
  });

  let visObserver = null;
  if ('IntersectionObserver' in window) {
    visObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
          if (!isVisible && rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
          } else if (isVisible && (isLocked || targetHover > 0 || currentHover > 0.002)) {
            ensureLoop();
          }
        });
      },
      { threshold: 0.02 }
    );
    visObserver.observe(frame);
  }

  const handleVisibilityChange = () => {
    if (document.hidden && rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && isVisible && (isLocked || targetHover > 0 || currentHover > 0.002)) {
      ensureLoop();
    }
  };
  document.addEventListener('visibilitychange', handleVisibilityChange);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  function render(now) {
    rafId = null;
    if (document.hidden || !isVisible) return;

    const dt = Math.min((now - lastTime) * 0.001, 0.05);
    lastTime = now;
    const time = (now - startTime) * 0.001;

    const hoverRate = targetHover > currentHover ? 5.8 : 3.8;
    const hoverAlpha = 1 - Math.exp(-hoverRate * dt);
    currentHover += (targetHover - currentHover) * hoverAlpha;

    const cursorAlpha = 1 - Math.exp(-7.5 * dt);
    const prevX = smoothX;
    const prevY = smoothY;
    smoothX += (mouseX - smoothX) * cursorAlpha;
    smoothY += (mouseY - smoothY) * cursorAlpha;

    const safeDt = Math.max(dt, 0.004);
    const instVx = (smoothX - prevX) / safeDt;
    const instVy = (smoothY - prevY) / safeDt;
    const velAlpha = 1 - Math.exp(-6.0 * dt);
    velX += (Math.max(-1.2, Math.min(1.2, instVx * 0.25)) - velX) * velAlpha;
    velY += (Math.max(-1.2, Math.min(1.2, instVy * 0.25)) - velY) * velAlpha;

    rippleAge += dt;

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    if (texReady && currentHover > 0.0015) {
      gl.uniform1f(uTime, time);
      gl.uniform1f(uHover, currentHover);
      gl.uniform2f(uMouse, smoothX, smoothY);
      gl.uniform2f(uVelocity, velX, velY);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform2f(uRippleOrigin, rippleOriginX, rippleOriginY);
      gl.uniform1f(uRippleAge, rippleAge);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    // Sleep cleanly when idle and completely faded out
    if (isLocked || targetHover > 0 || currentHover > 0.0015) {
      rafId = requestAnimationFrame(render);
    }
  }

  window.addEventListener('pagehide', () => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    if (resizeObserver) resizeObserver.disconnect();
    if (visObserver) visObserver.disconnect();
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('resize', resize);
    gl.deleteTexture(tex);
    gl.deleteBuffer(buf);
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
  });
}
let updateWorkHorizontalFn = null;

function initStickyHorizontalWork() {
  const section = document.getElementById('work');
  const track = document.getElementById('workTrack');
  const fill = document.getElementById('workProgressFill');
  const pctEl = document.getElementById('workProgressPct');
  if (!section || !track) return;

  const update = () => {
    if (window.innerWidth <= 960) {
      track.style.transform = '';
      if (fill) fill.style.width = '0%';
      return;
    }

    const rect = section.getBoundingClientRect();
    const scrollable = section.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;

    const scrolled = Math.min(Math.max(-rect.top, 0), scrollable);
    const progress = scrolled / scrollable;

    const viewportWidth = track.parentElement.clientWidth;
    const maxShift = Math.max(0, track.scrollWidth - viewportWidth);
    const tx = progress * maxShift;

    track.style.transform = `translate3d(${-tx}px, 0, 0)`;
    if (fill) fill.style.width = `${progress * 100}%`;
    if (pctEl) pctEl.textContent = `${String(Math.round(progress * 100)).padStart(2, '0')}%`;
  };

  updateWorkHorizontalFn = update;
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/* --------------------------------------------------------------------------
   5. Interactive Hero Kinetic Canvas (3D Orbital Telemetry Sphere)
   -------------------------------------------------------------------------- */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let targetRotX = 0.25;
  let targetRotY = 0;
  let rotX = 0.25;
  let rotY = 0;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('mousemove', (e) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    targetRotY = nx * 0.65;
    targetRotX = ny * 0.45 + 0.2;
  });

  const points = [];
  const count = 190;
  const goldenRatio = (1 + Math.sqrt(5)) / 2;

  for (let i = 0; i < count; i++) {
    const theta = (2 * Math.PI * i) / goldenRatio;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
    points.push({
      x: Math.cos(theta) * Math.sin(phi),
      y: Math.sin(theta) * Math.sin(phi),
      z: Math.cos(phi),
      isLime: i % 5 === 0
    });
  }

  let time = 0;

  function render() {
    time += 0.004;
    rotX += (targetRotX - rotX) * 0.05;
    rotY += (targetRotY + time - rotY) * 0.04;

    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.72;
    const cy = height * 0.48;
    const radius = Math.min(width, height) * 0.34;

    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(210, 255, 0, 0.09)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 8]);
    ctx.stroke();
    ctx.setLineDash([]);

    const projected = points.map((p) => {
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.z * cosY + p.x * sinY;

      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = z1 * cosX + p.y * sinX;

      const perspective = 2.6 / (2.6 - z2);
      return {
        sx: cx + x1 * radius * perspective,
        sy: cy + y2 * radius * perspective,
        z: z2,
        scale: perspective,
        isLime: p.isLime
      };
    });

    for (let i = 0; i < projected.length; i++) {
      const a = projected[i];
      if (a.z < -0.35) continue;
      for (let j = i + 1; j < projected.length; j++) {
        const b = projected[j];
        if (b.z < -0.35) continue;
        const dx = a.sx - b.sx;
        const dy = a.sy - b.sy;
        const dist = dx * dx + dy * dy;
        const maxDist = (radius * 0.36) ** 2;
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.16;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.strokeStyle = a.isLime || b.isLime
            ? `rgba(210, 255, 0, ${alpha * 1.6})`
            : `rgba(245, 245, 240, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    projected.forEach((p) => {
      const alpha = Math.max(0.12, (p.z + 1) * 0.48);
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, p.isLime ? 2.6 * p.scale : 1.5 * p.scale, 0, Math.PI * 2);
      ctx.fillStyle = p.isLime
        ? `rgba(210, 255, 0, ${Math.min(1, alpha + 0.2)})`
        : `rgba(245, 245, 240, ${alpha * 0.7})`;
      ctx.fill();
    });

    requestAnimationFrame(render);
  }

  render();
}

/* --------------------------------------------------------------------------
   6. Scroll Reveal Observer
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  reveals.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   6b. Animated Handwritten Signature Trigger
   -------------------------------------------------------------------------- */
function initSignatures() {
  document.querySelectorAll('.sig-path').forEach((path) => {
    if (typeof path.getTotalLength === 'function') {
      const len = Math.ceil(path.getTotalLength());
      path.style.setProperty('--sig-len', String(len));
    }
  });

  const manifestoSig = document.getElementById('manifestoSignature');
  if (!manifestoSig) return;

  if (!('IntersectionObserver' in window)) {
    manifestoSig.classList.add('is-drawn');
    return;
  }

  const sigObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-drawn');
          sigObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.35 }
  );

  sigObserver.observe(manifestoSig);
}

/* --------------------------------------------------------------------------
   6c. Lenis Smooth Scroll & GSAP ScrollTrigger Pinned Hero Transition
   -------------------------------------------------------------------------- */
function initLenisAndHeroScroll() {
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const hasLenis = typeof window.Lenis !== 'undefined';

  if (hasGSAP) {
    gsap.registerPlugin(ScrollTrigger);
  }

  if (hasLenis) {
    lenisInstance = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5
    });

    lenisInstance.on('scroll', () => {
      if (hasGSAP) ScrollTrigger.update();
      if (updateWorkHorizontalFn) updateWorkHorizontalFn();
    });

    if (hasGSAP) {
      gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      const rafLenis = (t) => {
        lenisInstance.raf(t);
        requestAnimationFrame(rafLenis);
      };
      requestAnimationFrame(rafLenis);
    }

    // Smooth anchor navigation via Lenis
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href.length <= 1) return;
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          lenisInstance.scrollTo(target, { offset: 0 });
        }
      });
    });
  }

  if (!hasGSAP) return;

  const hero = document.getElementById('hero');
  const bustStage = document.querySelector('.hero-bust-stage');
  const portraitBaseImg = document.getElementById('portraitBaseImg');
  const topoSvg = document.querySelector('.hero-topo-svg');
  const nextCard = document.querySelector('.hero-next-card');
  const lockControl = document.querySelector('.hero-lock-control');
  const heroSig = document.getElementById('heroSignature');
  const heroSigPath = heroSig ? heroSig.querySelector('.sig-path') : null;
  const heroSigDot = heroSig ? heroSig.querySelector('.sig-dot') : null;

  if (!hero || !bustStage || !heroSig || !heroSigPath || !heroSigDot) return;

  const sigLen = typeof heroSigPath.getTotalLength === 'function'
    ? Math.ceil(heroSigPath.getTotalLength())
    : 900;

  if (portraitBaseImg) {
    gsap.set(portraitBaseImg, { '--scroll-gray': 0 });
  }
  gsap.set(heroSig, { opacity: 0, xPercent: -50, yPercent: -50, rotation: -5, scale: 0.94 });
  gsap.set(heroSigPath, { strokeDasharray: sigLen, strokeDashoffset: sigLen });
  gsap.set(heroSigDot, { opacity: 0, attr: { r: 0 } });

  const mm = gsap.matchMedia();

  const buildHeroTimeline = (isDesktop) => {
    const endDist = isDesktop ? '+=220%' : '+=160%';
    const targetScale = isDesktop ? 0.70 : 0.78;
    const targetYPercent = isDesktop ? -9 : -6;
    const sigRotation = isDesktop ? -5 : -4;

    if (portraitBaseImg) {
      gsap.set(portraitBaseImg, { '--scroll-gray': 0 });
    }
    gsap.set(heroSig, { opacity: 0, xPercent: -50, yPercent: -50, rotation: sigRotation, scale: 0.94 });
    gsap.set(heroSigPath, { strokeDasharray: sigLen, strokeDashoffset: sigLen });
    gsap.set(heroSigDot, { opacity: 0, attr: { r: 0 } });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: endDist,
        pin: true,
        pinSpacing: true,
        scrub: 0.85,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });

    // Stage 1 (0.00 -> 0.50): Zoom-out portrait smoothly into the center of the screen
    tl.to(
      bustStage,
      {
        scale: targetScale,
        yPercent: targetYPercent,
        ease: 'power2.inOut',
        duration: 0.50
      },
      0
    );

    if (portraitBaseImg) {
      tl.to(
        portraitBaseImg,
        {
          '--scroll-gray': 1,
          ease: 'power1.inOut',
          duration: 0.45
        },
        0.08
      );
    }

    if (topoSvg) {
      tl.to(
        topoSvg,
        {
          scale: 1.12,
          opacity: 0.45,
          ease: 'none',
          duration: 0.50
        },
        0
      );
    }

    const hudItems = [nextCard, lockControl].filter(Boolean);
    if (hudItems.length) {
      tl.to(
        hudItems,
        {
          opacity: 0.25,
          y: 14,
          ease: 'power1.out',
          duration: 0.35
        },
        0.05
      );
    }

    // Stage 2 (0.36 -> 0.87): Reveal & draw handwritten signature directly over the face
    tl.to(
      heroSig,
      {
        opacity: 1,
        scale: 1,
        ease: 'power2.out',
        duration: 0.12
      },
      0.36
    );

    tl.to(
      heroSigPath,
      {
        strokeDashoffset: 0,
        ease: 'none',
        duration: 0.44
      },
      0.40
    );

    tl.to(
      heroSigDot,
      {
        opacity: 1,
        attr: { r: 5.5 },
        ease: 'back.out(1.7)',
        duration: 0.09
      },
      0.78
    );

    // Stage 3 (0.87 -> 1.00): Cinematic hold before releasing pin into next section
    tl.to({}, { duration: 0.13 }, 0.87);

    return () => {
      tl.kill();
    };
  };

  mm.add('(min-width: 961px)', () => buildHeroTimeline(true));
  mm.add('(max-width: 960px)', () => buildHeroTimeline(false));

  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
  });
}

/* --------------------------------------------------------------------------
   7. Portfolio Category Filter
   -------------------------------------------------------------------------- */
function initProjectFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      const filter = btn.getAttribute('data-filter');
      cards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          card.classList.remove('is-hidden');
        } else {
          card.classList.add('is-hidden');
        }
      });

      if (updateWorkHorizontalFn) updateWorkHorizontalFn();
    });
  });
}

/* --------------------------------------------------------------------------
   8. Case Study Modal
   -------------------------------------------------------------------------- */
const CASE_STUDIES = {
  ereport: {
    category: '2026 // CIVIC TECH',
    client: 'PUBLIC SERVICE PORTAL',
    title: 'E-Report Grievance System',
    image: 'assets/project-nexus.jpg',
    description:
      'Public service complaint portal built with Laravel, Livewire, MySQL, and Semantic HTML5. Features automatic ticket generation, phased progress tracking, 3-tier Role-Based Access Control (Citizens, Field Officers, Administrators), and secure image proof validation.',
    metrics: [
      { label: 'ACCESS CONTROL', value: '3-TIER RBAC' },
      { label: 'TRACKING', value: 'REAL-TIME' },
      { label: 'CORE STACK', value: 'LARAVEL' }
    ],
    tags: ['Laravel', 'Livewire', 'MySQL', 'Semantic HTML5', 'RBAC']
  },
  taskora: {
    category: '2026 // TEAM SAAS',
    client: 'COLLABORATIVE WORKSPACE',
    title: 'Taskora Collaborative Workspace',
    image: 'assets/project-velo.jpg',
    description:
      'Collaborative team task management platform built on Laravel 12, Livewire 4, and Tailwind CSS. Supports dynamic task delegation, customizable progress lifecycles, team member & admin roles, and centralized profile management.',
    metrics: [
      { label: 'FRAMEWORK', value: 'LARAVEL 12' },
      { label: 'UI ENGINE', value: 'LIVEWIRE 4' },
      { label: 'WORKFLOW', value: 'MULTI-ROLE' }
    ],
    tags: ['Laravel 12', 'Livewire 4', 'Tailwind CSS', 'MySQL']
  },
  agentic: {
    category: '2026 // AGENTIC AI',
    client: 'AUTONOMOUS SYSTEMS',
    title: 'Jarvis Assistant & Hermes Agent',
    image: 'assets/project-synapse.jpg',
    description:
      'Two complementary AI automation systems: Jarvis Assistant (Node.js, LLM API, Web Speech) for personal voice & task automation, and Hermes Agent (Python CLI, Laravel, Webhooks) for autonomous message triage and workflow execution.',
    metrics: [
      { label: 'RUNTIME', value: 'NODE / PY' },
      { label: 'INTERFACE', value: 'VOICE + CLI' },
      { label: 'AUTOMATION', value: 'WEBHOOKS' }
    ],
    tags: ['Node.js', 'Python CLI', 'LLM API', 'Web Speech', 'Webhooks']
  },
  futsal: {
    category: '2025 // SPORTS TECH',
    client: 'FUTSALPRO MODULE',
    title: 'Futsal Trainer Tactical OS',
    image: 'assets/project-velo.jpg',
    description:
      'Digital futsal coaching management platform engineered with Laravel, Livewire, and MySQL. Streamlines interactive training session scheduling, tactical drill catalogs, athletic physical progress tracking, and structured coach evaluations.',
    metrics: [
      { label: 'MODULE', value: 'DRILLS & STATS' },
      { label: 'BACKEND', value: 'LARAVEL' },
      { label: 'DATABASE', value: 'MYSQL' }
    ],
    tags: ['Laravel', 'Livewire', 'MySQL', 'Tailwind CSS']
  }
};

function initCaseStudyModal() {
  const modal = document.getElementById('caseModal');
  const closeBtn = document.getElementById('modalCloseBtn');
  const ctaBtn = document.getElementById('modalCtaBtn');
  const cards = document.querySelectorAll('.project-card');

  if (!modal) return;

  const openModal = (id) => {
    const data = CASE_STUDIES[id];
    if (!data) return;

    document.getElementById('modalImg').src = data.image;
    document.getElementById('modalImg').alt = data.title;
    document.getElementById('modalCategory').textContent = data.category;
    document.getElementById('modalClient').textContent = data.client;
    document.getElementById('modalTitle').textContent = data.title;
    document.getElementById('modalDesc').textContent = data.description;

    const metricsEl = document.getElementById('modalMetrics');
    metricsEl.innerHTML = data.metrics
      .map(
        (m) => `
      <div>
        <div class="telemetry-label">${m.label}</div>
        <div class="telemetry-val" style="font-size: 1.5rem;">${m.value}</div>
      </div>
    `
      )
      .join('');

    const tagsEl = document.getElementById('modalTags');
    tagsEl.innerHTML = data.tags
      .map((t) => `<span class="project-tag">${t}</span>`)
      .join('');

    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    if (lenisInstance) lenisInstance.stop();
  };

  const closeModal = () => {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    if (lenisInstance) lenisInstance.start();
  };

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-project-id');
      openModal(id);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (ctaBtn) ctaBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });
}

/* --------------------------------------------------------------------------
   9. Contact Form Handler
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const feedback = document.getElementById('formFeedback');
  if (!form || !feedback) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('clientName').value.trim();
    const scope = document.getElementById('projectScope').value;

    feedback.style.display = 'block';
    feedback.textContent = `✓ TRANSMISSION RECEIVED // ${name.toUpperCase()} (${scope}) — HANIF & AETHERON TEAM WILL RESPOND WITHIN 24H.`;
    form.reset();
  });
}
