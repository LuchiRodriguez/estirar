// El dibujo: WebGL sin librerías. Un maniquí gris sobre una colchoneta oscura, con sombra y la zona que trabaja en naranja.
import { add, sub, mul, dot, cross, norm, punto } from './vectores.js';
import { TRI, N, REPOSO_POS, normales, piel } from './piel.js';
const RAD = Math.PI / 180;

// ---------- cámara ----------
function porMat(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; }
const mirar = (x, y, z, o) => new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, o), -dot(y, o), -dot(z, o), 1]);
export function camara({ giro, alto, mira, campo }, ancho, altoPx) { // campo: metros que tienen que entrar a lo ancho y a lo alto
  const g = giro * RAD, a = alto * RAD, fov = 24 * RAD, asp = ancho / altoPx, dist = Math.max(campo[1], campo[0] / asp) / 2 / Math.tan(fov / 2);
  const z = [Math.sin(g) * Math.cos(a), Math.sin(a), Math.cos(g) * Math.cos(a)], ojo = add(mira, mul(z, dist)), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
  const f = 1 / Math.tan(fov / 2), n = .3, F = 20;
  return { V: porMat(new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0]), mirar(x, y, z, ojo)), ojo, x, z };
}
export function enPantalla(cam, q, w, h) { const V = cam.V, o = [0, 1, 3].map(r => V[r] * q[0] + V[4 + r] * q[1] + V[8 + r] * q[2] + V[12 + r]); return [(o[0] / o[2] * .5 + .5) * w, (.5 - o[1] / o[2] * .5) * h]; }

// ---------- la zona que trabaja ----------
// Se dibuja sobre el cuerpo de pie, visto de atrás o de frente: polígonos [x, y] en metros desde la cadera.
// Cada punto guarda a cuánto está del borde, así el borde queda limpio y sigue a la piel.
const N0 = normales(REPOSO_POS);
export function campoDe(zonas = [], espejo) {
  const c = new Float32Array(N).fill(-1);
  for (const { cara, pts } of zonas) for (let i = 0; i < N; i++) {
    const x = REPOSO_POS[i * 3] * (espejo ? -1 : 1), y = REPOSO_POS[i * 3 + 1], nz = N0[i * 3 + 2] * (cara === 'atras' ? -1 : 1);
    let d = 1e9, dentro = false;
    for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
      const [x1, y1] = pts[a], [x2, y2] = pts[b], ex = x2 - x1, ey = y2 - y1, t = Math.min(1, Math.max(0, ((x - x1) * ex + (y - y1) * ey) / (ex * ex + ey * ey)));
      d = Math.min(d, Math.hypot(x - x1 - ex * t, y - y1 - ey * t)); if (y1 > y !== y2 > y && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) dentro = !dentro;
    }
    c[i] = Math.max(c[i], Math.min(dentro ? d : -d, nz * .06 + .012));
  }
  return c;
}

// ---------- programas ----------
const SOMBRA_VS = `attribute vec3 p;uniform mat4 V;varying float z;void main(){gl_Position=V*vec4(p,1.);z=gl_Position.z*.5+.5;}`;
const SOMBRA_FS = `precision highp float;varying float z;void main(){vec4 c=fract(z*vec4(1.,255.,65025.,16581375.));gl_FragColor=c-c.yzww*vec4(1./255.,1./255.,1./255.,0.);}`;
const VS = `attribute vec3 p,n,r;attribute float g;uniform mat4 V,L;varying vec3 N,Q,R,H;varying float G;void main(){N=n;Q=p;R=r;G=g;vec4 s=L*vec4(p+n*.009,1.);H=s.xyz*.5+.5;gl_Position=V*vec4(p,1.);}`;
const FS = `precision highp float;varying vec3 N,Q,R,H;varying float G;uniform float suelo,pulso;uniform vec3 S,ojo;uniform sampler2D mapa;uniform vec4 ca[14],cb[14];uniform vec4 col;
float prof(vec2 u){return dot(texture2D(mapa,u),vec4(1.,1./255.,1./65025.,1./16581375.));}
float luzDirecta(float nl){if(H.x<0.||H.x>1.||H.y<0.||H.y>1.)return 1.;float s=0.,a=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)*6.283;
for(int i=0;i<14;i++){float t=float(i),r=sqrt((t+.5)/14.)*.0085,f=t*2.4+a;s+=step(H.z-.0022-.0045*(1.-clamp(nl,0.,1.)),prof(H.xy+r*vec2(cos(f),sin(f))));}return s/14.;}
float tapado(vec3 q,vec3 n){float o=1.;for(int i=0;i<14;i++){vec3 a=ca[i].xyz,ba=cb[i].xyz-a,pa=q-a;float r=ca[i].w,h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);vec3 d=h*ba-pa;float l=length(d);o*=1.-clamp(dot(d,n)/l,0.,1.)*min(1.,r*r/(l*l))*.85;}return o;}
float linea(float d){return smoothstep(-.0012,.0012,d);}
// ropa: short y top, dibujados sobre el cuerpo de pie
float ropa(vec3 r){float x=abs(r.x),torso=step(x,.27);
float sh=linea(min(.098-r.y,r.y+.165-.10*max(0.,x-.05)))*torso;
float banda=min(r.y-.262,mix(.412,.385,step(r.z,0.))-.9*max(0.,x-.115)*step(0.,r.z)-r.y),tira=.0165-abs(x-.080);
float tp=max(linea(banda),linea(min(tira,r.y-.36)))*step(x,.176)*step(r.y,.555);return max(sh,tp);}
vec3 tono(vec3 c){c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
void main(){vec3 n=normalize(N),v=normalize(ojo-Q),s=normalize(S);float ao=tapado(Q,n),di=luzDirecta(dot(n,s));
if(suelo>.5){vec3 b=col.rgb;float lejos=length((Q.xz-vec2(0.,.08))*vec2(.80,.62));float l=(.10+.55*di)*ao;float foco=exp(-lejos*lejos*1.1);
vec3 h=normalize(s+v);float al=mix(1.-smoothstep(.75,2.1,lejos),1.,col.a);gl_FragColor=vec4(tono(b*l*(.25+1.1*foco)+pow(max(dot(n,h),0.),24.)*.018*di*ao)*al,al);return;}
float tela=ropa(R),w=smoothstep(-.0015,.0015,G-(1.-pulso)*.05)*step(.001,pulso);
vec3 b=mix(vec3(.40,.405,.425),vec3(.014,.015,.018),tela);b=mix(b,vec3(.95,.115,.012),w);
float nl=dot(n,s),k=smoothstep(-.12,1.,nl)*mix(1.,di,smoothstep(-.1,.15,nl));vec3 h=normalize(s+v);
float cielo=n.y*.5+.5,nv=max(dot(n,v),0.);
vec3 c=b*(vec3(1.,.985,.96)*k*.92+vec3(.62,.68,.90)*.085*cielo*ao+vec3(.045)*nv*ao);
c+=vec3(1.)*pow(max(dot(n,h),0.),26.)*.10*di*(1.-.6*tela);
float ri=pow(1.-nv,3.);c+=vec3(.16,.26,1.)*ri*smoothstep(.0,.9,n.y)*1.0*ao*(1.-.78*tela)+vec3(.22,.25,.34)*ri*.20*ao*(1.-.6*tela);
c+=vec3(.9,.10,.01)*w*pulso*.13;gl_FragColor=vec4(tono(c),1.);}`;

const COLCHONETA = { x: .52, z: [-.80, 1.02], alto: .012 };
export function pintor(canvas, { conservar = false } = {}) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: conservar });
  if (!gl) return null;
  const TAM = 1536; let sombra, luz, b, tex, fbo, zonaPuesta;
  const programa = (vs, fs) => {
    const pr = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(pr, sh); }
    ['p', 'n', 'r', 'g'].forEach((a, i) => gl.bindAttribLocation(pr, i, a)); gl.linkProgram(pr);
    const u = {}; for (let i = 0, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(pr, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(pr, k); }
    return { pr, u };
  };
  const bufer = (datos, tipo = gl.ARRAY_BUFFER) => { const x = gl.createBuffer(); gl.bindBuffer(tipo, x); gl.bufferData(tipo, datos, gl.STATIC_DRAW); return x; };
  function armar() {
    sombra = programa(SOMBRA_VS, SOMBRA_FS); luz = programa(VS, FS); zonaPuesta = null;
    const { x, z: [z0, z1], alto: y } = COLCHONETA, F = 6, plano = (a, b, c, d, n) => [a, b, c, a, c, d].flatMap(q => [...q, ...n]);
    const piso = [...plano([-F, -y, F], [F, -y, F], [F, -y, -F], [-F, -y, -F], [0, 1, 0])];
    const col = [...plano([-x, 0, z1], [x, 0, z1], [x, 0, z0], [-x, 0, z0], [0, 1, 0]), ...plano([-x, -y, z1], [x, -y, z1], [x, 0, z1], [-x, 0, z1], [0, 0, 1]), ...plano([x, -y, z1], [x, -y, z0], [x, 0, z0], [x, 0, z1], [1, 0, 0]), ...plano([-x, -y, z0], [-x, -y, z1], [-x, 0, z1], [-x, 0, z0], [-1, 0, 0]), ...plano([x, -y, z0], [-x, -y, z0], [-x, 0, z0], [x, 0, z0], [0, 0, -1])];
    b = { p: gl.createBuffer(), n: gl.createBuffer(), g: gl.createBuffer(), r: bufer(REPOSO_POS), i: bufer(TRI, gl.ELEMENT_ARRAY_BUFFER), piso: bufer(new Float32Array(piso)), col: bufer(new Float32Array(col)), nPiso: piso.length / 6, nCol: col.length / 6 };
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, TAM, TAM, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, TAM, TAM); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    gl.enable(gl.DEPTH_TEST);
  }
  armar();
  canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', armar);
  const attr = (i, buf, n = 3, paso = 0, de = 0) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, paso, de); };
  const P2 = new Float32Array(N * 3);
  // zona: lo que devuelve campoDe; pulso: cuánto se enciende, de 0 a 1
  return function pintar(E, vista, zona, pulso = 0, aire = 0) {
    if (gl.isContextLost()) return;
    const dpr = Math.min(devicePixelRatio || 1, 2.5), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr); if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const P = piel(E, aire), cam = camara(vista, w, h);
    gl.bindBuffer(gl.ARRAY_BUFFER, b.p); gl.bufferData(gl.ARRAY_BUFFER, P, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, b.n); gl.bufferData(gl.ARRAY_BUFFER, normales(P, P2), gl.DYNAMIC_DRAW);
    if (zona && zona !== zonaPuesta) { gl.bindBuffer(gl.ARRAY_BUFFER, b.g); gl.bufferData(gl.ARRAY_BUFFER, zona, gl.STATIC_DRAW); zonaPuesta = zona; }
    // luz de arriba, un poco del lado de la cámara
    const s = norm(add(add(mul(cam.x, -.42), [0, 1, 0]), mul([cam.z[0], 0, cam.z[2]], .30))), lx = norm(cross([0, 0, 1], s)), ly = cross(s, lx), c = [vista.mira[0], .5, vista.mira[2]], R = 1.35;
    const L = porMat(new Float32Array([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / 3, 0, 0, 0, 0, 1]), mirar(lx, ly, s, c));
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, TAM, TAM); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND);
    gl.useProgram(sombra.pr); gl.uniformMatrix4fv(sombra.u.V, false, L); attr(0, b.p); for (const i of [1, 2, 3]) gl.disableVertexAttribArray(i); gl.drawElements(gl.TRIANGLES, TRI.length, gl.UNSIGNED_SHORT, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const u = luz.u; gl.useProgram(luz.pr); gl.uniformMatrix4fv(u.V, false, cam.V); gl.uniformMatrix4fv(u.L, false, L); gl.uniform3fv(u.S, s); gl.uniform3fv(u.ojo, cam.ojo); gl.uniform1i(u.mapa, 0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1f(u.pulso, zona ? pulso : 0);
    const ca = [], cb = []; for (const [p, q, r] of capsulas(E)) { ca.push(...p, r); cb.push(...q, 0); } gl.uniform4fv(u.ca, ca); gl.uniform4fv(u.cb, cb);
    attr(0, b.p); attr(1, b.n); attr(2, b.r); if (zonaPuesta) attr(3, b.g, 1); gl.uniform1f(u.suelo, 0); gl.uniform4f(u.col, 0, 0, 0, 1);
    gl.drawElements(gl.TRIANGLES, TRI.length, gl.UNSIGNED_SHORT, 0);
    gl.uniform1f(u.suelo, 1); gl.disableVertexAttribArray(2); gl.disableVertexAttribArray(3);
    for (const [q, n, color] of [[b.piso, b.nPiso, [.020, .021, .026, 0]], [b.col, b.nCol, [.075, .078, .092, 1]]]) { attr(0, q, 3, 24, 0); attr(1, q, 3, 24, 12); gl.uniform4fv(u.col, color); gl.drawArrays(gl.TRIANGLES, 0, n); }
    return cam;
  };
}
// El cuerpo en 14 cápsulas, para oscurecer donde una parte tapa a otra o apoya
function capsulas(E) {
  const c = [], V = E.vertebras; c.push([V[2].p, V[9].p, .105], [V[10].p, V[21].p, .115], [punto(E.cabeza, [0, .03, .01]), punto(E.cabeza, [0, .07, .01]), .09], [E.cuello.p, E.nuca, .05]);
  for (const k of ['I', 'D']) { const b = E['brazo' + k], q = E['pierna' + k]; c.push([b.hombro, b.codo, .042], [b.codo, b.muneca, .034], [b.muneca, punto(b.mano, [0, .14, 0]), .024], [q.cadera, q.rodilla, .068], [q.rodilla, punto(q.pie, [0, .06, 0]), .044]); }
  return c;
}
