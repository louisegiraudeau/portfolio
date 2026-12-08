/* Mini helper WebGL : un quad plein écran + un fragment shader.
   Utilisé pour les fonds "anneaux" (chapitres) et "blobs" (lecteur, mentions légales). */
(() => {
  const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

  const COMMON = `
    precision highp float;
    uniform vec2 uRes; uniform float uTime;
    uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3;
    uniform float uA; uniform float uB; uniform vec2 uMouse;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    float noise(vec2 p){
      vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y);
    }
    float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }
    float grain(){ return hash(gl_FragCoord.xy + fract(uTime*7.)*100.) - .5; }
  `;

  /* Cercles de couleur qui grossissent en boucle depuis le centre (page chapitres) :
     un disque naît au centre, s'agrandit en accélérant jusqu'à remplir l'écran,
     pendant que le suivant (de l'autre couleur) naît à son tour.
     uA = intensité du "beat" (0..1), uB = facteur de zoom pendant la transition */
  const RINGS = COMMON + `
    float disc(float d, float r){ return 1. - smoothstep(r - .003, r + .003, d); }
    void main(){
      vec2 uv = (gl_FragCoord.xy - .5*uRes) / uRes.y;
      uv += (uMouse - .5) * .04;
      uv.y += .06;
      float d = length(uv) * (1. - uB*.6);
      float T = uTime * .14;
      float p0 = fract(T), p1 = fract(T + .5);
      float r0 = pow(p0, 1.8) * 1.5, r1 = pow(p1, 1.8) * 1.5;
      bool big0 = p0 > p1;
      float rB = big0 ? r0 : r1, rS = big0 ? r1 : r0;
      vec3 cB = big0 ? uC1 : uC2, cS = big0 ? uC2 : uC1;
      rB += uA * .04; rS += uA * .04;
      vec3 col = cS;                                   // fond = couleur du disque sorti de l'écran
      col *= 1. - .07 * exp(-max(d - rB, 0.) * 18.) * step(rB, d);  // ombre douce sous le bord
      col = mix(col, cB, disc(d, rB));
      col *= 1. - .07 * exp(-max(d - rS, 0.) * 18.) * step(rS, d) * disc(d, rB);
      col = mix(col, cS, disc(d, rS));
      col += grain() * .09;
      gl_FragColor = vec4(col, 1.);
    }`;

  /* Grandes formes organiques qui se déforment lentement (lecteur + légal) */
  const BLOBS = COMMON + `
    void main(){
      vec2 uv = gl_FragCoord.xy / uRes.y;
      float t = uTime * .06;
      vec2 q = vec2(fbm(uv*1.1 + t), fbm(uv*1.1 - t + 4.2));
      float n = fbm(uv*1.3 + q*1.6 + vec2(t*.7, -t*.4) + uA*.2);
      float m = smoothstep(.49, .51, n);
      float m2 = smoothstep(.63, .65, fbm(uv*.9 + q - t*.5 + 9.));
      vec3 col = mix(uC1, uC2, m);
      col = mix(col, uC3, m2 * uB);
      col += grain() * .1;
      gl_FragColor = vec4(col, 1.);
    }`;

  const hex = (h) => {
    const n = parseInt(h.replace('#', ''), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  };

  function create(canvas, frag) {
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!gl) return null;
    const sh = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(prog); gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {};
    ['uRes', 'uTime', 'uC1', 'uC2', 'uC3', 'uA', 'uB', 'uMouse'].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));

    const state = { c1: [1, .5, .1], c2: [1, .6, .8], c3: [1, 1, 1], a: 0, b: 0, mouse: [.5, .5] };
    let raf = 0, alive = true;
    const t0 = performance.now();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.max(1, w * dpr); canvas.height = Math.max(1, h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    function frame() {
      if (!alive) return;
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform1f(U.uTime, (performance.now() - t0) / 1000);
      gl.uniform3fv(U.uC1, state.c1); gl.uniform3fv(U.uC2, state.c2); gl.uniform3fv(U.uC3, state.c3);
      gl.uniform1f(U.uA, state.a); gl.uniform1f(U.uB, state.b);
      gl.uniform2fv(U.uMouse, state.mouse);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    }
    resize(); frame();
    window.addEventListener('resize', resize);
    return {
      state,
      setColors(a, b, c) { if (a) state.c1 = hex(a); if (b) state.c2 = hex(b); if (c) state.c3 = hex(c); },
      destroy() { alive = false; cancelAnimationFrame(raf); window.removeEventListener('resize', resize); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
    };
  }

  /* interpolation de couleurs hex */
  function mixHex(a, b, t) {
    const A = hex(a), B = hex(b);
    return '#' + A.map((v, i) => Math.round((v + (B[i] - v) * t) * 255).toString(16).padStart(2, '0')).join('');
  }

  FF.gl = { create, RINGS, BLOBS, hex, mixHex };
})();
