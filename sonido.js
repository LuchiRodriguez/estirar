// Lo que se oye: la voz de Elena, o un tono que sube al inhalar y baja al exhalar, o nada.
export const MODOS = [['elena', 'Elena'], ['sonidos', 'Sonidos'], ['silencio', 'Silencio']];

export function crearSonido(alFallar) {
  let ctx, salida, tonos, tonoGan, sonando = null;
  const audios = new Map();
  let modo = 'elena';

  // Se llama desde un toque: recién ahí el teléfono deja sonar.
  function abrir() {
    if (modo === 'silencio') return; // en silencio no se abre nada, así no corta la música de ella
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); salida = ctx.createGain(); salida.connect(ctx.destination);
      const filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 1800;
      tonoGan = ctx.createGain(); tonoGan.gain.value = 0; tonoGan.connect(filtro); filtro.connect(salida);
      tonos = [[220, 1], [277.2, .6], [329.6, .5]].map(([f, g]) => { const o = ctx.createOscillator(), k = ctx.createGain(); o.frequency.value = f; k.gain.value = g; o.connect(k); k.connect(tonoGan); o.start(); return o; });
    }
    if (ctx.state !== 'running') ctx.resume();
  }
  function bajar(nombre) {
    if (!audios.has(nombre)) audios.set(nombre, (async () => {
      for (let i = 0; ; i++) {
        try { const r = await fetch(new URL('audio/' + nombre + '.mp3', import.meta.url)); if (!r.ok) throw new Error(r.status); return await ctx.decodeAudioData(await r.arrayBuffer()); }
        catch (e) { if (i === 2) { audios.delete(nombre); throw e; } await new Promise(s => setTimeout(s, 250 * (i + 1))); }
      }
    })());
    return audios.get(nombre);
  }
  const TOPE = .11, PISO = .012;
  function tono(desde, hasta, seg) {
    if (!ctx) return; const g = tonoGan.gain, t = ctx.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(desde, t + .12); g.linearRampToValueAtTime(hasta, t + seg);
  }
  function callarTono(seg = .3) { if (ctx) { const g = tonoGan.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + seg); } }
  function campana() {
    if (!ctx) return; const t = ctx.currentTime + .02;
    for (const [f, v] of [[659.3, .16], [1318.5, .06]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + 3); o.connect(g); g.connect(salida); o.start(t); o.stop(t + 3.1); }
  }
  function callarVoz() { if (sonando) { try { sonando.stop(); } catch {} sonando = null; } }
  let pedido = 0;
  async function decir(nombre) {
    const p = ++pedido; callarVoz();
    try { const b = await bajar(nombre); if (p !== pedido || modo !== 'elena') return; const n = ctx.createBufferSource(); n.buffer = b; n.connect(salida); n.start(); sonando = n; }
    catch { alFallar?.(); }
  }
  return {
    get modo() { return modo; },
    set modo(m) { modo = m; pedido++; callarVoz(); callarTono(); if (m === 'silencio' && ctx?.state === 'running') setTimeout(() => modo === 'silencio' && ctx.suspend(), 400); },
    abrir,
    // de a tres por vez, para que la figura no se trabe mientras bajan
    async preparar(nombres) { if (modo !== 'elena' || !ctx) return; const cola = [...nombres]; await Promise.all([0, 1, 2].map(async () => { while (cola.length) await bajar(cola.shift()); })); },
    // Un paso nuevo de la sesión. `resta`: segundos que le quedan.
    paso(p, resta) {
      if (modo === 'silencio' || !ctx) return;
      if (modo === 'elena') { if (p.tipo !== 'resp') campana(); decir(p.voz); return; }
      if (p.tipo !== 'resp') { callarTono(.6); campana(); }
      else if (p.exhala) tono(TOPE, PISO, resta); else tono(PISO, TOPE, resta);
    },
    fin(frase) { if (modo === 'silencio' || !ctx) return; callarTono(.8); campana(); if (modo === 'elena') decir(frase); },
    pausa() { pedido++; callarVoz(); callarTono(.2); },
  };
}
