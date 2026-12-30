"use strict";
(() => {
  const S = window.SITE, page = document.getElementById("page"), N = Object.keys(S.niveaux);
  const NOMS = { "5e": "cinquième", "4e": "quatrième", "3e": "troisième" };
  // Texte d'une question : {2/3} devient une fraction, _x_ une lettre en italique ; pas de coupure avant « : », « ? »…
  const m = (t) => nb(e(t)).replace(/\{([^/{}]+)\/([^{}]+)\}/g, (_, a, b) => `<span class="frac" role="img" aria-label="${a} sur ${b}"><i>${a}</i><i>${b}</i></span>`).replace(/_([^_]+)_/g, "<i>$1</i>");
  const nb = (t) => t.replace(/ ([=≠≈<>]) /g, "\u00a0$1\u00a0").replace(/ ([:?!;»×÷%])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
  const e = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const sansAccent = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const dessin = (id) => `<svg class="d" viewBox="0 0 200 124" aria-hidden="true">${window.DESSINS[id] || ""}</svg>`;
  // Les avis de l'élève restent dans son navigateur : rien n'est envoyé.
  const lire = () => { try { return JSON.parse(localStorage.getItem("maths.avis")) || {}; } catch { return {}; } };
  const garder = (o) => { try { localStorage.setItem("maths.avis", JSON.stringify(o)); } catch { /* stockage refusé */ } };
  let avis = lire();


  const visibles = (n) => (S.niveaux[n] || []).filter((c) => c.etat !== "masque");
  const actuel = (n) => { const l = visibles(n); return l.find((c) => c.etat === "encours") || l[l.length - 1]; };
  const surtitre = (n, c) => (c.etat === "encours" ? `En ce moment en ${n}` : `Dernier chapitre fait en ${n}`);
  const alea = (codes) => "https://coopmaths.fr/alea/?" + codes.map((c) => "id=" + encodeURIComponent(c) + "&i=1").join("&") + "&v=eleve&es=12110011";
  const ext = 'target="_blank" rel="noopener"';
  // MémoMaths : le ou les chapitres correspondants. Un chapitre absent d'ici n'a pas de bouton.
  const MEMO = {
    "5e": { "relatifs-reperage": ["rel1"], enchainements: ["ench"], triangle: ["tri"], puissances: ["puis"], "symetrie-centrale": ["sym"], "calcul-litteral": ["lit"], aires: ["aire"] },
    "4e": { "relatifs-addition": ["rel1"], pythagore: ["pyth"], statistiques: ["stat"], "relatifs-multiplication": ["rel2"], translations: ["transl"], "fractions-addition": ["frac1"], "pythagore-reciproque": ["recip"] },
    "3e": { probabilites: ["proba"], "relatifs-fractions": ["rf"], pythagore: ["pyth"], "nombres-premiers": ["prem"], agrandissement: ["agr"], "calcul-litteral": ["lit"], thales: ["homo", "thal"] },
  };
  const NOM_MEMO = { homo: "Homothéties", thal: "Thalès" };
  const memo = (n, c) => (MEMO[n] || {})[c.id] || [];
  const lienMemo = (n, quoi, id) => `https://aclouteau.github.io/memomaths/#niveau=${n}&amp;${quoi}=${id}`;
  const boutonsMemo = (n, c) => memo(n, c).map((id, _, l) => `<a href="${lienMemo(n, "reviser", id)}" ${ext}>${l.length > 1 ? `${NOM_MEMO[id]} sur MémoMaths` : "Réviser le cours sur MémoMaths"}</a>`).join("");
  const cle = (n, c, i) => `${n}/${c.id}/${i}`;
  const chemin = (n, c, o) => `#${n}-${c.id}${o ? "-" + o : ""}`;
  const marque = () => `<a class="site" href="#">${nb(e(S.titre))}</a>`;
  const vraiSite = /github\.io$|^localhost$/.test(location.hostname) && !/brouillon/.test(location.search);
  // Exercices maison : leur correction n'est montrée aux élèves que lorsque le chapitre est « clos ». Avant, ses fichiers ne sont pas mis en ligne.
  const cache = (c, i) => !c.clos && c.corrections.types[i - 1] === "h";
  const enAttente = (c) => !!c.corrections && !c.clos && c.corrections.types.includes("h");
  const brouillon = () => vraiSite ? "" : `<p class="brouillon"><b>Ton brouillon</b> Toi seul vois cette page. Les élèves auront la leur, sans ce cadre.</p>`;

  // Une interrogation peut porter sur plusieurs chapitres : elle est rangée par classe et citée dans chaque chapitre concerné.
  const interros = (n) => (S.interros && S.interros[n]) || [];
  const interrosDe = (n, c) => interros(n).filter((x) => !x.blanc && x.chapitres.includes(c.id));
  const lienInterro = (n, x) => `#${n}-interro-${x.id}`;

  // Les documents d'un chapitre, toujours dans le même ordre.
  const ONGLETS = [["lecon", "Leçon"], ["exercices", "Exercices"], ["corrige", "Corrigé"], ["entrainer", "S'entraîner"]];
  const onglets = (c) => ONGLETS.filter(([k]) => k === "entrainer" || c[k]);
  // Une seule interrogation : le bouton l'ouvre. Plusieurs : il ouvre leur liste.
  const caseI = (n, c, actif) => { const l = interrosDe(n, c); return !l.length ? "" : l.length === 1 ? `<a href="${lienInterro(n, l[0])}">Interrogation</a>` : `<a href="${chemin(n, c, "interrogations")}" ${actif === "interrogations" ? 'aria-current="page"' : ""}>Interrogations</a>`; };
  const tableI = (n, l) => `<ul class="tab it">${l.map((x) => `<li><h3><a href="${lienInterro(n, x)}">${nb(e(x.titre))}</a><small>${e(x.quand)}</small></h3><div class="cases">${casesI(n, x)}</div></li>`).join("")}</ul>`;
  const boutons = (n, c, actif) => `<div class="bt">${onglets(c).map(([k, t]) => `<a href="${chemin(n, c, k)}" ${k === actif ? 'aria-current="page"' : ""}>${t}</a>`).join("")}${caseI(n, c, actif)}</div>`;
  // Cinq cases toujours dans le même ordre, grises quand il n'y a rien : même place dans l'encadré et dans le tableau.
  const cases = (n, c, actif) => ONGLETS.map(([k, t]) => (k === "entrainer" || c[k] ? `<a href="${chemin(n, c, k)}" ${k === actif ? 'aria-current="page"' : ""}>${t}</a>` : `<span aria-label="${t} : pas encore en ligne">${t}</span>`)).join("")
    + (caseI(n, c, actif) || '<span aria-label="Interrogation : pas en ligne">Interrogation</span>');
  const casesI = (n, x, k) => `<a href="${lienInterro(n, x)}" ${k === "sujet" ? 'aria-current="page"' : ""}>Sujets</a>` + (x.corrige ? `<a href="${lienInterro(n, x)}-corrige" ${k === "corrige" ? 'aria-current="page"' : ""}>Corrigé</a>` : "<span>Corrigé</span>");
  const classes = (n) => N.map((k) => `<a href="#${k}" class="${"k" + k[0]}" ${k === n ? 'aria-current="true"' : ""}>${k}</a>`).join("");
  // Même haut de page partout : nom du site, classes, puis l'encadré du chapitre.
  const haut = (n) => `${brouillon()}<nav class="clair" aria-label="Classes"><a class="site" href="#">${nb(e(S.titre))}</a><span class="cl">${classes(n)}</span></nav>`;
  const encadre = (petit, titre, fig, bt) => `<header class="une"><i>${fig ? dessin(fig) : ""}</i><div><p>${petit}</p><h1>${titre}</h1></div>${bt}</header>`;

  function liensObjectif(n, c, o) {
    return `<div class="liens">${c.lecon ? `<a href="${chemin(n, c, "lecon-" + +o.page)}">Leçon, partie ${e(o.partie)}</a>` : ""}
      ${o.ex && c.exercices ? `<a href="${chemin(n, c, "exercices")}">${/^\d+$/.test(o.ex) ? "Exercice" : "Exercices"} ${e(o.ex)}</a>` : ""}</div>`;
  }
  const ETAT = { s: "Réussi", r: "À revoir" };
  const contenuLigne = ({ n, c, o, i, titre }) => {
    const v = avis[cle(n, c, i)];
    return `<div class="txt"><h3>${nb(e(o.texte))}</h3>${titre ? `<a class="de" href="${chemin(n, c, "entrainer")}">${nb(e(c.titre))}</a>` : ""}${liensObjectif(n, c, o)}</div>
      <div class="cote">${v ? `<span class="etat ${v}">${ETAT[v]}</span>` : ""}<button class="test" data-test="${e(cle(n, c, i))}">${v ? "Refaire le test" : "Me tester"}</button>${o.alea.length ? `<a class="alea" href="${e(alea(o.alea))}" ${ext}>MathALÉA</a>` : "<span></span>"}</div>`;
  };
  const lignes = (l) => `<ul class="obj">${l.map((x) => `<li id="o-${x.c.id}-${x.i + 1}">${contenuLigne(x)}</li>`).join("")}</ul>`;
  const aRevoir = (n) => visibles(n).flatMap((c) => c.objectifs.map((o, i) => ({ n, c, o, i, titre: true }))).filter((x) => avis[cle(n, x.c, x.i)] === "r");
  const trouver = (k) => { const [n, id, i] = k.split("/"), c = S.niveaux[n].find((x) => x.id === id); return { n, c, i: +i, o: c.objectifs[i] }; };

  // Le test : une question à la fois. Une mauvaise réponse dit quelle erreur a été commise.
  const melange = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  function questionner(zone, liste, fin) {
    const bilan = [];
    const poser = (r) => {
      const { q, de } = liste[r], [enonce, bonne, pourquoi, ...fausses] = q;
      const choix = melange([[bonne], ...fausses]);
      zone.innerHTML = `<div class="q"><p class="rang">Question ${r + 1} sur ${liste.length}${de ? `, ${nb(e(de))}` : ""}</p><p class="enonce" tabindex="-1">${m(enonce)}</p>
        <div class="choix">${choix.map(([t], i) => `<button data-i="${i}"><b>${"abc"[i]}.</b><span>${m(t)}</span></button>`).join("")}</div><div class="retour" aria-live="polite"></div></div>`;
      zone.querySelector(".enonce").focus({ preventScroll: r === 0 });
      zone.querySelector(".choix").addEventListener("click", (ev) => {
        const b = ev.target.closest("button"); if (!b || b.disabled) return;
        const [t, erreur] = choix[b.dataset.i], ok = t === bonne; bilan.push(ok);
        zone.querySelectorAll(".choix button").forEach((x) => { x.disabled = true; if (choix[x.dataset.i][0] === bonne) x.classList.add("ok"); });
        if (!ok) b.classList.add("non");
        zone.querySelector(".retour").innerHTML = `<p><b class="${ok ? "vrai" : "faux"}">${ok ? "Juste." : "Faux."}</b> ${ok ? "" : m(erreur)}</p><p>${ok ? "" : `La bonne réponse est <b>${m(bonne)}</b>. `}${m(pourquoi)}</p><button class="suivant">${r + 1 < liste.length ? "Question suivante" : "Voir le résultat"}</button>`;
        const s = zone.querySelector(".suivant"); s.focus({ preventScroll: true }); s.scrollIntoView({ block: "nearest", behavior: "smooth" });
        s.addEventListener("click", () => (r + 1 < liste.length ? poser(r + 1) : fin(bilan)));
      });
    };
    poser(0);
  }
  function tester(li, k) {
    const x = trouver(k), { n, c, o, i } = x; x.titre = !!li.querySelector(".de");
    document.querySelectorAll(".essai").forEach((z) => z.remove());
    const zone = document.createElement("div"); zone.className = "essai"; li.append(zone);
    questionner(zone, melange(window.QUESTIONS[n + "/" + c.id][i]).map((q) => ({ q })), (bilan) => {
      const ok = bilan.every(Boolean); avis[k] = ok ? "s" : "r"; garder(avis);
      zone.innerHTML = `<div class="fin" tabindex="-1"><h4>${ok ? "Les deux réponses sont justes" : "À revoir"}</h4>
        <p>${ok ? "Refais ce test dans quelques jours."
          : `Relis la leçon, puis recommence le test, demain si tu peux.`}</p>${ok ? "" : liensObjectif(n, c, o)}<button class="fermer">Fermer</button></div>`;
      zone.querySelector("[tabindex]").focus({ preventScroll: true });
      const neuf = document.createElement("div"); neuf.innerHTML = contenuLigne(x);
      li.querySelector(".txt").replaceWith(neuf.querySelector(".txt")); li.querySelector(".cote").replaceWith(neuf.querySelector(".cote"));
      zone.querySelector(".fermer").addEventListener("click", () => { zone.remove(); li.querySelector(".test").focus(); if (page.onferme) page.onferme(); });
      if (page.onmaj) page.onmaj();
    });
    zone.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }


  const pied = (n) => `<footer><p>Tes résultats restent sur cet appareil. Personne d'autre ne les voit.</p><button id="effacer">Effacer mes résultats</button></footer>`;

  function accueil() {
    document.title = S.titre;
    page.innerHTML = `${vraiSite ? "" : `<div class="w">${brouillon()}</div>`}<main class="acc w"><h1>${e(S.titre)}</h1><p class="sous">${e(S.sous)}</p>
      ${N.map((n) => { const c = actuel(n); return `<section class="ligne k${n[0]}"><a class="cote-g" href="#${n}"><b>${n}</b><span>Tous les chapitres</span></a><div class="mil"><small>${surtitre(n, c)}</small><h2><a href="${chemin(n, c)}">${nb(e(c.titre))}</a></h2>${boutons(n, c)}</div><a class="fig" href="${chemin(n, c)}" tabindex="-1" aria-hidden="true">${dessin(c.dessin)}</a></section>`; }).join("")}</main>`;
  }

  // Une date « prevue » (AAAA-MM-JJ) dans un chapitre annonce l'interrogation, jusqu'au jour même.
  const jour = (d) => new Date(d + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const annonce = (n) => visibles(n).filter((c) => c.prevue && new Date(c.prevue + "T23:59") >= new Date()).map((c) => `<p class="mot">Interrogation le ${jour(c.prevue)} : <a href="${chemin(n, c, "entrainer")}">${nb(e(c.titre))}</a></p>`).join("");

  // Recherche d'une notion : seulement dans la classe affichée. Une faute de frappe est acceptée.
  const mots = (t) => sansAccent(t).replace(/œ/g, "oe").split(/[^a-z0-9]+/).filter((x) => x.length > 1 && !/^(de|des|du|la|le|les|un|une|et|en|au|aux|ou|est|que|qu|par|avec|sur|dans)$/.test(x));
  const ecart = (a, b) => { let l = [...b].map((_, i) => i + 1); l.unshift(0); for (let i = 1; i <= a.length; i++) { const k = [i]; for (let j = 1; j <= b.length; j++) k[j] = Math.min(l[j] + 1, k[j - 1] + 1, l[j - 1] + (a[i - 1] !== b[j - 1])); l = k; } return Math.min(...l.slice(Math.max(0, a.length - 1))); };
  const NOTIONS = N.flatMap((n) => visibles(n).slice().reverse().flatMap((c) => (window.NOTIONS[`${n}/${c.id}`] || []).map(([t, i, autres, p]) => ({ n, c, t, i, p, o: c.objectifs[i - 1], A: mots(t), B: mots(`${autres} ${c.titre}`) }))));
  function chercher(n, texte) {
    const Q = mots(texte); if (!Q.length) return null;
    const racine = (q) => (q.length > 4 ? q.replace(/(s|x)$/, "") : q);
    const note = (q, l, flou) => (l.some((x) => (flou ? q.length > 4 && x[0] === q[0] && ecart(q, x) <= (q.length > 7 ? 2 : 1) : x.startsWith(racine(q)))));
    for (const flou of [false, true]) {
      const l = NOTIONS.filter((x) => x.n === n).map((x) => ({ x, s: Q.reduce((s, q) => s + (note(q, x.A, flou) ? 10 : note(q, x.B, flou) ? 1 : -1000), 0) })).filter((y) => y.s > 0);
      // Le mot est dans le nom d'une notion : les simples rapprochements ne sont plus utiles.
      const forts = l.filter((y) => y.s >= 10), g = (forts.length ? forts : l).sort((a, b) => b.s - a.s).map((y) => y.x);
      if (g.length) return g;
    }
    return [];
  }
  const memoire = {};
  const resultat = (x) => `<li class="k${x.n[0]}"><a href="${x.c.lecon ? chemin(x.n, x.c, "lecon-" + (x.p || x.o.page)) : chemin(x.n, x.c, "entrainer-" + x.i)}"><b>${nb(e(x.t))}</b><span>${nb(e(x.c.titre))}, ${x.c.lecon ? `leçon, page ${x.p || x.o.page}` : "s'entraîner"}</span></a></li>`;
  function brancher(n) {
    const f = document.getElementById("cherche"), z = document.getElementById("trouve");
    const maj = () => {
      memoire[n] = f.value; const l = chercher(n, f.value); if (!l) { z.innerHTML = ""; return; }
      z.innerHTML = l.length ? `<ul>${l.slice(0, 8).map(resultat).join("")}</ul>` : `<p>Rien pour ce mot en ${n}. Vérifie l'orthographe ou essaie un autre mot.</p>`;
    };
    f.value = memoire[n] || ""; f.addEventListener("input", maj); maj();
    f.form.addEventListener("submit", (ev) => { ev.preventDefault(); const a = z.querySelector("a"); if (a) a.focus(); });
  }

  // Problème de la semaine. Sur le site des élèves, le fichier ne contient que ce qui est déjà donné ; le brouillon montre tout, avec les dates.
  const problemes = (n) => (window.PROBLEMES || {})[n] || [];
  const aujourdhui = () => new Date().toLocaleDateString("sv-SE");
  const rangP = (n) => { const l = problemes(n); return Math.max(0, vraiSite ? l.length - 1 : l.filter((x) => x.le <= aujourdhui()).length - 1); };
  const lienP = (n, i) => `#${n}-probleme-${i + 1}`;
  const jourP = (d) => new Date(d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" }).replace(/^1 /, "1er ");
  const ligneP = (n) => { const l = problemes(n), i = rangP(n); return l.length ? `<a class="prob" href="${lienP(n, i)}"><span>Problème de la semaine</span><b>${nb(e(l[i].titre))}</b></a>` : ""; };
  const casesP = (n, i, k) => { const x = problemes(n)[i]; return `<a href="${lienP(n, i)}" ${k === "enonce" ? 'aria-current="page"' : ""}>Énoncé</a>${k ? `<a href="${lienP(n, i)}-aide" ${k === "aide" ? 'aria-current="page"' : ""}>Coup de pouce</a>` : ""}` + (x.reponse ? `<a href="${lienP(n, i)}-reponse" ${k === "reponse" ? 'aria-current="page"' : ""}>Réponse</a>` : '<span aria-label="Réponse : pas encore en ligne">Réponse</span>'); };
  function probleme(n, i, k) {
    const l = problemes(n), x = l[i], futur = (d) => !vraiSite && d > aujourdhui(); if (k === "reponse" && !x.reponse) k = "enonce";
    document.title = `${x.titre} : problème de la semaine, ${n}`;
    const autres = l.map((y, j) => [y, j]).filter(([, j]) => j !== i).reverse();
    page.innerHTML = `<div class="w">${haut(n)}${encadre(i === rangP(n) ? `Problème de la semaine en ${n}` : `Problème du ${jourP(x.le)}`, nb(e(x.titre)), "probleme", `<div class="cases troisc">${casesP(n, i, k)}</div>`)}<main class="corps pb">
      <h2>Énoncé</h2><div class="en">${x.enonce}</div>${k === "aide" ? `<h2 id="suite">Coup de pouce</h2><div class="en">${x.indice}</div>` : k === "reponse" ? `<h2 id="suite">Réponse</h2><div class="en">${x.reponse}</div>` : x.reponse ? "" : `<p class="note">La réponse sera ici après la correction en classe.</p>`}
      ${futur(x.corrige) ? `<p class="note">Pour toi : les élèves verront l'énoncé le ${jourP(x.le)}, la réponse le ${jourP(x.corrige)}.</p>` : ""}
      ${autres.length ? `<section><h2>Les autres problèmes de ${n}</h2><ul class="tab it">${autres.map(([y, j]) => `<li><h3><a href="${lienP(n, j)}">${nb(e(y.titre))}</a><small>${futur(y.le) ? "Prévu" : "Donné"} le ${jourP(y.le)}</small></h3><div class="cases">${casesP(n, j)}</div></li>`).join("")}</ul></section>` : ""}
      <p class="fil"><a href="#${n}">← Retour à la page de ${n}</a></p></main></div>`;
    const z = document.getElementById("suite"); if (z) { const r = z.nextElementSibling.getBoundingClientRect(); if (r.bottom > innerHeight) { z.scrollIntoView({ block: r.height > innerHeight * 0.6 ? "start" : "center" }); return true; } }
  }

  function classe(n) {
    document.title = `${n} : ${S.titre}`;
    const l = visibles(n), une = actuel(n), mot = (S.message || {})[n], I = interros(n);
    page.innerHTML = `<div class="w">${haut(n)}${encadre(surtitre(n, une), nb(e(une.titre)), une.dessin, `<div class="cases">${cases(n, une)}</div>`)}${ligneP(n)}
      <form class="cherche" role="search"><label for="cherche">Chercher une notion</label><input id="cherche" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="${{ "5e": "médiatrice", "4e": "hypoténuse", "3e": "PGCD" }[n] || ""}"><div id="trouve" aria-live="polite"></div></form>
      <main>${mot ? `<p class="mot">${e(mot)}</p>` : ""}${annonce(n)}<div id="revoir"></div>
        <section><h2>Les chapitres précédents</h2><ul class="tab">${l.slice().reverse().filter((c) => c !== une).map((c) => `<li><i>${dessin(c.dessin)}</i><h3><a href="${chemin(n, c)}">${nb(e(c.titre))}</a></h3><div class="cases">${cases(n, c)}</div></li>`).join("")}</ul></section>
        ${I.length ? `<section><h2>Les interrogations</h2>${tableI(n, I.filter((x) => !x.blanc))}</section>` : ""}${I.some((x) => x.blanc) ? `<section><h2>Contrôles communs et devoirs blancs</h2>${tableI(n, I.filter((x) => x.blanc))}</section>` : ""}
        <section class="cinq"><div><h2>Cinq questions pour réviser</h2><p>Elles sont prises dans tous les chapitres de l'année et changent à chaque fois.</p></div><a class="bouton" href="#${n}-melange">Commencer</a></section>
        ${memo(n, une).length ? `<section class="cinq"><div><h2>Retenir le cours avec MémoMaths</h2><p>Des cartes sur les définitions, les propriétés et les formules des chapitres déjà vus.</p></div><a class="bouton" href="${lienMemo(n, "jusqua", memo(n, une).slice(-1)[0])}" ${ext}>Ouvrir MémoMaths</a></section>` : ""}</main>${pied(n)}</div>`;
    const maj = () => { const r = aRevoir(n); document.getElementById("revoir").innerHTML = r.length ? `<section><h2>À revoir</h2>${lignes(r)}</section>` : ""; };
    maj(); page.onferme = maj; brancher(n);
  }

  // Un document : ses pages en images, un toucher agrandit. Le PDF sert à imprimer.
  const feuilles = (nom, tailles, quoi) => tailles.map(([w, h], i) => `<button class="feuille" id="p${i + 1}" aria-label="Agrandir la page ${i + 1}"><img src="pages/${nom}-${i + 1}.webp" width="${w}" height="${h}" ${i ? 'loading="lazy"' : ""} alt="${e(quoi)}, page ${i + 1}"></button>`).join("")
    + (vraiSite ? `<p class="pdf"><a href="pdf/${nom}.pdf" ${ext}>PDF à imprimer</a></p>` : "");

  const retour = (n) => `<p class="fil"><a href="#${n}">← Tous les chapitres de ${n}</a></p>`;
  function chapitre(n, c, onglet, p) {
    const dispo = [...onglets(c), ...(interrosDe(n, c).length ? [["interrogations"]] : [])]; if (!dispo.some(([k]) => k === onglet)) onglet = dispo[0][0];
    const T = { ...Object.fromEntries(ONGLETS), interrogations: "Interrogations" }, b = `${n}-${c.id}`;
    document.title = `${c.titre}, ${T[onglet].toLowerCase()} : ${n}`;
    const codes = [...new Set(c.objectifs.flatMap((o) => o.alea))];
    const plus = [...c.brevets.map((x) => `<li><a href="https://coopmaths.fr/alea/?uuid=${encodeURIComponent(x.uuid)}&amp;i=1" ${ext}>${e(x.titre)}</a></li>`)].join("");
    const corps = onglet === "interrogations" ? `<h2>Les interrogations sur ce chapitre</h2>${tableI(n, interrosDe(n, c))}` : onglet === "entrainer" ? `<h2>Ce que je vais savoir faire</h2><p class="note">Choisis ce que tu veux travailler. « Me tester » pose deux questions rapides. « MathALÉA » propose des exercices corrigés, avec de nouveaux nombres à chaque fois.${memo(n, c).length ? " « MémoMaths » aide à retenir le cours, avec 10 cartes." : ""}</p>${codes.length > 1 || memo(n, c).length ? `<div class="bt par">${codes.length > 1 ? `<a href="${e(alea(codes))}" ${ext}>Tout le chapitre sur MathALÉA</a>` : ""}${boutonsMemo(n, c)}</div>` : ""}${lignes(c.objectifs.map((o, i) => ({ n, c, o, i })))}${plus ? `<h2>Comme au brevet</h2><ul class="suite">${plus}</ul>` : ""}<div id="bouge"></div>`
      : onglet === "corrige" && enAttente(c) ? `<p class="par">La correction des exercices maison se fait en classe. Elle sera ici à la fin du chapitre.</p>${c.corrections.groupes.map(([t, x, y]) => `<h2>${nb(e(t))}</h2><div class="cols">${corriges(n, c, x, y)}</div>${brevets(c, x, y).length ? `<p class="note">Exercices de brevet (${brevets(c, x, y).join(", ")}) : la correction est sur MathALÉA, avec le QR code de ta feuille.</p>` : ""}`).join("")}`
      : (onglet === "corrige" && c.corrections ? `<p class="par">Pour te corriger plus vite : <a href="#${n}-corrections-${c.id}">les corrections, compétence par compétence</a></p>` : "") + feuilles(`${b}-${onglet}`, c[onglet], `${T[onglet]} : ${c.titre}`);
    page.innerHTML = `<div class="w">${haut(n)}${encadre(c === actuel(n) ? surtitre(n, c) : `Chapitre de ${n}`, nb(e(c.titre)), c.dessin, `<div class="cases">${cases(n, c, onglet)}</div>`)}<main class="corps">${corps}${retour(n)}</main></div>`;
    const z = document.getElementById("bouge");
    if (z && window.figureVivante) { z.innerHTML = '<h2>Une figure à déplacer</h2><figure id="vive"></figure>'; if (!window.figureVivante(c.dessin, document.getElementById("vive"))) z.remove(); }
    if (p && onglet === "entrainer") { const f = document.getElementById(`o-${c.id}-${p}`); if (f) { f.classList.add("vise"); f.scrollIntoView({ block: "center" }); return true; } }
    if (p > 1) { const f = document.getElementById("p" + p); if (f) { const x = document.getElementById("p1").firstChild, go = () => f.scrollIntoView(); go(); if (!x.complete) x.addEventListener("load", go); return true; } }
  }
  function interrogation(n, x, corrige) {
    document.title = `${x.blanc ? "" : "Interrogation : "}${x.titre}`;
    const ch = x.chapitres.map((id) => visibles(n).find((c) => c.id === id)).filter(Boolean), k = corrige && x.corrige ? "corrige" : "sujet";
    page.innerHTML = `<div class="w">${haut(n)}${encadre(`${x.commun ? "Épreuve commune" : x.blanc ? "Devoir blanc" : "Interrogation"}, ${e(x.quand.toLowerCase())}`, nb(e(x.titre)), ch[0] && ch[0].dessin, `<div class="cases deuxc">${casesI(n, x, k)}</div>`)}<main class="corps"><p class="par">Pour la préparer : ${ch.map((c) => `<a href="${chemin(n, c)}">${nb(e(c.titre))}</a>`).join(", ")}</p>
      ${feuilles(x.fichier + (k === "corrige" ? "-corrige" : ""), x[k], (k === "corrige" ? "Corrigé : " : "Sujets : ") + x.titre)}${retour(n)}</main></div>`;
  }

  // Corrections : toutes celles d'une compétence, sur deux colonnes, pour se corriger à plusieurs.
  // Ouverte par « #corrections » (tablettes de la classe), la page revient seule au choix de la classe.
  let tablette = false, repos; try { tablette = sessionStorage.tablette === "1"; } catch { /* sans mémoire */ }
  const veille = () => { clearTimeout(repos); if (tablette) repos = setTimeout(() => { location.hash = "corrections"; }, 180000); };
  ["pointerdown", "keydown", "scroll"].forEach((t) => window.addEventListener(t, veille, { passive: true }));
  function choixClasse() {
    tablette = true; try { sessionStorage.tablette = "1"; } catch { /* sans mémoire */ } document.title = "Corrections";
    page.innerHTML = `<main class="acc w"><h1>Corrections</h1><p class="sous">Choisis ta classe.</p>${N.map((n) => `<a class="bande k${n[0]}" href="#${n}-corrections"><b>${n}</b><span><strong>${nb(e(actuel(n).titre))}</strong></span>${dessin(actuel(n).dessin)}</a>`).join("")}</main>`;
  }
  const image = (n, c, [i, t, w, h]) => `<img id="ex${i}" src="corrections/${n}-${c.id}-${i}.png" width="${w}" height="${h}" alt="Correction de l'exercice ${i} : ${e(t)}">`;
  const corriges = (n, c, a, b) => c.corrections.liste.filter(([i]) => i >= a && i <= b).map((x) => (cache(c, x[0]) ? `<p class="attente" id="ex${x[0]}"><b>Exercice ${x[0]}, maison</b>Correction en classe</p>` : image(n, c, x))).join("");
  const avecCorrections = (n) => visibles(n).filter((c) => c.corrections).reverse();
  const brevets = (c, a, b) => [...c.corrections.types].flatMap((t, i) => (t === "b" && i + 1 >= a && i < b ? [i + 1] : []));
  function corrections(n, id, g = 0) {
    const l = avecCorrections(n), c = l.find((x) => x.id === id) || l[0]; if (!c) { classe(n); return; }
    const k = c.corrections, G = k.groupes; g = Math.min(+g || 0, G.length - 1);
    document.title = `Corrections : ${c.titre}`;
    const [, a, b] = G[g], L = k.liste.filter(([i]) => i >= a && i <= b), B = brevets(c, a, b);
    page.innerHTML = `<div class="corr"><header class="tete"><div class="w2"><p class="lg">${tablette ? `<a class="ret" href="#corrections">← Changer de classe</a>` : `<a class="ret" href="${chemin(n, c, "corrige")}">← Retour au chapitre</a>`}<span>${l.filter((x) => x !== c).map((x) => `<a href="#${n}-corrections-${x.id}">${nb(e(x.titre))}</a>`).join("")}</span></p><h1><small>Corrections, ${n}</small>${nb(e(c.titre))}</h1>
        <nav aria-label="Compétences">${G.map(([t], i) => `<a href="#${n}-corrections-${c.id}-${i + 1}" ${i === g ? 'aria-current="page"' : ""}>${nb(e(t))}</a>`).join("")}</nav></div></header>
      ${L.length > 5 ? `<nav class="num" aria-label="Exercices">${L.map(([i]) => `<button data-va="${i}">${i}</button>`).join("")}</nav>` : ""}<main class="cols">${corriges(n, c, a, b)}</main>${B.length ? `<p class="note w2">Exercice${B.length > 1 ? "s" : ""} de brevet (${B.join(", ")}) : la correction est sur MathALÉA, avec le QR code de ta feuille.</p>` : ""}</div>`;
  }
  // Correction de l'exercice maison, à projeter : « #5e-maison », puis les numéros choisis restent dans l'adresse (« #5e-maison-aires-7.8 »).
  function maison(n, reste) {
    const l = avecCorrections(n), [, id, num] = reste.match(/^(.*?)-?([\d.]*)$/), c = l.find((x) => x.id === id) || l[0]; if (!c) { classe(n); return; }
    const pris = num.split(".").filter(Boolean).map(Number), k = c.corrections, L = k.liste.filter(([i]) => pris.includes(i) && !(vraiSite && cache(c, i)));
    document.title = `Correction maison : ${c.titre}`;
    const secret = (i) => vraiSite && cache(c, i), vers = (i) => `#${n}-maison-${c.id}-${(pris.includes(i) ? pris.filter((x) => x !== i) : [...pris, i].sort((x, y) => x - y)).join(".")}`;
    page.innerHTML = `<div class="corr maison"><header class="tete"><div class="w2"><p class="lg"><a class="ret" href="${chemin(n, c, "corrige")}">← Retour au chapitre</a><span>${l.filter((x) => x !== c).map((x) => `<a href="#${n}-maison-${x.id}-">${nb(e(x.titre))}</a>`).join("")}</span></p><h1><small>Correction maison, ${n}</small>${nb(e(c.titre))}</h1></div></header>
      <nav class="num" aria-label="Exercices">${k.liste.filter(([i]) => !secret(i)).map(([i]) => `<a href="${vers(i)}" class="${k.types[i - 1] === "h" ? "ms" : ""}" ${pris.includes(i) ? 'aria-current="true"' : ""}>${i}</a>`).join("")}</nav>
      <main class="grand">${L.length ? L.map((x) => image(n, c, x)).join("") : `<p class="note">Choisis un ou plusieurs exercices. Les exercices maison ont un contour épais.</p>`}</main></div>`;
  }

  // Cinq questions prises dans des chapitres différents : d'abord ce qui est à revoir, puis au hasard.
  function melangeur(n) {
    document.title = `Cinq questions : ${n}`;
    page.innerHTML = `<div class="w">${haut(n)}<main><div class="seance" id="seance"></div></main></div>`;
    const tout = melange(visibles(n).flatMap((c) => c.objectifs.map((o, i) => ({ n, c, o, i })))).sort((a, b) => (avis[cle(n, b.c, b.i)] === "r") - (avis[cle(n, a.c, a.i)] === "r"));
    const pris = []; for (const x of tout) if (pris.length < 5 && !pris.some((y) => y.c === x.c)) pris.push(x);
    const zone = document.getElementById("seance"), l = melange(pris);
    questionner(zone, l.map((x) => ({ q: melange(window.QUESTIONS[n + "/" + x.c.id][x.i])[0], de: x.c.titre })), (bilan) => {
      const ratees = l.filter((_, r) => !bilan[r]); ratees.forEach((x) => { avis[cle(n, x.c, x.i)] = "r"; }); garder(avis);
      const j = l.length - ratees.length;
      zone.innerHTML = `<div class="total" tabindex="-1"><h1>${j} juste${j > 1 ? "s" : ""} sur ${l.length}</h1>
        <p>${ratees.length ? "Voici ce que tu peux reprendre. Ces lignes t'attendent aussi dans « À revoir », sur la page de ta classe." : "Tu t'en souviens bien. Reviens la semaine prochaine : les questions changent."}</p>
        ${ratees.length ? `<ul>${ratees.map((x) => `<li><a href="${chemin(n, x.c, "entrainer")}">${nb(e(x.c.titre))}</a><br>${nb(e(x.o.texte))}</li>`).join("")}</ul>` : ""}
        <div class="bt"><button id="encore">Cinq autres questions</button><a href="#${n}">Retour à la ${NOMS[n]}</a></div></div>`;
      document.getElementById("encore").addEventListener("click", () => { route(); });
      zone.firstElementChild.focus(); window.scrollTo(0, 0);
    });
  }

  page.addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    if (b.id === "effacer") { avis = {}; garder(avis); route(); return; }
    if (b.dataset.va) { document.getElementById("ex" + b.dataset.va).scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    if (b.classList.contains("feuille")) { b.classList.toggle("loupe"); return; }
    if (b.dataset.test) tester(b.closest("li"), b.dataset.test);
  });
  function route() {
    page.onmaj = page.onferme = null;
    const [, n, r] = decodeURIComponent(location.hash.slice(1)).match(/^([^-]*)-?(.*)$/) || [];
    document.body.className = S.niveaux[n] ? "k" + n[0] : "";
    veille();
    let garde;
    if (n === "corrections") choixClasse();
    else if (!S.niveaux[n]) accueil();
    else if (/^corrections/.test(r)) { const [, id, g] = r.slice(12).match(/^(.*?)(?:-(\d+))?$/); corrections(n, id, (g || 1) - 1); }
    else if (/^maison/.test(r)) maison(n, r.slice(7));
    else if (r === "melange") melangeur(n);
    else if (/^probleme(-\d+(-aide|-reponse)?)?$/.test(r) && problemes(n).length) { const [, i, k] = r.split("-"); garde = probleme(n, problemes(n)[i - 1] ? i - 1 : rangP(n), k || "enonce"); }
    else if (/^interro-/.test(r)) { const x = interros(n).find((y) => r === "interro-" + y.id || r === `interro-${y.id}-corrige`); x ? interrogation(n, x, r.endsWith("-corrige")) : classe(n); }
    else {
      const [, id, o, p] = r.match(/^(.*?)(?:-(lecon|exercices|corrige|entrainer|interrogations)(?:-(\d+))?)?$/), c = visibles(n).find((x) => x.id === id);
      if (c) garde = chapitre(n, c, o, +p); else classe(n);
    }
    if (!garde) window.scrollTo(0, 0);
  }
  // Sur le vrai site, les pages déjà ouvertes restent lisibles si le Wi-Fi de la classe coupe.
  if ("serviceWorker" in navigator && location.hostname.endsWith("github.io")) navigator.serviceWorker.register("hors-ligne.js").catch(() => {});
  window.addEventListener("hashchange", route);
  route();
})();
