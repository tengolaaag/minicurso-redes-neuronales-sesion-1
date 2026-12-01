/* Simuladores de descenso de gradiente para sesion1.qmd.
   JavaScript vanilla con canvas. Sin librerías externas: funciona sin internet.
   Cada <div class="sim" data-sim="..."> se llena con su interfaz al cargar la página.
   Claves: 1d-simple, 1d-complejo (2D, un peso); 2d-simple, 2d-complejo (3D, dos pesos). */
(function () {
  "use strict";

  var CSS = [
    ".sim{font-size:20px;color:#222;line-height:1.25;text-align:left;}",
    ".sim canvas{background:#fff;border:1px solid #c9d1de;border-radius:6px;display:block;touch-action:none;}",
    ".sim-1d{display:grid;grid-template-columns:740px 440px;grid-template-rows:340px 190px 46px;column-gap:20px;row-gap:10px;}",
    ".sim-1d .cv-main{grid-area:1/1;}",
    ".sim-1d .cv-perd{grid-area:2/1;}",
    ".sim-1d .leyenda{grid-area:3/1;}",
    ".sim-1d .panel{grid-area:1/2/4/3;align-self:start;}",
    ".sim-2d{display:grid;grid-template-columns:400px 400px 380px;grid-template-rows:270px 150px 46px 70px;column-gap:12px;row-gap:10px;}",
    ".sim-2d .cv-surf{grid-area:1/1;}",
    ".sim-2d .cv-cima{grid-area:1/2;}",
    ".sim-2d .cv-perd{grid-area:2/1/3/3;}",
    ".sim-2d .leyenda{grid-area:3/1/4/3;}",
    ".sim-2d .presets{grid-area:4/1/5/3;grid-template-columns:repeat(4,1fr);}",
    ".sim-2d .panel{grid-area:1/3/5/4;align-self:start;}",
    ".sim .panel{display:flex;flex-direction:column;gap:8px;}",
    ".sim .caja{background:#f3f6fb;border-left:6px solid #2E5EAA;padding:6px 10px;border-radius:4px;font-size:20px;}",
    ".sim .valores{font-size:22px;font-variant-numeric:tabular-nums;color:#1f3f75;font-weight:700;}",
    ".sim .eta-caja{border:2px solid #c9d1de;border-radius:8px;padding:6px 10px 8px;}",
    ".sim .fila{display:flex;justify-content:space-between;align-items:center;font-size:22px;}",
    ".sim .etiq-reg{font-weight:700;font-size:24px;}",
    ".sim .marcas{position:relative;height:26px;margin-top:4px;}",
    ".sim .marca{position:absolute;transform:translateX(-50%);font-size:18px;color:#444;white-space:nowrap;}",
    ".sim input[type=range]{width:100%;height:30px;accent-color:#2E5EAA;margin:0;}",
    ".sim .escala{display:flex;justify-content:space-between;font-size:17px;color:#555;}",
    ".sim .inicio{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;font-size:21px;}",
    ".sim .inicio input{font-size:22px;width:105px;padding:4px 6px;border:2px solid #8a94a6;border-radius:6px;}",
    ".sim .inicio small{flex-basis:100%;font-size:17px;color:#555;}",
    ".sim .botones{display:grid;grid-template-columns:1fr 1.3fr 1fr;gap:8px;}",
    ".sim button{font:inherit;font-size:22px;font-weight:700;min-height:56px;padding:6px 8px;border-radius:8px;border:2px solid #2E5EAA;background:#2E5EAA;color:#fff;cursor:pointer;}",
    ".sim button.sec{background:#fff;color:#2E5EAA;}",
    ".sim button:hover{filter:brightness(1.08);}",
    ".sim .presets{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;}",
    ".sim .presets button{background:#fff;color:#1f3f75;min-height:64px;font-size:19px;border-width:3px;line-height:1.1;}",
    ".sim .presets button small{display:block;font-size:16px;font-weight:400;color:#444;}",
    ".sim .mensaje{min-height:54px;font-size:21px;font-weight:700;color:#A33;line-height:1.2;}",
    ".sim .mensaje.aviso{color:#8a5a00;font-weight:600;}",
    ".sim .leyenda{font-size:17px;display:flex;flex-wrap:wrap;gap:4px 16px;color:#333;}",
    ".sim .chip{display:inline-block;width:22px;height:6px;border-radius:3px;vertical-align:middle;margin-right:6px;}",
    ".sim .nota-cv{font-size:16px;color:#555;}"
  ].join("\n");

  // Puntos críticos de w^3 - 4w + 1/2 = 0 (Newton)
  function raiz(g) {
    var x = g;
    for (var i = 0; i < 80; i++) x -= (x * x * x - 4 * x + 0.5) / (3 * x * x - 4);
    return x;
  }
  var W_G = raiz(-2), W_L = raiz(1.9), W_S = raiz(0.2);

  var CASOS = {
    "1d-simple": {
      dim: 1,
      L: function (p) { return (p[0] - 3) * (p[0] - 3) + 0.5; },
      G: function (p) { return [2 * (p[0] - 3)]; },
      lam: function () { return 2; },
      minimos: [{ p: [3], nombre: "mínimo único" }],
      marcas: [],
      inicio: [0],
      dominio: [[-2.5, 9]],
      yrango: [0, 30]
    },
    "1d-complejo": {
      dim: 1,
      L: function (p) { var w = p[0]; return (w * w - 4) * (w * w - 4) / 8 + w / 4; },
      G: function (p) { var w = p[0]; return [w * (w * w - 4) / 2 + 0.25]; },
      lam: function (p) { return (3 * p[0] * p[0] - 4) / 2; },
      minimos: [{ p: [W_G], nombre: "mínimo global" }, { p: [W_L], nombre: "mínimo local" }],
      marcas: [{ p: [W_S], nombre: "máximo local (no es mínimo)" }],
      inicio: [1.5],
      dominio: [[-3, 3]],
      yrango: [-1, 4.2]
    },
    "2d-simple": {
      dim: 2,
      L: function (p) { return (p[0] - 3) * (p[0] - 3) + (p[1] + 1) * (p[1] + 1) + 0.5; },
      G: function (p) { return [2 * (p[0] - 3), 2 * (p[1] + 1)]; },
      lam: function () { return 2; },
      minimos: [{ p: [3, -1], nombre: "mínimo único" }],
      marcas: [],
      inicio: [0, 0],
      dominio: [[-1, 8], [-4, 3]],
      zrango: [0.5, 30]
    },
    "2d-complejo": {
      dim: 2,
      L: function (p) { var x = p[0], y = p[1]; return 3 * (x * x - 4) * (x * x - 4) / 16 + 3 * x / 8 + 4 * y * y; },
      G: function (p) { var x = p[0], y = p[1]; return [3 * x * (x * x - 4) / 4 + 3 / 8, 8 * y]; },
      lam: function (p) { return Math.max((3 * p[0] * p[0] - 4) / 8, 8); },
      minimos: [{ p: [W_G, 0], nombre: "mínimo global" }, { p: [W_L, 0], nombre: "mínimo local" }],
      marcas: [{ p: [W_S, 0], nombre: "punto de silla" }],
      inicio: [1.5, 1.0],
      dominio: [[-3, 3], [-1.5, 1.5]],
      zrango: [-0.2, 3]
    }
  };

  var PRESETS = [
    { nombre: "Muy baja", r: 0.03, color: "#7f8c99" },
    { nombre: "Razonable", r: 0.5, color: "#1E8449" },
    { nombre: "Alta", r: 1.8, color: "#E07A23" },
    { nombre: "Inestable", r: 2.2, color: "#C0392B" }
  ];
  var R_MIN = 0.03, R_MAX = 2.2, T_MAX = 1000;
  var PASOS_PRESET = 20, PASOS_REPRODUCIR = 60, PASO_MS = 260;
  var TAM = {
    "1d-simple": { main: [740, 340], perd: [740, 190] },
    "1d-complejo": { main: [740, 340], perd: [740, 190] },
    "2d-simple": { surf: [400, 270], cima: [400, 270], perd: [800, 150] },
    "2d-complejo": { surf: [400, 270], cima: [400, 270], perd: [800, 150] }
  };
  var DPR = window.devicePixelRatio || 1;
  var FUENTE = "18px 'Segoe UI', Arial, sans-serif";
  var C_CURVA = "#2E5EAA", C_TRAY = "#E07A23", C_RUN = "#2E5EAA";

  // ---------- utilidades ----------
  function norma(v) { var s = 0; for (var i = 0; i < v.length; i++) s += v[i] * v[i]; return Math.sqrt(s); }
  function dist(a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += (a[i] - b[i]) * (a[i] - b[i]); return Math.sqrt(s); }
  function fmt(x, d) { return (x < 0 ? "−" : "") + Math.abs(x).toFixed(d); }
  function coords(p, d) { return p.map(function (v) { return fmt(v, d); }).join(", "); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function dentro(cfg, p) {
    for (var i = 0; i < p.length; i++) {
      var d = cfg.dominio[i];
      if (!(p[i] >= d[0] && p[i] <= d[1])) return false;
    }
    return true;
  }
  function ref(cfg, p) {
    var mejor = null, dmin = Infinity;
    cfg.minimos.forEach(function (m) {
      var d = dist(p, m.p);
      if (d < dmin) { dmin = d; mejor = m; }
    });
    return { m: mejor, lam: cfg.lam(mejor.p) };
  }
  function regimen(r) {
    if (Math.abs(r - 2) < 1e-9) return { t: "límite", c: "#8a5a00" };
    if (r > 2) return { t: "diverge", c: "#C0392B" };
    if (r > 1) return { t: "oscila", c: "#8a5a00" };
    if (r >= 0.1) return { t: "converge", c: "#1E8449" };
    return { t: "lento", c: "#5D6D7E" };
  }
  function ajustarR(r) {
    r = clamp(r, R_MIN, R_MAX);
    if (Math.abs(r - 1) < 0.006) return 1;
    if (Math.abs(r - 2) < 0.012) return 2;
    return Math.round(r * 1000) / 1000;
  }
  function tDeR(r) { return Math.round(T_MAX * Math.log(r / R_MIN) / Math.log(R_MAX / R_MIN)); }
  function rDeT(t) { return R_MIN * Math.pow(R_MAX / R_MIN, t / T_MAX); }
  function colorCorrida(r) {
    for (var i = 0; i < PRESETS.length; i++) if (Math.abs(r - PRESETS[i].r) < 1e-9) return PRESETS[i].color;
    return C_RUN;
  }
  function nombrePreset(r) {
    for (var i = 0; i < PRESETS.length; i++) if (Math.abs(r - PRESETS[i].r) < 1e-9) return PRESETS[i].nombre;
    return "otra η";
  }
  function ctxDe(cv, w, h) {
    cv.style.width = w + "px";
    cv.style.height = h + "px";
    cv.width = Math.round(w * DPR);
    cv.height = Math.round(h * DPR);
    var ctx = cv.getContext("2d");
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    return ctx;
  }

  // ---------- estado y dinámica ----------
  function nuevaCorrida(st) {
    var c = { r: st.r, lam: st.ref.lam, pts: [st.p0.slice()], L: [st.cfg.L(st.p0)], div: false, fin: false };
    var ult = st.hist[st.hist.length - 1];
    if (ult && ult.pts.length <= 1) st.hist.pop();
    st.hist.push(c);
    if (st.hist.length > 4) st.hist.shift();
    st.run = c;
    st.msg = "";
  }
  function actual(st) { return st.run.pts[st.run.pts.length - 1]; }
  function paso(st) {
    var run = st.run, cfg = st.cfg;
    if (run.div || run.fin) return false;
    var p = actual(st), g = cfg.G(p);
    if (norma(g) < 1e-4) {
      run.fin = true;
      st.msg = "Casi llegó al mínimo: el gradiente ya es casi cero.";
      return false;
    }
    var eta = st.r / st.ref.lam;
    var q = p.map(function (v, i) { return v - eta * g[i]; });
    if (!dentro(cfg, q)) {
      run.div = true;
      st.msg = "Diverge: η es mayor que 2/λ = " + (2 / st.ref.lam).toFixed(3) + ". La trayectoria salió de la gráfica.";
      return false;
    }
    run.pts.push(q);
    run.L.push(cfg.L(q));
    return true;
  }
  function parar(st) { if (st.timer) { clearInterval(st.timer); st.timer = null; } }
  function reproducir(st, maxPasos) {
    parar(st);
    st.timer = setInterval(function () {
      var ok = paso(st);
      if (!ok || st.run.pts.length - 1 >= maxPasos) parar(st);
      dibujar(st);
    }, PASO_MS);
  }
  function setR(st, r) {
    parar(st);
    st.r = r;
    nuevaCorrida(st);
    dibujar(st);
  }
  function setInicio(st, p) {
    if (!dentro(st.cfg, p)) return;
    parar(st);
    st.p0 = p.slice();
    st.ref = ref(st.cfg, st.p0);
    nuevaCorrida(st);
    dibujar(st);
  }

  // texto con halo blanco para que se lea sobre las curvas
  function etiqueta(ctx, t, x, y) {
    ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,0.92)"; ctx.lineJoin = "round";
    ctx.strokeText(t, x, y); ctx.restore(); ctx.fillText(t, x, y);
  }

  // ---------- dibujo: 2D (un peso) ----------
  function dibujarCurva(st) {
    var cfg = st.cfg, W = TAM[st.key].main[0], H = TAM[st.key].main[1], ctx = st.ctx.main;
    var M = { l: 64, r: 16, t: 14, b: 48 }, x0 = M.l, y0 = M.t, pw = W - M.l - M.r, ph = H - M.t - M.b;
    var d = cfg.dominio[0], yr = cfg.yrango;
    function X(w) { return x0 + (w - d[0]) / (d[1] - d[0]) * pw; }
    function Y(l) { return y0 + ph - (l - yr[0]) / (yr[1] - yr[0]) * ph; }
    st.geo.main = { x0: x0, pw: pw, d: d };
    ctx.clearRect(0, 0, W, H);
    ctx.font = FUENTE;
    ctx.fillStyle = "#333"; ctx.strokeStyle = "#333"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + ph); ctx.lineTo(x0 + pw, y0 + ph); ctx.stroke();
    ctx.textAlign = "center";
    for (var k = 0; k <= 4; k++) {
      var wv = d[0] + (d[1] - d[0]) * k / 4;
      ctx.fillText(fmt(wv, 1), X(wv), y0 + ph + 20);
    }
    ctx.fillText("peso w", x0 + pw / 2, H - 6);
    ctx.textAlign = "right";
    for (var j = 0; j <= 3; j++) {
      var lv = yr[0] + (yr[1] - yr[0]) * j / 3;
      ctx.fillText(fmt(lv, 0), x0 - 8, Y(lv) + 6);
    }
    ctx.save(); ctx.translate(16, y0 + ph / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = "center";
    ctx.fillText("pérdida L(w)", 0, 0); ctx.restore();

    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y0, pw, ph); ctx.clip();
    // curva
    ctx.strokeStyle = C_CURVA; ctx.lineWidth = 3; ctx.beginPath();
    for (var i = 0; i <= 400; i++) {
      var w = d[0] + (d[1] - d[0]) * i / 400, l = cfg.L([w]);
      if (i === 0) ctx.moveTo(X(w), Y(l)); else ctx.lineTo(X(w), Y(l));
    }
    ctx.stroke();
    // recta tangente en el punto actual
    var p = actual(st), g = cfg.G(p)[0], h = 0.12 * (d[1] - d[0]), L0 = cfg.L(p);
    ctx.strokeStyle = "#1f3f75"; ctx.lineWidth = 2.5; ctx.setLineDash([9, 6]);
    ctx.beginPath(); ctx.moveTo(X(p[0] - h), Y(L0 - g * h)); ctx.lineTo(X(p[0] + h), Y(L0 + g * h)); ctx.stroke();
    ctx.setLineDash([]);
    // trayectoria
    var run = st.run;
    ctx.strokeStyle = C_TRAY; ctx.lineWidth = 2.5; ctx.beginPath();
    run.pts.forEach(function (q, idx) {
      if (idx === 0) ctx.moveTo(X(q[0]), Y(run.L[idx])); else ctx.lineTo(X(q[0]), Y(run.L[idx]));
    });
    ctx.stroke();
    ctx.fillStyle = C_TRAY;
    run.pts.forEach(function (q, idx) {
      if (idx === run.pts.length - 1) return;
      ctx.beginPath(); ctx.arc(X(q[0]), Y(run.L[idx]), 4.5, 0, 2 * Math.PI); ctx.fill();
    });
    ctx.restore();
    // mínimos y marcas
    ctx.textAlign = "center";
    cfg.minimos.forEach(function (m) {
      var mx = X(m.p[0]), my = Y(cfg.L(m.p));
      ctx.fillStyle = "#1f3f75"; ctx.beginPath(); ctx.arc(mx, my, 6, 0, 2 * Math.PI); ctx.fill();
    });
    cfg.marcas.forEach(function (m) {
      var mx = X(m.p[0]), my = Y(cfg.L(m.p));
      ctx.strokeStyle = "#555"; ctx.lineWidth = 2.5; ctx.beginPath();
      ctx.moveTo(mx - 6, my - 6); ctx.lineTo(mx + 6, my + 6); ctx.moveTo(mx + 6, my - 6); ctx.lineTo(mx - 6, my + 6); ctx.stroke();
      ctx.fillStyle = "#444"; etiqueta(ctx, m.nombre, mx, my - 14);
    });
    // inicio
    var sx = X(st.p0[0]), sy = Y(cfg.L(st.p0));
    ctx.strokeStyle = "#444"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, 9, 0, 2 * Math.PI); ctx.stroke();
    ctx.fillStyle = "#444"; ctx.fillText("inicio", sx, sy + 26 > y0 + ph ? sy - 16 : sy + 26);
    // punto actual
    ctx.fillStyle = C_TRAY; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(X(p[0]), Y(L0), 9, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    // etiquetas de mínimos al final, para que el punto de inicio no las tape
    cfg.minimos.forEach(function (m) {
      var mx = X(m.p[0]), my = Y(cfg.L(m.p));
      ctx.fillStyle = "#1f3f75";
      etiqueta(ctx, m.nombre, mx, my - 36 < y0 + 12 ? my + 30 : my - 14);
    });
  }

  // ---------- dibujo: 3D (dos pesos) ----------
  function proyeccion(st, X, Y, Z) {
    var W = TAM[st.key].surf[0], H = TAM[st.key].surf[1];
    var cy = Math.cos(st.yaw), sy = Math.sin(st.yaw);
    var X1 = X * cy - Y * sy, Y1 = X * sy + Y * cy, Z1 = Z;
    var cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
    var prof = Y1 * cp - Z1 * sp, arriba = Y1 * sp + Z1 * cp;
    var S = 0.36 * Math.min(W, H);
    return [W / 2 + X1 * S, H * 0.58 - arriba * S, prof];
  }
  function alturaN(cfg, p) {
    var zr = cfg.zrango, l = clamp(cfg.L(p), zr[0], zr[1]);
    return (l - zr[0]) / (zr[1] - zr[0]);
  }
  function uv(cfg, p) {
    var d = cfg.dominio;
    return [(p[0] - (d[0][0] + d[0][1]) / 2) / ((d[0][1] - d[0][0]) / 2),
            (p[1] - (d[1][0] + d[1][1]) / 2) / ((d[1][1] - d[1][0]) / 2)];
  }
  function dibujarSuperficie(st) {
    var cfg = st.cfg, W = TAM[st.key].surf[0], H = TAM[st.key].surf[1], ctx = st.ctx.surf;
    ctx.clearRect(0, 0, W, H);
    var N = 36, cells = [], i, j;
    function pt(a, b) {
      var u = -1 + 2 * a / N, v = -1 + 2 * b / N;
      var p = [(cfg.dominio[0][0] + cfg.dominio[0][1]) / 2 + u * (cfg.dominio[0][1] - cfg.dominio[0][0]) / 2,
               (cfg.dominio[1][0] + cfg.dominio[1][1]) / 2 + v * (cfg.dominio[1][1] - cfg.dominio[1][0]) / 2];
      var h = alturaN(cfg, p) * 0.9;
      return proyeccion(st, u, v, h);
    }
    for (i = 0; i < N; i++) for (j = 0; j < N; j++) {
      var c = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)];
      var prof = (c[0][2] + c[1][2] + c[2][2] + c[3][2]) / 4;
      var hcol = (alturaN(cfg, [(i + 0.5) / N * 2 - 1, 0]) );
      var uu = -1 + 2 * (i + 0.5) / N, vv = -1 + 2 * (j + 0.5) / N;
      var pc = [(cfg.dominio[0][0] + cfg.dominio[0][1]) / 2 + uu * (cfg.dominio[0][1] - cfg.dominio[0][0]) / 2,
                (cfg.dominio[1][0] + cfg.dominio[1][1]) / 2 + vv * (cfg.dominio[1][1] - cfg.dominio[1][0]) / 2];
      cells.push({ c: c, prof: prof, h: alturaN(cfg, pc) });
    }
    cells.sort(function (a, b) { return b.prof - a.prof; });
    cells.forEach(function (q) {
      ctx.beginPath();
      ctx.moveTo(q.c[0][0], q.c[0][1]);
      for (var k = 1; k < 4; k++) ctx.lineTo(q.c[k][0], q.c[k][1]);
      ctx.closePath();
      var lum = 30 + 50 * q.h;
      ctx.fillStyle = "hsl(212, 55%, " + lum + "%)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 0.6; ctx.stroke();
    });
    // trayectoria sobre la superficie
    var run = st.run;
    var pp = run.pts.map(function (p) {
      var u = uv(cfg, p);
      return proyeccion(st, u[0], u[1], alturaN(cfg, p) * 0.9 + 0.012);
    });
    ctx.strokeStyle = C_TRAY; ctx.lineWidth = 3; ctx.beginPath();
    pp.forEach(function (q, k) { if (k === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]); });
    ctx.stroke();
    ctx.fillStyle = C_TRAY;
    pp.forEach(function (q, k) {
      if (k === pp.length - 1) return;
      ctx.beginPath(); ctx.arc(q[0], q[1], 4, 0, 2 * Math.PI); ctx.fill();
    });
    var last = pp[pp.length - 1];
    ctx.beginPath(); ctx.arc(last[0], last[1], 9, 0, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "#333"; ctx.font = FUENTE; ctx.textAlign = "left";
    ctx.fillText("Arrastra para girar", 10, H - 10);
  }

  function geoCima(st) {
    var cfg = st.cfg, W = TAM[st.key].cima[0], H = TAM[st.key].cima[1];
    var d = cfg.dominio, dx = d[0][1] - d[0][0], dy = d[1][1] - d[1][0];
    var s = Math.min((W - 36) / dx, (H - 36) / dy);
    var ox = (W - s * dx) / 2, oy = (H - s * dy) / 2;
    return {
      s: s,
      X: function (x) { return ox + (x - d[0][0]) * s; },
      Y: function (y) { return oy + (d[1][1] - y) * s; },
      inv: function (px, py) { return [d[0][0] + (px - ox) / s, d[1][1] - (py - oy) / s]; },
      rect: [ox, oy, s * dx, s * dy]
    };
  }
  function calcularContornos(cfg) {
    var N = 110, d = cfg.dominio, zr = cfg.zrango, xs = [], ys = [], V = [], i, j, k;
    for (i = 0; i <= N; i++) xs[i] = d[0][0] + (d[0][1] - d[0][0]) * i / N;
    for (j = 0; j <= N; j++) ys[j] = d[1][0] + (d[1][1] - d[1][0]) * j / N;
    for (i = 0; i <= N; i++) {
      V[i] = [];
      for (j = 0; j <= N; j++) V[i][j] = clamp(cfg.L([xs[i], ys[j]]), zr[0], zr[1]);
    }
    var K = 14, niveles = [], segs = [];
    for (k = 1; k <= K; k++) {
      var lev = zr[0] + (zr[1] - zr[0]) * Math.pow(k / K, 2);
      niveles.push(lev);
      var lista = [];
      for (i = 0; i < N; i++) for (j = 0; j < N; j++) {
        var pts = [];
        var aristas = [[i, j, i + 1, j], [i + 1, j, i + 1, j + 1], [i + 1, j + 1, i, j + 1], [i, j + 1, i, j]];
        aristas.forEach(function (e) {
          var va = V[e[0]][e[1]], vb = V[e[2]][e[3]];
          if ((va - lev) * (vb - lev) < 0) {
            var t = (lev - va) / (vb - va);
            pts.push([xs[e[0]] + t * (xs[e[2]] - xs[e[0]]), ys[e[1]] + t * (ys[e[3]] - ys[e[1]])]);
          }
        });
        if (pts.length === 2) lista.push([pts[0], pts[1]]);
        else if (pts.length === 4) { lista.push([pts[0], pts[1]]); lista.push([pts[2], pts[3]]); }
      }
      segs.push(lista);
    }
    return { niveles: niveles, segs: segs };
  }
  function dibujarCima(st) {
    var cfg = st.cfg, W = TAM[st.key].cima[0], H = TAM[st.key].cima[1], ctx = st.ctx.cima;
    var g = geoCima(st);
    st.geo.cima = g;
    if (!cfg.contornos) cfg.contornos = calcularContornos(cfg);
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = "#999"; ctx.lineWidth = 1; ctx.strokeRect(g.rect[0], g.rect[1], g.rect[2], g.rect[3]);
    var K = cfg.contornos.segs.length;
    cfg.contornos.segs.forEach(function (lista, k) {
      var t = k / (K - 1);
      ctx.strokeStyle = "rgb(" + Math.round(150 - 110 * t) + "," + Math.round(185 - 115 * t) + "," + Math.round(225 - 90 * t) + ")";
      ctx.lineWidth = 1.3; ctx.beginPath();
      lista.forEach(function (sg) {
        ctx.moveTo(g.X(sg[0][0]), g.Y(sg[0][1])); ctx.lineTo(g.X(sg[1][0]), g.Y(sg[1][1]));
      });
      ctx.stroke();
    });
    // mínimos y marcas
    ctx.font = FUENTE; ctx.textAlign = "center";
    cfg.minimos.forEach(function (m) {
      var mx = g.X(m.p[0]), my = g.Y(m.p[1]);
      ctx.fillStyle = "#1f3f75"; ctx.beginPath(); ctx.arc(mx, my, 6, 0, 2 * Math.PI); ctx.fill();
      etiqueta(ctx, m.nombre, mx, my + 24);
    });
    cfg.marcas.forEach(function (m) {
      var mx = g.X(m.p[0]), my = g.Y(m.p[1]);
      ctx.strokeStyle = "#555"; ctx.lineWidth = 2.5; ctx.beginPath();
      ctx.moveTo(mx - 6, my - 6); ctx.lineTo(mx + 6, my + 6); ctx.moveTo(mx + 6, my - 6); ctx.lineTo(mx - 6, my + 6); ctx.stroke();
      ctx.fillStyle = "#444"; etiqueta(ctx, m.nombre, mx, my - 12);
    });
    // trayectoria
    var run = st.run;
    ctx.strokeStyle = C_TRAY; ctx.lineWidth = 2.5; ctx.beginPath();
    run.pts.forEach(function (q, k) { if (k === 0) ctx.moveTo(g.X(q[0]), g.Y(q[1])); else ctx.lineTo(g.X(q[0]), g.Y(q[1])); });
    ctx.stroke();
    ctx.fillStyle = C_TRAY;
    run.pts.forEach(function (q, k) {
      if (k === run.pts.length - 1) return;
      ctx.beginPath(); ctx.arc(g.X(q[0]), g.Y(q[1]), 4, 0, 2 * Math.PI); ctx.fill();
    });
    // inicio
    ctx.strokeStyle = "#444"; ctx.lineWidth = 2; ctx.beginPath();
    ctx.arc(g.X(st.p0[0]), g.Y(st.p0[1]), 9, 0, 2 * Math.PI); ctx.stroke();
    // gradiente en el punto actual (apunta cuesta arriba)
    var p = actual(st), gr = st.cfg.G(p), gx = gr[0] * g.s, gy = -gr[1] * g.s;
    var largo = norma([gx, gy]);
    var ax = g.X(p[0]), ay = g.Y(p[1]);
    if (largo > 1e-6) {
      var e = Math.min(90, 14 * norma(gr)) / largo, tx = ax + gx * e, ty = ay + gy * e;
      for (var it = 0; it < 30 && (ty < 8 || ty > H - 8 || tx < 8 || tx > W - 8); it++) {
        e *= 0.9; tx = ax + gx * e; ty = ay + gy * e;
      }
      ctx.strokeStyle = "#1f3f75"; ctx.fillStyle = "#1f3f75"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(tx, ty); ctx.stroke();
      var ang = Math.atan2(ty - ay, tx - ax);
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.lineTo(tx - 13 * Math.cos(ang - 0.4), ty - 13 * Math.sin(ang - 0.4));
      ctx.lineTo(tx - 13 * Math.cos(ang + 0.4), ty - 13 * Math.sin(ang + 0.4));
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = C_TRAY; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(ax, ay, 9, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#333"; ctx.textAlign = "left";
    etiqueta(ctx, "flecha: gradiente", 8, H - 10);
  }

  // ---------- gráfico de pérdida ----------
  function dibujarPerdida(st) {
    var cfg = st.cfg, W = TAM[st.key].perd[0], H = TAM[st.key].perd[1], ctx = st.ctx.perd;
    var M = { l: 60, r: 14, t: 10, b: 44 }, x0 = M.l, y0 = M.t, pw = W - M.l - M.r, ph = H - M.t - M.b;
    var Lstar = cfg.L(st.ref.m.p), lo = Lstar, hi = Lstar, nMax = PASOS_PRESET;
    st.hist.forEach(function (c) {
      c.L.forEach(function (v) { lo = Math.min(lo, v); hi = Math.max(hi, v); });
      nMax = Math.max(nMax, c.L.length - 1);
    });
    var pad = (hi - lo) * 0.06 + 0.01, yMin = lo - pad, yMax = hi + pad;
    function X(k) { return x0 + k / nMax * pw; }
    function Y(v) { return y0 + ph - (v - yMin) / (yMax - yMin) * ph; }
    ctx.clearRect(0, 0, W, H);
    ctx.font = FUENTE; ctx.fillStyle = "#333"; ctx.strokeStyle = "#333"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + ph); ctx.lineTo(x0 + pw, y0 + ph); ctx.stroke();
    ctx.textAlign = "right";
    for (var j = 0; j <= 2; j++) {
      var v = yMin + (yMax - yMin) * j / 2;
      ctx.fillText(fmt(v, 2), x0 - 6, Y(v) + 6);
    }
    ctx.textAlign = "center";
    for (var k = 0; k <= nMax; k += 5) ctx.fillText(String(k), X(k), y0 + ph + 20);
    ctx.fillText("paso", x0 + pw / 2, H - 2);
    // mínimo
    ctx.strokeStyle = "#1f3f75"; ctx.setLineDash([8, 6]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x0, Y(Lstar)); ctx.lineTo(x0 + pw, Y(Lstar)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#1f3f75"; ctx.textAlign = "right";
    ctx.fillText("L* = " + fmt(Lstar, 3), x0 + pw - 4, Y(Lstar) - 6);
    // curvas de las últimas corridas
    st.hist.forEach(function (c) {
      var activa = c === st.run;
      ctx.strokeStyle = colorCorrida(c.r);
      ctx.globalAlpha = activa ? 1 : 0.55;
      ctx.lineWidth = activa ? 3.5 : 2;
      ctx.beginPath();
      c.L.forEach(function (v, k) { if (k === 0) ctx.moveTo(X(k), Y(v)); else ctx.lineTo(X(k), Y(v)); });
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
    // leyenda
    st.leg.innerHTML = st.hist.map(function (c) {
      var eta = c.r / c.lam;
      return '<span><span class="chip" style="background:' + colorCorrida(c.r) + '"></span>η = ' +
        eta.toFixed(4) + " (" + nombrePreset(c.r) + ")" + (c === st.run ? " · actual" : "") + "</span>";
    }).join("");
  }

  // ---------- textos del panel ----------
  function actualizarTexto(st) {
    var cfg = st.cfg, run = st.run, p = actual(st), L0 = cfg.L(p), G = cfg.G(p), lam = st.ref.lam;
    var el = st.el, q = function (s) { return el.querySelector(s); };
    var dec = 4;
    if (cfg.dim === 1) {
      q(".val-p").textContent = "Peso w = " + fmt(p[0], dec);
      q(".val-g").textContent = "Gradiente dL/dw = " + fmt(G[0], 4);
    } else {
      q(".val-p").textContent = "Pesos x = " + fmt(p[0], dec) + ",  y = " + fmt(p[1], dec);
      q(".val-g").textContent = "Gradiente = (" + fmt(G[0], 3) + ", " + fmt(G[1], 3) + ")";
    }
    q(".val-L").textContent = "Pérdida L = " + fmt(L0, 4) + "   ·   paso " + (run.pts.length - 1);
    var pref = "Partida cerca del " + st.ref.m.nombre + " (" + coords(st.ref.m.p, 3) + ")";
    q(".ref").innerHTML = pref + ".<br>λ = " + lam.toFixed(3) + "   ·   2/λ = " + (2 / lam).toFixed(3);
    var eta = st.r / lam, reg = regimen(st.r);
    q(".eta-txt").textContent = "η = " + eta.toFixed(4) + "  (" + st.r.toFixed(2) + "/λ)";
    q(".etiq-reg").textContent = reg.t;
    q(".etiq-reg").style.color = reg.c;
    var sl = q(".sl");
    if (document.activeElement !== sl) sl.value = tDeR(st.r);
    st.presetEls.forEach(function (b, i) {
      b.querySelector("small").textContent = "η = " + (PRESETS[i].r / lam).toFixed(4);
    });
    q(".b-play").textContent = st.timer ? "Pausar" : "Reproducir";
    var aviso = "", clase = "mensaje";
    if (st.r > 2) aviso = "Con η mayor que 2/λ la trayectoria puede divergir.";
    var msg = st.msg || aviso;
    var mEl = q(".mensaje");
    mEl.textContent = msg;
    mEl.className = "mensaje " + (st.msg ? "" : "aviso");
    if (!st.msg && !aviso) mEl.className = "mensaje";
    var in0 = q(".in0"), in1 = q(".in1");
    if (document.activeElement !== in0) in0.value = st.p0[0].toFixed(2);
    if (in1 && document.activeElement !== in1) in1.value = st.p0[1].toFixed(2);
  }

  // ---------- conjunto ----------
  function dibujar(st) {
    if (st.cfg.dim === 1) dibujarCurva(st);
    else { dibujarSuperficie(st); dibujarCima(st); }
    dibujarPerdida(st);
    actualizarTexto(st);
  }

  function puntoDeClic(cv, e) {
    var rect = cv.getBoundingClientRect();
    return [e.clientX - rect.left, e.clientY - rect.top];
  }

  function construir(el) {
    var key = el.getAttribute("data-sim"), cfg = CASOS[key], dim = cfg.dim;
    var tam = TAM[key];
    var html = "";
    if (dim === 1) {
      html += '<div class="sim-1d">';
      html += '<canvas class="cv-main"></canvas><canvas class="cv-perd"></canvas><div class="leyenda"></div>';
    } else {
      html += '<div class="sim-2d">';
      html += '<canvas class="cv-surf"></canvas><canvas class="cv-cima"></canvas><canvas class="cv-perd"></canvas><div class="leyenda"></div>';
    }
    html += '<div class="panel">';
    html += '<div class="caja ref"></div>';
    html += '<div class="valores"><div class="val-p"></div><div class="val-L"></div><div class="val-g"></div></div>';
    html += '<div class="eta-caja"><div class="fila"><span class="eta-txt"></span><span class="etiq-reg"></span></div>';
    html += '<div class="marcas"><span class="marca" style="left:' + (tDeR(1) / T_MAX * 100).toFixed(1) + '%">1/λ</span>';
    html += '<span class="marca" style="left:' + (tDeR(2) / T_MAX * 100).toFixed(1) + '%">2/λ</span></div>';
    html += '<input type="range" class="sl" min="0" max="' + T_MAX + '" step="1">';
    html += '<div class="escala"><span>muy baja</span><span>inestable</span></div></div>';
    html += '<div class="inicio"><span>Punto de partida</span>';
    if (dim === 1) html += '<label>w₀ <input type="number" class="in0" step="0.1"></label>';
    else html += '<label>x₀ <input type="number" class="in0" step="0.1"></label><label>y₀ <input type="number" class="in1" step="0.1"></label>';
    html += '<small>Haz clic en la gráfica para elegir otro punto de partida.</small></div>';
    html += '<div class="botones"><button class="b-paso">Un paso</button><button class="b-play">Reproducir</button><button class="b-reset sec">Reiniciar</button></div>';
    var presetsHtml = '<div class="presets">';
    PRESETS.forEach(function (p) { presetsHtml += '<button class="pre"><span>' + p.nombre + '</span><small></small></button>'; });
    presetsHtml += '</div>';
    if (dim === 1) html += presetsHtml;
    html += '<div class="mensaje"></div></div>';
    if (dim === 2) html += presetsHtml;
    html += '</div>';
    el.innerHTML = html;

    var st = {
      el: el, key: key, cfg: cfg, dim: dim,
      p0: cfg.inicio.slice(), r: 0.5, hist: [], timer: null, msg: "",
      yaw: 0.7, pitch: 0.75, drag: null, ctx: {}, geo: {}, leg: el.querySelector(".leyenda")
    };
    st.ref = ref(cfg, st.p0);
    st.presetEls = Array.prototype.slice.call(el.querySelectorAll(".presets button"));
    st.r = 0.5;
    nuevaCorrida(st);

    // canvas
    if (dim === 1) {
      st.ctx.main = ctxDe(el.querySelector(".cv-main"), tam.main[0], tam.main[1]);
      st.cvMain = el.querySelector(".cv-main");
      st.cvMain.addEventListener("click", function (e) {
        var pt = puntoDeClic(st.cvMain, e), g = st.geo.main;
        var w = st.cfg.dominio[0][0] + (pt[0] - g.x0) / g.pw * (st.cfg.dominio[0][1] - st.cfg.dominio[0][0]);
        setInicio(st, [w]);
      });
    } else {
      st.ctx.surf = ctxDe(el.querySelector(".cv-surf"), tam.surf[0], tam.surf[1]);
      st.ctx.cima = ctxDe(el.querySelector(".cv-cima"), tam.cima[0], tam.cima[1]);
      var cvS = el.querySelector(".cv-surf"), cvC = el.querySelector(".cv-cima");
      cvS.addEventListener("pointerdown", function (e) { st.drag = [e.clientX, e.clientY]; cvS.setPointerCapture(e.pointerId); });
      cvS.addEventListener("pointermove", function (e) {
        if (!st.drag) return;
        st.yaw += (e.clientX - st.drag[0]) * 0.01;
        st.pitch = clamp(st.pitch + (e.clientY - st.drag[1]) * 0.008, 0.15, 1.45);
        st.drag = [e.clientX, e.clientY];
        dibujarSuperficie(st);
      });
      cvS.addEventListener("pointerup", function () { st.drag = null; });
      cvS.addEventListener("pointercancel", function () { st.drag = null; });
      cvC.addEventListener("click", function (e) {
        var pt = puntoDeClic(cvC, e), g = st.geo.cima;
        if (!g) return;
        setInicio(st, g.inv(pt[0], pt[1]));
      });
    }
    st.ctx.perd = ctxDe(el.querySelector(".cv-perd"), tam.perd[0], tam.perd[1]);

    // controles
    el.querySelector(".sl").addEventListener("input", function (e) {
      setR(st, ajustarR(rDeT(Number(e.target.value))));
    });
    el.querySelector(".b-paso").addEventListener("click", function () {
      parar(st); paso(st); dibujar(st);
    });
    el.querySelector(".b-play").addEventListener("click", function () {
      if (st.timer) { parar(st); dibujar(st); return; }
      if (st.run.pts.length - 1 >= PASOS_REPRODUCIR) nuevaCorrida(st);
      reproducir(st, PASOS_REPRODUCIR);
      dibujar(st);
    });
    el.querySelector(".b-reset").addEventListener("click", function () {
      parar(st); nuevaCorrida(st); dibujar(st);
    });
    st.presetEls.forEach(function (b, i) {
      b.addEventListener("click", function () {
        parar(st);
        st.r = PRESETS[i].r;
        nuevaCorrida(st);
        reproducir(st, PASOS_PRESET);
        dibujar(st);
      });
    });
    function leerInicio() {
      var a = Number(el.querySelector(".in0").value), p;
      if (dim === 1) p = [a];
      else p = [a, Number(el.querySelector(".in1").value)];
      if (p.some(function (v) { return !isFinite(v); })) { dibujar(st); return; }
      setInicio(st, p);
    }
    el.querySelector(".in0").addEventListener("change", leerInicio);
    if (dim === 2) el.querySelector(".in1").addEventListener("change", leerInicio);

    dibujar(st);
  }

  function arrancar() {
    var styleEl = document.createElement("style");
    styleEl.textContent = CSS;
    document.head.appendChild(styleEl);
    var nodos = document.querySelectorAll(".sim[data-sim]");
    Array.prototype.forEach.call(nodos, function (el) {
      if (CASOS[el.getAttribute("data-sim")]) construir(el);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else arrancar();
})();
