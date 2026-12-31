/* WebGL2 renderer for the ad tunnel. Hand written, no libraries.
   Pass 1 draws instanced, bendable ad cards (with soft shadows) into an offscreen texture.
   Pass 2 composites that over a drifting colour field, with scroll-speed colour split, click ripple and grain. */
(function () {
  'use strict';
  var STRIDE = 10; // pos3, tilt2, scale, tile, alpha, hi, seed

  var CARD_VS = '#version 300 es\n' +
    'precision highp float;\n' +
    'layout(location=0) in vec2 aPos;\n' +
    'layout(location=1) in vec3 iPos;\n' +
    'layout(location=2) in vec2 iTilt;\n' +
    'layout(location=3) in vec4 iMisc;\n' +
    'layout(location=4) in float iSeed;\n' +
    'uniform mat4 uProj; uniform mat4 uView;\n' +
    'uniform float uTime; uniform float uVel; uniform float uBend; uniform float uAspect;\n' +
    'uniform vec2 uMouse;\n' +
    'out vec2 vUv; out float vAlpha; out float vHi; out float vTile; out float vDepth; out float vGlow;\n' +
    'mat3 rotX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}\n' +
    'mat3 rotY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}\n' +
    'void main(){\n' +
    '  vec3 p = vec3(aPos, 0.);\n' +
    '  float bend = uBend + uVel*0.55;\n' +
    '  p.z -= p.x*p.x*bend;\n' +
    '  p.z += sin(p.y*4.0 + uTime*1.7 + iSeed*6.283)*0.022*(0.35 + min(abs(uVel),1.2)*3.0);\n' +
    '  p *= iMisc.x;\n' +
    '  p = rotY(iTilt.y)*rotX(iTilt.x)*p;\n' +
    '  vec3 w = p + iPos;\n' +
    '  vec4 c0 = uProj*uView*vec4(w,1.);\n' +
    '  vec2 d = (c0.xy/c0.w - uMouse)*vec2(uAspect,1.);\n' +
    '  float infl = exp(-dot(d,d)*7.0);\n' +
    '  w.z += infl*0.32;\n' +
    '  vec4 v = uView*vec4(w,1.);\n' +
    '  gl_Position = uProj*v;\n' +
    '  vUv = aPos; vAlpha = iMisc.z; vHi = iMisc.w; vTile = iMisc.y; vDepth = -v.z; vGlow = infl;\n' +
    '}\n';

  var CARD_FS = '#version 300 es\n' +
    'precision highp float;\n' +
    'in vec2 vUv; in float vAlpha; in float vHi; in float vTile; in float vDepth; in float vGlow;\n' +
    'uniform sampler2D uAtlas; uniform vec2 uGrid; uniform vec3 uFog; uniform vec2 uFogRange; uniform float uTime;\n' +
    'out vec4 o;\n' +
    'float sdRR(vec2 p, vec2 b, float r){ vec2 q = abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }\n' +
    'vec3 irid(float t){ return .5 + .5*cos(6.2832*(t + vec3(.0,.33,.67))); }\n' +
    'void main(){\n' +
    '  vec2 hs = vec2(.5,.625);\n' +
    '  float d = sdRR(vUv, hs, .045);\n' +
    '  float aa = max(fwidth(d), 1e-4)*1.2;\n' +
    '  float inside = 1. - smoothstep(-aa, aa, d);\n' +
    '  vec2 uv = clamp(vUv/(hs*2.) + .5, 0.002, 0.998);\n' +
    '  float col = mod(vTile, uGrid.x); float row = floor(vTile/uGrid.x + .001);\n' +
    '  vec2 auv = vec2((col + uv.x)/uGrid.x, (row + 1. - uv.y)/uGrid.y);\n' +
    '  vec2 tsz = 1./uGrid; vec2 cuv = (uv-.5);\n' +
    '  float ed = smoothstep(.28, .5, max(abs(cuv.x), abs(cuv.y)));\n' +
    '  vec2 off = cuv*ed*.012*tsz;\n' +
    '  vec3 c = vec3(texture(uAtlas, auv + off).r, texture(uAtlas, auv).g, texture(uAtlas, auv - off).b);\n' +
    '  float roll = fract(uv.y*.85 - uTime*.18 + vTile*.31);\n' +
    '  c += c*smoothstep(.0,.04,roll)*smoothstep(.12,.04,roll)*.35;\n' +
    '  float t = uv.x*.6 + uv.y*.9 + uTime*.06 + vTile*.071;\n' +
    '  vec3 ir = irid(t);\n' +
    '  float band = uv.x + uv.y*.6 - fract(uTime*.07 + vTile*.137)*2.4 + .4;\n' +
    '  c += ir*exp(-band*band*40.)*.14 + vGlow*.06;\n' +
    '  float rim = smoothstep(-.035, -.004, d)*inside;\n' +
    '  c = mix(c, ir*1.15, rim*.22);\n' +
    '  c *= .9 + .1*uv.y;\n' +
    '  float g = dot(c, vec3(.299,.587,.114));\n' +
    '  c = mix(vec3(g)*.22 + .02, c, vHi);\n' +
    '  float fog = smoothstep(uFogRange.x, uFogRange.y, vDepth);\n' +
    '  c = mix(c, uFog, fog);\n' +
    '  float d2 = sdRR(vUv - vec2(.016,-.022), hs, .045);\n' +
    '  float side = (1. - smoothstep(-aa, aa, d2))*(1.-inside);\n' +
    '  vec3 sc = texture(uAtlas, vec2((col + clamp(uv.x,.01,.99))/uGrid.x, (row + 1. - clamp(uv.y,.01,.99))/uGrid.y)).rgb*.28;\n' +
    '  sc = mix(sc, uFog, fog);\n' +
    '  float a = max(inside, side)*vAlpha;\n' +
    '  c = mix(sc, c, inside);\n' +
    '  float halo = exp(-max(d,0.)*22.)*(1.-max(inside,side))*.28*vAlpha*(1.-fog)*vHi;\n' +
    '  vec3 hc = irid(t + .2)*halo;\n' +
    '  o = vec4(c*a + hc*(1.-a), a);\n' +
    '}\n';

  var DUST_VS = '#version 300 es\n' +
    'precision highp float;\n' +
    'layout(location=0) in vec4 aP;\n' +
    'uniform mat4 uProj; uniform mat4 uView; uniform float uTravel; uniform float uTime; uniform float uDpr; uniform float uVel; uniform float uH;\n' +
    'out float vA; out vec3 vC;\n' +
    'void main(){\n' +
    '  float z = -mod(aP.z - uTravel*.9, 46.) - .3;\n' +
    '  float ang = aP.x + uTime*.03*(aP.w-.5) + uTravel*.01;\n' +
    '  vec3 p = vec3(cos(ang)*aP.y*1.5, sin(ang)*aP.y, z);\n' +
    '  p.y += sin(uTime*.4 + aP.w*20.)*.15;\n' +
    '  vec4 v = uView*vec4(p,1.);\n' +
    '  gl_Position = uProj*v;\n' +
    '  float dz = max(-v.z, .3);\n' +
    '  gl_PointSize = clamp((1.2 + aP.w*2.6)*uDpr*uH*.0016/dz*(1. + abs(uVel)*1.5), 1., 40.);\n' +
    '  vA = smoothstep(46., 18., dz)*smoothstep(.3, 2.5, dz)*(.35 + aP.w*.65);\n' +
    '  vC = mix(vec3(.55,.95,1.), mix(vec3(.65,.45,1.), vec3(1.,.5,.8), step(.7, aP.w)), step(.35, aP.w));\n' +
    '}\n';
  var DUST_FS = '#version 300 es\n' +
    'precision highp float;\n' +
    'in float vA; in vec3 vC; out vec4 o;\n' +
    'void main(){ vec2 q = gl_PointCoord - .5; float r = dot(q,q)*4.; float a = exp(-r*3.)*vA; o = vec4(vC*a, 0.); }\n';

  var POST_VS = '#version 300 es\n' +
    'precision highp float;\n' +
    'const vec2 P[3] = vec2[3](vec2(-1.,-1.), vec2(3.,-1.), vec2(-1.,3.));\n' +
    'out vec2 vUv;\n' +
    'void main(){ vec2 p = P[gl_VertexID]; vUv = p*.5+.5; gl_Position = vec4(p,0.,1.); }\n';

  var POST_FS = '#version 300 es\n' +
    'precision highp float;\n' +
    'in vec2 vUv; uniform sampler2D uScene; uniform float uTime; uniform float uVel; uniform float uAspect; uniform float uGrain;\n' +
    'uniform vec3 uBg0; uniform vec3 uBg1; uniform vec3 uBg2; uniform vec3 uRip; uniform float uHole; uniform float uBlob; uniform vec2 uMouse;\n' +
    'out vec4 o;\n' +
    'float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }\n' +
    'float smin(float a, float b, float k){ float h = clamp(.5+.5*(b-a)/k, 0., 1.); return mix(b,a,h) - k*h*(1.-h); }\n' +
    'float map(vec3 p){\n' +
    '  float t = uTime*.45;\n' +
    '  float d = length(p) - .62;\n' +
    '  d = smin(d, length(p - vec3(sin(t)*.62, cos(t*1.3)*.42, sin(t*.7)*.3)) - .34, .38);\n' +
    '  d = smin(d, length(p - vec3(cos(t*.8)*-.55, sin(t*1.1)*.5, cos(t*.5)*.3)) - .28, .38);\n' +
    '  d = smin(d, length(p - vec3(sin(t*1.7)*.2, sin(t*.6)*-.7, .1)) - .22, .32);\n' +
    '  d += sin(p.x*7.+t*2.)*sin(p.y*6.-t)*sin(p.z*7.+t)*.035;\n' +
    '  return d;\n' +
    '}\n' +
    'vec3 nrm(vec3 p){ vec2 e = vec2(.002,0.); return normalize(vec3(map(p+e.xyy)-map(p-e.xyy), map(p+e.yxy)-map(p-e.yxy), map(p+e.yyx)-map(p-e.yyx))); }\n' +
    'vec3 irid(float t){ return .5 + .5*cos(6.2832*(t + vec3(.0,.33,.67))); }\n' +
    'vec4 blob(vec2 q){\n' +
    '  vec3 ro = vec3(uMouse.x*.25, uMouse.y*.18, 3.1), rd = normalize(vec3(q, -1.8));\n' +
    '  float t = 0.; float hit = 0.;\n' +
    '  for (int i = 0; i < 56; i++){ float d = map(ro + rd*t); if (d < .002){ hit = 1.; break; } t += d; if (t > 6.) break; }\n' +
    '  if (hit < .5) return vec4(0.);\n' +
    '  vec3 p = ro + rd*t, n = nrm(p), r = reflect(rd, n);\n' +
    '  float fr = pow(1. - max(dot(n, -rd), 0.), 2.);\n' +
    '  float strip = smoothstep(.55, .95, r.y) + smoothstep(.8, .98, abs(r.x))*.7 + smoothstep(.75, .98, -r.y)*.35 + smoothstep(.9, 1., r.z)*.4;\n' +
    '  float spec = pow(max(dot(r, normalize(vec3(.5,.8,.4))), 0.), 60.);\n' +
    '  vec3 film = irid(fr*1.3 + n.y*.45 + n.x*.2 + uTime*.05);\n' +
    '  vec3 c = vec3(.012,.014,.03) + film*(strip*1.15 + fr*1.05) + vec3(1.)*spec*1.6;\n' +
    '  return vec4(c, 1.);\n' +
    '}\n' +
    'void main(){\n' +
    '  vec2 uv = vUv; vec2 c = uv - .5;\n' +
    '  if (uRip.z >= 0.) {\n' +
    '    vec2 rd = (uv - uRip.xy)*vec2(uAspect,1.); float r = length(rd); float t = uRip.z;\n' +
    '    float front = r - t*.85;\n' +
    '    float wv = sin(front*42.)*exp(-front*front*70.)*exp(-t*1.6);\n' +
    '    uv += (rd/(r+1e-4))/vec2(uAspect,1.)*wv*.014;\n' +
    '  }\n' +
    '  float v = clamp(uVel, -1.5, 1.5);\n' +
    '  uv += c*dot(c,c)*abs(v)*.22;\n' +
    '  vec2 dir = c*abs(v)*.02;\n' +
    '  vec4 s1 = texture(uScene, uv);\n' +
    '  vec4 s0 = texture(uScene, uv + dir); vec4 s2 = texture(uScene, uv - dir);\n' +
    '  vec4 s = vec4(s0.r, s1.g, s2.b, max(s1.a, max(s0.a, s2.a)));\n' +
    '  float e = length(c*vec2(min(uAspect,1.6)*.95, 1.25));\n' +
    '  float hole = uHole*(1. - smoothstep(.2, .5, e));\n' +
    '  s *= 1. - hole*.92;\n' +
    '  vec2 p = vUv*vec2(uAspect,1.);\n' +
    '  vec2 b1 = vec2(.08*uAspect + sin(uTime*.07)*.1*uAspect, .92 + cos(uTime*.09)*.06);\n' +
    '  vec2 b2 = vec2(.1*uAspect + cos(uTime*.06)*.08*uAspect, .08 + sin(uTime*.08)*.08);\n' +
    '  vec2 b3 = vec2(.95*uAspect + sin(uTime*.05+2.)*.06, .55 + cos(uTime*.04+1.)*.2);\n' +
    '  vec3 bg = uBg0;\n' +
    '  bg += uBg1*pow(smoothstep(.95, 0., length(p-b1)), 1.8)*.85;\n' +
    '  bg += uBg2*pow(smoothstep(.9, 0., length(p-b2)), 1.8)*.9;\n' +
    '  bg += (uBg1*.4 + uBg2*.6)*pow(smoothstep(.6, 0., length(p-b3)), 2.)*.35;\n' +
    '  if (uBlob > .01) {\n' +
    '    vec2 q = c*vec2(uAspect,1.)*2.1;\n' +
    '    vec4 bl = blob(q);\n' +
    '    bg = mix(bg, bl.rgb, bl.a*uBlob);\n' +
    '    float gl = exp(-length(q)*1.6)*.22*uBlob;\n' +
    '    bg += vec3(.25,.2,.6)*gl;\n' +
    '  }\n' +
    '  vec3 col = s.rgb + bg*(1. - s.a);\n' +
    '  col *= 1. - dot(c,c)*.55;\n' +
    '  col = col/(1. + col*.12);\n' +
    '  col += (hash(vUv*vec2(1733.,977.) + fract(uTime*7.))-.5)*uGrain;\n' +
    '  o = vec4(col, 1.);\n' +
    '}\n';

  function shader(gl, type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function program(gl, vs, fs) {
    var p = gl.createProgram(); gl.attachShader(p, shader(gl, gl.VERTEX_SHADER, vs)); gl.attachShader(p, shader(gl, gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var info = gl.getActiveUniform(p, i); u[info.name] = gl.getUniformLocation(p, info.name); }
    return { p: p, u: u };
  }

  /* Column-major 4x4 helpers. */
  var M = {
    perspective: function (fovy, aspect, near, far) {
      var f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
      return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
    },
    lookAt: function (e, t, up) {
      var zx = e[0] - t[0], zy = e[1] - t[1], zz = e[2] - t[2], l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
      var xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx; l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
      var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      return new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
        -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]);
    },
    mul: function (a, b) {
      var o = new Float32Array(16);
      for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
      return o;
    },
    apply: function (m, x, y, z) {
      return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], m[3] * x + m[7] * y + m[11] * z + m[15]];
    }
  };

  function create(canvas, maxInstances) {
    var gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    var card, post;
    var dust; try { card = program(gl, CARD_VS, CARD_FS); post = program(gl, POST_VS, POST_FS); dust = program(gl, DUST_VS, DUST_FS); } catch (e) { console.warn(e); return null; }

    /* Card mesh: a grid so it can bend, with a margin around the card for its shadow. */
    var NX = 18, NY = 22, m = 0.13, x0 = -0.5 - m, x1 = 0.5 + m, y0 = -0.625 - m, y1 = 0.625 + m;
    var verts = [], idx = [], i, j;
    for (j = 0; j <= NY; j++) for (i = 0; i <= NX; i++) verts.push(x0 + (x1 - x0) * i / NX, y0 + (y1 - y0) * j / NY);
    for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { var a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    var vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    var vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    var inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, maxInstances * STRIDE * 4, gl.DYNAMIC_DRAW);
    var F4 = 4, S = STRIDE * F4;
    [[1, 3, 0], [2, 2, 3], [3, 4, 5], [4, 1, 9]].forEach(function (l) {
      gl.enableVertexAttribArray(l[0]); gl.vertexAttribPointer(l[0], l[1], gl.FLOAT, false, S, l[2] * F4); gl.vertexAttribDivisor(l[0], 1);
    });
    gl.bindVertexArray(null);
    var nIdx = idx.length;

    var ND = maxInstances > 60 ? 1800 : 900, dv = new Float32Array(ND * 4);
    for (i = 0; i < ND; i++) { dv[i * 4] = Math.random() * 6.2832; dv[i * 4 + 1] = 1.2 + Math.pow(Math.random(), 0.7) * 5.5; dv[i * 4 + 2] = Math.random() * 46; dv[i * 4 + 3] = Math.random(); }
    var dvao = gl.createVertexArray(); gl.bindVertexArray(dvao);
    var db = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, db); gl.bufferData(gl.ARRAY_BUFFER, dv, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    var atlas = gl.createTexture(), grid = [8, 5];
    var aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    function setAtlas(src, cols, rows) {
      grid = [cols, rows];
      gl.bindTexture(gl.TEXTURE_2D, atlas);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    }

    var fbo = gl.createFramebuffer(), sceneTex = gl.createTexture(), W = 1, H = 1;
    function resize(w, h) {
      W = Math.max(1, w | 0); H = Math.max(1, h | 0); canvas.width = W; canvas.height = H;
      gl.bindTexture(gl.TEXTURE_2D, sceneTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneTex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    function render(st) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(card.p);
      var u = card.u;
      gl.uniformMatrix4fv(u.uProj, false, st.proj); gl.uniformMatrix4fv(u.uView, false, st.view);
      gl.uniform1f(u.uTime, st.time); gl.uniform1f(u.uVel, st.vel); gl.uniform1f(u.uBend, st.bend); gl.uniform1f(u.uAspect, W / H);
      gl.uniform2f(u.uMouse, st.mouse[0], st.mouse[1]);
      gl.uniform2f(u.uGrid, grid[0], grid[1]); gl.uniform3fv(u.uFog, st.fog); gl.uniform2f(u.uFogRange, st.fogRange[0], st.fogRange[1]);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(u.uAtlas, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, st.data, 0, st.count * STRIDE);
      gl.bindVertexArray(vao);
      gl.drawElementsInstanced(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0, st.count);
      gl.bindVertexArray(null);
      gl.useProgram(dust.p); u = dust.u;
      gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
      gl.uniformMatrix4fv(u.uProj, false, st.proj); gl.uniformMatrix4fv(u.uView, false, st.view);
      gl.uniform1f(u.uTravel, st.travel); gl.uniform1f(u.uTime, st.time); gl.uniform1f(u.uDpr, st.dpr); gl.uniform1f(u.uVel, st.vel); gl.uniform1f(u.uH, H);
      gl.bindVertexArray(dvao); gl.drawArrays(gl.POINTS, 0, ND); gl.bindVertexArray(null);
      gl.disable(gl.BLEND);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
      gl.useProgram(post.p); u = post.u;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sceneTex); gl.uniform1i(u.uScene, 0);
      gl.uniform1f(u.uTime, st.time); gl.uniform1f(u.uVel, st.postVel); gl.uniform1f(u.uAspect, W / H); gl.uniform1f(u.uGrain, st.grain);
      gl.uniform3fv(u.uBg0, st.bg0); gl.uniform3fv(u.uBg1, st.bg1); gl.uniform3fv(u.uBg2, st.bg2); gl.uniform3fv(u.uRip, st.rip); gl.uniform1f(u.uHole, st.hole || 0); gl.uniform1f(u.uBlob, st.blob || 0); gl.uniform2f(u.uMouse, st.cam[0], st.cam[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    return { gl: gl, setAtlas: setAtlas, resize: resize, render: render, stride: STRIDE, maxTexture: gl.getParameter(gl.MAX_TEXTURE_SIZE) };
  }

  window.Tunnel = { create: create, M: M, STRIDE: STRIDE };
})();
