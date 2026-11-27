import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/LandingPage.css';

const STORE_CATEGORIES = [
  { id: 'kirana', icon: 'local_grocery_store', label: 'Kirana & Retail' },
  { id: 'pharmacy', icon: 'medication', label: 'Pharmacy & Health' },
  { id: 'electronics', icon: 'devices', label: 'Electronics & Tech' },
  { id: 'food', icon: 'bakery_dining', label: 'Food & Dining' }
];

const Login = ({ initialTab = 'signin' }) => {
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const canvasRef = useRef(null);
  const otpRefs = useRef([]);

  const [authTab, setAuthTab] = useState(initialTab); // 'signin' | 'signup'
  const [loginMethod, setLoginMethod] = useState('pwd'); // 'pwd' | 'otp' | 'qr'

  // Password login state (wired to FastAPI /auth/login)
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Mobile OTP interactive state
  const [mobile, setMobile] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState(['7', '4', '2', '', '', '']);
  const [rememberNode, setRememberNode] = useState(true);

  // Signup state (wired to FastAPI /auth/signup)
  const [regForm, setRegForm] = useState({
    fullName: '',
    username: '',
    email: '',
    mobile: '',
    password: '',
    category: 'kirana'
  });

  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setAuthTab(initialTab);
  }, [initialTab]);

  // WebGL Shader Background (ANIMATION_8)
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

    float t = u_time * 0.18;

    vec2 q = st;
    float d1 = sin(q.x * 2.0 + t * 0.7) + cos(q.y * 1.6 - t * 0.5);
    float d2 = cos(q.y * 2.2 + t * 0.9) - sin(q.x * 1.8 - t * 0.4);
    q += vec2(d1, d2) * 0.22;

    float mDist = length(st - mouse * 0.5);
    float mouseWave = sin(mDist * 5.0 - t * 1.5) * exp(-mDist * 2.0);

    float ribbon1 = 0.028 / (abs(sin(q.x * 1.3 + q.y * 1.1 + t) + q.y * 0.75) + 0.05);
    float ribbon2 = 0.020 / (abs(cos(q.x * 1.8 - q.y * 1.4 - t * 1.1) - q.y * 0.85) + 0.06);
    float pulseRuby = 0.018 / (abs(sin(length(q) * 3.2 - t * 1.2)) + 0.07);

    vec3 blackBg = vec3(0.015, 0.015, 0.025);
    vec3 deepViolet = vec3(0.07, 0.03, 0.15);
    vec3 electricPurple = vec3(0.55, 0.20, 0.95);
    vec3 neonRubyRed = vec3(0.92, 0.12, 0.28);

    vec3 color = blackBg;
    color += deepViolet * (0.6 + 0.4 * sin(q.x * 0.8 + t));
    color += electricPurple * (ribbon1 * 0.6 + mouseWave * 0.18);
    color += neonRubyRed * (ribbon2 * 0.5 + pulseRuby * 0.3);

    float highlight = pow(max(0.0, 1.0 - length(st - vec2(-0.25, 0.2))), 3.5);
    color += mix(electricPurple, neonRubyRed, 0.5 + 0.5 * sin(t)) * highlight * 0.35;

    float noise = hash(st * 45.0 + fract(t)) * 0.012;
    color += noise;

    float vignette = smoothstep(1.5, 0.25, length(st));
    color *= vignette;
    color = clamp(color, 0.0, 1.0);

    gl_FragColor = vec4(color, 1.0);
}`;

    function cs(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, cs(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, cs(gl.FRAGMENT_SHADER, fs));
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

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setLoading(true);
    try {
      await login(username.trim(), password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please check your username and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = () => {
    setError('');
    setInfoMsg('');
    setOtpSent(true);
    setTimeout(() => {
      otpRefs.current[3]?.focus();
    }, 50);
  };

  const handleOtpVerify = () => {
    setInfoMsg('Demo OTP UI active — please switch to "Username & Passkey" to sign in with your merchant credentials.');
  };

  const handleOtpChange = (index, value) => {
    const clean = value.replace(/[^0-9]/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    if (clean && index < otpDigits.length - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setLoading(true);
    try {
      await signup(
        regForm.username.trim(),
        regForm.email.trim(),
        regForm.password,
        regForm.fullName.trim()
      );
      await login(regForm.username.trim(), regForm.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed. Please check your details and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="stitch-auth-root bg-surface-container-lowest font-body-md text-on-surface antialiased min-h-screen flex flex-col justify-between selection:bg-primary-container selection:text-on-primary-container">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-surface-container-lowest/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.4)]">
        <div className="h-16 max-w-7xl mx-auto px-gutter flex items-center justify-between">
          <Link to="/landing" className="flex items-center gap-space-sm">
            <div className="w-7 h-7 rounded bg-surface-container-high flex items-center justify-center shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]">
              <span className="material-symbols-outlined text-primary text-[18px]">token</span>
            </div>
            <div className="flex items-center gap-space-xs">
              <span className="font-title-sm text-title-sm text-on-surface tracking-tight font-semibold">Paytm</span>
              <span className="font-label-xs text-label-xs uppercase tracking-widest text-primary px-space-xs py-0.5 rounded bg-surface-container-high">
                AI Copilot
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-space-md">
            <button
              type="button"
              onClick={() => {
                setAuthTab('signin');
                setError('');
              }}
              className={`transition-colors font-label-md text-label-md ${
                authTab === 'signin' ? 'text-primary font-semibold' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('signup');
                setError('');
              }}
              className={`transition-colors font-label-md text-label-md ${
                authTab === 'signup' ? 'text-secondary font-semibold' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Claim Store ID
            </button>
            <Link
              className="flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant hover:text-on-surface transition-colors"
              to="/landing"
            >
              <span className="material-symbols-outlined text-[16px] text-outline">arrow_back</span>
              Back to Merchant Store
            </Link>
          </nav>

          <div className="flex items-center gap-space-md">
            <div className="flex items-center gap-space-xs bg-surface-container-low px-space-sm py-1 rounded-full shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary-container animate-pulse"></span>
              <span className="font-label-xs text-label-xs text-on-surface-variant tracking-wider uppercase">Node Zero</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Stage */}
      <main className="w-full pt-16 flex-1 bg-surface-container-lowest flex flex-col justify-center">
        <div className="flex flex-col w-full relative min-h-full overflow-hidden">
          {/* Dynamic Atmospheric WebGL Shader */}
          <div className="fixed inset-0 w-full h-full pointer-events-none opacity-60" style={{ display: 'block' }}>
            <canvas ref={canvasRef} id="shader-canvas-ANIMATION_8" style={{ display: 'block', width: '100%', height: '100%' }} />
          </div>

          {/* Ambient Obsidian Gradients & Optical Lenses */}
          <div className="fixed inset-0 pointer-events-none z-0">
            <div className="absolute -top-48 -left-48 w-96 h-96 rounded-full bg-primary/10 blur-[130px]"></div>
            <div className="absolute -bottom-48 -right-48 w-96 h-96 rounded-full bg-secondary-container/15 blur-[140px]"></div>
            <div className="absolute top-1/2 left-1/3 w-[600px] h-[350px] -translate-y-1/2 rounded-full bg-tertiary-container/5 blur-[160px]"></div>
          </div>

          {/* Primary Interactive Stage */}
          <div className="relative z-10 w-full max-w-7xl mx-auto px-gutter py-space-xl flex flex-col justify-center flex-1">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
              {/* LEFT: Atmospheric Showcase & Neural Telemetry Grid */}
              <div className="lg:col-span-6 flex flex-col gap-space-lg text-on-surface">
                <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-surface-container-high/60 backdrop-blur-md shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                  <span className="font-label-xs text-label-xs uppercase tracking-widest text-primary font-semibold">
                    Zenith Core 3.0 • Merchant Portal
                  </span>
                </div>

                <div className="flex flex-col gap-space-sm">
                  <h1 className="font-headline-xl text-4xl sm:text-5xl lg:text-headline-xl text-on-surface tracking-tight leading-tight">
                    Sign in to{' '}
                    <span className="bg-gradient-to-r from-primary via-tertiary to-secondary bg-clip-text text-transparent">
                      Paytm Zenith
                    </span>{' '}
                    Copilot
                  </h1>
                  <p className="font-body-lg text-body-lg text-on-surface-variant max-w-lg">
                    Autonomous POS billing, voice settlements &amp; smart digital khata for forward-thinking Indian retail.
                  </p>
                </div>

                <div className="flex flex-col gap-space-md pt-space-xs">
                  <div className="flex items-start gap-space-sm p-3 rounded-xl bg-surface-container-low/40 backdrop-blur-md max-w-lg shadow-sm">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <span className="material-symbols-outlined text-[20px]">volume_up</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md font-semibold text-on-surface">
                        Instant 3-sec Soundbox Settlement Alerts
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Real-time audio confirmations across 11 regional languages.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-space-sm p-3 rounded-xl bg-surface-container-low/40 backdrop-blur-md max-w-lg shadow-sm">
                    <div className="w-9 h-9 rounded-lg bg-tertiary-container/10 flex items-center justify-center text-tertiary shrink-0">
                      <span className="material-symbols-outlined text-[20px]">qr_code_scanner</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md font-semibold text-on-surface">
                        Zero-Latency Kirana Billing &amp; AI Vision
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Unified barcode, dynamic UPI QR and inventory sync in one pulse.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-space-sm p-3 rounded-xl bg-surface-container-low/40 backdrop-blur-md max-w-lg shadow-sm">
                    <div className="w-9 h-9 rounded-lg bg-secondary-container/15 flex items-center justify-center text-secondary shrink-0">
                      <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md font-semibold text-on-surface">
                        Automated Customer Udhaar Recovery
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Intelligent WhatsApp ledger alerts with 1-click UPI pay-back links.
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT: Master Authentication Bento Card */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <div className="relative w-full rounded-2xl bg-surface-container-low/85 backdrop-blur-3xl shadow-2xl p-space-lg md:p-space-xl overflow-hidden transition-all duration-300 border border-white/[0.08]">
                  <div className="absolute -top-32 -right-32 w-64 h-64 bg-primary/20 rounded-full blur-3xl pointer-events-none"></div>
                  <div className="absolute -bottom-24 -left-24 w-56 h-56 bg-secondary-container/15 rounded-full blur-3xl pointer-events-none"></div>

                  <div className="relative z-10 flex flex-col gap-space-md">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-space-xs">
                        <span className="w-2 h-2 rounded-full bg-primary"></span>
                        <span className="font-label-xs text-label-xs uppercase tracking-widest text-on-surface-variant font-semibold">
                          Merchant Access Gateway
                        </span>
                      </div>
                      <span className="font-label-xs text-label-xs text-outline uppercase tracking-wider">v3.8.4 Secure</span>
                    </div>

                    {/* Sign In / Claim Store ID Tabs */}
                    <div className="flex rounded-xl bg-surface-container-lowest p-1 shadow-inner">
                      <button
                        className={`flex-1 py-2.5 px-4 rounded-lg font-label-md text-label-md transition-all duration-200 flex items-center justify-center gap-2 ${
                          authTab === 'signin'
                            ? 'font-semibold bg-surface-container-high text-primary shadow-sm'
                            : 'font-medium text-on-surface-variant hover:text-on-surface'
                        }`}
                        onClick={() => {
                          setAuthTab('signin');
                          setError('');
                          setInfoMsg('');
                        }}
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[16px]">login</span>
                        Merchant Login
                      </button>
                      <button
                        className={`flex-1 py-2.5 px-4 rounded-lg font-label-md text-label-md transition-all duration-200 flex items-center justify-center gap-2 ${
                          authTab === 'signup'
                            ? 'font-semibold bg-surface-container-high text-secondary shadow-sm'
                            : 'font-medium text-on-surface-variant hover:text-on-surface'
                        }`}
                        onClick={() => {
                          setAuthTab('signup');
                          setError('');
                          setInfoMsg('');
                        }}
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[16px]">storefront</span>
                        Claim Store ID
                      </button>
                    </div>

                    {/* Alerts */}
                    {error && (
                      <div className="p-3 rounded-xl bg-error-container/50 border border-error/40 text-on-error-container text-xs font-medium flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-error">error</span>
                        <span>{error}</span>
                      </div>
                    )}
                    {infoMsg && (
                      <div className="p-3 rounded-xl bg-primary/15 border border-primary/30 text-primary text-xs font-medium flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px]">info</span>
                        <span>{infoMsg}</span>
                      </div>
                    )}

                    {/* SIGN IN VIEW */}
                    {authTab === 'signin' && (
                      <div className="flex flex-col gap-space-md transition-opacity duration-200">
                        {/* Login Method Switcher */}
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            className={`p-2.5 rounded-lg text-center font-label-xs text-label-xs flex items-center justify-center gap-1.5 transition-all ${
                              loginMethod === 'pwd'
                                ? 'bg-surface-container-high text-primary font-semibold'
                                : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface font-medium'
                            }`}
                            onClick={() => {
                              setLoginMethod('pwd');
                              setError('');
                              setInfoMsg('');
                            }}
                            type="button"
                          >
                            <span className="material-symbols-outlined text-[17px]">key</span>
                            <span>Passkey</span>
                          </button>

                          <button
                            className={`p-2.5 rounded-lg text-center font-label-xs text-label-xs flex items-center justify-center gap-1.5 transition-all ${
                              loginMethod === 'otp'
                                ? 'bg-surface-container-high text-primary font-semibold'
                                : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface font-medium'
                            }`}
                            onClick={() => {
                              setLoginMethod('otp');
                              setError('');
                              setInfoMsg('');
                            }}
                            type="button"
                          >
                            <span className="material-symbols-outlined text-[17px]">smartphone</span>
                            <span>Mobile OTP</span>
                          </button>

                          <button
                            className={`p-2.5 rounded-lg text-center font-label-xs text-label-xs flex items-center justify-center gap-1.5 transition-all ${
                              loginMethod === 'qr'
                                ? 'bg-surface-container-high text-primary font-semibold'
                                : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface font-medium'
                            }`}
                            onClick={() => {
                              setLoginMethod('qr');
                              setError('');
                              setInfoMsg('');
                            }}
                            type="button"
                          >
                            <span className="material-symbols-outlined text-[17px]">qr_code_scanner</span>
                            <span>Scan QR</span>
                          </button>
                        </div>

                        {/* Method 1: Username & Password (Real Backend Auth) */}
                        {loginMethod === 'pwd' && (
                          <form onSubmit={handlePasswordLogin} className="flex flex-col gap-space-md pt-space-xs">
                            <div className="flex flex-col gap-1.5">
                              <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline" htmlFor="merchantIdInput">
                                Merchant Username
                              </label>
                              <input
                                className="w-full bg-surface-container-lowest px-3.5 py-3 rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline/60 outline-none focus:ring-2 focus:ring-primary/60 transition-all"
                                id="merchantIdInput"
                                placeholder="Enter your username (e.g. yugpatel)"
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                              />
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <div className="flex justify-between items-center">
                                <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline" htmlFor="merchantPassInput">
                                  Master Passkey / Password
                                </label>
                                <button
                                  type="button"
                                  onClick={() => setShowPassword((prev) => !prev)}
                                  className="font-label-xs text-label-xs text-primary hover:underline"
                                >
                                  {showPassword ? 'Hide' : 'Show'}
                                </button>
                              </div>
                              <input
                                className="w-full bg-surface-container-lowest px-3.5 py-3 rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline/60 outline-none focus:ring-2 focus:ring-primary/60 transition-all"
                                id="merchantPassInput"
                                placeholder="••••••••••••••••"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                              />
                            </div>

                            <div className="flex items-center justify-between">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  checked={rememberNode}
                                  onChange={(e) => setRememberNode(e.target.checked)}
                                  className="rounded bg-surface-container-high accent-primary text-primary cursor-pointer"
                                  type="checkbox"
                                />
                                <span className="font-label-xs text-label-xs text-on-surface-variant">Remember this store node</span>
                              </label>
                              <button
                                type="button"
                                onClick={() => setLoginMethod('otp')}
                                className="font-label-xs text-label-xs text-primary hover:underline"
                              >
                                Use Mobile OTP
                              </button>
                            </div>

                            <button
                              className="w-full py-3.5 px-6 rounded-xl font-label-lg text-label-lg font-semibold text-white bg-gradient-to-r from-inverse-primary via-primary-container to-secondary-container shadow-lg shadow-inverse-primary/30 hover:shadow-secondary-container/40 hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                              disabled={loading}
                              type="submit"
                            >
                              <span className="material-symbols-outlined text-[18px]">lock_open</span>
                              <span>{loading ? 'Authorizing...' : 'Authorize & Enter Dashboard'}</span>
                            </button>
                          </form>
                        )}

                        {/* Method 2: Mobile OTP */}
                        {loginMethod === 'otp' && (
                          <div className="flex flex-col gap-space-md pt-space-xs">
                            <div className="flex flex-col gap-1.5">
                              <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline" htmlFor="merchantMobile">
                                Registered Mobile Number
                              </label>
                              <div className="flex rounded-xl bg-surface-container-lowest overflow-hidden shadow-inner focus-within:ring-2 focus-within:ring-primary/60 transition-all">
                                <div className="flex items-center gap-1.5 px-3.5 bg-surface-container-high shrink-0">
                                  <span className="font-label-xs text-label-xs">🇮🇳</span>
                                  <span className="font-label-md text-label-md text-on-surface font-semibold">+91</span>
                                </div>
                                <input
                                  className="w-full bg-transparent px-3.5 py-3 font-title-sm text-title-sm text-on-surface tracking-wider placeholder:text-outline/60 outline-none"
                                  id="merchantMobile"
                                  maxLength={10}
                                  placeholder="Enter 10-digit mobile number"
                                  type="tel"
                                  value={mobile}
                                  onChange={(e) => setMobile(e.target.value)}
                                />
                              </div>
                            </div>

                            <div className="flex items-center justify-between">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  checked={rememberNode}
                                  onChange={(e) => setRememberNode(e.target.checked)}
                                  className="rounded bg-surface-container-high accent-primary text-primary cursor-pointer"
                                  type="checkbox"
                                />
                                <span className="font-label-xs text-label-xs text-on-surface-variant">Remember this store node</span>
                              </label>
                              <button
                                type="button"
                                onClick={() => setLoginMethod('pwd')}
                                className="font-label-xs text-label-xs text-primary hover:underline"
                              >
                                Use MID &amp; Passkey
                              </button>
                            </div>

                            <button
                              className="w-full py-3.5 px-6 rounded-xl font-label-lg text-label-lg font-semibold text-white bg-gradient-to-r from-inverse-primary via-primary-container to-secondary-container shadow-lg shadow-inverse-primary/30 hover:shadow-secondary-container/40 hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                              onClick={handleSendOtp}
                              type="button"
                            >
                              <span>{otpSent ? 'Resend 6-Digit Instant OTP' : 'Continue with OTP'}</span>
                              <span className="material-symbols-outlined text-[18px]">
                                {otpSent ? 'cached' : 'arrow_forward'}
                              </span>
                            </button>

                            {otpSent && (
                              <div className="flex flex-col gap-space-sm pt-space-xs">
                                <div className="flex items-center justify-between">
                                  <span className="font-label-xs text-label-xs text-outline tracking-wider uppercase">
                                    Enter 6-Digit OTP
                                  </span>
                                  <span className="font-label-xs text-label-xs text-primary font-medium">Resend in 0:38s</span>
                                </div>
                                <div className="grid grid-cols-6 gap-2">
                                  {otpDigits.map((digit, i) => (
                                    <input
                                      key={i}
                                      ref={(el) => (otpRefs.current[i] = el)}
                                      className="h-12 text-center text-title-sm font-title-sm font-bold text-on-surface bg-surface-container-lowest rounded-lg outline-none focus:ring-2 focus:ring-primary transition-all"
                                      maxLength={1}
                                      placeholder="•"
                                      type="text"
                                      value={digit}
                                      onChange={(e) => handleOtpChange(i, e.target.value)}
                                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                                    />
                                  ))}
                                </div>
                                <div className="flex items-center justify-between pt-1">
                                  <button
                                    className="font-label-xs text-label-xs text-on-surface-variant hover:text-tertiary flex items-center gap-1 transition-colors"
                                    type="button"
                                    onClick={handleSendOtp}
                                  >
                                    <span className="material-symbols-outlined text-[14px]">call</span>
                                    Call me with OTP
                                  </button>
                                  <button
                                    className="font-label-xs text-label-xs text-outline hover:text-on-surface transition-colors"
                                    type="button"
                                    onClick={() => setOtpSent(false)}
                                  >
                                    Change Number
                                  </button>
                                </div>
                                <button
                                  className="mt-2 w-full py-3.5 px-6 rounded-xl font-label-lg text-label-lg font-semibold text-on-primary bg-primary hover:bg-primary-fixed-dim transition-all shadow-md flex items-center justify-center gap-2"
                                  type="button"
                                  onClick={handleOtpVerify}
                                >
                                  <span className="material-symbols-outlined text-[18px]">verified_user</span>
                                  Verify &amp; Launch Dashboard
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Method 3: Scan QR */}
                        {loginMethod === 'qr' && (
                          <div className="flex flex-col items-center justify-center gap-space-md py-4 text-center">
                            <div className="relative w-48 h-48 rounded-2xl bg-surface-container-lowest p-3 flex items-center justify-center shadow-inner overflow-hidden">
                              <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent animate-pulse top-1/2 -translate-y-1/2 shadow-[0_0_12px_#d0bcff]"></div>
                              <svg className="w-full h-full text-on-surface p-1" fill="currentColor" viewBox="0 0 100 100">
                                <rect className="fill-primary" height="26" rx="4" width="26" x="6" y="6"></rect>
                                <rect className="fill-surface-container-lowest" height="16" rx="2" width="16" x="11" y="11"></rect>
                                <rect className="fill-primary" height="8" width="8" x="15" y="15"></rect>
                                <rect className="fill-primary" height="26" rx="4" width="26" x="68" y="6"></rect>
                                <rect className="fill-surface-container-lowest" height="16" rx="2" width="16" x="73" y="11"></rect>
                                <rect className="fill-primary" height="8" width="8" x="77" y="15"></rect>
                                <rect className="fill-primary" height="26" rx="4" width="26" x="68" y="68"></rect>
                                <rect className="fill-surface-container-lowest" height="16" rx="2" width="16" x="73" y="73"></rect>
                                <rect className="fill-primary" height="8" width="8" x="77" y="77"></rect>
                                <circle className="fill-tertiary" cx="42" cy="14" r="3"></circle>
                                <circle className="fill-on-surface-variant" cx="54" cy="14" r="3"></circle>
                                <circle className="fill-primary" cx="48" cy="24" r="4"></circle>
                                <circle className="fill-on-surface" cx="42" cy="34" r="2.5"></circle>
                                <circle className="fill-secondary" cx="58" cy="34" r="3"></circle>
                                <rect className="fill-primary" height="14" rx="2" width="14" x="38" y="48"></rect>
                                <rect className="fill-on-surface-variant" height="8" rx="1" width="8" x="58" y="46"></rect>
                                <circle className="fill-secondary" cx="42" cy="74" r="3.5"></circle>
                                <circle className="fill-primary" cx="52" cy="82" r="3"></circle>
                              </svg>
                              <div className="absolute inset-0 m-auto w-9 h-9 rounded-lg bg-surface-container-high/90 backdrop-blur-md flex items-center justify-center shadow-lg">
                                <span className="material-symbols-outlined text-primary text-[18px]">token</span>
                              </div>
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="font-title-sm text-title-sm font-semibold text-on-surface">
                                Scan with Paytm for Business App
                              </span>
                              <span className="font-label-xs text-label-xs text-outline max-w-xs mx-auto">
                                Point camera from your registered Soundbox/POS device to instantly authorize login.
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* CLAIM STORE ID (SIGN UP) VIEW */}
                    {authTab === 'signup' && (
                      <form onSubmit={handleSignupSubmit} className="flex flex-col gap-space-md transition-opacity duration-200">
                        <div className="flex flex-col gap-1">
                          <span className="font-title-sm text-title-sm font-semibold text-on-surface">Claim Your Store Digital ID</span>
                          <span className="font-label-xs text-label-xs text-on-surface-variant">
                            Instant activation with complimentary Soundbox 5G smart speaker.
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-space-sm">
                          <div className="flex flex-col gap-1.5">
                            <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline" htmlFor="regOwnerName">
                              Owner Full Name
                            </label>
                            <input
                              className="w-full bg-surface-container-lowest px-3.5 py-2.5 rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline/60 outline-none focus:ring-2 focus:ring-primary/60"
                              id="regOwnerName"
                              placeholder="e.g. Yug Patel"
                              type="text"
                              value={regForm.fullName}
                              onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                            />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline" htmlFor="regUsername">
                              Merchant Username
                            </label>
                            <input
                              className="w-full bg-surface-container-lowest px-3.5 py-2.5 rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline/60 outline-none focus:ring-2 focus:ring-primary/60"
                              id="regUsername"
                              placeholder="e.g. yugpatel"
                              type="text"
                              value={regForm.username}
                              onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                              required
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-space-sm">
                          <div className="flex flex-col gap-1.5">
                            <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline" htmlFor="regEmail">
                              Business Email
                            </label>
                            <input
                              className="w-full bg-surface-container-lowest px-3.5 py-2.5 rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline/60 outline-none focus:ring-2 focus:ring-primary/60"
                              id="regEmail"
                              placeholder="store@example.com"
                              type="email"
                              value={regForm.email}
                              onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                              required
                            />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline" htmlFor="regPassword">
                              Master Passkey
                            </label>
                            <input
                              className="w-full bg-surface-container-lowest px-3.5 py-2.5 rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline/60 outline-none focus:ring-2 focus:ring-primary/60"
                              id="regPassword"
                              placeholder="Create strong password"
                              type="password"
                              value={regForm.password}
                              onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                              required
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline" htmlFor="regMobileNum">
                            Registered Mobile Number
                          </label>
                          <div className="flex rounded-xl bg-surface-container-lowest overflow-hidden shadow-inner focus-within:ring-2 focus-within:ring-primary/60 transition-all">
                            <div className="flex items-center gap-1.5 px-3 bg-surface-container-high shrink-0">
                              <span className="font-label-xs text-label-xs">🇮🇳</span>
                              <span className="font-label-md text-label-md text-on-surface font-semibold">+91</span>
                            </div>
                            <input
                              className="w-full bg-transparent px-3.5 py-2.5 font-body-md text-body-md text-on-surface placeholder:text-outline/60 outline-none"
                              id="regMobileNum"
                              maxLength={10}
                              placeholder="Enter 10-digit mobile number"
                              type="tel"
                              value={regForm.mobile}
                              onChange={(e) => setRegForm({ ...regForm, mobile: e.target.value })}
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <label className="font-label-xs text-label-xs uppercase tracking-wider text-outline">
                            Select Store Category
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {STORE_CATEGORIES.map((cat) => {
                              const active = regForm.category === cat.id;
                              return (
                                <button
                                  key={cat.id}
                                  className={`py-2 px-3 rounded-lg text-left font-label-xs text-label-xs flex items-center gap-2 transition-all ${
                                    active
                                      ? 'bg-surface-container-high text-primary font-semibold'
                                      : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface font-medium'
                                  }`}
                                  onClick={() => setRegForm({ ...regForm, category: cat.id })}
                                  type="button"
                                >
                                  <span className="material-symbols-outlined text-[16px]">{cat.icon}</span>
                                  {cat.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <button
                          className="w-full py-3.5 px-6 rounded-xl font-label-lg text-label-lg font-semibold text-white bg-gradient-to-r from-secondary-container via-rose-600 to-tertiary-container shadow-lg shadow-secondary-container/30 hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                          disabled={loading}
                          type="submit"
                        >
                          <span className="material-symbols-outlined text-[18px]">verified</span>
                          <span>{loading ? 'Creating Store ID...' : 'Claim Store ID & Get Free Soundbox'}</span>
                        </button>
                      </form>
                    )}

                    {/* Security Footer Strip inside card */}
                    <div className="pt-space-sm border-t border-white/5 flex items-center justify-center gap-space-lg text-center">
                      <div className="flex items-center gap-1.5 text-on-surface-variant">
                        <span className="material-symbols-outlined text-[14px] text-tertiary">assured_workload</span>
                        <span className="font-label-xs text-label-xs text-outline uppercase tracking-wider">RBI Authorized</span>
                      </div>
                      <div className="w-1 h-1 rounded-full bg-outline-variant"></div>
                      <div className="flex items-center gap-1.5 text-on-surface-variant">
                        <span className="material-symbols-outlined text-[14px] text-primary">security</span>
                        <span className="font-label-xs text-label-xs text-outline uppercase tracking-wider">256-Bit Bank Grade</span>
                      </div>
                      <div className="w-1 h-1 rounded-full bg-outline-variant"></div>
                      <div className="flex items-center gap-1.5 text-on-surface-variant">
                        <span className="material-symbols-outlined text-[14px] text-secondary">verified</span>
                        <span className="font-label-xs text-label-xs text-outline uppercase tracking-wider">PCI-DSS 4.0</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full bg-surface-container-lowest/90 backdrop-blur-md relative z-10 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-gutter py-space-md flex flex-col md:flex-row items-center justify-between gap-space-sm">
          <div className="flex flex-wrap items-center gap-space-md">
            <div className="flex items-center gap-1.5 text-on-surface-variant">
              <span className="material-symbols-outlined text-[16px] text-tertiary">verified_user</span>
              <span className="font-label-xs text-label-xs tracking-wider uppercase">PCI-DSS Level 1 Certified</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-outline-variant"></div>
            <div className="flex items-center gap-1.5 text-on-surface-variant">
              <span className="material-symbols-outlined text-[16px] text-primary">lock</span>
              <span className="font-label-xs text-label-xs tracking-wider uppercase">256-Bit Bank Grade Encryption</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-outline-variant"></div>
            <div className="flex items-center gap-1.5 text-on-surface-variant">
              <span className="material-symbols-outlined text-[16px] text-secondary">shield</span>
              <span className="font-label-xs text-label-xs tracking-wider uppercase">Quantum Safe Guard</span>
            </div>
          </div>
          <div className="flex items-center gap-space-md">
            <span className="font-label-xs text-label-xs text-outline tracking-normal">
              © 2025 One97 Communications Ltd. Institutional Commerce Grid.
            </span>
            <div className="flex items-center gap-space-sm">
              <Link className="font-label-xs text-label-xs text-outline hover:text-on-surface transition-colors" to="/landing">
                Security Protocol
              </Link>
              <Link className="font-label-xs text-label-xs text-outline hover:text-on-surface transition-colors" to="/landing">
                Compliance Ledger
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Login;
