"use strict";
// Figures que l'élève déplace avec le doigt, la souris ou les flèches du clavier. Clé : dessin du chapitre.
{
  const fr = (x) => String(Math.round(x * 100) / 100).replace(".", ",").replace("-", "−");
  const borne = (x, a, b) => Math.min(b, Math.max(a, x));
  const poly = (l, cl) => `<polygon class="${cl}" points="${l.map((p) => p.join()).join(" ")}"/>`;
  const seg = (a, b, cl = "") => `<path class="${cl}" d="M${a}L${b}"/>`;
  const txt = (x, y, t, cl = "") => `<text class="${cl}" x="${x}" y="${y}">${t}</text>`;

  const carre = {
    vb: "0 0 210 200", aide: "Déplace les points B et C.", pts: { B: [4, 0], C: [0, 3] },
    bouge(p, k, x, y) { if (k === "B") p.B = [borne(Math.round((x - 75) / 6) / 2, 1.5, 5), 0]; else p.C = [0, borne(Math.round((130 - y) / 6) / 2, 1.5, 5)]; },
    pas(p, k, dx, dy) { const i = k === "B" ? 0 : 1; p[k] = p[k].slice(); p[k][i] = borne(p[k][i] + (k === "B" ? dx : -dy) / 2, 1.5, 5); },
    ou: (p) => ({ B: [75 + 12 * p.B[0], 130], C: [75, 130 - 12 * p.C[1]] }),
    trace(p) {
      const b = p.B[0], c = p.C[1], u = 12, A = [75, 130], B = [75 + u * b, 130], C = [75, 130 - u * c];
      const D = [B[0] + u * c, B[1] - u * b], F = [C[0] + u * c, C[1] - u * b];
      const t = (x, y, v) => txt(x, y + 4, fr(v));
      return poly([A, B, [B[0], 130 + u * b], [75, 130 + u * b]], "") + poly([A, C, [75 - u * c, C[1]], [75 - u * c, 130]], "") + poly([B, C, F, D], "j") + poly([A, B, C], "f")
        + `<path class="fin" d="M83 130V122H75"/>` + t(75 + u * b / 2, 130 + u * b / 2, b * b) + t(75 - u * c / 2, 130 - u * c / 2, c * c) + t((B[0] + F[0]) / 2, (B[1] + F[1]) / 2, b * b + c * c) + txt(B[0] + 15, 143, "B") + txt(63, C[1] - 7, "C");
    },
    dit(p) { const b = p.B[0] ** 2, c = p.C[1] ** 2; return `<b>${fr(c)} + ${fr(b)} = ${fr(b + c)}</b><br>Les deux petits carrés ont ensemble la même aire que le grand.`; }
  };
  const forme = (M) => [M, [M[0], M[1] + 40], [M[0] - 28, M[1] + 40], [M[0] - 28, M[1] + 22]];
  const demi = {
    vb: "0 0 210 170", aide: "Déplace le centre O ou le point M.", pts: { O: [105, 85], M: [72, 30] },
    bouge(p, k, x, y) { p[k] = k === "O" ? [borne(x, 85, 125), borne(y, 72, 98)] : [borne(x, 38, 95), borne(y, 12, 60)]; },
    pas(p, k, dx, dy) { this.bouge(p, k, p[k][0] + 5 * dx, p[k][1] + 5 * dy); }, ou: (p) => p,
    trace(p) {
      const s = ([x, y]) => [2 * p.O[0] - x, 2 * p.O[1] - y], f = forme(p.M), M2 = s(p.M);
      return f.map((q) => seg(q, s(q), "p")).join("") + poly(f, "f") + poly(f.map(s), "j") + txt(p.M[0] + 12, p.M[1] - 3, "M") + txt(M2[0] - 13, M2[1] + 12, "M'") + txt(p.O[0] + 13, p.O[1] - 5, "O");
    },
    dit: () => "<b>O est toujours le milieu de [MM']</b><br>La figure a fait un demi-tour autour de O."
  };
  const glisse = {
    vb: "0 0 210 170", aide: "Déplace le point B.", pts: { B: [95, 130] },
    bouge(p, k, x, y) { p.B = [borne(Math.round(x / 10) * 10 + 5, 45, 145), borne(Math.round(y / 10) * 10, 90, 160)]; },
    pas(p, k, dx, dy) { p.B = [borne(p.B[0] + 10 * dx, 45, 145), borne(p.B[1] + 10 * dy, 90, 160)]; }, ou: (p) => p,
    trace(p) {
      const A = [25, 150], v = [p.B[0] - 25, p.B[1] - 150], f = forme([48, 66]), g = f.map((q) => [q[0] + v[0], q[1] + v[1]]);
      const l = Math.hypot(...v), a = Math.atan2(v[1], v[0]), P = [p.B[0] - 10 * Math.cos(a), p.B[1] - 10 * Math.sin(a)], t = (d) => [P[0] - 11 * Math.cos(a + d), P[1] - 11 * Math.sin(a + d)];
      return f.map((q, i) => seg(q, g[i], "p")).join("") + poly(f, "f") + poly(g, "j") + seg(A, p.B, "j") + (l > 15 ? seg(t(.5), P, "j") + seg(t(-.5), P, "j") : "") + txt(16, 154, "A") + txt(p.B[0] + 14, p.B[1] + 4, "B");
    },
    dit(p) { const x = (p.B[0] - 25) / 10, y = (150 - p.B[1]) / 10; return `<b>${x} vers la droite${y ? `, ${Math.abs(y)} vers le ${y > 0 ? "haut" : "bas"}` : ""}</b><br>Tous les points font le même déplacement que de A à B.`; }
  };
  const agrandi = {
    vb: "0 0 210 170", aide: "Tire le coin du grand carré.", pts: { K: [2, 2] },
    bouge(p, k, x, y) { const v = borne(Math.round(Math.max(x - 72, 150 - y) / 16) / 2, .5, 4); p.K = [v, v]; },
    pas(p, k, dx, dy) { const v = borne(p.K[0] + (dx - dy) / 2, .5, 4); p.K = [v, v]; }, ou: (p) => ({ K: [72 + 32 * p.K[0], 150 - 32 * p.K[0]] }),
    trace(p) {
      const k = p.K[0], c = 32 * k; let s = poly([[20, 150], [52, 150], [52, 118], [20, 118]], "f") + poly([[72, 150], [72 + c, 150], [72 + c, 150 - c], [72, 150 - c]], "f");
      for (let i = 1; i < k; i++) s += seg([72 + 32 * i, 150], [72 + 32 * i, 150 - c], "fin") + seg([72, 150 - 32 * i], [72 + c, 150 - 32 * i], "fin");
      return s + poly([[72, 150], [72 + c, 150], [72 + c, 150 - c], [72, 150 - c]], "j") + txt(36, 139, "1");
    },
    dit(p) { const k = p.K[0]; return `<b>Longueurs × ${fr(k)}, aires × ${fr(k * k)}</b><br>${k < 1 ? "C'est une réduction." : k === 1 ? "Rien ne change." : "C'est un agrandissement."} Pour un solide, le volume serait multiplié par ${String(Math.round(k ** 3 * 1000) / 1000).replace(".", ",")}.`; }
  };
  // 5e : le sommet glisse sur une parallèle à la base, l'aire ne change pas.
  const aire = {
    vb: "0 8 210 140", aide: "Déplace le sommet A.", pts: { A: [3, 5] },
    bouge(p, k, x, y) { p.A = [borne(Math.round((x - 45) / 15), -2, 10), borne(Math.round((125 - y) / 15), 2, 7)]; },
    pas(p, k, dx, dy) { p.A = [borne(p.A[0] + dx, -2, 10), borne(p.A[1] - dy, 2, 7)]; }, ou: (p) => ({ A: [45 + 15 * p.A[0], 125 - 15 * p.A[1]] }),
    trace(p) {
      const [x, y] = this.ou(p).A, h = p.A[1], ext = x < 45 || x > 165;
      return seg([5, y], [205, y], "p") + poly([[45, 125], [165, 125], [x, y]], "f") + (ext ? seg([x < 45 ? 45 : 165, 125], [x, 125], "p") : "") + seg([x, y], [x, 125], "j") + txt(x + (x > 105 ? -21 : 21), 117, `${h} cm`) + txt(105, 143, "8 cm");
    },
    dit(p) { return `<b>8 × ${p.A[1]} ÷ 2 = ${fr(4 * p.A[1])} cm²</b><br>Si le sommet reste sur la ligne en pointillés, l'aire ne change pas.`; }
  };
  // 4e : on ouvre ou on ferme l'angle A, on compare BC² et AB² + AC².
  const angle = {
    vb: "0 0 210 150", aide: "Déplace le point C pour ouvrir ou fermer l'angle.", pts: { C: [70] },
    bouge(p, k, x, y) { p.C = [borne(Math.round(Math.atan2(125 - y, x - 80) * 180 / Math.PI / 5) * 5, 30, 150)]; },
    pas(p, k, dx, dy) { p.C = [borne(p.C[0] - 5 * (dx || dy), 30, 150)]; }, ou: (p) => { const a = p.C[0] * Math.PI / 180; return { C: [80 + 84 * Math.cos(a), 125 - 84 * Math.sin(a)] }; },
    trace(p) {
      const C = this.ou(p).C, d = p.C[0] === 90;
      return poly([[80, 125], [192, 125], C], "f") + seg([192, 125], C, "j") + (d ? '<path class="j" d="M80 113H92V125"/>' : "") + txt(70, 140, "A") + txt(200, 140, "B") + txt(136, 143, "4 cm") + txt((80 + C[0]) / 2 - 20, (125 + C[1]) / 2 + 2, "3 cm") + txt(C[0] + (C[0] > 80 ? 12 : -12), C[1] - 9, "C");
    },
    dit(p) { const q = Math.round((25 - 24 * Math.cos(p.C[0] * Math.PI / 180)) * 10) / 10, d = p.C[0] === 90; return `<b>BC² ${d ? "= 25" : "≈ " + fr(q)} et AB² + AC² = 25</b><br>${d ? "Les résultats sont égaux : le triangle est rectangle en A." : "Les résultats sont différents : le triangle n'est pas rectangle."}`; }
  };
  // 3e : (MN) reste parallèle à (BC).
  const thales = {
    vb: "0 0 210 165", aide: "Déplace le point M.", pts: { M: [.6] },
    bouge(p, k, x, y) { p.M = [borne(Math.round((y - 20) / 12) / 10, .2, 1.1)]; },
    pas(p, k, dx, dy) { p.M = [borne(Math.round((p.M[0] + (dx || dy) / 10) * 10) / 10, .2, 1.1)]; }, ou: (p) => ({ M: [95 - 65 * p.M[0], 20 + 120 * p.M[0]] }),
    trace(p) {
      const k = p.M[0], M = this.ou(p).M, N = [95 + 85 * k, 20 + 120 * k];
      return poly([[95, 20], M, N], "f") + seg([95, 20], [23, 152]) + seg([95, 20], [188, 152]) + seg([18, 140], [195, 140], "j") + seg([M[0] - 10, M[1]], [N[0] + 10, N[1]], "j") + txt(95, 13, "A") + txt(M[0] - 15, M[1] - 6, "M") + txt(N[0] + 15, N[1] - 6, "N") + (k > .8 ? "" : txt(18, 134, "B") + txt(192, 134, "C"));
    },
    dit(p) { const k = p.M[0]; return `<b>AM ÷ AB = AN ÷ AC = MN ÷ BC = ${fr(k)}</b><br>Les droites (MN) et (BC) restent parallèles : les trois rapports restent égaux.`; }
  };
  const TOUTES = { aires: aire, angledroit: angle, thales, pythagore: carre, demitour: demi, glissement: glisse, homothetie: agrandi };

  window.figureVivante = (id, el) => {
    const m = TOUTES[id]; if (!m) return false;
    const p = structuredClone(m.pts), noms = Object.keys(p);
    el.innerHTML = `<svg class="d vive" viewBox="${m.vb}" role="group" aria-label="Figure à déplacer"><g></g>${noms.map((k) => `<g class="pt" data-k="${k}" tabindex="0" role="button" aria-label="Déplacer le point ${k} avec les flèches"><circle r="17" class="zone"/><circle r="6.5"/></g>`).join("")}</svg><figcaption><span aria-live="polite"></span><em>${m.aide}</em></figcaption>`;
    const svg = el.querySelector("svg"), fond = svg.firstElementChild, dit = el.querySelector("span");
    const maj = () => { fond.innerHTML = m.trace(p); const o = m.ou(p); svg.querySelectorAll(".pt").forEach((g) => g.setAttribute("transform", `translate(${o[g.dataset.k]})`)); dit.innerHTML = m.dit(p); };
    svg.querySelectorAll(".pt").forEach((g) => {
      const k = g.dataset.k;
      g.addEventListener("pointerdown", (ev) => { ev.preventDefault(); g.focus({ preventScroll: true }); g.setPointerCapture(ev.pointerId); });
      g.addEventListener("pointermove", (ev) => { if (!g.hasPointerCapture(ev.pointerId)) return; const q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM().inverse()); m.bouge(p, k, q.x, q.y); maj(); });
      g.addEventListener("keydown", (ev) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]; if (!d) return; ev.preventDefault(); m.pas(p, k, ...d); maj(); });
    });
    maj(); return true;
  };
}
