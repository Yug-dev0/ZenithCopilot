import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/LandingPage.css';

const FAQ_ITEMS = [
  {
    q: 'What happens if the shop loses internet connectivity or 4G drops?',
    a: 'The Zenith hardware features dual-redundant connectivity: a pre-installed multi-carrier 5G/4G M2M SIM card paired with local Wi-Fi failover. In the event of complete internet drop, the device functions in local offline mode—queuing offline billing transactions and announcing cash/credit totals locally. UPI payment logs synchronize immediately once the signal returns.'
  },
  {
    q: 'Do I need to change my current bank or account to use Paytm Zenith?',
    a: 'No. Zenith links to your existing commercial or savings bank account across any scheduled commercial Indian bank (HDFC, SBI, ICICI, Axis, PNB, Bank of Baroda, etc.). Settlements are deposited directly into your chosen account on an automated twice-daily schedule or instant on-demand settlement button.'
  },
  {
    q: 'How does the WhatsApp Digital Khata recovery bot work without upsetting regular customers?',
    a: 'Zenith uses culturally polite messaging templates approved by retail associations. Reminders are framed as helpful account statements detailing the date, items purchased, and a green 1-click UPI pay button. You can customize reminder frequency, snooze specific trusted family accounts, or review before messages dispatch.'
  },
  {
    q: 'Is the AI Vision POS capable of recognizing unpackaged vegetables and grains?',
    a: 'Yes. The overhead camera uses edge neural networks pre-trained on Indian retail items—including unpackaged pulses, loose spices, onions, tomatoes, and regional produce. When paired with the connected Bluetooth IoT scale, the POS identifies the produce type and exact price according to daily market rates in under 400 milliseconds.'
  }
];

const LandingPage = () => {
  const { token } = useAuth();
  const canvasRef = useRef(null);
  const consoleRef = useRef(null);

  const [turnover, setTurnover] = useState(800000);
  const [merchantMobile, setMerchantMobile] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const [highlightConsole, setHighlightConsole] = useState(false);

  // Derived ROI metrics
  const udhaarRecovered = Math.round(turnover * 0.031);
  const wasteSaved = Math.round(turnover * 0.0177);
  const totalAnnual = (udhaarRecovered + wasteSaved) * 12;

  // WebGL Shader Background (ANIMATION_6)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    function syncSize() {
      const w = canvas.clientWidth || 1280;
      const h = canvas.clientHeight || 720;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    }

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(syncSize);
      ro.observe(canvas);
    }
    syncSize();

    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) {
      return () => ro?.disconnect();
    }

    const vs = `attribute vec2 a_position;
varying vec2 v_texCoord;
void main() {
  v_texCoord = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

    const fs = `precision highp float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
varying vec2 v_texCoord;

float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}

void main() {
    vec2 st = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
    vec2 mouse = (u_mouse - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);

    float t = u_time * 0.25;

    vec2 q = st;
    float d1 = sin(q.x * 2.2 + t * 0.8) + cos(q.y * 1.8 - t * 0.6);
    float d2 = cos(q.y * 2.5 + t * 1.1) - sin(q.x * 2.0 - t * 0.5);
    q += vec2(d1, d2) * 0.25;

    float mDist = length(st - mouse * 0.6);
    float mouseWave = sin(mDist * 6.0 - t * 2.0) * exp(-mDist * 2.5);

    float ribbon1 = 0.035 / (abs(sin(q.x * 1.5 + q.y * 1.2 + t) + q.y * 0.8) + 0.04);
    float ribbon2 = 0.025 / (abs(cos(q.x * 2.0 - q.y * 1.5 - t * 1.2) - q.y * 0.9) + 0.05);
    float pulseRed = 0.02 / (abs(sin(length(q) * 3.5 - t * 1.5)) + 0.06);

    vec3 blackBg = vec3(0.02, 0.02, 0.035);
    vec3 deepIndigo = vec3(0.08, 0.04, 0.16);
    vec3 electricPurple = vec3(0.58, 0.22, 0.96);
    vec3 neonRubyRed = vec3(0.95, 0.12, 0.28);

    vec3 color = blackBg;
    color += deepIndigo * (0.6 + 0.4 * sin(q.x + t));
    color += electricPurple * (ribbon1 * 0.65 + mouseWave * 0.2);
    color += neonRubyRed * (ribbon2 * 0.55 + pulseRed * 0.35);

    float highlight = pow(max(0.0, 1.0 - length(st - vec2(0.2, 0.1))), 4.0);
    color += mix(electricPurple, neonRubyRed, 0.5 + 0.5 * sin(t)) * highlight * 0.4;

    float noise = hash(st * 40.0 + fract(t)) * 0.015;
    color += noise;

    float vignette = smoothstep(1.4, 0.2, length(st));
    color *= vignette;
    color = clamp(color, 0.0, 1.0);

    gl_FragColor = vec4(color, 1.0);
}`;

    function compileShader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const pos = gl.getAttribLocation(prog, 'a_position');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uRes = gl.getUniformLocation(prog, 'u_resolution');
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');

    const mouse = { x: canvas.width / 2, y: canvas.height / 2 };
    const onMouseMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width && rect.height) {
        const nx = (event.clientX - rect.left) / rect.width;
        const ny = 1.0 - (event.clientY - rect.top) / rect.height;
        mouse.x = nx * canvas.width;
        mouse.y = ny * canvas.height;
      }
    };
    window.addEventListener('mousemove', onMouseMove);

    let animId;
    const render = (t) => {
      if (typeof ResizeObserver === 'undefined') syncSize();
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (uTime) gl.uniform1f(uTime, t * 0.001);
      if (uRes) gl.uniform2f(uRes, canvas.width, canvas.height);
      if (uMouse) gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      ro?.disconnect();
    };
  }, []);

  const handleDemoTrigger = () => {
    if (consoleRef.current) {
      consoleRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightConsole(true);
      setTimeout(() => setHighlightConsole(false), 2000);
    }
  };

  const handleOnboardingSubmit = (e) => {
    e.preventDefault();
    if (merchantMobile.trim().length >= 10) {
      setFormSubmitted(true);
      setMerchantMobile('');
    }
  };

  return (
    <div className="landing-page-root bg-[#040407] text-[#f3f2f7] antialiased selection:bg-fuchsia-600/40 selection:text-white relative">
      {/* ========================================================
          TOP LUXURY FLOATING NAV BAR
         ======================================================== */}
      <header className="fixed top-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-7xl z-50 rounded-2xl bg-[#08080c]/70 backdrop-blur-2xl border border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.7)] transition-all">
        <div className="px-6 h-16 flex items-center justify-between">
          {/* Brand & Version Orb */}
          <div className="flex items-center gap-3">
            <a className="flex items-center gap-3 group" href="#top">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-rose-500 flex items-center justify-center shadow-[0_0_16px_rgba(168,85,247,0.45)]">
                  <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
                    <path d="M7 7H25L7 25H25" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="16" cy="16" r="2.6" fill="white" />
                  </svg>
                </div>
                <span className="text-base font-extrabold tracking-tight text-white">
                  Paytm
                </span>
              </div>
              <div className="h-4 w-px bg-white/10"></div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight text-white/90 group-hover:text-purple-300 transition-colors">
                  Zenith Copilot
                </span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium tracking-wide uppercase bg-gradient-to-r from-purple-500/10 to-rose-500/10 border border-purple-500/30 text-purple-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
                  3.0
                </span>
              </div>
            </a>
          </div>

          {/* Linear / Stripe Style Nav Links */}
          <nav className="hidden lg:flex items-center gap-1 bg-white/[0.02] border border-white/[0.05] rounded-full px-3 py-1 text-xs font-medium text-white/70">
            <a className="px-3 py-1.5 rounded-full hover:text-white hover:bg-white/[0.06] transition-all" href="#vision-pos">Vision POS</a>
            <a className="px-3 py-1.5 rounded-full hover:text-white hover:bg-white/[0.06] transition-all" href="#digital-khata">AI Udhaar</a>
            <a className="px-3 py-1.5 rounded-full hover:text-white hover:bg-white/[0.06] transition-all" href="#hardware">Hardware Suite</a>
            <a className="px-3 py-1.5 rounded-full hover:text-white hover:bg-white/[0.06] transition-all" href="#roi-calc">ROI Matrix</a>
            <a className="px-3 py-1.5 rounded-full hover:text-white hover:bg-white/[0.06] transition-all" href="#pricing">Tariff</a>
            <a className="px-3 py-1.5 rounded-full hover:text-white hover:bg-white/[0.06] transition-all" href="#faq">FAQ</a>
          </nav>

          {/* Action Cluster */}
          <div className="flex items-center gap-3">
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-950/40 border border-purple-500/20 text-purple-300 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span className="font-mono text-[11px]">5G Soundbox Active</span>
            </div>
            <Link
              to={token ? '/dashboard' : '/login'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white/90 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] transition-all"
            >
              <span>{token ? 'Dashboard' : 'Login'}</span>
            </Link>
            <a
              className="relative group inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white overflow-hidden shadow-[0_0_20px_rgba(168,85,247,0.35)] transition-all"
              href="#onboarding"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-violet-600 via-purple-600 to-rose-600 group-hover:opacity-90 transition-opacity"></span>
              <span className="relative flex items-center gap-1.5">
                <span>Book Live Demo</span>
                <span className="material-symbols-outlined text-[15px] group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
              </span>
            </a>
          </div>
        </div>
      </header>

      {/* ========================================================
          HERO STAGE: BESPOKE CRAFTSMANSHIP & LIVE CONSOLE
         ======================================================== */}
      <section id="top" className="relative min-h-screen pt-32 pb-24 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center overflow-hidden">
        {/* Hyper-Sophisticated WebGL Shader Background */}
        <div className="absolute inset-0 w-full h-full opacity-60 pointer-events-none" style={{ display: 'block' }}>
          <canvas ref={canvasRef} id="shader-canvas-ANIMATION_6" style={{ display: 'block', width: '100%', height: '100%' }} />
        </div>

        {/* Deep Ambient Glows */}
        <div className="absolute top-1/4 -left-48 w-[600px] h-[600px] bg-purple-600/15 rounded-full blur-[140px] pointer-events-none animate-pulse-slow"></div>
        <div className="absolute top-1/3 -right-48 w-[550px] h-[550px] bg-rose-600/12 rounded-full blur-[160px] pointer-events-none"></div>

        <div className="relative z-10 max-w-7xl mx-auto w-full flex flex-col items-center text-center mt-6">
          {/* Precision Pill Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0d0d14]/90 border border-purple-500/30 shadow-[0_0_25px_rgba(147,51,234,0.3)] mb-8 backdrop-blur-xl">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-gradient-to-r from-violet-400 to-rose-500"></span>
            </span>
            <span className="font-mono text-xs uppercase tracking-wider text-purple-200 font-medium">
              Paytm Copilot 3.0 • Neural Vision &amp; Real-time Ledger
            </span>
          </div>

          {/* Dramatic Typography Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-[-0.03em] max-w-5xl leading-[1.08] mb-6">
            Retail Intelligence, <br className="hidden sm:inline" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-purple-300 via-rose-300 to-purple-400">
              Redefined for High Speed.
            </span>
          </h1>

          {/* Refined Value Proposition */}
          <p className="max-w-2xl text-base sm:text-lg text-white/65 font-normal leading-relaxed mb-10">
            Transform your storefront into an autonomous commerce powerhouse. Vision-guided auto-billing, intelligent WhatsApp Udhaar recovery, and sub-second voice settlements across 11 Indian languages.
          </p>

          {/* Dual Call to Actions */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
            <Link
              className="relative group p-[1px] rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(168,85,247,0.4)] transition-all duration-300 hover:scale-[1.02]"
              to={token ? '/dashboard' : '/signup'}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 via-rose-500 to-violet-600"></div>
              <div className="relative px-7 py-4 rounded-[15px] bg-[#09090f] flex items-center gap-3 transition-colors group-hover:bg-[#0c0c16]">
                <span className="text-sm sm:text-base font-semibold text-white">
                  {token ? 'Open Merchant Dashboard' : 'Deploy at ₹0 Upfront'}
                </span>
                <span className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[16px]">bolt</span>
                </span>
              </div>
            </Link>

            <button
              className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-white/90 text-sm sm:text-base font-medium transition-all backdrop-blur-xl group"
              onClick={handleDemoTrigger}
              type="button"
            >
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500/20 to-rose-500/20 border border-purple-500/30 flex items-center justify-center text-rose-400 group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[20px]">play_arrow</span>
              </span>
              <span>Watch Live In-Store Film</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] text-white/60">01:45</span>
            </button>
          </div>

          {/* ========================================================
              BESPOKE LIVE CONSOLE: POS HUD & PAYTM SOUNDBOX
             ======================================================== */}
          <div
            ref={consoleRef}
            className={`w-full max-w-5xl rounded-3xl p-1 bg-gradient-to-b from-white/[0.12] via-purple-500/[0.15] to-transparent shadow-[0_20px_80px_-20px_rgba(0,0,0,0.9)] box-glow-dual text-left relative transition-all ${
              highlightConsole ? 'ring-2 ring-purple-500' : ''
            }`}
          >
            <div className="rounded-[22px] bg-[#08080e]/95 backdrop-blur-3xl border border-white/[0.06] p-6 lg:p-8 overflow-hidden">
              {/* Terminal Chrome Bar */}
              <div className="flex flex-wrap items-center justify-between pb-6 border-b border-white/[0.06] gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-purple-500/80"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></span>
                  </div>
                  <span className="h-3 w-px bg-white/10"></span>
                  <span className="font-mono text-xs text-white/60 tracking-wider">TERMINAL // ZENITH-NEURAL-OS-4.8</span>
                </div>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    VISION NPU : 288 FPS
                  </span>
                  <span className="text-white/40">|</span>
                  <span className="text-purple-300">CLOUD SYNC : 4ms</span>
                </div>
              </div>

              {/* Main Console Body */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
                {/* Left: Computer Vision Neural Feed */}
                <div className="lg:col-span-7 flex flex-col gap-4">
                  <div className="relative rounded-2xl bg-black/60 border border-white/[0.08] p-4 overflow-hidden group">
                    <div className="hud-scanner-line absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-purple-400 to-transparent pointer-events-none z-10 shadow-[0_0_12px_#a855f7]"></div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-white/50 mb-3">
                      <span className="flex items-center gap-1.5 text-purple-300">
                        <span className="material-symbols-outlined text-[15px]">videocam</span>
                        OVERHEAD CAMERA STREAM #01
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white/[0.05] text-white/70">AUTO-CLASSIFY ON</span>
                    </div>

                    <div className="relative border border-purple-500/40 bg-purple-950/20 rounded-xl p-3 mb-2 flex items-center justify-between">
                      <div className="absolute -top-2 left-3 px-1.5 py-0.5 rounded bg-purple-600 text-[9px] font-mono uppercase text-white font-bold tracking-widest">
                        Recognized 99.8%
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-300">
                          <span className="material-symbols-outlined text-[20px]">crop_free</span>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-white">Aashirvaad Shudh Chakki Atta 5kg</div>
                          <div className="text-[11px] text-white/50 font-mono">SKU-8901030 • Optical Contour Verified</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-base font-bold text-white font-mono">₹245.00</div>
                        <span className="text-[10px] text-emerald-400 font-mono">Auto-weighed</span>
                      </div>
                    </div>

                    <div className="border border-white/[0.06] bg-white/[0.02] rounded-xl p-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-300">
                          <span className="material-symbols-outlined text-[20px]">scale</span>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-white">Amul Butter Pure 500g</div>
                          <div className="text-[11px] text-white/50 font-mono">Weight Sensor Synced (502g net)</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-base font-bold text-white font-mono">₹275.00</div>
                        <span className="text-[10px] text-purple-300 font-mono">Zero Barcode</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between">
                      <div>
                        <span className="text-[11px] font-mono text-white/50 uppercase">Current Basket</span>
                        <div className="text-2xl font-extrabold text-white font-mono">₹548.00</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-medium flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[16px]">qr_code_scanner</span>
                          Instant Dynamic UPI
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] text-center">
                      <div className="text-[10px] font-mono text-white/40 uppercase">Daily Settled</div>
                      <div className="text-sm font-bold text-purple-300 font-mono">₹48,920</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] text-center">
                      <div className="text-[10px] font-mono text-white/40 uppercase">Pending Udhaar</div>
                      <div className="text-sm font-bold text-rose-400 font-mono">₹3,450</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] text-center">
                      <div className="text-[10px] font-mono text-white/40 uppercase">Network</div>
                      <div className="text-sm font-bold text-emerald-400 font-mono">99.99% Up</div>
                    </div>
                  </div>
                </div>

                {/* Right: Paytm Soundbox 5G Live Audio Visualizer */}
                <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-gradient-to-b from-[#100f1a] to-[#0a0a10] border border-white/[0.08] p-5 relative overflow-hidden">
                  <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-rose-600 flex items-center justify-center text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]">
                          <span className="material-symbols-outlined text-[18px]">volume_up</span>
                        </span>
                        <div>
                          <div className="text-xs font-bold text-white tracking-tight">Paytm 5G Soundbox</div>
                          <div className="text-[10px] font-mono text-purple-300/80">ULTRA HD STEREO AUDIO</div>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-rose-500/15 border border-rose-500/30 text-rose-300">
                        Hindi Engine
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-black/50 border border-white/[0.06] mb-4">
                      <div className="flex items-end justify-between h-14 gap-1 px-1">
                        <div className="w-1.5 bg-gradient-to-t from-purple-600 to-rose-500 rounded-full h-8 animate-pulse"></div>
                        <div className="w-1.5 bg-gradient-to-t from-purple-600 to-rose-500 rounded-full h-12 animate-bounce"></div>
                        <div className="w-1.5 bg-gradient-to-t from-purple-600 to-rose-500 rounded-full h-5 animate-pulse"></div>
                        <div className="w-1.5 bg-gradient-to-t from-purple-600 to-rose-500 rounded-full h-14 animate-bounce"></div>
                        <div className="w-1.5 bg-gradient-to-t from-purple-600 to-rose-500 rounded-full h-10 animate-pulse"></div>
                        <div className="w-1.5 bg-gradient-to-t from-purple-600 to-rose-500 rounded-full h-7 animate-bounce"></div>
                        <div className="w-1.5 bg-gradient-to-t from-purple-600 to-rose-500 rounded-full h-12 animate-pulse"></div>
                        <div className="w-1.5 bg-gradient-to-t from-purple-600 to-rose-500 rounded-full h-6 animate-bounce"></div>
                        <div className="w-1.5 bg-gradient-to-t from-purple-600 to-rose-500 rounded-full h-11 animate-pulse"></div>
                        <div className="w-1.5 bg-gradient-to-t from-purple-600 to-rose-500 rounded-full h-4 animate-bounce"></div>
                        <div className="w-1.5 bg-gradient-to-t from-purple-600 to-rose-500 rounded-full h-9 animate-pulse"></div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-purple-950/30 border border-purple-500/25 flex items-start gap-3">
                      <span className="material-symbols-outlined text-rose-400 text-[20px] mt-0.5">verified</span>
                      <div>
                        <div className="text-xs font-semibold text-white">Broadcast Confirmed</div>
                        <p className="text-xs text-purple-200/90 italic font-mono mt-0.5">
                          “Paytm par paanch sau adhtaalees rupaye prapt hue”
                        </p>
                        <div className="text-[10px] text-white/50 mt-1">₹548.00 settled instantly to HDFC Bank (0.2s)</div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
                    <span className="text-white/60">Digital Khata Sync:</span>
                    <span className="text-purple-300 font-mono font-medium flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
                      Rajesh Sharma Ledger Updated
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 2: BESPOKE ARCHITECTURE & ASYMMETRIC CAPABILITIES
         ======================================================== */}
      <section className="relative py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full" id="vision-pos">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 font-mono text-xs uppercase tracking-wider mb-3">
              01 // ARCHITECTURE &amp; COGNITION
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white max-w-2xl leading-tight">
              Four Intelligent Engines Built for Indian Retail Velocity.
            </h2>
          </div>
          <p className="text-white/60 text-sm sm:text-base max-w-md">
            Designed from the circuit board up to eliminate messy barcode guns, forgotten ledger diaries, and slow UPI reconciliations during rush hours.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 rounded-3xl p-8 bg-gradient-to-br from-[#0c0c14] to-[#07070b] border border-white/[0.08] hover:border-purple-500/30 transition-all duration-300 flex flex-col justify-between group shadow-xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-300 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">center_focus_strong</span>
                </div>
                <span className="font-mono text-xs text-purple-400/80 px-2.5 py-1 rounded-full bg-purple-500/10">300ms Recognition</span>
              </div>
              <h3 className="text-2xl font-bold text-white tracking-tight">
                Computer Vision Camera Cart &amp; Barcode-Free Billing
              </h3>
              <p className="text-white/60 text-sm leading-relaxed max-w-xl">
                Overhead high-speed optical sensors automatically identify loose grains, packaged FMCG groceries, and produce. Neural edge inference detects weight, price, and expiry in under 300 milliseconds.
              </p>
            </div>
            <div className="mt-8 p-4 rounded-2xl bg-black/60 border border-white/[0.06] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <span className="text-white/40 block text-[10px]">RECOGNITION RATE</span>
                <span className="text-emerald-400 font-bold text-sm">99.78% Precision</span>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <span className="text-white/40 block text-[10px]">WEIGHT CALIBRATION</span>
                <span className="text-purple-300 font-bold text-sm">IoT Zero-Tare</span>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <span className="text-white/40 block text-[10px]">CHECKOUT LATENCY</span>
                <span className="text-rose-400 font-bold text-sm">1.8s / Customer</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-3xl p-8 bg-gradient-to-br from-[#0c0c14] to-[#07070b] border border-white/[0.08] hover:border-rose-500/30 transition-all duration-300 flex flex-col justify-between group shadow-xl">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-300 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[26px]">mic</span>
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight">
                Multi-Dialect Hands-Free Voice Copilot
              </h3>
              <p className="text-white/60 text-xs leading-relaxed">
                Speak naturally in Hindi, Tamil, Telugu, Marathi, or Hinglish. Call out ledger balances or print GST invoices during peak store rush without touching a screen.
              </p>
            </div>
            <div className="mt-6 p-3 rounded-xl bg-rose-950/20 border border-rose-500/20 text-xs font-mono text-rose-200">
              <div className="text-[10px] text-white/50 mb-1">VOICE PROMPT SAMPLE</div>
              “Gupta ji ke account me do packet ghee add karo”
            </div>
          </div>

          <div className="lg:col-span-4 rounded-3xl p-8 bg-gradient-to-br from-[#0c0c14] to-[#07070b] border border-white/[0.08] hover:border-purple-500/30 transition-all duration-300 flex flex-col justify-between group shadow-xl" id="digital-khata">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-300 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[26px]">chat</span>
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight">
                Intelligent WhatsApp Credit Recovery
              </h3>
              <p className="text-white/60 text-xs leading-relaxed">
                No awkward telephone calls. Friendly conversational bot dispatches automated reminders with instant UPI checkout links, collecting 82% of pending credit in 48 hours.
              </p>
            </div>
            <div className="mt-6 p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.05] space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-white/60">Dues Recovered:</span>
                <span className="text-emerald-400 font-bold">&lt; 48 Hours</span>
              </div>
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-rose-500 h-full w-[82%]"></div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 rounded-3xl p-8 bg-gradient-to-br from-[#0c0c14] to-[#07070b] border border-white/[0.08] hover:border-purple-500/30 transition-all duration-300 flex flex-col justify-between group shadow-xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500/20 to-rose-500/20 border border-white/10 flex items-center justify-center text-purple-200 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[26px]">inventory_2</span>
                </div>
                <span className="font-mono text-xs text-rose-300/80 px-2.5 py-1 rounded-full bg-rose-500/10">Zero Deadstock</span>
              </div>
              <h3 className="text-2xl font-bold text-white tracking-tight">
                Predictive Stock Exhaustion &amp; Expiry Sentinel
              </h3>
              <p className="text-white/60 text-sm leading-relaxed max-w-xl">
                Machine learning models analyze historical sales patterns to draft automated WhatsApp Purchase Orders to your regional distributors before FMCG shelves go dry.
              </p>
            </div>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-black/40 border border-white/[0.06] flex items-center gap-3">
                <span className="material-symbols-outlined text-rose-400 text-[24px]">notification_important</span>
                <div>
                  <div className="text-xs font-semibold text-white">Auto-Drafted Vendor PO</div>
                  <div className="text-[11px] text-white/50">Hindustan Unilever Distributor (Atta + Soaps)</div>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-black/40 border border-white/[0.06] flex items-center gap-3">
                <span className="material-symbols-outlined text-purple-400 text-[24px]">verified</span>
                <div>
                  <div className="text-xs font-semibold text-white">Loss Mitigation Active</div>
                  <div className="text-[11px] text-white/50">Flags dairy &amp; bakery goods 48h prior to expiry</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 3: LUXURY HARDWARE ECOSYSTEM SPOTLIGHT
         ======================================================== */}
      <section className="relative py-28 px-4 sm:px-6 lg:px-8 bg-[#06060a] border-y border-white/[0.06]" id="hardware">
        <div className="max-w-7xl mx-auto w-full">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-300 font-mono text-xs uppercase tracking-wider mb-3">
                02 // INDUSTRIAL DESIGN &amp; HARDWARE
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white max-w-2xl leading-tight">
                Paytm Zenith Retail Terminal Ecosystem.
              </h2>
            </div>
            <p className="text-white/60 text-sm sm:text-base max-w-md">
              Precision-machined dark anodized finishes engineered for 24/7 reliability in demanding Indian retail environments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="group rounded-3xl bg-[#0a0a12] border border-white/[0.08] hover:border-purple-500/40 transition-all duration-500 overflow-hidden flex flex-col justify-between shadow-xl">
              <div className="relative h-56 overflow-hidden bg-black/50">
                <img
                  alt="Zenith POS Dual-Screen Terminal"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBSSr1d6wgroTRB_eFdMKQGz8_OrnSaG3Tr-uxxMI287_XYhfmFEtOOSliTIQuX0XdwwqzwJsOZU1u63pxUQj-gdzvoKE3c4yyI0rAezgyDFiFxt-MtdxVUAzGwMZpEA7C2JoQaGl-yddscK0CdHt0Yh5lvp1BNDK_kLx7bK9yceopz3b-PMh7W3uCN3GpYYblNBIJ2DPB0PydhhC1jLNlz9co4x4mjhLG5H8AWiQ"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a12] via-transparent to-transparent"></div>
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md border border-white/10 text-[10px] font-mono text-purple-300">
                  DUAL 10.1" FHD
                </span>
              </div>
              <div className="p-6 space-y-3">
                <h4 className="text-lg font-bold text-white">Zenith POS Pro 10.1"</h4>
                <p className="text-xs text-white/60 leading-relaxed">
                  Customer-facing dynamic payment screen with integrated high-speed thermal billing printer and zero-lag octa-core processing.
                </p>
                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-white/50">
                  <span>Android 13 Enterprise</span>
                  <span className="text-purple-300">Built-in Printer</span>
                </div>
              </div>
            </div>

            <div className="group rounded-3xl bg-[#0a0a12] border border-white/[0.08] hover:border-rose-500/40 transition-all duration-500 overflow-hidden flex flex-col justify-between shadow-xl">
              <div className="relative h-56 overflow-hidden bg-black/50">
                <img
                  alt="Paytm AI Soundbox 5G"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCTt2xs0hlweooitn61I6yTaSMo4H52oEgGqWfKEvq36My2LssEBA7GFga6isa5bl8RL02Ca3lLU50BXRIF-MweeFiC25KYXLgRGwrdK39Gc5gKljOO0nm6fZEac5jejP7vWe9pT5RlXIc_evyx_chXC_Wv--QqxVE2GrQCRcoyUcrF14SvnaBH9Jm0MxdavY4dayezPNMt4qwTxN6ie8unT1A4qSKAE-yyE7q3eA"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a12] via-transparent to-transparent"></div>
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md border border-white/10 text-[10px] font-mono text-rose-300">
                  5G + 4G VoLTE
                </span>
              </div>
              <div className="p-6 space-y-3">
                <h4 className="text-lg font-bold text-white">Paytm Soundbox 5G Ultra</h4>
                <p className="text-xs text-white/60 leading-relaxed">
                  Crystal-clear dual HD stereo speakers with vibrant OLED payment confirmation display and 7-day battery standby reserve.
                </p>
                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-white/50">
                  <span>Dual Stereo 5W</span>
                  <span className="text-rose-300">Offline Caching</span>
                </div>
              </div>
            </div>

            <div className="group rounded-3xl bg-[#0a0a12] border border-white/[0.08] hover:border-purple-500/40 transition-all duration-500 overflow-hidden flex flex-col justify-between shadow-xl">
              <div className="relative h-56 overflow-hidden bg-black/50">
                <img
                  alt="Overhead Smart AI Shelf Cam"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCh3ZzPQ4CUvXaleGo0oan0ZmgcTy8DypIgvnxeTBMjml1MN4ZXfNOEF0A4gGqhb8KPAYDc-SYR71k-9uFXk3y85eDlDB84mXQnlEdhpqtexbdyFSikqHJkXjlfTOiUZZxtA4MaY40eMqWvZOBd8SwkjUcht_bmUvBNVf22JtSXSIc_-_LVvui-lhAi9IAm9fDswKku0LY-oq50ogqw7PzRtE19SPnBnW-gwE2tvQ"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a12] via-transparent to-transparent"></div>
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md border border-white/10 text-[10px] font-mono text-purple-300">
                  160° ULTRA WIDE
                </span>
              </div>
              <div className="p-6 space-y-3">
                <h4 className="text-lg font-bold text-white">Smart AI Shelf Cam</h4>
                <p className="text-xs text-white/60 leading-relaxed">
                  Overhead smart optics for real-time loss prevention, automated empty-shelf warnings, and loose vegetable recognition.
                </p>
                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-white/50">
                  <span>Local Edge NPU</span>
                  <span className="text-purple-300">Loss Deterrence</span>
                </div>
              </div>
            </div>

            <div className="group rounded-3xl bg-[#0a0a12] border border-white/[0.08] hover:border-rose-500/40 transition-all duration-500 overflow-hidden flex flex-col justify-between shadow-xl">
              <div className="relative h-56 overflow-hidden bg-black/50">
                <img
                  alt="Pocket POS and Aadhaar Biometrics"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDUbnuHJYTg5Y4bBkA8eRpatThO9LTnuZ6c7A14vrgp8-5XUAvSq-GPOwaTgymZIhD5LK66888S1WKJV5Uhl3Ep4w0WEy8RjkB2lpHUzYtnZ_xbW7xqKHhHuwCJjIteVOY3bci9D786bC0_2RDlRPxU34ywaV1ay56V8jvq8LzCOsZLZZDOwqf6K-CvbuOThUibxrmAwmCo9_LPvCc3e9aSnlOn5wakseM3e2J5kQ"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a12] via-transparent to-transparent"></div>
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md border border-white/10 text-[10px] font-mono text-rose-300">
                  140g POCKET FORM
                </span>
              </div>
              <div className="p-6 space-y-3">
                <h4 className="text-lg font-bold text-white">Pocket POS + Aadhaar Pay</h4>
                <p className="text-xs text-white/60 leading-relaxed">
                  Ultra-light tap-to-pay terminal paired with UIDAI certified biometric fingerprint sensor for doorstep home delivery orders.
                </p>
                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-white/50">
                  <span>PCI-PTS 6.0</span>
                  <span className="text-rose-300">Tap + Aadhaar</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 4: INTERACTIVE ROI & PROFIT SIMULATOR
         ======================================================== */}
      <section className="relative py-28 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full" id="roi-calc">
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-b from-[#11111d] to-[#09090f] border border-white/[0.1] shadow-2xl relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-purple-600/20 rounded-full blur-[100px] pointer-events-none"></div>
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-rose-600/15 rounded-full blur-[100px] pointer-events-none"></div>

          <div className="relative z-10 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 font-mono text-xs uppercase tracking-wider mb-2">
                  03 // PROFIT EXPANSION MATRIX
                </div>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Calculate Your Store Cashflow Lift.
                </h2>
              </div>
              <span className="font-mono text-xs text-white/50">Based on 12,000+ audited retail counters</span>
            </div>

            <div className="p-6 rounded-2xl bg-black/60 border border-white/[0.06] space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-white/80" htmlFor="turnoverRange">
                  Monthly Store Gross Sales:
                </label>
                <span className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-rose-400 font-mono">
                  ₹{turnover.toLocaleString('en-IN')}
                </span>
              </div>
              <input
                className="w-full h-2.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-purple-500"
                id="turnoverRange"
                max="5000000"
                min="100000"
                step="50000"
                type="range"
                value={turnover}
                onChange={(e) => setTurnover(parseInt(e.target.value, 10))}
              />
              <div className="flex justify-between text-[11px] font-mono text-white/40">
                <span>₹1,00,000/mo</span>
                <span>₹25,00,000/mo</span>
                <span>₹50,00,000+/mo</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
                <div className="text-[11px] font-mono text-purple-300 uppercase mb-1">WhatsApp Udhaar Recovered</div>
                <div className="text-2xl font-extrabold text-white font-mono">₹{udhaarRecovered.toLocaleString('en-IN')}</div>
                <div className="text-[11px] text-white/50 mt-1">Directly into bank within 48h</div>
              </div>
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
                <div className="text-[11px] font-mono text-rose-300 uppercase mb-1">Waste &amp; Spoilage Prevented</div>
                <div className="text-2xl font-extrabold text-white font-mono">₹{wasteSaved.toLocaleString('en-IN')}</div>
                <div className="text-[11px] text-white/50 mt-1">Dynamic clearance alerts</div>
              </div>
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
                <div className="text-[11px] font-mono text-emerald-300 uppercase mb-1">Rush Hour Throughput</div>
                <div className="text-2xl font-extrabold text-white font-mono">+28%</div>
                <div className="text-[11px] text-white/50 mt-1">Zero barcode checkout speed</div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-950/60 via-purple-900/40 to-rose-950/60 border border-purple-500/30 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-[0_0_30px_rgba(168,85,247,0.15)]">
              <div>
                <span className="text-xs uppercase tracking-wider font-mono text-purple-300">ESTIMATED ANNUAL CASHFLOW INFLOW</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-black text-white font-mono">₹{totalAnnual.toLocaleString('en-IN')}</span>
                  <span className="text-xs text-white/60">/ year net bottom line expansion</span>
                </div>
              </div>
              <a
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-purple-500 to-rose-500 text-white font-semibold text-xs sm:text-sm hover:brightness-110 transition-all shadow-[0_0_20px_rgba(168,85,247,0.4)] whitespace-nowrap"
                href="#onboarding"
              >
                Lock In Free 30-Day Store Pilot
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 5: HIGH-TRUST MERCHANT STORIES
         ======================================================== */}
      <section className="relative py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-mono text-xs uppercase tracking-wider mb-3">
              04 // FIELD-VERIFIED SUCCESS
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white max-w-2xl leading-tight">
              Trusted by 45,000+ Supermarts and Kirana Leaders.
            </h2>
          </div>
          <div className="flex items-center gap-2 text-purple-300 font-mono text-xs">
            <span className="flex text-amber-400">★★★★★</span>
            <span>4.9 / 5 from 280,000+ Indian Retailers</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-8 rounded-3xl bg-[#0a0a12] border border-white/[0.08] flex flex-col justify-between space-y-6 hover:border-purple-500/30 transition-all">
            <div className="space-y-4">
              <div className="flex items-center gap-1 text-amber-400 text-xs">★★★★★</div>
              <p className="text-sm text-white/80 leading-relaxed italic">
                “The Hindi Voice Khata is absolute magic. During evening rush hours between 7 PM and 10 PM, I just announce the items while packing grocery bags, and the digital receipt and WhatsApp link fire automatically.”
              </p>
            </div>
            <div className="flex items-center gap-4 pt-4 border-t border-white/[0.06]">
              <img
                alt="Manoj Gupta"
                className="w-12 h-12 rounded-full object-cover border border-purple-500/30"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC4LCTRGTWffTCB__wB28kgRzHWPpnpXeC3kUljqUqx7NTNFYrjzLt464_14iwigA9NvAWzfQsb0RULhOZjjHKFZa4hxrajx-eDzmq4KmL9UaRVW9DYdD8PWIG8wg-Yk8B_H6d3CnM2E3EcRfoEGmWfG6B31pDRMKVGK-vQCO___SBdd_8wyftUCvKKymR1f6rYdAps6XUvrqR4iixAxuPya9mHfsOK2_BuvcZFJw"
              />
              <div>
                <div className="text-sm font-bold text-white">Manoj Gupta</div>
                <div className="text-[11px] text-white/50">Gupta Provisions • Chandni Chowk, Delhi</div>
                <span className="text-[10px] font-mono text-purple-300">Rush Hour Queue: -52%</span>
              </div>
            </div>
          </div>

          <div className="p-8 rounded-3xl bg-[#0a0a12] border border-white/[0.08] flex flex-col justify-between space-y-6 hover:border-rose-500/30 transition-all">
            <div className="space-y-4">
              <div className="flex items-center gap-1 text-amber-400 text-xs">★★★★★</div>
              <p className="text-sm text-white/80 leading-relaxed italic">
                “WhatsApp AI recovered ₹42,000 in stuck customer credit during our very first month without any awkward conversations. Morning settlements land straight into my HDFC account at 6 AM sharp without fail.”
              </p>
            </div>
            <div className="flex items-center gap-4 pt-4 border-t border-white/[0.06]">
              <img
                alt="S. Soundararajan"
                className="w-12 h-12 rounded-full object-cover border border-rose-500/30"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAZhTNjQIQDS0n1eL-X-sUEjad9rEl9-xxY4swHSqP2nG5dZz4YmbVvhmego0wq70kUXxJKzVkwgFzHXuhblrDvxKG7gMXF_rVaASH4xfYxLSbPkqyJhrHibsT4oKDry2Zx_PcwyUe4PPHrFlFSPvQxVDD6hK6YvbG-DU8ZiV1_vpQFGhAJ5i6srV_5rfh7tgFjHwnWHEU-qyPnbuw26PisWhr6VAyovwa5I3thfA"
              />
              <div>
                <div className="text-sm font-bold text-white">S. Soundararajan</div>
                <div className="text-[11px] text-white/50">Sri Krishna Supermart • T. Nagar, Chennai</div>
                <span className="text-[10px] font-mono text-rose-300">Udhaar Recovery: 84% in 48h</span>
              </div>
            </div>
          </div>

          <div className="p-8 rounded-3xl bg-[#0a0a12] border border-white/[0.08] flex flex-col justify-between space-y-6 hover:border-purple-500/30 transition-all">
            <div className="space-y-4">
              <div className="flex items-center gap-1 text-amber-400 text-xs">★★★★★</div>
              <p className="text-sm text-white/80 leading-relaxed italic">
                “Zero stockouts during festive weeks. The AI Soundbox announces payments loudly even over street market noise, and the camera billing recognizes fresh dairy pouches before customers even place them down.”
              </p>
            </div>
            <div className="flex items-center gap-4 pt-4 border-t border-white/[0.06]">
              <img
                alt="Pooja Kulkarni"
                className="w-12 h-12 rounded-full object-cover border border-purple-500/30"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAzgi5AJQXZKuaRhd0sI4kmpL5I_Z3PM73fAq8Ma33a5HunEI6x-TSTUDwEWBt4r6R9a0VwbSpCov7mEljfqiORm4wYlk2FJ9lfpGze4S82rb0WUyLv5PV2ZU7SuQ6DMxsqqZb-b9MuvvqBLHrh2ItpaKFYE59SebtZL2OrRtSfWkZFjPDfay5yrXa9ciLbbt7j9QHsWKPIhoO3ICznJ_77L9MkhObMoJrlmxaSzQ"
              />
              <div>
                <div className="text-sm font-bold text-white">Pooja Kulkarni</div>
                <div className="text-[11px] text-white/50">Modern Dairy &amp; Provisions • Kothrud, Pune</div>
                <span className="text-[10px] font-mono text-purple-300">Zero Stockout Rate</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 6: TRANSPARENT TARIFF & HARDWARE RENTAL
         ======================================================== */}
      <section className="relative py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full" id="pricing">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 font-mono text-xs uppercase tracking-wider mb-3">
            05 // TRANSPARENT TARIFF
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Zero Hidden Costs. 0% UPI MDR.
          </h2>
          <p className="text-white/60 text-sm sm:text-base mt-3">
            Every tier includes on-site replacement and 24/7 dedicated merchant priority support.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          <div className="rounded-3xl p-8 bg-[#0a0a12] border border-white/[0.08] flex flex-col justify-between">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-white/50 mb-2">Essential Entry</div>
              <h3 className="text-xl font-bold text-white">Smart Khata Starter</h3>
              <p className="text-xs text-white/60 mt-1">For neighborhood kiosks and street corner cafes.</p>
              <div className="my-6">
                <span className="text-4xl font-extrabold text-white font-mono">₹0</span>
                <span className="text-xs text-white/50 block mt-1">Upfront • Zero MDR on standard UPI</span>
              </div>
              <ul className="space-y-3 text-xs text-white/70">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-400 text-[18px]">check_circle</span>
                  Paytm Pocket Soundbox (4G LTE)
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-400 text-[18px]">check_circle</span>
                  Unlimited Dynamic UPI QR Billing
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-400 text-[18px]">check_circle</span>
                  Audio feedback in 9 regional languages
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-400 text-[18px]">check_circle</span>
                  Basic Digital Khata mobile sync
                </li>
              </ul>
            </div>
            <a className="mt-8 w-full py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-white text-xs font-semibold text-center transition-colors block" href="#onboarding">
              Get Started Free
            </a>
          </div>

          <div className="rounded-3xl p-[1px] bg-gradient-to-b from-purple-500 via-rose-500 to-purple-600 shadow-[0_0_50px_rgba(168,85,247,0.3)] relative">
            <div className="h-full rounded-[23px] p-8 bg-[#0d0c18] flex flex-col justify-between">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-gradient-to-r from-purple-600 to-rose-600 text-white text-[10px] font-mono uppercase tracking-widest font-bold">
                Most Chosen by Retailers
              </div>
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-purple-300 mb-2">Complete Autonomous OS</div>
                <h3 className="text-2xl font-bold text-white">Zenith Merchant Pro</h3>
                <p className="text-xs text-white/60 mt-1">Full vision, voice, and WhatsApp recovery suite.</p>
                <div className="my-6">
                  <div className="flex items-baseline gap-1 font-mono">
                    <span className="text-4xl font-extrabold text-white">₹499</span>
                    <span className="text-xs text-white/50">/ month</span>
                  </div>
                  <span className="text-xs text-rose-300 font-mono block mt-1">Includes Hardware Device Rental</span>
                </div>
                <ul className="space-y-3 text-xs text-white/80">
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-rose-400 text-[18px]">check_circle</span>
                    Dual-Screen Zenith POS Pro 10.1" Terminal
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-rose-400 text-[18px]">check_circle</span>
                    AI Soundbox 5G Ultra Device Included
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-rose-400 text-[18px]">check_circle</span>
                    Automated WhatsApp Udhaar Recovery Bot
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-rose-400 text-[18px]">check_circle</span>
                    Voice Copilot Billing in 11 Dialects
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-rose-400 text-[18px]">check_circle</span>
                    Predictive Restocking &amp; Expiry Sentinel
                  </li>
                </ul>
              </div>
              <a className="mt-8 w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-500 to-rose-500 text-white text-xs font-bold text-center shadow-lg hover:brightness-110 transition-all block" href="#onboarding">
                Order Free Store Pilot
              </a>
            </div>
          </div>

          <div className="rounded-3xl p-8 bg-[#0a0a12] border border-white/[0.08] flex flex-col justify-between">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-white/50 mb-2">Multi-Outlet Chains</div>
              <h3 className="text-xl font-bold text-white">Enterprise Supermart</h3>
              <p className="text-xs text-white/60 mt-1">Multi-checkout lanes and deep ERP enterprise sync.</p>
              <div className="my-6">
                <span className="text-4xl font-extrabold text-white font-mono">Custom</span>
                <span className="text-xs text-white/50 block mt-1">Volume Tiered • Dedicated Account Executive</span>
              </div>
              <ul className="space-y-3 text-xs text-white/70">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-400 text-[18px]">check_circle</span>
                  Overhead AI Vision Shelf Cam Array
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-400 text-[18px]">check_circle</span>
                  Centralized Multi-Store Cloud Portal
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-400 text-[18px]">check_circle</span>
                  Tally / SAP / Marg ERP Direct API Connectors
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-400 text-[18px]">check_circle</span>
                  4-Hour SLA Onsite Hardware Replacement
                </li>
              </ul>
            </div>
            <a className="mt-8 w-full py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-white text-xs font-semibold text-center transition-colors block" href="#onboarding">
              Speak to Enterprise Desk
            </a>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 7: SCHEDULE FIELD ONBOARDING (BOTTOM CTA)
         ======================================================== */}
      <section className="relative py-28 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full" id="onboarding">
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-br from-[#121020] via-[#0c0a16] to-[#07060d] border border-purple-500/30 shadow-[0_0_60px_rgba(168,85,247,0.2)] text-center relative overflow-hidden">
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-rose-500/20 rounded-full blur-[90px] pointer-events-none"></div>
          <div className="relative z-10 max-w-xl mx-auto space-y-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-300 font-mono text-xs uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping"></span>
              Instant Setup in 600+ Cities
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Experience Zenith Copilot In Your Store Today.
            </h2>
            <p className="text-sm text-white/60">
              Enter your mobile number. A verified Paytm retail field specialist will arrive at your counter with the live AI POS and Soundbox demonstration kit.
            </p>
            <form className="flex flex-col sm:flex-row items-center gap-3 pt-2" onSubmit={handleOnboardingSubmit}>
              <div className="relative w-full flex-1">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 font-mono text-sm">+91</span>
                <input
                  className="w-full pl-14 pr-4 py-3.5 rounded-xl bg-black/60 border border-white/[0.1] text-white placeholder:text-white/30 focus:outline-none focus:border-purple-500 font-mono text-sm"
                  maxLength={10}
                  placeholder="Enter 10-digit mobile number"
                  type="tel"
                  value={merchantMobile}
                  onChange={(e) => setMerchantMobile(e.target.value)}
                />
              </div>
              <button
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-purple-500 to-rose-500 text-white font-bold text-xs sm:text-sm hover:brightness-110 transition-all shadow-[0_0_25px_rgba(168,85,247,0.4)] whitespace-nowrap"
                type="submit"
              >
                Schedule Field Visit
              </button>
            </form>
            {formSubmitted && (
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                Visit scheduled! A Paytm Retail Specialist will contact you within 15 minutes.
              </div>
            )}
            <div className="flex flex-wrap items-center justify-center gap-6 pt-4 text-xs font-mono text-white/40">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-purple-400 text-[16px]">verified</span> Zero Security Deposit
              </span>
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-rose-400 text-[16px]">timer</span> 10-Minute Desk Setup
              </span>
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-emerald-400 text-[16px]">autorenew</span> Cancel Anytime
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION 8: FAQ ACCORDION
         ======================================================== */}
      <section className="relative py-28 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full border-t border-white/[0.06]" id="faq">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 font-mono text-xs uppercase tracking-wider mb-3">
            06 // FAQ
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Frequently Answered Questions.
          </h2>
        </div>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="rounded-2xl bg-[#0a0a12] border border-white/[0.06] overflow-hidden">
                <button
                  className="w-full p-5 text-left flex items-center justify-between text-white hover:text-purple-300 transition-colors"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  type="button"
                >
                  <span className="text-sm font-semibold">{item.q}</span>
                  <span
                    className="material-symbols-outlined transition-transform duration-200 text-white/50"
                    style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                  >
                    expand_more
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-white/60 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================
          ENTERPRISE FOOTER
         ======================================================== */}
      <footer className="w-full bg-[#030305] border-t border-white/[0.06] text-white/60 text-xs py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto w-full space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-rose-500 flex items-center justify-center shadow-[0_0_14px_rgba(168,85,247,0.4)]">
                  <svg width="15" height="15" viewBox="0 0 32 32" fill="none">
                    <path d="M7 7H25L7 25H25" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="16" cy="16" r="2.6" fill="white" />
                  </svg>
                </div>
                <span className="text-sm font-semibold text-white">Paytm Zenith Copilot</span>
              </div>
              <p className="text-xs text-white/50 max-w-sm leading-relaxed">
                Enterprise cognitive engine and financial operating system. Automating retail checkout, inventory replenishment, and daily settlements across 600+ cities in India.
              </p>
              <div className="flex items-center gap-3 pt-2">
                <div className="px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-[11px] font-mono text-purple-300">
                  Merchant Desk: 1800-PAYTM-BIZ
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-[11px] font-mono text-rose-300">
                  PA/PG Compliant
                </div>
              </div>
            </div>

            <div>
              <h5 className="text-xs font-mono uppercase tracking-wider text-white mb-3">Cognitive Modules</h5>
              <ul className="space-y-2 text-white/50">
                <li><a className="hover:text-purple-300 transition-colors" href="#vision-pos">AI Vision Cashier POS</a></li>
                <li><a className="hover:text-purple-300 transition-colors" href="#digital-khata">Digital Ledger &amp; Khata</a></li>
                <li><a className="hover:text-purple-300 transition-colors" href="#roi-calc">Predictive Cashflow Matrix</a></li>
                <li><a className="hover:text-purple-300 transition-colors" href="#pricing">Automated GST Filing</a></li>
              </ul>
            </div>

            <div>
              <h5 className="text-xs font-mono uppercase tracking-wider text-white mb-3">Hardware Suite</h5>
              <ul className="space-y-2 text-white/50">
                <li><a className="hover:text-purple-300 transition-colors" href="#hardware">Paytm 5G Soundbox Ultra</a></li>
                <li><a className="hover:text-purple-300 transition-colors" href="#hardware">Zenith POS Pro 10.1"</a></li>
                <li><a className="hover:text-purple-300 transition-colors" href="#hardware">AI Overhead Shelf Cam</a></li>
                <li><a className="hover:text-purple-300 transition-colors" href="#hardware">Pocket POS Biometrics</a></li>
              </ul>
            </div>

            <div>
              <h5 className="text-xs font-mono uppercase tracking-wider text-white mb-3">Compliance &amp; Legal</h5>
              <ul className="space-y-2 text-white/50">
                <li><a className="hover:text-purple-300 transition-colors" href="#faq">RBI Regulated Entity</a></li>
                <li><a className="hover:text-purple-300 transition-colors" href="#faq">PCI-DSS Level 1</a></li>
                <li><a className="hover:text-purple-300 transition-colors" href="#faq">NPCI &amp; UPI 2.0 Certified</a></li>
                <li><a className="hover:text-purple-300 transition-colors" href="#faq">Merchant Privacy Policy</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-white/40">
            <div>© 2025 One97 Communications Limited. Paytm Zenith Copilot is an enterprise fintech system.</div>
            <div className="flex items-center gap-4">
              <span>256-Bit Bank Grade Encryption</span>
              <span>•</span>
              <span>Zero Security Deposit</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
