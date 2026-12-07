// Effets des thèmes Palesang, God of War III et Slime Rancher (au même niveau que le thème Échecs Premium)
// Pour chaque thème :
//  - particules sur toute la page (cendres de sang, braises, bulles), traînée derrière la souris, explosion au clic
//  - un éclair de lumière quand on choisit le thème, un curseur spécial (dans style.css), des citations dans l'en-tête
//  - un compteur (Échos de sang, Orbes rouges, Newbucks) en bas à droite, un bouton pour couper les sons
//  - un mini-jeu (bouton en bas à droite) :
//      Palesang       : la chasse, frapper au bon moment pour une attaque viscérale
//      God of War III : le combat contre les dieux, appuyer sur le bon bouton à temps
//      Slime Rancher  : le ranch, donner à chaque slime la nourriture qu'il aime
//  - une boutique dans chaque mini-jeu : on dépense ses Échos, Orbes ou Newbucks pour des améliorations
//  - un événement quand on arrive tout en bas de la page
// Et des citations dans l'en-tête pour tous les autres thèmes secrets (Bloodborne, Astro, God of War, Échecs, Halloween, Noël).
(function () {
  var html = document.documentElement;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var FX = ["lunesang", "gow3", "slime", "astrobot", "ds3"];
  function theme() { return html.dataset.theme || "auto"; }
  function isFx() { return FX.indexOf(theme()) > -1; }
  function L(o) { return typeof o === "string" ? o : (o[html.lang] || o.fr); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function el(tag, cls, inner) { var e = document.createElement(tag); if (cls) e.className = cls; if (inner != null) e.innerHTML = inner; return e; }

  // =====================================================================
  // Sons (fabriqués par le navigateur ; même réglage 🔊 / 🔇 que le thème Premium)
  // =====================================================================
  var audio = null;
  function muted() { try { return localStorage.getItem("premium-mute") === "1"; } catch (e) { return false; } }
  function ac() {
    if (muted()) return null;
    if (!audio) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; audio = new A(); }
    if (audio.state === "suspended") audio.resume();
    return audio;
  }
  function tone(f, f2, dur, vol, type, delay) {
    var c = ac(); if (!c) return;
    var t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, vol, freq, type, delay) {
    var c = ac(); if (!c) return;
    var t = c.currentTime + (delay || 0), len = Math.floor(c.sampleRate * dur);
    var b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    n.buffer = b; f.type = type || "lowpass"; f.frequency.value = freq || 800; g.gain.value = vol;
    n.connect(f).connect(g).connect(c.destination); n.start(t);
  }
  var SND = {
    lunesang: {
      hit: function () { noise(.15, .5, 2500, "bandpass"); tone(180, 60, .25, .3, "sawtooth"); },
      miss: function () { tone(120, 50, .45, .3, "square"); },
      win: function () { [220, 277, 330, 440].forEach(function (f, i) { tone(f, 0, 1.8, .12, "sine", i * .15); }); },
      coin: function () { tone(880, 440, .3, .08, "sine"); }
    },
    gow3: {
      hit: function () { noise(.12, .6, 3000, "highpass"); tone(220, 80, .2, .25, "sawtooth"); },
      miss: function () { noise(.45, .7, 150); },
      win: function () { [196, 247, 294, 392].forEach(function (f, i) { tone(f, 0, 1.6, .14, "triangle", i * .14); }); },
      coin: function () { tone(1200, 1800, .06, .05, "triangle"); }
    },
    slime: {
      hit: function () { tone(300, 800, .14, .25); },
      miss: function () { tone(300, 120, .25, .2, "triangle"); },
      win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0, .4, .15, "sine", i * .1); }); },
      coin: function () { tone(1046, 1568, .1, .1, "square"); }
    }
  };
  SND.astrobot = {
    hit: function () { tone(660, 1320, .1, .18, "square"); },
    miss: function () { tone(220, 90, .3, .2, "sawtooth"); },
    win: function () { [523, 784, 1046, 1568].forEach(function (f, i) { tone(f, 0, .3, .12, "square", i * .09); }); },
    coin: function () { tone(1568, 2093, .08, .07, "square"); }
  };
  // Dark Souls III : métal, roulade et cloche lointaine
  SND.ds3 = {
    hit: function () { noise(.1, .55, 3500, "highpass"); tone(520, 260, .25, .18, "triangle"); },
    miss: function () { noise(.35, .7, 200); tone(90, 50, .5, .25, "sawtooth"); },
    win: function () { [131, 196, 262, 330].forEach(function (f, i) { tone(f, 0, 2.2, .12, "sine", i * .18); }); },
    coin: function () { tone(400, 1200, .25, .07, "sine"); }
  };
  // vibrations au téléphone (tactile.js), en même temps que les sons
  var VIBE = { hit: 20, miss: [90], win: [60, 40, 60, 40, 120], coin: 8 };
  function snd(name) { var s = SND[theme()]; if (s && s[name]) s[name](); if (window.vibe) window.vibe(VIBE[name]); }

  // =====================================================================
  // Particules sur toute la page (une toile transparente au-dessus du site)
  // =====================================================================
  var CFG = {
    lunesang: { glow: 4,
      dust: { shape: "dot", colors: ["#ff4a3d", "#c4141f", "#7a0d16", "#e8dcd6"], r: [.6, 2], vy: .25, vx: .2, sway: .25, alpha: [.12, .35], max: 60, density: 24000 },
      trail: { shape: "drop", colors: ["#c4141f", "#8a0d16", "#ff4a3d"], g: .12, every: 40 },
      burst: { shape: "drop", colors: ["#c4141f", "#8a0d16", "#ff4a3d"], n: 18, power: 3.2, g: .16 } },
    gow3: { glow: 8,
      dust: { shape: "dot", colors: ["#ffb347", "#ff7a1a", "#ffd27a", "#ff4a1a"], r: [.8, 2.2], vy: -.55, vx: .3, sway: .4, alpha: [.3, .5], max: 70, density: 20000 },
      trail: { shape: "dot", colors: ["#ffb347", "#ff7a1a", "#ffd27a"], g: -.04, every: 28 },
      burst: { shape: "dot", colors: ["#fff3c4", "#ffb347", "#ff4a1a", "#d4af37"], n: 24, power: 4, g: -.02 } },
    slime: { glow: 0,
      dust: { shape: "bubble", colors: ["#ff9ad5", "#8fd3ff", "#ffd36b", "#8ee6a8"], r: [3, 9], vy: -.3, vx: .2, sway: .5, alpha: [.25, .35], max: 26, density: 40000 },
      trail: { shape: "dot", colors: ["#ff7ac8", "#ffd0ec", "#8fd3ff"], g: .05, every: 45 },
      burst: { shape: "dot", colors: ["#ff7ac8", "#ffd0ec", "#8fd3ff", "#ffd36b"], n: 14, power: 3, g: .1 } }
  };
  // Astro Bot : des étoiles qui scintillent
  CFG.astrobot = { glow: 6,
    dust: { shape: "dot", colors: ["#ffffff", "#bfe0ff", "#7fd0ff", "#ffd36b"], r: [.5, 1.8], vy: .08, vx: .1, sway: .1, alpha: [.2, .6], max: 80, density: 18000 },
    trail: { shape: "dot", colors: ["#7fd0ff", "#ffffff", "#1f6bff"], g: .02, every: 30 },
    burst: { shape: "dot", colors: ["#ffffff", "#7fd0ff", "#1f6bff", "#ffd36b"], n: 20, power: 3.5, g: .05 } };
  // Dark Souls III : des braises qui montent (la cendre qui tombe est dans style.css)
  CFG.ds3 = { glow: 6,
    dust: { shape: "dot", colors: ["#ff8a2a", "#ffb347", "#d9822b", "#bfb19a"], r: [.6, 1.8], vy: -.35, vx: .25, sway: .35, alpha: [.25, .5], max: 50, density: 26000 },
    trail: { shape: "dot", colors: ["#ffb347", "#ff8a2a", "#e3cc8f"], g: -.03, every: 32 },
    burst: { shape: "dot", colors: ["#fff3d6", "#ffb347", "#ff8a2a", "#e3cc8f"], n: 22, power: 3.8, g: -.02 } };
  var canvas = null, ctx = null, w = 0, h = 0, parts = [], sparks = [], raf = 0, cfg = null;
  function resize() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function makeParts() {
    var d = cfg.dust, n = Math.round(Math.min(d.max, (w * h) / d.density));
    parts = [];
    for (var i = 0; i < n; i++) {
      parts.push({ x: Math.random() * w, y: Math.random() * h, r: rnd(d.r[0], d.r[1]), vy: d.vy * rnd(.5, 1.5),
                   vx: (Math.random() - .5) * d.vx, t: Math.random() * 6.28, tw: rnd(.02, .05), c: pick(d.colors) });
    }
  }
  function draw(shape, x, y, r, c, a, vx, vy) {
    ctx.globalAlpha = a; ctx.fillStyle = c; ctx.strokeStyle = c; ctx.shadowColor = c;
    if (shape === "drop") {   // goutte : la pointe vers l'arrière
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(vy || 1, vx || 0) - Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(0, -r * 2.4);
      ctx.quadraticCurveTo(r * 1.2, -r * .1, 0, r); ctx.quadraticCurveTo(-r * 1.2, -r * .1, 0, -r * 2.4);
      ctx.fill(); ctx.restore();
    } else if (shape === "bubble") {
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
      ctx.globalAlpha = a * .7; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x - r * .35, y - r * .35, r * .25, 0, 7); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    ctx.shadowBlur = cfg.glow;
    var d = cfg.dust;
    parts.forEach(function (p) {
      p.t += p.tw; p.x += p.vx + Math.sin(p.t) * d.sway * .3; p.y += p.vy;
      if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; } else if (p.y > h + 12) { p.y = -12; p.x = Math.random() * w; }
      draw(d.shape, p.x, p.y, p.r, p.c, d.alpha[0] + d.alpha[1] * (.5 + .5 * Math.sin(p.t)), p.vx, p.vy);
    });
    for (var i = sparks.length - 1; i >= 0; i--) {
      var s = sparks[i];
      s.x += s.vx; s.y += s.vy; s.vy += s.g; s.vx *= .97; s.life--;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      draw(s.shape, s.x, s.y, s.r * (.4 + .6 * s.life / s.max), s.c, Math.min(1, s.life / s.max * 1.4), s.vx, s.vy);
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    raf = requestAnimationFrame(frame);
  }
  function burst(x, y, n, power) {
    if (!canvas || !cfg) return;
    var b = cfg.burst;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = rnd(.5, 1.5) * power, life = rnd(35, 65);
      sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (b.g > 0 ? 1.2 : 0), g: b.g,
                    r: rnd(1.3, 3), c: pick(b.colors), shape: b.shape, life: life, max: life });
    }
  }
  function startCanvas() {
    if (calm) return;
    cfg = CFG[theme()];
    if (!canvas) {
      canvas = el("canvas", "fx-canvas");
      canvas.setAttribute("aria-hidden", "true");
      ctx = canvas.getContext("2d");
    }
    if (!canvas.parentNode) document.body.appendChild(canvas);
    resize(); makeParts(); sparks = [];
    cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  }
  function stopCanvas() {
    cancelAnimationFrame(raf); sparks = []; cfg = null;
    if (canvas && canvas.parentNode) canvas.remove();
  }
  window.addEventListener("resize", function () { if (cfg) { resize(); makeParts(); } });
  var lastTrail = 0;
  if (finePointer) window.addEventListener("mousemove", function (e) {
    if (!cfg || !canvas || !canvas.parentNode) return;
    var now = performance.now(), t = cfg.trail;
    if (now - lastTrail < t.every) return;
    lastTrail = now;
    var life = rnd(22, 36);
    sparks.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - .5) * .8, vy: Math.random() * .6, g: t.g,
                  r: rnd(1, 2.4), c: pick(t.colors), shape: t.shape, life: life, max: life });
  }, { passive: true });

  // =====================================================================
  // Citations dans l'en-tête
  // =====================================================================
  var QUOTES = {
    lunesang: [
      { a: { fr: "Lady Maria", en: "Lady Maria", es: "Lady María" }, fr: "Un cadavre… devrait rester bien sagement mort.", en: "A corpse… should be left well alone.", es: "Un cadáver… debería quedarse quieto." },
      { a: "Bloodborne", fr: "Craignez le sang ancien.", en: "Fear the Old Blood.", es: "Teme a la sangre antigua." },
      { a: { fr: "Eileen la Corneille", en: "Eileen the Crow", es: "Eileen la Cuerva" }, fr: "Un chasseur doit savoir chasser.", en: "A hunter must hunt.", es: "Un cazador debe cazar." },
      { a: { fr: "Note d’un chasseur", en: "A hunter’s note", es: "Nota de un cazador" }, fr: "Trouver le Palesang pour transcender la chasse.", en: "Seek paleblood to transcend the hunt.", es: "Busca la sangre pálida para trascender la caza." },
      { a: { fr: "La Poupée", en: "The Doll", es: "La Muñeca" }, fr: "Puisses-tu trouver ta valeur dans le monde éveillé.", en: "May you find your worth in the waking world.", es: "Que encuentres tu valía en el mundo de la vigilia." }
    ],
    gow3: [
      { a: { fr: "Héraclite", en: "Heraclitus", es: "Heráclito" }, fr: "On ne se baigne jamais deux fois dans le même fleuve.", en: "No man ever steps in the same river twice.", es: "Nadie se baña dos veces en el mismo río." },
      { a: { fr: "Socrate", en: "Socrates", es: "Sócrates" }, fr: "Je sais que je ne sais rien.", en: "I know that I know nothing.", es: "Solo sé que no sé nada." },
      { a: "Kratos", fr: "Zeus ! Ton fils est de retour ! J’apporte la destruction de l’Olympe !", en: "Zeus! Your son has returned! I bring the destruction of Olympus!", es: "¡Zeus! ¡Tu hijo ha vuelto! ¡Traigo la destrucción del Olimpo!" },
      { a: { fr: "Temple de Delphes", en: "Temple of Delphi", es: "Templo de Delfos" }, fr: "Connais-toi toi-même.", en: "Know thyself.", es: "Conócete a ti mismo." },
      { a: { fr: "Héraclite", en: "Heraclitus", es: "Heráclito" }, fr: "Le caractère d’un homme est son destin.", en: "A man’s character is his destiny.", es: "El carácter de un hombre es su destino." },
      { a: { fr: "Homère, l’Iliade", en: "Homer, the Iliad", es: "Homero, la Ilíada" }, fr: "Chante, déesse, la colère d’Achille…", en: "Sing, goddess, the anger of Achilles…", es: "Canta, oh diosa, la cólera de Aquiles…" }
    ],
    slime: [
      { a: { fr: "Le saviez-vous ?", en: "Did you know?", es: "¿Sabías que…?" }, fr: "L’héroïne de Slime Rancher s’appelle Beatrix LeBeau.", en: "Slime Rancher’s heroine is called Beatrix LeBeau.", es: "La protagonista de Slime Rancher se llama Beatrix LeBeau." },
      { a: { fr: "Le saviez-vous ?", en: "Did you know?", es: "¿Sabías que…?" }, fr: "Le jeu se passe sur la Far, Far Range, une planète très, très lointaine.", en: "The game takes place on the Far, Far Range, a very, very distant planet.", es: "El juego transcurre en la Far, Far Range, un planeta muy, muy lejano." },
      { a: { fr: "Conseil du ranch", en: "Ranch tip", es: "Consejo del rancho" }, fr: "Les slimes roses mangent de tout : légumes, fruits et viande.", en: "Pink slimes eat everything: veggies, fruit and meat.", es: "Los slimes rosas comen de todo: verduras, fruta y carne." },
      { a: { fr: "Conseil du ranch", en: "Ranch tip", es: "Consejo del rancho" }, fr: "Un slime bien nourri produit un plort, qu’on peut vendre au marché.", en: "A well-fed slime makes a plort, which you can sell at the market.", es: "Un slime bien alimentado produce un plort, que se puede vender en el mercado." },
      { a: { fr: "Conseil du ranch", en: "Ranch tip", es: "Consejo del rancho" }, fr: "Un slime qui mange le plort d’un autre slime devient un Largo !", en: "A slime that eats another slime’s plort becomes a Largo!", es: "¡Un slime que se come el plort de otro slime se convierte en un Largo!" },
      { a: { fr: "Conseil du ranch", en: "Ranch tip", es: "Consejo del rancho" }, fr: "Les slimes dorés sont rares : attrape-les vite, ils valent une fortune.", en: "Gold slimes are rare: catch them fast, they’re worth a fortune.", es: "Los slimes dorados son raros: atrápalos rápido, valen una fortuna." }
    ]
  };
  QUOTES.astrobot = [
    { a: { fr: "Le saviez-vous ?", en: "Did you know?", es: "¿Sabías que…?" }, fr: "Astro Bot est sorti en 2024 sur PS5.", en: "Astro Bot came out in 2024 on PS5.", es: "Astro Bot salió en 2024 en PS5." },
    { a: { fr: "Le saviez-vous ?", en: "Did you know?", es: "¿Sabías que…?" }, fr: "Dans Astro Bot, il faut retrouver plus de 300 bots perdus dans la galaxie.", en: "In Astro Bot, you must find more than 300 bots lost across the galaxy.", es: "En Astro Bot, hay que encontrar más de 300 bots perdidos por la galaxia." },
    { a: { fr: "Le saviez-vous ?", en: "Did you know?", es: "¿Sabías que…?" }, fr: "Le vaisseau d’Astro a la forme d’une PlayStation 5.", en: "Astro’s mothership is shaped like a PlayStation 5.", es: "La nave de Astro tiene la forma de una PlayStation 5." },
    { a: { fr: "Le saviez-vous ?", en: "Did you know?", es: "¿Sabías que…?" }, fr: "Astro Bot a été élu jeu de l’année aux Game Awards 2024.", en: "Astro Bot was named Game of the Year at The Game Awards 2024.", es: "Astro Bot fue elegido juego del año en The Game Awards 2024." }
  ];
  QUOTES.ds3 = [
    { a: { fr: "Introduction", en: "Opening", es: "Introducción" }, fr: "La cendre cherche la braise.", en: "Ash seeketh embers.", es: "La ceniza busca ascuas." },
    { a: { fr: "La Gardienne du feu", en: "The Fire Keeper", es: "La Guardiana del Fuego" }, fr: "Bienvenue près du feu, Sans-braise. Je suis la Gardienne du feu.", en: "Welcome to the bonfire, Unkindled One. I am a Fire Keeper.", es: "Bienvenido a la hoguera, Deshecho. Soy la Guardiana del Fuego." },
    { a: "Solaire", fr: "Louange au soleil !", en: "Praise the Sun!", es: "¡Alabado sea el sol!" },
    { a: { fr: "Le saviez-vous ?", en: "Did you know?", es: "¿Sabías que…?" }, fr: "Dark Souls III est sorti en 2016, chez FromSoftware, dirigé par Hidetaka Miyazaki.", en: "Dark Souls III came out in 2016, from FromSoftware, directed by Hidetaka Miyazaki.", es: "Dark Souls III salió en 2016, de FromSoftware, dirigido por Hidetaka Miyazaki." },
    { a: { fr: "Le saviez-vous ?", en: "Did you know?", es: "¿Sabías que…?" }, fr: "Le dernier boss, l’Âme des cendres, réunit tous les anciens Seigneurs du feu.", en: "The final boss, the Soul of Cinder, holds every past Lord of Cinder.", es: "El jefe final, el Alma de Ceniza, reúne a todos los antiguos Señores de la Ceniza." },
    { a: { fr: "Conseil", en: "Tip", es: "Consejo" }, fr: "Si tu meurs, retourne chercher tes âmes là où tu es tombé.", en: "If you die, go back for your souls where you fell.", es: "Si mueres, vuelve a por tus almas donde caíste." }
  ];
  QUOTES.bloodborne = [
    { a: { fr: "Père Gascoigne", en: "Father Gascoigne", es: "Padre Gascoigne" }, fr: "Des bêtes partout… Tu finiras comme elles, tôt ou tard.", en: "Beasts all over the shop… You’ll be one of them, sooner or later.", es: "Bestias por todas partes… Tú serás una de ellas, tarde o temprano." },
    { a: "Micolash", fr: "Ah, Kos, ou Kosm, comme le disent certains…", en: "Ah, Kos, or some say Kosm… Do you hear our prayers?", es: "Ah, Kos, o algunos dicen Kosm… ¿Oyes nuestras plegarias?" },
    { a: { fr: "La Poupée", en: "The Doll", es: "La Muñeca" }, fr: "Bonjour, bon chasseur. Je suis une poupée, ici dans ce rêve pour veiller sur toi.", en: "Hello, good hunter. I am a Doll, here in this dream to look after you.", es: "Hola, buen cazador. Soy una muñeca, aquí en este sueño para cuidar de ti." },
    { a: { fr: "Maître Willem", en: "Master Willem", es: "Maestro Willem" }, fr: "Nous sommes nés du sang, faits hommes par le sang, défaits par le sang.", en: "We are born of the blood, made men by the blood, undone by the blood.", es: "Nacemos de la sangre, la sangre nos hace hombres, la sangre nos deshace." },
    { a: "Gehrman", fr: "Ce soir, Gehrman se joint à la chasse.", en: "Tonight, Gehrman joins the hunt.", es: "Esta noche, Gehrman se une a la caza." }
  ];
  QUOTES.astro = [
    { a: { fr: "Le saviez-vous ?", en: "Did you know?", es: "¿Sabías que…?" }, fr: "Astro est apparu pour la première fois dans The Playroom, sur PS4, en 2013.", en: "Astro first appeared in The Playroom, on PS4, in 2013.", es: "Astro apareció por primera vez en The Playroom, en PS4, en 2013." },
    { a: { fr: "Le saviez-vous ?", en: "Did you know?", es: "¿Sabías que…?" }, fr: "Astro Bot a été élu jeu de l’année aux Game Awards 2024.", en: "Astro Bot was named Game of the Year at The Game Awards 2024.", es: "Astro Bot fue elegido juego del año en The Game Awards 2024." },
    { a: { fr: "Le saviez-vous ?", en: "Did you know?", es: "¿Sabías que…?" }, fr: "Astro est créé par Team Asobi, un studio PlayStation installé à Tokyo.", en: "Astro is made by Team Asobi, a PlayStation studio based in Tokyo.", es: "Astro está creado por Team Asobi, un estudio de PlayStation con sede en Tokio." },
    { a: { fr: "Le saviez-vous ?", en: "Did you know?", es: "¿Sabías que…?" }, fr: "Astro’s Playroom se passe à l’intérieur d’une PlayStation 5.", en: "Astro’s Playroom takes place inside a PlayStation 5.", es: "Astro’s Playroom transcurre dentro de una PlayStation 5." },
    { a: { fr: "Le saviez-vous ?", en: "Did you know?", es: "¿Sabías que…?" }, fr: "Le jeu est installé sur chaque PS5 pour faire découvrir la manette DualSense.", en: "The game comes installed on every PS5 to show off the DualSense controller.", es: "El juego viene instalado en cada PS5 para descubrir el mando DualSense." },
    { a: { fr: "Le saviez-vous ?", en: "Did you know?", es: "¿Sabías que…?" }, fr: "Les mondes portent le nom de pièces de la console : GPU Jungle, Cooling Springs, SSD Speedway, Memory Meadow.", en: "The worlds are named after parts of the console: GPU Jungle, Cooling Springs, SSD Speedway, Memory Meadow.", es: "Los mundos llevan el nombre de piezas de la consola: GPU Jungle, Cooling Springs, SSD Speedway, Memory Meadow." }
  ];
  QUOTES.ragnarok = [
    { a: { fr: "Völuspá (poème nordique)", en: "Völuspá (Norse poem)", es: "Völuspá (poema nórdico)" }, fr: "Le soleil s’obscurcit, la terre sombre dans la mer, les étoiles brillantes tombent du ciel.", en: "The sun turns black, earth sinks into the sea, the bright stars fall from the sky.", es: "El sol se oscurece, la tierra se hunde en el mar, las estrellas brillantes caen del cielo." },
    { a: { fr: "Le saviez-vous ?", en: "Did you know?", es: "¿Sabías que…?" }, fr: "« Ragnarök » veut dire « le destin des dieux » en vieux norrois.", en: "“Ragnarök” means “the fate of the gods” in Old Norse.", es: "«Ragnarök» significa «el destino de los dioses» en nórdico antiguo." },
    { a: "Kratos", fr: "Ne sois pas désolé. Sois meilleur.", en: "Don’t be sorry. Be better.", es: "No lo sientas. Sé mejor." },
    { a: { fr: "Hávamál (poème nordique)", en: "Hávamál (Norse poem)", es: "Hávamál (poema nórdico)" }, fr: "Le bétail meurt, les parents meurent, et toi aussi tu mourras ; mais la renommée ne meurt jamais pour celui qui l’a bien gagnée.", en: "Cattle die, kinsmen die, you yourself will die; but fame never dies for the one who has earned it well.", es: "Muere el ganado, mueren los parientes, tú también morirás; pero la fama nunca muere para quien la ganó bien." },
    { a: { fr: "Mythologie nordique", en: "Norse mythology", es: "Mitología nórdica" }, fr: "Avant le Ragnarök vient le Fimbulvetr : trois hivers de suite, sans aucun été.", en: "Before Ragnarök comes Fimbulwinter: three winters in a row, with no summer.", es: "Antes del Ragnarök llega el Fimbulvetr: tres inviernos seguidos, sin ningún verano." }
  ];
  QUOTES.echecs = [
    { a: "Siegbert Tarrasch", fr: "Quand tu ne sais pas quoi jouer, attends que ton adversaire ait une idée : elle sera sûrement mauvaise.", en: "When you don’t know what to do, wait for your opponent to get an idea: it’s sure to be wrong.", es: "Cuando no sepas qué jugar, espera a que tu rival tenga una idea: seguro que será mala." },
    { a: "Marcel Duchamp", fr: "Tous les artistes ne sont pas des joueurs d’échecs, mais tous les joueurs d’échecs sont des artistes.", en: "While all artists are not chess players, all chess players are artists.", es: "No todos los artistas son ajedrecistas, pero todos los ajedrecistas son artistas." },
    { a: "Savielly Tartakower", fr: "La partie est gagnée par celui qui fait l’avant-dernière erreur.", en: "The winner of the game is the player who makes the next-to-last mistake.", es: "La partida la gana quien comete el penúltimo error." },
    { a: "José Raúl Capablanca", fr: "Pour progresser, il faut d’abord étudier les finales.", en: "To improve your game, you must study the endgame before everything else.", es: "Para mejorar, hay que estudiar los finales antes que nada." },
    { a: "Bobby Fischer", fr: "Les échecs, c’est la vie.", en: "Chess is life.", es: "El ajedrez es la vida." }
  ];
  QUOTES.halloween = [
    { a: "H. P. Lovecraft", fr: "L’émotion la plus ancienne et la plus forte de l’humanité, c’est la peur.", en: "The oldest and strongest emotion of mankind is fear.", es: "La emoción más antigua y más fuerte de la humanidad es el miedo." },
    { a: { fr: "Edgar Allan Poe, Le Corbeau", en: "Edgar Allan Poe, The Raven", es: "Edgar Allan Poe, El cuervo" }, fr: "Les ténèbres, là, et rien de plus.", en: "Darkness there and nothing more.", es: "Oscuridad allí, y nada más." },
    { a: "Edgar Allan Poe", fr: "Tout ce que nous voyons ou paraissons n’est qu’un rêve dans un rêve.", en: "All that we see or seem is but a dream within a dream.", es: "Todo lo que vemos o parecemos no es más que un sueño dentro de un sueño." },
    { a: { fr: "Mary Shelley, Frankenstein", en: "Mary Shelley, Frankenstein", es: "Mary Shelley, Frankenstein" }, fr: "Prends garde, car je suis sans peur, et donc puissant.", en: "Beware; for I am fearless, and therefore powerful.", es: "Ten cuidado, porque no tengo miedo, y por eso soy poderoso." }
  ];
  QUOTES.noel = [
    { a: "Dr. Seuss", fr: "Et si Noël ne venait pas d’un magasin ?", en: "Maybe Christmas doesn’t come from a store.", es: "¿Y si la Navidad no viniera de una tienda?" },
    { a: { fr: "Charles Dickens, Un chant de Noël", en: "Charles Dickens, A Christmas Carol", es: "Charles Dickens, Cuento de Navidad" }, fr: "Que Dieu nous bénisse, tous autant que nous sommes !", en: "God bless us, every one!", es: "¡Que Dios nos bendiga a todos!" },
    { a: { fr: "Charles Dickens, Un chant de Noël", en: "Charles Dickens, A Christmas Carol", es: "Charles Dickens, Cuento de Navidad" }, fr: "J’honorerai Noël dans mon cœur, et j’essaierai de le garder toute l’année.", en: "I will honour Christmas in my heart, and try to keep it all the year.", es: "Honraré la Navidad en mi corazón y trataré de conservarla todo el año." },
    { a: "Clement Clarke Moore", fr: "Joyeux Noël à tous, et à tous une bonne nuit !", en: "Happy Christmas to all, and to all a good night!", es: "¡Feliz Navidad a todos, y a todos buenas noches!" }
  ];
  var QUOTE_ONLY = ["bloodborne", "astro", "ragnarok", "echecs", "halloween", "noel"];   // thèmes secrets avec seulement des citations
  // La citation garde la hauteur de la plus longue déjà affichée : la page ne bouge plus quand elle change
  // (sinon un menu déroulant ouvert plus bas, comme « Voiture » du simulateur, se refermait tout seul)
  function holdHeight(q) {
    var h = q.offsetHeight;
    if (h > (q._h || 0)) { q._h = h; q.style.minHeight = h + "px"; }
  }
  // Ne pas changer la citation pendant qu'on utilise un menu ou un champ
  function busyForm() { var a = document.activeElement; return !!a && /^(SELECT|INPUT|TEXTAREA)$/.test(a.tagName); }
  window.addEventListener("resize", function () { var q = document.querySelector(".fx-quote"); if (q) { q._h = 0; q.style.minHeight = ""; } });
  var quoteEl = null, quoteTimer = 0, quoteI = 0;
  function paintQuote() {
    var q = QUOTES[theme()]; if (!q || !quoteEl) return;
    var it = q[quoteI % q.length];
    quoteEl.innerHTML = "« " + L(it) + " »<cite>— " + L(it.a) + "</cite>";
    holdHeight(quoteEl);
  }
  function showQuotes(on) {
    var dates = document.querySelector(".hero .dates") || document.querySelector(".hero .subtitle") || document.querySelector(".hero h1");
    if (on && dates) {
      if (!quoteEl) { quoteEl = el("blockquote", "pq fx-quote"); dates.parentNode.insertBefore(quoteEl, dates.nextSibling); }
      quoteI = Math.floor(Math.random() * QUOTES[theme()].length);
      paintQuote();
      clearInterval(quoteTimer);
      if (!calm) quoteTimer = setInterval(function () {
        if (busyForm()) return;
        if (!quoteEl) return;
        quoteEl.classList.add("pq-out");
        setTimeout(function () { if (!quoteEl) return; quoteI++; paintQuote(); quoteEl.classList.remove("pq-out"); }, 500);
      }, 7000);
    } else if (!on && quoteEl) { clearInterval(quoteTimer); quoteEl.remove(); quoteEl = null; }
  }

  // Secouer le téléphone (tactile.js) : nouvelle citation, et le thème réagit
  window.addEventListener("site-shake", function () {
    if (quoteEl) { quoteEl.classList.add("pq-out"); setTimeout(function () { if (!quoteEl) return; quoteI++; paintQuote(); quoteEl.classList.remove("pq-out"); }, 300); }
    var th = theme();
    if (th === "slime" && slimeField) slimeField.querySelectorAll(".sl-slime").forEach(function (s) { s.classList.remove("squish"); void s.offsetWidth; s.classList.add("squish"); });
    if (th === "astrobot" && abFly) { abFly.classList.remove("flip"); void abFly.offsetWidth; abFly.classList.add("flip"); }
    if (isFx()) { burst(innerWidth / 2, innerHeight / 3, 40, 5); snd("hit"); }
    if (th === "gow3") { var f = el("div", "fx-sweep fx-sweep-gow3"); document.body.appendChild(f); setTimeout(function () { f.remove(); }, 1300); }
  });

  // =====================================================================
  // Compteur en bas à droite : Échos de sang, Orbes rouges, Newbucks
  // =====================================================================
  var COUNTER = {
    lunesang: { key: "fx-echoes", icon: "🩸", label: { fr: "Échos de sang", en: "Blood Echoes", es: "Ecos de sangre" } },
    gow3: { key: "fx-orbs", icon: "🔴", label: { fr: "Orbes rouges", en: "Red Orbs", es: "Orbes rojos" } },
    slime: { key: "fx-newbucks", icon: "🪙", label: { fr: "Newbucks", en: "Newbucks", es: "Newbucks" } }
  };
  COUNTER.astrobot = { key: "fx-bots", icon: "🤖", label: { fr: "Bots sauvés", en: "Bots rescued", es: "Bots rescatados" } };
  COUNTER.ds3 = { key: "fx-souls", icon: "✨", label: { fr: "Âmes", en: "Souls", es: "Almas" } };
  var counterEl = null;
  function paintCounter() {
    var c = COUNTER[theme()]; if (!counterEl || !c) return;
    counterEl.innerHTML = '<span class="fx-c-icon">' + c.icon + "</span><b>" + load(c.key, 0).toLocaleString(html.lang || "fr") +
                          '</b><span class="fx-c-label">' + L(c.label) + "</span>" +
                          (theme() === "lunesang" ? '<span class="fx-c-sep">·</span><span class="fx-c-icon">👁️</span><b class="fx-insight">' + load("fx-insight", 0) +
                          '</b><span class="fx-c-label">' + L(INSIGHT_NAME) + "</span>" : "");
  }
  function addPoints(n) {
    var c = COUNTER[theme()]; if (!c) return;
    var before = load(c.key, 0), after = before + n;
    save(c.key, after);
    paintCounter();
    if (counterEl) { counterEl.classList.remove("bump"); void counterEl.offsetWidth; counterEl.classList.add("bump"); }
    milestone(before, after);
  }
  // Paliers : les Lames du Chaos montent de niveau, le ranch fait naître un Largo
  function milestone(before, after) {
    var th = theme();
    if (th === "gow3" && Math.floor(after / 250) > Math.floor(before / 250)) {
      bubble({ fr: "⚔️ Lames du Chaos : niveau ", en: "⚔️ Blades of Chaos: level ", es: "⚔️ Espadas del Caos: nivel " }[html.lang] + (Math.floor(after / 250) + 1) + " !");
      snd("win");
    }
    if (th === "lunesang" && Math.floor(after / 1000) > Math.floor(before / 1000)) gainInsight(Math.floor(after / 1000) - Math.floor(before / 1000));
    if (th === "slime" && before < 250 && after >= 250 && !load("fx-largo", false)) {
      save("fx-largo", true);
      bubble({ fr: "🎉 Ton premier Largo est né dans le ranch !", en: "🎉 Your first Largo was born on the ranch!", es: "🎉 ¡Tu primer Largo ha nacido en el rancho!" }[html.lang]);
      snd("win");
      if (slimeField) addHeroSlime(LARGO, 46, true);
    }
  }
  // =====================================================================
  // Palesang : la Lucidité (comme dans Bloodborne : plus on en a, plus on voit ce qui est caché)
  //   1 : des silhouettes dans la brume   3 : des messages d'autres chasseurs dans le site
  //   5 : un œil géant dans le ciel       7 : un boss caché dans la chasse (l'Orphelin de Kos)
  // On en gagne : tous les 1 000 Échos de sang, la première fois qu'on bat chaque boss, et 3 avec le boss caché.
  // =====================================================================
  var INSIGHT_NAME = { fr: "Lucidité", en: "Insight", es: "Perspicacia" };
  var INSIGHT_STEPS = [
    { lv: 1, n: { fr: "des silhouettes dans la brume", en: "figures in the fog", es: "siluetas en la niebla" } },
    { lv: 3, n: { fr: "des messages laissés par d’autres chasseurs", en: "messages left by other hunters", es: "mensajes dejados por otros cazadores" } },
    { lv: 5, n: { fr: "un œil dans le ciel", en: "an eye in the sky", es: "un ojo en el cielo" } },
    { lv: 7, n: { fr: "une proie cachée dans la chasse", en: "a hidden prey in the hunt", es: "una presa oculta en la caza" } }
  ];
  function insight() { return load("fx-insight", 0); }
  function gainInsight(n) {
    var before = insight(), after = before + n;
    save("fx-insight", after);
    paintCounter();
    var text = { fr: "👁️ Lucidité +", en: "👁️ Insight +", es: "👁️ Perspicacia +" }[html.lang] + n + " (" + after + ")";
    INSIGHT_STEPS.forEach(function (s) {
      if (before < s.lv && after >= s.lv) text += { fr: " · Tu vois maintenant ", en: " · You can now see ", es: " · Ahora ves " }[html.lang] + L(s.n) + "…";
    });
    bubble(text);
    if (theme() === "lunesang") showInsight(true);
  }
  function nextInsightStep() {
    var lv = insight();
    for (var i = 0; i < INSIGHT_STEPS.length; i++) if (INSIGHT_STEPS[i].lv > lv) return INSIGHT_STEPS[i];
    return null;
  }
  var NOTES = [
    { fr: "Méfie-toi : une bête rôde plus loin.", en: "Beware: a beast lurks ahead.", es: "Cuidado: una bestia acecha más adelante." },
    { fr: "Lève les yeux… le ciel te regarde.", en: "Look up… the sky is watching you.", es: "Mira arriba… el cielo te observa." },
    { fr: "La chasse ne finit jamais vraiment.", en: "The hunt never truly ends.", es: "La caza nunca termina de verdad." },
    { fr: "Un secret attend tout en bas…", en: "A secret awaits at the very bottom…", es: "Un secreto espera abajo del todo…" }
  ];
  var FIGURE = '<svg viewBox="0 0 40 120" aria-hidden="true"><path d="M20 4 C27 4 30 10 29 17 C28 23 25 26 25 28 C33 31 36 40 36 58 L34 82 L30 84 L29 116 L22 116 L20 90 L18 116 L11 116 L10 84 L6 82 L4 58 C4 40 7 31 15 28 C15 26 12 23 11 17 C10 10 13 4 20 4Z" fill="#05020a"/></svg>';
  var EYE = '<svg viewBox="0 0 200 100" aria-hidden="true"><path d="M5 50 Q100 -20 195 50 Q100 120 5 50Z" fill="#f0d8d0" opacity=".85"/>' +
            '<circle cx="100" cy="50" r="30" fill="#b3121f"/><circle cx="100" cy="50" r="14" fill="#05020a"/><circle cx="92" cy="42" r="5" fill="#fff" opacity=".8"/></svg>';
  var insightEls = [];
  function showInsight(on) {
    insightEls.forEach(function (e) { e.remove(); });
    insightEls = [];
    if (!on) return;
    var lv = insight();
    if (lv >= 1) {
      var f = el("div", "ls-figures", FIGURE + FIGURE + FIGURE);
      f.setAttribute("aria-hidden", "true");
      document.body.appendChild(f); insightEls.push(f);
    }
    if (lv >= 3) {
      document.querySelectorAll("main .card").forEach(function (card, i) {
        if (i % 2 || i / 2 >= NOTES.length) return;
        var n = el("p", "ls-note");
        n.textContent = "✒️ " + L(NOTES[i / 2]);
        card.appendChild(n); insightEls.push(n);
      });
    }
    if (lv >= 5) {
      var hero = document.querySelector(".hero");
      if (hero) { var e = el("div", "ls-eye", EYE); hero.appendChild(e); insightEls.push(e); }
    }
  }

  // Bloodborne : le Monstre clérical (image fournie, détourée) surgit derrière les toits de la ville, sous la lune
  var CITY = '<svg viewBox="0 30 1200 140" preserveAspectRatio="none" aria-hidden="true"><path fill="#0a0d12" d="M0 170 V120 L30 120 L30 95 L45 70 L60 95 L60 112 L95 112 L95 82 L110 82 L110 60 L118 30 L126 60 L126 82 L140 82 L140 118 ' +
    'L190 118 L190 100 L215 76 L240 100 L240 124 L300 124 L300 90 L318 90 L318 52 L328 18 L338 52 L338 90 L356 90 L356 122 L420 122 L420 104 L445 84 L470 104 L470 128 ' +
    'L530 128 L530 96 L548 96 L548 66 L558 40 L568 66 L568 96 L586 96 L586 118 L640 118 L640 100 L700 100 L700 88 L716 64 L732 88 L732 116 ' +
    'L770 116 L770 78 L786 78 L786 44 L796 8 L806 44 L806 78 L822 78 L822 110 L870 110 L870 92 L900 66 L930 92 L930 120 ' +
    'L985 120 L985 84 L1000 84 L1000 56 L1010 28 L1020 56 L1020 84 L1036 84 L1036 116 L1090 116 L1090 98 L1112 78 L1134 98 L1134 122 L1200 122 V170Z"/>' +
    '<g fill="#e0a040" opacity=".75"><rect x="117" y="70" width="3" height="6"/><rect x="326" y="62" width="3" height="7"/><rect x="794" y="56" width="3" height="7"/><rect x="1008" y="66" width="3" height="6"/><rect x="556" y="76" width="3" height="6"/></g></svg>';
  var beastEls = [];
  function showBeast(on) {
    beastEls.forEach(function (e) { e.remove(); });
    beastEls = [];
    if (!on) return;
    var hero = document.querySelector(".hero");
    if (!hero) return;
    var b = el("div", "bb-beast", '<img src="images/monstre-clerical-detoure.webp" alt="">');
    b.setAttribute("aria-hidden", "true");
    var c = el("div", "bb-city", CITY);
    hero.insertBefore(c, hero.firstChild);
    hero.insertBefore(b, hero.firstChild);
    beastEls.push(b, c);
  }

  // God of War III : l'Olympe au loin (montagne et temple doré), nuages, éclairs et braseros (aucun personnage)
  var OLYMPUS = '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
    '<defs><linearGradient id="gwm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3a52"/><stop offset="1" stop-color="#1c1620"/></linearGradient>' +
    '<radialGradient id="gwg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd27a" stop-opacity=".9"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>' +
    '<circle cx="205" cy="52" r="60" fill="url(#gwg)"/>' +
    '<path d="M0 300 L70 210 L110 228 L160 120 L188 96 L205 62 L222 96 L250 120 L300 206 L340 186 L400 260 L400 300Z" fill="url(#gwm)"/>' +
    '<path d="M160 120 L188 96 L205 62 L222 96 L250 120 L232 116 L214 98 L205 104 L196 98 L178 116Z" fill="#e8e0f0" opacity=".55"/>' +
    '<g fill="#f3d77a"><path d="M186 62 L205 50 L224 62Z"/><rect x="187" y="62" width="36" height="3"/>' +
    '<rect x="189" y="65" width="3" height="12"/><rect x="196" y="65" width="3" height="12"/><rect x="203" y="65" width="3" height="12"/><rect x="210" y="65" width="3" height="12"/><rect x="217" y="65" width="3" height="12"/>' +
    '<rect x="185" y="77" width="40" height="3"/></g></svg>';
  var BRAZIER = '<svg viewBox="0 0 40 80" aria-hidden="true"><path class="gw-flame" d="M20 4 C30 18 28 26 24 34 C30 30 32 24 31 20 C36 30 32 42 20 44 C8 42 4 30 9 20 C8 26 10 30 16 34 C12 24 12 16 20 4Z" fill="#ff8a1a"/>' +
    '<path class="gw-flame" d="M20 18 C25 26 24 32 20 38 C16 32 15 26 20 18Z" fill="#ffd27a"/>' +
    '<path d="M6 42 H34 L30 52 H10Z" fill="#2a1f18"/><rect x="18" y="52" width="4" height="20" fill="#2a1f18"/><path d="M10 72 H30 L26 78 H14Z" fill="#2a1f18"/></svg>';
  var gwEls = [], gwBoltT = 0;
  function showGow(on) {
    clearTimeout(gwBoltT);
    gwEls.forEach(function (e) { e.remove(); });
    gwEls = [];
    if (!on) return;
    var hero = document.querySelector(".hero");
    if (!hero) return;
    gwTop();
    var o = el("div", "gw-olympus", OLYMPUS);
    var c1 = el("div", "gw-clouds"), c2 = el("div", "gw-clouds gw-clouds-2");
    var bl = el("div", "gw-brazier gw-brazier-l", BRAZIER), br = el("div", "gw-brazier gw-brazier-r", BRAZIER);
    [o, c1, c2, bl, br].forEach(function (e) { e.setAttribute("aria-hidden", "true"); hero.insertBefore(e, hero.firstChild); gwEls.push(e); });
    if (!calm) gwBoltT = setTimeout(gwBolt, rnd(2500, 5000));
  }
  // Le chapiteau des colonnes des côtés se place juste sous le menu (la hauteur de l'en-tête change selon la page et la langue)
  function gwTop() {
    var hero = document.querySelector(".hero"), nav = document.querySelector(".nav");
    if (!hero) return;
    var v = (hero.offsetTop + hero.offsetHeight + (nav ? nav.offsetHeight : 0)) + "px";
    html.style.setProperty("--gw-top", v);
    // retenu pour le prochain chargement : les colonnes sont tout de suite à la bonne hauteur (elles ne sautent plus au rafraîchissement)
    try { localStorage.setItem("gw-top:" + location.pathname + ":" + (html.lang || "fr"), v); } catch (err) {}
  }
  // (utilisé aussi par les décors des côtés de Ghost of Tsushima)
  var SIDE_TOP = ["gow3", "tsushima"];
  function sideTop() { if (SIDE_TOP.indexOf(theme()) > -1) gwTop(); }
  window.addEventListener("resize", sideTop);
  if (window.ResizeObserver && document.querySelector(".hero")) new ResizeObserver(sideTop).observe(document.querySelector(".hero"));
  new MutationObserver(function () { setTimeout(sideTop, 50); }).observe(html, { attributes: true, attributeFilter: ["lang", "data-theme"] });

  // Un éclair frappe au loin, derrière l'Olympe
  function gwBolt() {
    var hero = document.querySelector(".hero");
    if (!hero || theme() !== "gow3") return;
    var x = rnd(55, 95), b = el("div", "gw-sky-bolt", '<svg viewBox="0 0 40 160" preserveAspectRatio="none"><path d="M24 0 L10 64 L22 64 L6 160 L32 52 L20 52 L30 0Z"/></svg>');
    b.style.left = x + "%";
    hero.insertBefore(b, hero.firstChild);
    hero.classList.add("gw-flashing");
    setTimeout(function () { b.remove(); hero.classList.remove("gw-flashing"); }, 700);
    gwBoltT = setTimeout(gwBolt, rnd(5000, 11000));
  }

  // Petit message au-dessus du compteur
  function bubble(text) {
    var b = el("div", "fx-bubble", null);
    b.textContent = text;
    document.body.appendChild(b);
    setTimeout(function () { b.classList.add("out"); }, 2600);
    setTimeout(function () { b.remove(); }, 3200);
  }
  // Une pièce (orbe, plort…) qui vole jusqu'au compteur
  function flyTo(x, y, cls, done) {
    if (!counterEl || calm) { if (done) done(); return; }
    var f = el("span", "fx-fly " + cls);
    f.style.left = x + "px"; f.style.top = y + "px";
    document.body.appendChild(f);
    var r = counterEl.getBoundingClientRect();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        f.style.transform = "translate(" + (r.left + 18 - x) + "px," + (r.top + r.height / 2 - y) + "px) scale(.6)";
        f.style.opacity = ".2";
      });
    });
    setTimeout(function () { f.remove(); if (done) done(); }, 720);
  }

  // =====================================================================
  // Boutons en bas à droite : sons et mini-jeu
  // =====================================================================
  var GAME_ICON = { lunesang: "🩸", gow3: "⚡", slime: "🥕" };
  var GAME_NAME = {
    lunesang: { fr: "La chasse", en: "The hunt", es: "La caza" },
    gow3: { fr: "Combat contre les dieux", en: "Fight the gods", es: "Combate contra los dioses" },
    slime: { fr: "Mon ranch", en: "My ranch", es: "Mi rancho" }
  };
  GAME_ICON.astrobot = "🚀";
  GAME_NAME.astrobot = { fr: "Sauvetage des bots", en: "Bot rescue", es: "Rescate de bots" };
  GAME_ICON.ds3 = "⚔️";
  GAME_NAME.ds3 = { fr: "Les Seigneurs des cendres", en: "Lords of Cinder", es: "Señores de la Ceniza" };
  var muteBtn = null, gameBtn = null, panel = null, gameStop = null;
  function showUi(on) {
    if (on) {
      if (!muteBtn) {
        muteBtn = el("button", "fx-mute fx-ui");
        muteBtn.type = "button";
        muteBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          try { localStorage.setItem("premium-mute", muted() ? "0" : "1"); } catch (err) {}
          paintMute();
        });
        document.body.appendChild(muteBtn);
      }
      paintMute();
      if (!gameBtn) {
        gameBtn = el("button", "fx-game fx-ui");
        gameBtn.type = "button";
        gameBtn.addEventListener("click", function (e) { e.stopPropagation(); panel ? closePanel() : openPanel(); });
        document.body.appendChild(gameBtn);
      }
      gameBtn.textContent = GAME_ICON[theme()];
      gameBtn.title = L(GAME_NAME[theme()]); gameBtn.setAttribute("aria-label", gameBtn.title);
      if (!counterEl) { counterEl = el("div", "fx-counter fx-ui"); counterEl.setAttribute("aria-live", "polite"); document.body.appendChild(counterEl); }
      paintCounter();
    } else {
      closePanel();
      [muteBtn, gameBtn, counterEl].forEach(function (b) { if (b) b.remove(); });
      muteBtn = gameBtn = counterEl = null;
    }
  }
  function paintMute() {
    if (!muteBtn) return;
    muteBtn.textContent = muted() ? "🔇" : "🔊";
    muteBtn.title = muted() ? L({ fr: "Activer les sons", en: "Turn sounds on", es: "Activar sonidos" }) : L({ fr: "Couper les sons", en: "Mute sounds", es: "Silenciar" });
  }
  function openPanel() {
    closePanel();
    panel = el("div", "fx-panel fx-ui");
    panel.setAttribute("role", "dialog");
    panel.addEventListener("click", function (e) { e.stopPropagation(); });
    document.body.appendChild(panel);
    if (gameBtn) gameBtn.setAttribute("aria-expanded", "true");
    GAMES[theme()].open();
  }
  function closePanel() {
    if (gameStop) { gameStop(); gameStop = null; }
    if (panel) { panel.remove(); panel = null; }
    if (gameBtn) gameBtn.setAttribute("aria-expanded", "false");
  }
  document.addEventListener("click", function (e) { if (panel && !panel.contains(e.target) && e.target !== gameBtn) closePanel(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePanel(); });
  function closeBtn() { return '<button type="button" class="fx-close" aria-label="' + L({ fr: "Fermer", en: "Close", es: "Cerrar" }) + '">×</button>'; }
  function wireClose() { var c = panel.querySelector(".fx-close"); if (c) c.addEventListener("click", closePanel); }
  function shake() { if (!panel) return; panel.classList.remove("fx-shake"); void panel.offsetWidth; panel.classList.add("fx-shake"); }
  // Bouton pour recommencer les boss depuis le début (l'argent, la boutique et la Lucidité sont gardés)
  var RESET = {
    label: { fr: "↺ Recommencer depuis le premier boss", en: "↺ Start again from the first boss", es: "↺ Empezar de nuevo desde el primer jefe" },
    sure: { fr: "Sûr ? Clique encore pour tout recommencer", en: "Sure? Click again to start over", es: "¿Seguro? Haz clic otra vez para empezar de nuevo" },
    done: { fr: "Les boss sont réinitialisés. Ton argent et tes achats sont gardés.", en: "Bosses reset. Your money and purchases are kept.", es: "Jefes reiniciados. Tu dinero y tus compras se conservan." }
  };
  function resetButton() { return '<button type="button" class="fx-reset">' + L(RESET.label) + "</button>"; }
  function wireReset(key, reopen) {
    var b = panel.querySelector(".fx-reset");
    if (!b) return;
    var armed = false;
    b.addEventListener("click", function () {
      if (!armed) { armed = true; b.textContent = L(RESET.sure); b.classList.add("armed"); return; }
      save(key, 0);
      reopen();
      var m = panel.querySelector(".fx-msg");
      if (m) { m.textContent = L(RESET.done); m.className = "fx-msg good"; }
    });
  }
  function pips(n, max, on, off) { var s = ""; for (var i = 0; i < max; i++) s += i < n ? on : off; return s; }

  // =====================================================================
  // Mini-jeu de Palesang : la chasse
  // Une lame va et vient sur une barre ; il faut frapper quand elle est dans la zone rouge.
  // =====================================================================
  var BOSSES = [
    { n: { fr: "Le Monstre clérical", en: "Cleric Beast", es: "Bestia clerical" }, speed: .6, zone: .26, img: "images/monstre-clerical.webp" },
    { n: { fr: "Père Gascoigne", en: "Father Gascoigne", es: "Padre Gascoigne" }, speed: .7, zone: .24 },
    { n: { fr: "Ludwig, l’Épée sacrée", en: "Ludwig, the Holy Blade", es: "Ludwig, la Espada Sagrada" }, speed: .9, zone: .21 },
    { n: { fr: "Lady Maria", en: "Lady Maria", es: "Lady María" }, speed: 1.1, zone: .18 },
    { n: { fr: "Gehrman, le premier chasseur", en: "Gehrman, the First Hunter", es: "Gehrman, el Primer Cazador" }, speed: 1.3, zone: .16 },
    { n: { fr: "La Présence de la Lune", en: "Moon Presence", es: "La Presencia Lunar" }, speed: 1.55, zone: .14 }
  ];
  var KOS = { hidden: true, n: { fr: "L’Orphelin de Kos", en: "The Orphan of Kos", es: "El Huérfano de Kos" }, speed: 1.8, zone: .12 };
  var HT = {
    title: { fr: "La chasse", en: "The hunt", es: "La caza" },
    help: { fr: "Frappe quand la lame est dans la zone rouge (clic, ou barre d’espace) : attaque viscérale !", en: "Strike when the blade is in the red zone (click, or space bar): visceral attack!", es: "Golpea cuando la hoja esté en la zona roja (clic o barra espaciadora): ¡ataque visceral!" },
    strike: { fr: "⚔ Frapper", en: "⚔ Strike", es: "⚔ Golpear" },
    hit: { fr: "Attaque viscérale !", en: "Visceral attack!", es: "¡Ataque visceral!" },
    miss: { fr: "Raté… la bête te frappe !", en: "Missed… the beast strikes you!", es: "Fallaste… ¡la bestia te golpea!" },
    win: { fr: "PROIE ABATTUE", en: "PREY SLAUGHTERED", es: "PRESA ABATIDA" },
    dead: { fr: "VOUS ÊTES MORT", en: "YOU DIED", es: "HAS MUERTO" },
    next: { fr: "Proie suivante ›", en: "Next prey ›", es: "Siguiente presa ›" },
    retry: { fr: "Réessayer", en: "Try again", es: "Reintentar" },
    all: { fr: "Tu as vaincu toute la chasse. Le cauchemar est terminé.", en: "You have conquered the whole hunt. The nightmare is over.", es: "Has vencido toda la caza. La pesadilla ha terminado." },
    count: { fr: "Proies abattues", en: "Prey slaughtered", es: "Presas abatidas" },
    vials: { fr: "Fioles de sang", en: "Blood vials", es: "Viales de sangre" },
    kos: { fr: "👁️ Affronter la proie cachée", en: "👁️ Face the hidden prey", es: "👁️ Enfrentar la presa oculta" },
    kosWin: { fr: "L’Orphelin de Kos est vaincu. Ta Lucidité grandit…", en: "The Orphan of Kos is defeated. Your Insight grows…", es: "El Huérfano de Kos ha sido derrotado. Tu Perspicacia crece…" },
    next7: { fr: "Prochain secret à ", en: "Next secret at ", es: "Próximo secreto con " }
  };
  var hunt = null;
  function huntOpen(i) {
    var kills = load("fx-hunt", 0);
    if (i === undefined) i = Math.min(kills, BOSSES.length - 1);
    var B = i === "kos" ? KOS : BOSSES[i];
    var zone = B.zone * (owned("rune") ? 1.4 : 1), vials = owned("fiole") ? 4 : 3;
    hunt = { i: i, B: B, boss: B.hidden ? 5 : 3, maxBoss: B.hidden ? 5 : 3, hp: vials, maxHp: vials, dmg: owned("lame") ? 2 : 1, p: 0, dir: 1, zone: zone, zl: rnd(.1, .9 - zone), over: false, last: 0, raf: 0 };
    panel.className = "fx-panel fx-ui fx-hunt" + (B.hidden ? " fx-kos" : "");
    var step = nextInsightStep();
    panel.innerHTML = closeBtn() +
      '<p class="fx-title">🩸 ' + L(HT.title) + "</p>" +
      '<p class="fx-foe">' + L(B.n) + '</p><p class="fx-foe-hp"></p>' +
      (B.img ? '<figure class="hunt-portrait"><img src="' + B.img + '" alt="' + L(B.n) + '"><figcaption>Bloodborne © FromSoftware / Sony Interactive Entertainment</figcaption></figure>' : "") +
      '<p class="fx-help">' + L(HT.help) + "</p>" +
      '<div class="hunt-bar"><span class="hunt-zone"></span><span class="hunt-blade"></span></div>' +
      '<button type="button" class="fx-action hunt-strike">' + L(HT.strike) + "</button>" +
      '<p class="fx-msg" role="status" aria-live="polite"></p>' +
      '<div class="fx-foot"><span class="fx-me"></span><span class="fx-count">' + L(HT.count) + " : " + kills + " / " + BOSSES.length + '</span></div>' +
      '<p class="fx-insight-line">👁️ ' + L(INSIGHT_NAME) + " : <b>" + insight() + "</b>" + (step ? " · " + L(HT.next7) + step.lv + " : " + L(step.n) : "") + "</p>" +
      '<button type="button" class="fx-next" hidden></button>' +
      (insight() >= 7 && !B.hidden ? '<button type="button" class="fx-next fx-kos-btn">' + L(HT.kos) + "</button>" : "") + shopButton() +
      (kills > 0 ? resetButton() : "");
    wireClose(); wireShop();
    wireReset("fx-hunt", function () { cancelAnimationFrame(hunt.raf); huntOpen(0); });
    var kb = panel.querySelector(".fx-kos-btn");
    if (kb) kb.addEventListener("click", function () { cancelAnimationFrame(hunt.raf); huntOpen("kos"); });
    panel.querySelector(".hunt-strike").addEventListener("click", huntStrike);
    huntPaint();
    hunt.raf = requestAnimationFrame(huntLoop);
    gameStop = function () { if (hunt) cancelAnimationFrame(hunt.raf); hunt = null; };
  }
  function huntPaint() {
    if (!panel || !hunt) return;
    panel.querySelector(".fx-foe-hp").innerHTML = pips(Math.max(0, hunt.boss), hunt.maxBoss, '<i class="on"></i>', "<i></i>");
    panel.querySelector(".fx-me").innerHTML = L(HT.vials) + " " + pips(hunt.hp, hunt.maxHp, "🩸", '<span class="off">🩸</span>');
    var z = panel.querySelector(".hunt-zone");
    z.style.left = (hunt.zl * 100) + "%"; z.style.width = (hunt.zone * 100) + "%";
  }
  function huntLoop(t) {
    if (!hunt || !panel) return;
    if (!hunt.last) hunt.last = t;
    var dt = Math.min(.05, (t - hunt.last) / 1000); hunt.last = t;
    if (!hunt.over) {
      hunt.p += hunt.dir * hunt.B.speed * dt;
      if (hunt.p > 1) { hunt.p = 1; hunt.dir = -1; } else if (hunt.p < 0) { hunt.p = 0; hunt.dir = 1; }
      panel.querySelector(".hunt-blade").style.left = (hunt.p * 100) + "%";
    }
    hunt.raf = requestAnimationFrame(huntLoop);
  }
  function huntStrike() {
    if (!hunt || hunt.over) return;
    var msg = panel.querySelector(".fx-msg");
    var inZone = hunt.p >= hunt.zl && hunt.p <= hunt.zl + hunt.zone;
    if (inZone) {
      hunt.boss -= hunt.dmg; snd("hit");
      var r = panel.querySelector(".hunt-bar").getBoundingClientRect();
      burst(r.left + hunt.p * r.width, r.top + r.height / 2, 30, 4);
      msg.textContent = L(HT.hit); msg.className = "fx-msg good";
      var pic = panel.querySelector(".hunt-portrait");
      if (pic) { pic.classList.remove("hurt"); void pic.offsetWidth; pic.classList.add("hurt"); if (hunt.boss <= 0) pic.classList.add("down"); }
      hunt.zl = rnd(.08, .92 - hunt.zone);
      if (hunt.boss <= 0 && hunt.B.hidden) {
        hunt.over = true;
        addPoints(3000); snd("win");
        msg.innerHTML = '<span class="fx-big win">' + L(HT.win) + "</span> " + L(HT.kosWin);
        gainInsight(3);
        huntNext(L(HT.retry), "kos");
      } else if (hunt.boss <= 0) {
        hunt.over = true;
        var firstTime = load("fx-hunt", 0) < hunt.i + 1;
        var kills = Math.max(load("fx-hunt", 0), hunt.i + 1);
        save("fx-hunt", kills);
        addPoints(300 * (hunt.i + 1));
        snd("win");
        msg.innerHTML = '<span class="fx-big win">' + L(HT.win) + "</span>" + (kills >= BOSSES.length && hunt.i === BOSSES.length - 1 ? " " + L(HT.all) : "");
        panel.querySelector(".fx-count").textContent = L(HT.count) + " : " + kills + " / " + BOSSES.length;
        huntNext(hunt.i + 1 < BOSSES.length ? L(HT.next) : L(HT.retry), hunt.i + 1 < BOSSES.length ? hunt.i + 1 : hunt.i);
        if (firstTime) gainInsight(1);   // première victoire contre ce boss
      }
    } else {
      hunt.hp--; snd("miss"); shake();
      msg.textContent = L(HT.miss); msg.className = "fx-msg bad";
      if (hunt.hp <= 0) {
        hunt.over = true;
        msg.innerHTML = '<span class="fx-big dead">' + L(HT.dead) + "</span>";
        huntNext(L(HT.retry), hunt.i);
      }
    }
    huntPaint();
  }
  function huntNext(label, i) {
    var b = panel.querySelector(".fx-next");
    b.textContent = label; b.hidden = false;
    b.onclick = function () { cancelAnimationFrame(hunt.raf); huntOpen(i); };
  }
  document.addEventListener("keydown", function (e) {
    if (hunt && panel && (e.key === " " || e.key === "Enter")) { e.preventDefault(); huntStrike(); }
  });

  // =====================================================================
  // Mini-jeu de God of War III : le combat contre les dieux
  // Un symbole s'affiche : appuyer sur le bon bouton avant la fin du temps.
  // =====================================================================
  var GODS = [
    { n: { fr: "Poséidon", en: "Poseidon", es: "Poseidón" }, hp: 4, time: 2.2 },
    { n: { fr: "Hadès", en: "Hades", es: "Hades" }, hp: 4, time: 1.9 },
    { n: { fr: "Hélios", en: "Helios", es: "Helios" }, hp: 5, time: 1.7 },
    { n: { fr: "Hermès", en: "Hermes", es: "Hermes" }, hp: 5, time: 1.5 },
    { n: { fr: "Héraclès", en: "Hercules", es: "Hércules" }, hp: 6, time: 1.3 },
    { n: { fr: "Zeus", en: "Zeus", es: "Zeus" }, hp: 7, time: 1.15 }
  ];
  var SYMS = [{ k: "tri", g: "△" }, { k: "cir", g: "○" }, { k: "sq", g: "□" }, { k: "x", g: "✕" }];
  var GT = {
    title: { fr: "Combat contre les dieux", en: "Fight the gods", es: "Combate contra los dioses" },
    help: { fr: "Appuie sur le bouton affiché avant la fin du temps.", en: "Press the button shown before time runs out.", es: "Pulsa el botón que aparece antes de que se acabe el tiempo." },
    start: { fr: "⚔ Combattre", en: "⚔ Fight", es: "⚔ Luchar" },
    hit: { fr: "Coup puissant !", en: "Mighty blow!", es: "¡Golpe poderoso!" },
    miss: { fr: "Trop lent… le dieu riposte !", en: "Too slow… the god strikes back!", es: "Demasiado lento… ¡el dios contraataca!" },
    wrong: { fr: "Mauvais bouton… le dieu riposte !", en: "Wrong button… the god strikes back!", es: "Botón equivocado… ¡el dios contraataca!" },
    win: { fr: "est vaincu !", en: "is defeated!", es: "ha sido derrotado!" },
    zeus: { fr: "Zeus est vaincu. L’Olympe est tombé !", en: "Zeus is defeated. Olympus has fallen!", es: "Zeus ha sido derrotado. ¡El Olimpo ha caído!" },
    dead: { fr: "Kratos est tombé… mais il revient toujours.", en: "Kratos has fallen… but he always comes back.", es: "Kratos ha caído… pero siempre vuelve." },
    next: { fr: "Dieu suivant ›", en: "Next god ›", es: "Siguiente dios ›" },
    retry: { fr: "Réessayer", en: "Try again", es: "Reintentar" },
    count: { fr: "Dieux vaincus", en: "Gods defeated", es: "Dioses derrotados" }
  };
  var fight = null;
  function fightOpen(i) {
    var won = load("fx-gods", 0);
    if (i === undefined) i = Math.min(won, GODS.length - 1);
    var G = GODS[i];
    var hearts = owned("toison") ? 4 : 3;
    fight = { i: i, hp: G.hp, kr: hearts, maxKr: hearts, dmg: owned("arc") ? 2 : 1, time: G.time + (owned("bottes") ? .45 : 0), want: null, t0: 0, raf: 0, over: false, started: false };
    panel.className = "fx-panel fx-ui fx-gods";
    panel.innerHTML = closeBtn() +
      '<p class="fx-title">⚡ ' + L(GT.title) + "</p>" +
      '<p class="fx-foe">' + L(G.n) + '</p><div class="gods-hp"><span></span></div>' +
      '<p class="fx-help">' + L(GT.help) + "</p>" +
      '<div class="gods-prompt"><span class="gods-sym">⚔</span></div><div class="gods-time"><span></span></div>' +
      '<div class="gods-pad">' + SYMS.map(function (s) { return '<button type="button" class="gods-key k-' + s.k + '" data-k="' + s.k + '">' + s.g + "</button>"; }).join("") + "</div>" +
      '<p class="fx-msg" role="status" aria-live="polite"></p>' +
      '<div class="fx-foot"><span class="fx-me"></span><span class="fx-count">' + L(GT.count) + " : " + won + " / " + GODS.length + "</span></div>" +
      '<button type="button" class="fx-next">' + L(GT.start) + "</button>" + shopButton() + (won > 0 ? resetButton() : "");
    wireClose(); wireShop();
    wireReset("fx-gods", function () { cancelAnimationFrame(fight.raf); fightOpen(0); });
    panel.querySelectorAll(".gods-key").forEach(function (b) { b.addEventListener("click", function () { fightPress(b.dataset.k, b); }); });
    panel.querySelector(".fx-next").onclick = function () { this.hidden = true; fight.started = true; fightPrompt(); };
    fightPaint();
    gameStop = function () { if (fight) cancelAnimationFrame(fight.raf); fight = null; };
  }
  function fightPaint() {
    if (!panel || !fight) return;
    panel.querySelector(".gods-hp span").style.width = (Math.max(0, fight.hp) / GODS[fight.i].hp * 100) + "%";
    panel.querySelector(".fx-me").innerHTML = "Kratos " + pips(fight.kr, fight.maxKr, "❤️", '<span class="off">❤️</span>');
  }
  function fightPrompt() {
    if (!fight || fight.over) return;
    fight.want = pick(SYMS);
    var s = panel.querySelector(".gods-sym");
    s.textContent = fight.want.g; s.className = "gods-sym k-" + fight.want.k;
    s.parentNode.classList.remove("pop"); void s.offsetWidth; s.parentNode.classList.add("pop");
    fight.t0 = performance.now();
    cancelAnimationFrame(fight.raf);
    (function tick(now) {
      if (!fight || fight.over || !panel) return;
      var left = 1 - (now - fight.t0) / (fight.time * 1000);
      panel.querySelector(".gods-time span").style.width = Math.max(0, left * 100) + "%";
      if (left <= 0) { fightMiss(GT.miss); return; }
      fight.raf = requestAnimationFrame(tick);
    })(fight.t0);
  }
  function fightPress(k, btn) {
    if (!fight || !fight.started || fight.over || !fight.want) return;
    cancelAnimationFrame(fight.raf);
    // le symbole est « consommé » : les clics en trop avant le symbole suivant sont ignorés
    var want = fight.want; fight.want = null;
    var msg = panel.querySelector(".fx-msg");
    if (k === want.k) {
      fight.hp -= fight.dmg; snd("hit");
      var r = btn.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 26, 4.5);
      msg.textContent = L(GT.hit); msg.className = "fx-msg good";
      fightPaint();
      if (fight.hp <= 0) {
        fight.over = true;
        var won = Math.max(load("fx-gods", 0), fight.i + 1);
        save("fx-gods", won);
        addPoints(150 * (fight.i + 1));
        snd("win");
        var last = fight.i === GODS.length - 1;
        msg.innerHTML = '<span class="fx-big win">' + (last ? L(GT.zeus) : L(GODS[fight.i].n) + " " + L(GT.win)) + "</span>";
        panel.querySelector(".fx-count").textContent = L(GT.count) + " : " + won + " / " + GODS.length;
        fightNext(last ? L(GT.retry) : L(GT.next), last ? fight.i : fight.i + 1);
        return;
      }
      setTimeout(fightPrompt, 350);
    } else fightMiss(GT.wrong);
  }
  function fightMiss(text) {
    if (!fight || fight.over) return;
    cancelAnimationFrame(fight.raf);
    fight.want = null;
    fight.kr--; snd("miss"); shake();
    var msg = panel.querySelector(".fx-msg");
    msg.textContent = L(text); msg.className = "fx-msg bad";
    fightPaint();
    if (fight.kr <= 0) {
      fight.over = true;
      msg.innerHTML = '<span class="fx-big dead">' + L(GT.dead) + "</span>";
      fightNext(L(GT.retry), fight.i);
      return;
    }
    setTimeout(fightPrompt, 600);
  }
  function fightNext(label, i) {
    var b = panel.querySelector(".fx-next");
    b.textContent = label; b.hidden = false;
    b.onclick = function () { fightOpen(i); };
  }

  // =====================================================================
  // Dark Souls III : les Seigneurs des cendres
  // Un anneau se resserre sur la cible : faire une roulade (clic ou barre d'espace) quand il la touche.
  // Une esquive parfaite déclenche une riposte ; trop tôt ou trop tard, le boss frappe et on boit une fiole d'Estus.
  // =====================================================================
  var LORDS = [
    { n: { fr: "Iudex Gundyr", en: "Iudex Gundyr", es: "Iudex Gundyr" }, hp: 4, time: 1.45 },
    { n: { fr: "Vordt de la vallée Boréale", en: "Vordt of the Boreal Valley", es: "Vordt del Valle Boreal" }, hp: 5, time: 1.3 },
    { n: { fr: "Les Veilleurs des Abysses", en: "Abyss Watchers", es: "Los Vigilantes del Abismo" }, hp: 6, time: 1.15 },
    { n: { fr: "Pontife Sulyvahn", en: "Pontiff Sulyvahn", es: "Pontífice Sulyvahn" }, hp: 6, time: 1.05 },
    { n: { fr: "Le Roi sans nom", en: "Nameless King", es: "El Rey sin Nombre" }, hp: 8, time: .95 },
    { n: { fr: "L’Âme des cendres", en: "Soul of Cinder", es: "Alma de Ceniza" }, hp: 9, time: .85 }
  ];
  var DT = {
    title: { fr: "Les Seigneurs des cendres", en: "Lords of Cinder", es: "Señores de la Ceniza" },
    help: { fr: "Fais une roulade (bouton ou barre d’espace) quand l’anneau touche le cercle : esquive parfaite, puis riposte !", en: "Roll (button or space bar) when the ring touches the circle: perfect dodge, then riposte!", es: "Rueda (botón o barra espaciadora) cuando el anillo toque el círculo: ¡esquiva perfecta y contraataque!" },
    start: { fr: "⚔ Affronter", en: "⚔ Face", es: "⚔ Enfrentar" },
    roll: { fr: "Roulade", en: "Roll", es: "Rodar" },
    hit: { fr: "Esquive parfaite ! Riposte !", en: "Perfect dodge! Riposte!", es: "¡Esquiva perfecta! ¡Contraataque!" },
    early: { fr: "Trop tôt… le coup t’atteint !", en: "Too early… the blow hits you!", es: "Demasiado pronto… ¡el golpe te alcanza!" },
    late: { fr: "Trop tard… le coup t’atteint !", en: "Too late… the blow hits you!", es: "Demasiado tarde… ¡el golpe te alcanza!" },
    win: { fr: "HÉRITIER DU FEU DÉTRUIT", en: "HEIR OF FIRE DESTROYED", es: "HEREDERO DEL FUEGO DESTRUIDO" },
    last: { fr: "Le feu est lié. L’Âge du feu continue.", en: "The fire is linked. The Age of Fire goes on.", es: "El fuego está vinculado. La Era del Fuego continúa." },
    dead: { fr: "VOUS ÊTES MORT", en: "YOU DIED", es: "HAS MUERTO" },
    next: { fr: "Boss suivant ›", en: "Next boss ›", es: "Siguiente jefe ›" },
    retry: { fr: "Réessayer", en: "Try again", es: "Reintentar" },
    count: { fr: "Boss vaincus", en: "Bosses defeated", es: "Jefes derrotados" },
    phase: { fr: "Le boss entre dans sa seconde phase !", en: "The boss enters its second phase!", es: "¡El jefe entra en su segunda fase!" }
  };
  var ds = null;
  function dsOpen(i) {
    var won = load("fx-ds3", 0);
    if (i === undefined) i = Math.min(won, LORDS.length - 1);
    var B = LORDS[i], flasks = owned("estus") ? 4 : 3;
    ds = { i: i, hp: B.hp, es: flasks, maxEs: flasks, dmg: owned("cendre") ? 2 : 1, win: owned("anneau") ? .16 : .1, time: B.time, phase2: false, s: 3, raf: 0, on: false, over: false, started: false };
    panel.className = "fx-panel fx-ui fx-ds3";
    panel.innerHTML = closeBtn() +
      '<p class="fx-title">⚔ ' + L(DT.title) + "</p>" +
      '<p class="fx-foe">' + L(B.n) + '</p><div class="gods-hp ds-hp"><span></span></div>' +
      '<p class="fx-help">' + L(DT.help) + "</p>" +
      '<div class="ds-arena"><span class="ds-target"></span><span class="ds-ring"></span></div>' +
      '<button type="button" class="ds-roll">' + L(DT.roll) + "</button>" +
      '<p class="fx-msg" role="status" aria-live="polite"></p>' +
      '<div class="fx-foot"><span class="fx-me"></span><span class="fx-count">' + L(DT.count) + " : " + won + " / " + LORDS.length + "</span></div>" +
      '<button type="button" class="fx-next">' + L(DT.start) + "</button>" + shopButton() + (won > 0 ? resetButton() : "");
    wireClose(); wireShop();
    wireReset("fx-ds3", function () { cancelAnimationFrame(ds.raf); dsOpen(0); });
    panel.querySelector(".ds-roll").addEventListener("click", dsRoll);
    panel.querySelector(".fx-next").onclick = function () { this.hidden = true; ds.started = true; dsAttack(); };
    dsPaint();
    gameStop = function () { if (ds) cancelAnimationFrame(ds.raf); ds = null; };
  }
  function dsPaint() {
    if (!panel || !ds) return;
    panel.querySelector(".ds-hp span").style.width = (Math.max(0, ds.hp) / LORDS[ds.i].hp * 100) + "%";
    panel.querySelector(".fx-me").innerHTML = L({ fr: "Estus ", en: "Estus ", es: "Estus " }) + pips(ds.es, ds.maxEs, "🧪", '<span class="off">🧪</span>');
  }
  // Chaque attaque a sa propre vitesse ; à partir du 2e boss, certaines sont retardées
  // (l'anneau s'arrête un instant puis repart plus vite), comme les coups piégeux des boss
  function dsAttack() {
    if (!ds || ds.over || !panel) return;
    var dur = ds.time * rnd(.75, 1.15) * (ds.phase2 ? .8 : 1) * 1000;
    var feint = ds.i >= 1 && Math.random() < .25 + ds.i * .07;
    var feintAt = rnd(1.5, 2.3), pause = rnd(250, 600), paused = 0, done = false;
    ds.on = true; ds.s = 3;
    var ring = panel.querySelector(".ds-ring"), last = performance.now(), prog = 0;
    cancelAnimationFrame(ds.raf);
    (function tick(now) {
      if (!ds || ds.over || !panel || !ds.on) return;
      var dt = (now || performance.now()) - last; last = now || performance.now();
      if (feint && !done && ds.s <= feintAt) {
        paused += dt;
        if (paused >= pause) { done = true; dur *= .7; }
      } else prog += dt / dur;
      ds.s = 3 - 2.4 * Math.min(1, prog);
      ring.style.transform = "translate(-50%, -50%) scale(" + ds.s.toFixed(3) + ")";
      if (ds.s <= 1 - ds.win - .02) { dsHurt(DT.late); return; }
      ds.raf = requestAnimationFrame(tick);
    })(last);
  }
  function dsRoll() {
    if (!ds || !ds.started || ds.over || !ds.on) return;
    var s = ds.s;
    ds.on = false; cancelAnimationFrame(ds.raf);
    var msg = panel.querySelector(".fx-msg");
    if (Math.abs(s - 1) <= ds.win) {
      ds.hp -= ds.dmg; snd("hit");
      var r = panel.querySelector(".ds-target").getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 26, 4.5);
      addPoints(20);
      msg.textContent = L(DT.hit); msg.className = "fx-msg good";
      dsPaint();
      if (ds.hp <= 0) {
        ds.over = true;
        var won = Math.max(load("fx-ds3", 0), ds.i + 1);
        save("fx-ds3", won);
        addPoints(400 * (ds.i + 1));
        snd("win");
        var last = ds.i === LORDS.length - 1;
        msg.innerHTML = '<span class="fx-big win">' + L(last ? DT.last : DT.win) + "</span>";
        panel.querySelector(".fx-count").textContent = L(DT.count) + " : " + won + " / " + LORDS.length;
        dsNext(last ? L(DT.retry) : L(DT.next), last ? ds.i : ds.i + 1);
        return;
      }
      // seconde phase à mi-vie (à partir du 4e boss) : il frappe plus vite
      if (ds.i >= 3 && !ds.phase2 && ds.hp <= LORDS[ds.i].hp / 2) {
        ds.phase2 = true; shake();
        msg.textContent = L(DT.phase); msg.className = "fx-msg bad";
        setTimeout(dsAttack, 900);
        return;
      }
      // à partir du 3e boss, des enchaînements presque sans pause
      setTimeout(dsAttack, ds.i >= 2 && Math.random() < .45 ? 200 : rnd(400, 700));
    } else dsHurt(s > 1 ? DT.early : DT.late);
  }
  function dsHurt(text) {
    if (!ds || ds.over) return;
    ds.on = false; cancelAnimationFrame(ds.raf);
    ds.es--; snd("miss"); shake();
    var msg = panel.querySelector(".fx-msg");
    msg.textContent = L(text); msg.className = "fx-msg bad";
    dsPaint();
    if (ds.es <= 0) {
      ds.over = true;
      msg.innerHTML = '<span class="fx-big dead">' + L(DT.dead) + "</span>";
      dsNext(L(DT.retry), ds.i);
      return;
    }
    setTimeout(dsAttack, 800);
  }
  function dsNext(label, i) {
    var b = panel.querySelector(".fx-next");
    b.textContent = label; b.hidden = false;
    b.onclick = function () { dsOpen(i); };
  }
  document.addEventListener("keydown", function (e) {
    if (e.code !== "Space" || !ds || !panel || !ds.started) return;
    e.preventDefault(); dsRoll();
  });

  // =====================================================================
  // Slime Rancher : les slimes de l'en-tête (ils suivent la souris des yeux) et le ranch
  // =====================================================================
  var SLIMES = [
    { id: "rose", n: { fr: "Slime rose", en: "Pink slime", es: "Slime rosa" }, body: "#ff7ac8", light: "#ffd0ec", dark: "#d94fa3", eats: "all", plort: 5 },
    { id: "roche", n: { fr: "Slime roche", en: "Rock slime", es: "Slime roca" }, body: "#7f9bb8", light: "#d0dde9", dark: "#4f6680", eats: "veg", plort: 10, deco: "rock" },
    { id: "tigre", n: { fr: "Slime tigré", en: "Tabby slime", es: "Slime atigrado" }, body: "#ff9f43", light: "#ffd8a8", dark: "#b8621a", eats: "meat", plort: 15, deco: "tabby" },
    { id: "miel", n: { fr: "Slime miel", en: "Honey slime", es: "Slime miel" }, body: "#ffc94a", light: "#fff0c2", dark: "#c98d0a", eats: "fruit", plort: 25, deco: "honey" }
  ];
  var PHOSPHO = { id: "phospho", n: { fr: "Slime phosphorescent", en: "Phosphor slime", es: "Slime fosforescente" }, body: "#7af5ff", light: "#e6feff", dark: "#1fb3c4", eats: "fruit", plort: 30, deco: "glow" };
  var BOUM = { id: "boum", n: { fr: "Slime boum", en: "Boom slime", es: "Slime bum" }, body: "#ff6a4a", light: "#ffc9bb", dark: "#6a1408", eats: "meat", plort: 45, deco: "boom" };
  function ranchSlimes() { return SLIMES.concat(owned("phospho") ? [PHOSPHO] : [], owned("boum") ? [BOUM] : []); }
  function plortValue(t) { return t.plort * (owned("marche") ? 2 : 1); }
  var LARGO = { id: "largo", body: "#ff7ac8", light: "#ffd0ec", dark: "#4f6680", deco: "rock", plort: 40 };
  var GOLD = { id: "or", body: "#ffd34d", light: "#fff6c9", dark: "#d4a017", plort: 100 };
  var FOODS = [
    { k: "veg", g: "🥕", n: { fr: "Légume", en: "Veggie", es: "Verdura" } },
    { k: "fruit", g: "🍓", n: { fr: "Fruit", en: "Fruit", es: "Fruta" } },
    { k: "meat", g: "🐔", n: { fr: "Viande", en: "Meat", es: "Carne" } }
  ];
  function slimeSvg(t) {
    var deco = "";
    if (t.deco === "rock") deco = '<path d="M14 15 L17 4 L23 12 L29 1 L34 11 L41 3 L44 13 L48 9 L47 19 Z" fill="' + t.dark + '"/>';
    if (t.deco === "tabby") deco = '<path d="M11 18 L9 3 L23 10 Z M49 18 L51 3 L37 10 Z" fill="' + t.body + '"/><path d="M26 8 L27 15 M34 8 L33 15 M30 7 L30 14" stroke="' + t.dark + '" stroke-width="2.4" stroke-linecap="round"/>';
    if (t.deco === "honey") deco = '<path d="M18 9 Q18 16 21 16 Q24 16 23 9 Z M38 8 Q37 13 40 13 Q43 13 42 8 Z" fill="' + t.dark + '" opacity=".8"/>';
    if (t.deco === "glow") deco = '<circle cx="14" cy="12" r="2" fill="#fff"/><circle cx="46" cy="16" r="1.6" fill="#fff"/><circle cx="40" cy="8" r="1.2" fill="#fff"/>';
    if (t.deco === "boom") deco = '<path d="M14 22 L20 26 L16 32 M46 22 L40 27 L45 33 M28 10 L31 16 L27 19" fill="none" stroke="' + t.dark + '" stroke-width="2" stroke-linecap="round"/>';
    var crown = t.id === "or" ? '<path d="M20 8 L22 1 L26 6 L30 0 L34 6 L38 1 L40 8 Z" fill="#fff6c9" stroke="#d4a017" stroke-width="1"/>' : "";
    return '<svg viewBox="0 0 60 50" aria-hidden="true"><path d="M6 46 C2 30 12 6 30 6 C48 6 58 30 54 46 Z" fill="' + t.body + '"/>' + deco + crown +
      '<ellipse cx="20" cy="17" rx="6" ry="3" fill="' + t.light + '" opacity=".8"/>' +
      '<ellipse cx="22" cy="28" rx="4" ry="5" fill="#fff" opacity=".35"/><ellipse cx="38" cy="28" rx="4" ry="5" fill="#fff" opacity=".35"/>' +
      '<g class="sl-eyes"><ellipse cx="22" cy="28" rx="3.2" ry="4.4" fill="#2a1a2e"/><ellipse cx="38" cy="28" rx="3.2" ry="4.4" fill="#2a1a2e"/>' +
      '<circle cx="23" cy="26.5" r="1.2" fill="#fff"/><circle cx="39" cy="26.5" r="1.2" fill="#fff"/></g>' +
      '<path d="M25 35 Q30 40 35 35" fill="none" stroke="#2a1a2e" stroke-width="2.2" stroke-linecap="round"/></svg>';
  }
  var slimeField = null, goldTimer = 0;
  function addHeroSlime(t, left, big) {
    var d = el("button", "sl-slime" + (big ? " sl-big" : "") + (t.deco === "glow" ? " sl-glow" : ""), slimeSvg(t));
    d.type = "button";
    d.setAttribute("aria-label", t.n ? L(t.n) : "slime");
    d.style.left = left + "%";
    d.style.animationDelay = (Math.random() * 1.2).toFixed(2) + "s";
    d.addEventListener("click", function (e) {
      d.classList.remove("squish"); void d.offsetWidth; d.classList.add("squish");
      var r = d.getBoundingClientRect();
      flyTo(r.left + r.width / 2, r.top, "plort", function () { addPoints(plortValue(t)); snd("coin"); });
    });
    slimeField.appendChild(d);
    return d;
  }
  function startSlimes() {
    var hero = document.querySelector(".hero");
    if (!hero || slimeField) return;
    slimeField = el("div", "sl-field");
    hero.insertBefore(slimeField, hero.firstChild);
    [58, 68, 78, 88].forEach(function (left, i) { addHeroSlime(SLIMES[i], left); });
    if (load("fx-largo", false)) addHeroSlime(LARGO, 46, true);
    if (owned("phospho")) addHeroSlime(PHOSPHO, 36);
    if (owned("boum")) addHeroSlime(BOUM, 26);
    if (!calm) goldTimer = setTimeout(goldSlime, rnd(12000, 20000));
  }
  function stopSlimes() { clearTimeout(goldTimer); if (slimeField) { slimeField.remove(); slimeField = null; } }
  // Un slime doré traverse l'en-tête de temps en temps : vite, il faut l'attraper !
  function goldSlime() {
    if (!slimeField || theme() !== "slime") return;
    var g = addHeroSlime(GOLD, -10);
    g.classList.add("sl-gold");
    g.addEventListener("click", function () {
      var r = g.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 40, 5);
      snd("win");
      bubble({ fr: "✨ Slime doré attrapé ! +100", en: "✨ Gold slime caught! +100", es: "✨ ¡Slime dorado atrapado! +100" }[html.lang]);
      setTimeout(function () { g.remove(); }, 300);
    });
    setTimeout(function () { g.remove(); }, 9000);
    goldTimer = setTimeout(goldSlime, rnd(25000, 40000));
  }
  // Les yeux des slimes suivent la souris
  if (finePointer) window.addEventListener("mousemove", function (e) {
    if (!slimeField) return;
    slimeField.querySelectorAll(".sl-slime").forEach(function (s) {
      var r = s.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      var d = Math.max(1, Math.sqrt(dx * dx + dy * dy)), k = Math.min(2.6, d / 60);
      var eyes = s.querySelector(".sl-eyes");
      if (eyes) eyes.setAttribute("transform", "translate(" + (dx / d * k).toFixed(2) + " " + (dy / d * k).toFixed(2) + ")");
    });
  }, { passive: true });

  var RT = {
    title: { fr: "Mon ranch", en: "My ranch", es: "Mi rancho" },
    help: { fr: "Choisis une nourriture, puis donne-la au bon slime : chacun a ses goûts ! Un slime content fait un plort.", en: "Pick some food, then give it to the right slime: each one has its own taste! A happy slime makes a plort.", es: "Elige una comida y dásela al slime correcto: ¡cada uno tiene sus gustos! Un slime contento hace un plort." },
    pickFirst: { fr: "Choisis d’abord une nourriture 🥕 🍓 🐔", en: "Pick some food first 🥕 🍓 🐔", es: "Primero elige una comida 🥕 🍓 🐔" },
    full: { fr: "Ce slime n’a plus faim, reviens dans un instant.", en: "This slime isn’t hungry anymore, come back in a moment.", es: "Este slime ya no tiene hambre, vuelve en un momento." },
    yum: { fr: "Miam ! Un plort de plus.", en: "Yum! One more plort.", es: "¡Ñam! Un plort más." },
    hungry: { fr: "A faim", en: "Hungry", es: "Hambre" },
    happy: { fr: "Content ♥", en: "Happy ♥", es: "Contento ♥" },
    eats: { all: { fr: "mange de tout", en: "eats everything", es: "come de todo" }, veg: { fr: "ne mange que des légumes 🥕", en: "only eats veggies 🥕", es: "solo come verduras 🥕" },
            fruit: { fr: "ne mange que des fruits 🍓", en: "only eats fruit 🍓", es: "solo come fruta 🍓" }, meat: { fr: "ne mange que de la viande 🐔", en: "only eats meat 🐔", es: "solo come carne 🐔" } },
    beurk: { fr: "Beurk ! ", en: "Yuck! ", es: "¡Puaj! " },
    plorts: { fr: "Plorts vendus", en: "Plorts sold", es: "Plorts vendidos" },
    largo: { fr: "Objectif : 250 Newbucks pour faire naître un Largo !", en: "Goal: 250 Newbucks to hatch a Largo!", es: "¡Objetivo: 250 Newbucks para que nazca un Largo!" }
  };
  var ranch = null;
  function ranchOpen() {
    ranch = { food: null, full: {} };
    var known = load("fx-diets", []);
    panel.className = "fx-panel fx-ui fx-ranch";
    panel.innerHTML = closeBtn() +
      '<p class="fx-title">🥕 ' + L(RT.title) + "</p>" +
      '<p class="fx-help">' + L(RT.help) + "</p>" +
      '<div class="ranch-foods">' + FOODS.map(function (f) { return '<button type="button" class="ranch-food" data-k="' + f.k + '"><span>' + f.g + "</span>" + L(f.n) + "</button>"; }).join("") + "</div>" +
      '<div class="ranch-pens">' + ranchSlimes().map(function (s) {
        return '<button type="button" class="ranch-pen" data-id="' + s.id + '"><span class="ranch-slime">' + slimeSvg(s) + "</span>" +
               '<span class="ranch-name">' + L(s.n) + '</span><span class="ranch-diet">' + (known.indexOf(s.id) > -1 ? L(RT.eats[s.eats]) : "?") + "</span>" +
               '<span class="ranch-state">' + L(RT.hungry) + "</span></button>";
      }).join("") + "</div>" +
      '<p class="fx-msg" role="status" aria-live="polite">' + (load("fx-largo", false) ? "" : L(RT.largo)) + "</p>" +
      '<div class="fx-foot"><span class="fx-count">' + L(RT.plorts) + " : " + load("fx-plorts", 0) + "</span></div>" + shopButton();
    wireClose(); wireShop();
    panel.querySelectorAll(".ranch-food").forEach(function (b) {
      b.addEventListener("click", function () {
        panel.querySelectorAll(".ranch-food").forEach(function (o) { o.classList.toggle("sel", o === b); });
        ranch.food = b.dataset.k;
      });
    });
    panel.querySelectorAll(".ranch-pen").forEach(function (b) { b.addEventListener("click", function () { ranchFeed(b); }); });
    gameStop = function () { ranch = null; };
  }
  function ranchFeed(pen) {
    if (!ranch) return;
    var s = ranchSlimes().filter(function (x) { return x.id === pen.dataset.id; })[0];
    var msg = panel.querySelector(".fx-msg");
    if (!ranch.food) { msg.textContent = L(RT.pickFirst); msg.className = "fx-msg"; return; }
    if (ranch.full[s.id] > Date.now()) { msg.textContent = L(RT.full); msg.className = "fx-msg"; return; }
    var known = load("fx-diets", []);
    if (known.indexOf(s.id) < 0) { known.push(s.id); save("fx-diets", known); }
    pen.querySelector(".ranch-diet").textContent = L(RT.eats[s.eats]);
    if (s.eats === "all" || s.eats === ranch.food) {
      ranch.full[s.id] = Date.now() + 4000;
      pen.classList.add("happy");
      pen.querySelector(".ranch-state").textContent = L(RT.happy);
      snd("hit");
      msg.textContent = L(RT.yum) + " +" + plortValue(s); msg.className = "fx-msg good";
      save("fx-plorts", load("fx-plorts", 0) + 1);
      panel.querySelector(".fx-count").textContent = L(RT.plorts) + " : " + load("fx-plorts", 0);
      var r = pen.getBoundingClientRect();
      flyTo(r.left + r.width / 2, r.top + 20, "plort", function () { addPoints(plortValue(s)); snd("coin"); });
      setTimeout(function () {
        if (!panel || !pen.isConnected) return;
        pen.classList.remove("happy");
        pen.querySelector(".ranch-state").textContent = L(RT.hungry);
      }, 4000);
    } else {
      snd("miss");
      pen.classList.remove("yuck"); void pen.offsetWidth; pen.classList.add("yuck");
      msg.textContent = L(RT.beurk) + L(s.n) + " " + L(RT.eats[s.eats]); msg.className = "fx-msg bad";
    }
  }

  // =====================================================================
  // Boutique : dépenser ses Échos de sang, Orbes rouges ou Newbucks
  // =====================================================================
  var SHOP = {
    lunesang: [
      { id: "fiole", g: "🧪", price: 1500, n: { fr: "Fiole de sang en plus", en: "Extra blood vial", es: "Vial de sangre extra" }, d: { fr: "La chasse commence avec 4 fioles au lieu de 3.", en: "The hunt starts with 4 vials instead of 3.", es: "La caza empieza con 4 viales en vez de 3." } },
      { id: "rune", g: "👁️", price: 2500, n: { fr: "Rune « Œil du chasseur »", en: "“Hunter’s Eye” rune", es: "Runa «Ojo del cazador»" }, d: { fr: "La zone rouge est plus large : plus facile de toucher.", en: "The red zone is wider: easier to hit.", es: "La zona roja es más ancha: más fácil acertar." } },
      { id: "lame", g: "⚔️", price: 4000, n: { fr: "Lame sacrée de Ludwig", en: "Ludwig’s Holy Blade", es: "Espada Sagrada de Ludwig" }, d: { fr: "Chaque attaque viscérale compte double.", en: "Every visceral attack counts double.", es: "Cada ataque visceral cuenta doble." } }
    ],
    gow3: [
      { id: "toison", g: "🐏", price: 300, n: { fr: "Toison d’or", en: "Golden Fleece", es: "Vellocino de oro" }, d: { fr: "Kratos a 4 cœurs au lieu de 3.", en: "Kratos has 4 hearts instead of 3.", es: "Kratos tiene 4 corazones en vez de 3." } },
      { id: "bottes", g: "👟", price: 500, n: { fr: "Bottes d’Hermès", en: "Boots of Hermes", es: "Botas de Hermes" }, d: { fr: "Plus de temps pour appuyer sur le bon bouton.", en: "More time to press the right button.", es: "Más tiempo para pulsar el botón correcto." } },
      { id: "arc", g: "🏹", price: 800, n: { fr: "Arc d’Apollon", en: "Bow of Apollo", es: "Arco de Apolo" }, d: { fr: "Chaque coup enlève 2 points de vie au dieu.", en: "Every blow takes 2 health points from the god.", es: "Cada golpe le quita 2 puntos de vida al dios." } }
    ],
    slime: [
      { id: "phospho", g: "✨", price: 150, n: { fr: "Slime phosphorescent", en: "Phosphor slime", es: "Slime fosforescente" }, d: { fr: "Un slime qui brille, pour le ranch et l’en-tête. Il aime les fruits.", en: "A glowing slime for the ranch and the header. It loves fruit.", es: "Un slime que brilla, para el rancho y la cabecera. Le encanta la fruta." } },
      { id: "boum", g: "💥", price: 300, n: { fr: "Slime boum", en: "Boom slime", es: "Slime bum" }, d: { fr: "Un slime explosif qui aime la viande. Ses plorts valent cher.", en: "An explosive slime that loves meat. Its plorts are worth a lot.", es: "Un slime explosivo al que le encanta la carne. Sus plorts valen mucho." } },
      { id: "marche", g: "📈", price: 500, n: { fr: "Bon plan au marché", en: "Market deal", es: "Chollo en el mercado" }, d: { fr: "Tous les plorts rapportent deux fois plus.", en: "All plorts are worth twice as much.", es: "Todos los plorts valen el doble." } }
    ]
  };
  SHOP.astrobot = [
    { id: "jetpack", g: "🎒", price: 25, n: { fr: "Réacteur dorsal", en: "Jetpack", es: "Mochila propulsora" }, d: { fr: "5 secondes de plus pour sauver les bots.", en: "5 more seconds to rescue the bots.", es: "5 segundos más para rescatar a los bots." } },
    { id: "gant", g: "🥊", price: 40, n: { fr: "Gant de boxe à ressort", en: "Spring-loaded boxing glove", es: "Guante de boxeo con muelle" }, d: { fr: "Chaque bot touché compte double.", en: "Every bot you tap counts double.", es: "Cada bot que toques cuenta doble." } },
    { id: "radar", g: "📡", price: 60, n: { fr: "Radar à bots", en: "Bot radar", es: "Radar de bots" }, d: { fr: "Les bots restent plus longtemps hors des cratères.", en: "Bots stay out of the craters longer.", es: "Los bots se quedan más tiempo fuera de los cráteres." } }
  ];
  SHOP.ds3 = [
    { id: "estus", g: "🧪", price: 2000, n: { fr: "Fiole d’Estus en plus", en: "Extra Estus Flask", es: "Frasco de Estus extra" }, d: { fr: "Le combat commence avec 4 fioles au lieu de 3.", en: "The fight starts with 4 flasks instead of 3.", es: "El combate empieza con 4 frascos en vez de 3." } },
    { id: "anneau", g: "💍", price: 3500, n: { fr: "Anneau de l’esquive", en: "Ring of the Dodge", es: "Anillo de la esquiva" }, d: { fr: "Le moment parfait pour la roulade dure plus longtemps.", en: "The perfect moment to roll lasts longer.", es: "El momento perfecto para rodar dura más." } },
    { id: "cendre", g: "🗡️", price: 6000, n: { fr: "Lame de cendre", en: "Ashen Blade", es: "Hoja de ceniza" }, d: { fr: "Chaque riposte compte double.", en: "Every riposte counts double.", es: "Cada contraataque cuenta doble." } }
  ];
  var ST = {
    title: { fr: "Boutique", en: "Shop", es: "Tienda" },
    open: { fr: "🛒 Boutique", en: "🛒 Shop", es: "🛒 Tienda" },
    back: { fr: "‹ Retour au jeu", en: "‹ Back to the game", es: "‹ Volver al juego" },
    buy: { fr: "Acheter", en: "Buy", es: "Comprar" },
    owned: { fr: "✓ Acheté", en: "✓ Owned", es: "✓ Comprado" },
    poor: { fr: "Pas assez…", en: "Not enough…", es: "No alcanza…" },
    done: { fr: "Acheté : ", en: "Bought: ", es: "Comprado: " },
    help: { fr: "Gagne de l’argent en jouant, puis achète des améliorations. Elles restent pour toujours.", en: "Earn money by playing, then buy upgrades. They stay forever.", es: "Gana dinero jugando y compra mejoras. Se quedan para siempre." }
  };
  function owned(id) { return load("fx-shop", []).indexOf(id) > -1; }
  function shopButton() { return '<button type="button" class="fx-shop-btn">' + L(ST.open) + "</button>"; }
  function wireShop() { var b = panel.querySelector(".fx-shop-btn"); if (b) b.addEventListener("click", shopOpen); }
  function shopOpen() {
    if (gameStop) { gameStop(); gameStop = null; }
    var th = theme(), c = COUNTER[th], money = load(c.key, 0);
    panel.className = "fx-panel fx-ui fx-shop fx-shop-" + th;
    panel.innerHTML = closeBtn() +
      '<p class="fx-title">🛒 ' + L(ST.title) + "</p>" +
      '<p class="fx-help">' + L(ST.help) + "</p>" +
      '<p class="fx-wallet">' + c.icon + " <b>" + money.toLocaleString(html.lang || "fr") + "</b> " + L(c.label) + "</p>" +
      '<div class="shop-list">' + SHOP[th].map(function (it) {
        var has = owned(it.id), can = money >= it.price;
        return '<div class="shop-item' + (has ? " has" : "") + '"><span class="shop-ico">' + it.g + '</span><span class="shop-txt"><b>' + L(it.n) + "</b><small>" + L(it.d) + "</small></span>" +
               '<button type="button" class="shop-buy" data-id="' + it.id + '"' + (has || !can ? " disabled" : "") + ">" +
               (has ? L(ST.owned) : (can ? L(ST.buy) : L(ST.poor)) + "<br><small>" + c.icon + " " + it.price.toLocaleString(html.lang || "fr") + "</small>") + "</button></div>";
      }).join("") + "</div>" +
      '<p class="fx-msg" role="status" aria-live="polite"></p>' +
      '<button type="button" class="fx-next">' + L(ST.back) + "</button>";
    wireClose();
    panel.querySelector(".fx-next").addEventListener("click", function () { GAMES[th].open(); });
    panel.querySelectorAll(".shop-buy").forEach(function (b) {
      b.addEventListener("click", function () {
        var it = SHOP[th].filter(function (x) { return x.id === b.dataset.id; })[0];
        if (owned(it.id) || load(c.key, 0) < it.price) return;
        var list = load("fx-shop", []); list.push(it.id); save("fx-shop", list);
        addPoints(-it.price);
        snd("win");
        var r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 40, 5);
        if (th === "slime" && slimeField && (it.id === "phospho" || it.id === "boum")) addHeroSlime(it.id === "phospho" ? PHOSPHO : BOUM, it.id === "phospho" ? 36 : 26);
        shopOpen();
        panel.querySelector(".fx-msg").textContent = L(ST.done) + L(it.n) + " ✓";
        panel.querySelector(".fx-msg").className = "fx-msg good";
      });
    });
  }

  // =====================================================================
  // Mini-jeu d'Astro Bot : le sauvetage des bots
  // Des bots sortent des cratères : les toucher avant qu'ils redescendent. Les aliens font perdre 2 secondes.
  // =====================================================================
  var RS = {
    title: { fr: "Sauvetage des bots", en: "Bot rescue", es: "Rescate de bots" },
    help: { fr: "Touche les bots 🤖 qui sortent des cratères avant qu’ils redescendent ! Évite les aliens 👾 : ils font perdre 2 secondes.", en: "Tap the bots 🤖 popping out of the craters before they drop back! Avoid the aliens 👾: they cost you 2 seconds.", es: "¡Toca los bots 🤖 que salen de los cráteres antes de que vuelvan a bajar! Evita a los alienígenas 👾: te quitan 2 segundos." },
    start: { fr: "🚀 Lancer le sauvetage", en: "🚀 Start the rescue", es: "🚀 Empezar el rescate" },
    again: { fr: "🚀 Rejouer", en: "🚀 Play again", es: "🚀 Jugar otra vez" },
    score: { fr: "Bots sauvés", en: "Bots rescued", es: "Bots rescatados" },
    best: { fr: "Record", en: "Best", es: "Récord" },
    record: { fr: " Nouveau record !", en: " New record!", es: " ¡Nuevo récord!" },
    alien: { fr: "Aïe, un alien ! −2 s", en: "Ouch, an alien! −2 s", es: "¡Ay, un alienígena! −2 s" },
    gold: { fr: "✨ Bot doré ! +5", en: "✨ Golden bot! +5", es: "✨ ¡Bot dorado! +5" },
    combo: { fr: "🔥 Combo ×2 !", en: "🔥 Combo ×2!", es: "🔥 ¡Combo ×2!" },
    tip: { fr: "Astuce : 5 bots d’affilée sans toucher d’alien = combo ×2. Les bots dorés valent 5.", en: "Tip: 5 bots in a row without hitting an alien = combo ×2. Golden bots are worth 5.", es: "Consejo: 5 bots seguidos sin tocar un alienígena = combo ×2. Los bots dorados valen 5." }
  };
  function rsEnd(n) {
    var s = n > 1 ? "s" : "";
    return L({ fr: "Fin du sauvetage : " + n + " bot" + s + " sauvé" + s + " !", en: "Rescue over: " + n + " bot" + s + " rescued!", es: "Fin del rescate: ¡" + n + " bot" + s + " rescatado" + s + "!" });
  }
  var rescue = null;
  function rescueOpen() {
    var best = load("fx-bots-best", 0), holes = "";
    for (var i = 0; i < 9; i++) holes += '<button type="button" class="rs-hole" data-i="' + i + '"><span class="rs-pop"></span></button>';
    rescue = { on: false, score: 0, left: 0, total: 0, spawnT: 0, raf: 0, last: 0 };
    panel.className = "fx-panel fx-ui fx-rescue";
    panel.innerHTML = closeBtn() +
      '<p class="fx-title">🚀 ' + L(RS.title) + "</p>" +
      '<p class="fx-help">' + L(RS.help) + "<br>" + L(RS.tip) + "</p>" +
      '<div class="rs-time"><span></span></div><div class="rs-grid">' + holes + "</div>" +
      '<p class="fx-msg" role="status" aria-live="polite"></p>' +
      '<div class="fx-foot"><span class="rs-score">' + L(RS.score) + " : 0</span><span class=\"rs-best\">" + L(RS.best) + " : " + best + "</span></div>" +
      '<button type="button" class="fx-next">' + L(RS.start) + "</button>" + shopButton();
    wireClose(); wireShop();
    panel.querySelectorAll(".rs-hole").forEach(function (h) { h.addEventListener("click", function () { rescueHit(h); }); });
    panel.querySelector(".fx-next").onclick = function () { this.hidden = true; rescueStart(); };
    gameStop = function () { if (rescue) cancelAnimationFrame(rescue.raf); rescue = null; };
  }
  function rescueStart() {
    rescue.on = true; rescue.score = 0; rescue.combo = 0; rescue.total = 20 + (owned("jetpack") ? 5 : 0); rescue.left = rescue.total; rescue.last = 0; rescue.spawnT = 0;
    panel.querySelector(".fx-msg").textContent = "";
    panel.querySelector(".rs-score").textContent = L(RS.score) + " : 0";
    panel.querySelectorAll(".rs-hole").forEach(function (h) { h.dataset.kind = ""; h.classList.remove("up"); });
    cancelAnimationFrame(rescue.raf);
    rescue.raf = requestAnimationFrame(rescueLoop);
  }
  function rescueLoop(t) {
    if (!rescue || !panel) return;
    if (!rescue.last) rescue.last = t;
    var dt = Math.min(.05, (t - rescue.last) / 1000); rescue.last = t;
    rescue.left -= dt;
    panel.querySelector(".rs-time span").style.width = Math.max(0, rescue.left / rescue.total * 100) + "%";
    var now = t / 1000;
    panel.querySelectorAll(".rs-hole.up").forEach(function (h) { if (now > +h.dataset.until) { h.classList.remove("up"); h.dataset.kind = ""; } });
    rescue.spawnT -= dt;
    if (rescue.spawnT <= 0) {
      rescue.spawnT = rnd(.45, .8);
      var free = [].filter.call(panel.querySelectorAll(".rs-hole"), function (h) { return !h.classList.contains("up"); });
      if (free.length) {
        // les bots restent moins longtemps quand le temps passe (plus longtemps avec le radar)
        var stay = (owned("radar") ? 1.6 : 1.1) * (.6 + .4 * rescue.left / rescue.total);
        var h = pick(free), roll = Math.random(), kind = roll < .15 ? "alien" : roll < .21 ? "gold" : "bot";
        h.dataset.kind = kind;
        h.classList.toggle("gold", kind === "gold");
        h.querySelector(".rs-pop").textContent = kind === "alien" ? "👾" : "🤖";
        h.dataset.until = now + stay;
        h.classList.add("up");
      }
    }
    if (rescue.left <= 0) { rescueEnd(); return; }
    rescue.raf = requestAnimationFrame(rescueLoop);
  }
  function rescueHit(h) {
    if (!rescue || !rescue.on || !h.classList.contains("up")) return;
    var msg = panel.querySelector(".fx-msg");
    h.classList.remove("up");
    if (h.dataset.kind === "alien") {
      rescue.left = Math.max(0, rescue.left - 2); rescue.combo = 0; snd("miss"); shake();
      msg.textContent = L(RS.alien); msg.className = "fx-msg bad";
    } else {
      var gold = h.dataset.kind === "gold", r = h.getBoundingClientRect();
      rescue.combo++;
      var n = (gold ? 5 : 1) * (owned("gant") ? 2 : 1) * (rescue.combo >= 5 ? 2 : 1);
      rescue.score += n; snd(gold ? "win" : "hit");
      if (gold) { msg.textContent = L(RS.gold); msg.className = "fx-msg good"; }
      else if (rescue.combo === 5) { msg.textContent = L(RS.combo); msg.className = "fx-msg good"; }
      burst(r.left + r.width / 2, r.top + r.height / 2, 16, 3);
      flyTo(r.left + r.width / 2, r.top + r.height / 2, "bot", function () { addPoints(n); });
      panel.querySelector(".rs-score").textContent = L(RS.score) + " : " + rescue.score + (rescue.combo >= 5 ? " 🔥" : "");
    }
    h.dataset.kind = ""; h.classList.remove("gold");
  }
  function rescueEnd() {
    rescue.on = false;
    panel.querySelectorAll(".rs-hole").forEach(function (h) { h.classList.remove("up"); });
    var best = load("fx-bots-best", 0), rec = rescue.score > best;
    if (rec) save("fx-bots-best", rescue.score);
    snd("win");
    var msg = panel.querySelector(".fx-msg");
    var stars = rescue.score >= 25 ? 3 : rescue.score >= 12 ? 2 : 1;
    msg.innerHTML = '<span class="rs-stars">' + pips(stars, 3, "⭐", '<span class="off">⭐</span>') + '</span><span class="fx-big win">' + rsEnd(rescue.score) + "</span>" + (rec ? L(RS.record) : "");
    msg.className = "fx-msg good";
    panel.querySelector(".rs-best").textContent = L(RS.best) + " : " + Math.max(best, rescue.score);
    var b = panel.querySelector(".fx-next");
    b.textContent = L(RS.again); b.hidden = false;
    b.onclick = function () { this.hidden = true; rescueStart(); };
  }

  // =====================================================================
  // Astro Bot : l'en-tête vivant (robot qui vole, étoiles filantes) et les bots cachés dans le site
  // Le robot est un dessin original (antenne, visière avec un sourire, joues orange)
  // =====================================================================
  var ROBOT = '<svg viewBox="0 0 60 78" aria-hidden="true">' +
    '<line x1="30" y1="10" x2="30" y2="3" stroke="#c9d8f5" stroke-width="2.5" stroke-linecap="round"/><circle class="ab-tip" cx="30" cy="3" r="3.2" fill="#ffb347"/>' +
    '<rect x="11" y="10" width="38" height="30" rx="11" fill="#f4f7ff" stroke="#c9d8f5" stroke-width="1.5"/>' +
    '<rect x="16" y="16" width="28" height="16" rx="7" fill="#0f1a3d"/>' +
    '<circle cx="24" cy="23" r="2.6" fill="#7fd0ff"/><circle cx="36" cy="23" r="2.6" fill="#7fd0ff"/>' +
    '<path d="M26 28 Q30 31 34 28" stroke="#7fd0ff" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
    '<circle cx="14.5" cy="30" r="2.4" fill="#ff9f43" opacity=".9"/><circle cx="45.5" cy="30" r="2.4" fill="#ff9f43" opacity=".9"/>' +
    '<rect x="19" y="41" width="22" height="17" rx="6" fill="#f4f7ff" stroke="#c9d8f5" stroke-width="1.5"/><circle cx="30" cy="49" r="3" fill="#1f6bff"/>' +
    '<rect x="12" y="43" width="6" height="11" rx="3" fill="#ff9f43"/><rect x="42" y="43" width="6" height="11" rx="3" fill="#ff9f43"/>' +
    '<path class="ab-flame" d="M23 58 Q26 74 29 58 Z M31 58 Q34 74 37 58 Z" fill="#7fd0ff"/></svg>';
  var abFly = null, abRaf = 0, abX = 70, abTarget = 70, abStarT = 0, abPeekT = 0;
  function startAstro() {
    var hero = document.querySelector(".hero");
    if (!hero || abFly) return;
    abFly = el("button", "ab-fly", ROBOT);
    abFly.type = "button"; abFly.setAttribute("aria-label", "robot");
    abFly.addEventListener("click", function (e) {
      e.stopPropagation();
      abFly.classList.remove("flip"); void abFly.offsetWidth; abFly.classList.add("flip");
      snd("hit");
      var r = abFly.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 24, 3.5);
    });
    hero.appendChild(abFly);
    abX = abTarget = 70;
    if (!calm) {
      abRaf = requestAnimationFrame(abLoop);
      abStarT = setTimeout(shootingStar, 2500);
      abPeekT = setTimeout(peekBot, rnd(9000, 15000));
    }
  }
  function stopAstro() {
    cancelAnimationFrame(abRaf); clearTimeout(abStarT); clearTimeout(abPeekT);
    if (abFly) { abFly.remove(); abFly = null; }
    document.querySelectorAll(".ab-shoot, .ab-peek").forEach(function (e) { e.remove(); });
  }
  // Le robot suit doucement la souris de gauche à droite, et penche selon sa vitesse
  function abLoop() {
    if (!abFly) return;
    var v = (abTarget - abX) * .04;
    abX += v;
    abFly.style.left = abX + "%";
    abFly.style.setProperty("--tilt", Math.max(-18, Math.min(18, v * 12)).toFixed(1) + "deg");
    abRaf = requestAnimationFrame(abLoop);
  }
  if (finePointer) document.addEventListener("mousemove", function (e) {
    if (!abFly) return;
    var hero = abFly.parentNode, r = hero.getBoundingClientRect();
    if (e.clientY > r.bottom) return;   // seulement quand la souris est sur l'en-tête
    abTarget = Math.max(45, Math.min(92, (e.clientX - r.left) / r.width * 100));
  }, { passive: true });
  function shootingStar() {
    var hero = document.querySelector(".hero");
    if (!hero || theme() !== "astrobot") return;
    var s = el("span", "ab-shoot");
    s.style.top = rnd(4, 40) + "%"; s.style.left = rnd(30, 90) + "%";
    hero.appendChild(s);
    setTimeout(function () { s.remove(); }, 1300);
    abStarT = setTimeout(shootingStar, rnd(3500, 8000));
  }
  // Un bot caché sort la tête d'une partie du site : l'attraper rapporte des bots
  function peekBot() {
    if (theme() !== "astrobot") return;
    var cards = [].filter.call(document.querySelectorAll("main .card"), function (c) {
      var r = c.getBoundingClientRect(); return r.top < innerHeight - 60 && r.bottom > 80 && r.width > 0;
    });
    if (cards.length) {
      var card = pick(cards);
      if (getComputedStyle(card).position === "static") card.style.position = "relative";
      var p = el("button", "ab-peek", ROBOT);
      p.type = "button"; p.setAttribute("aria-label", "bot");
      p.style.left = rnd(55, 85) + "%";
      p.addEventListener("click", function (e) {
        e.stopPropagation();
        if (p.classList.contains("got")) return;
        p.classList.add("got");
        var r = p.getBoundingClientRect(), n = 3;
        burst(r.left + r.width / 2, r.top + r.height / 2, 30, 4);
        snd("win");
        bubble({ fr: "🤖 Bot caché trouvé ! +3", en: "🤖 Hidden bot found! +3", es: "🤖 ¡Bot escondido encontrado! +3" }[html.lang]);
        flyTo(r.left + r.width / 2, r.top + r.height / 2, "bot", function () { addPoints(n); });
        setTimeout(function () { p.remove(); }, 400);
      });
      card.appendChild(p);
      setTimeout(function () { p.classList.add("bye"); }, 4200);
      setTimeout(function () { p.remove(); }, 4800);
    }
    abPeekT = setTimeout(peekBot, rnd(15000, 25000));
  }

  var GAMES = { lunesang: { open: function () { huntOpen(); } }, gow3: { open: function () { fightOpen(); } }, slime: { open: ranchOpen }, astrobot: { open: rescueOpen }, ds3: { open: function () { dsOpen(); } } };

  // =====================================================================
  // Clics sur la page : explosion de particules ; orbes rouges pour God of War III
  // =====================================================================
  document.addEventListener("click", function (e) {
    if (!isFx()) return;
    if (e.target.closest && e.target.closest(".fx-ui, .legend-overlay, .sl-slime")) return;
    burst(e.clientX, e.clientY, CFG[theme()].burst.n, CFG[theme()].burst.power);
    if (theme() === "gow3") {
      var n = 1 + Math.floor(Math.random() * 3);
      for (var i = 0; i < n; i++) (function (k) {
        setTimeout(function () { flyTo(e.clientX + rnd(-14, 14), e.clientY + rnd(-14, 14), "orb", function () { addPoints(1); snd("coin"); }); }, k * 70);
      })(i);
    }
  });
  // Un corbeau abattu (Palesang, voir legendes.js) rapporte des Échos de sang
  window.addEventListener("fx-points", function (e) {
    if (theme() !== "lunesang") return;
    flyTo(e.detail.x, e.detail.y, "echo", function () { addPoints(e.detail.n); snd("coin"); });
  });

  // =====================================================================
  // Tout en bas de la page : un grand événement
  // =====================================================================
  var END = {
    lunesang: { fr: "PROIE ABATTUE", en: "PREY SLAUGHTERED", es: "PRESA ABATIDA" },
    gow3: { fr: "L’OLYMPE EST TOMBÉ", en: "OLYMPUS HAS FALLEN", es: "EL OLIMPO HA CAÍDO" },
    slime: { fr: "Pluie de slimes !", en: "Slime rain!", es: "¡Lluvia de slimes!" }
  };
  END.astrobot = { fr: "Tous les bots sont à bord !", en: "All the bots are on board!", es: "¡Todos los bots están a bordo!" };
  END.ds3 = { fr: "FEU ALLUMÉ", en: "BONFIRE LIT", es: "HOGUERA ENCENDIDA" };
  var endShown = false;
  function checkEnd() {
    if (!isFx() || endShown) return;
    if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 30) return;
    endShown = true;
    var th = theme(), band = el("div", "fx-end fx-end-" + th, "<span>" + L(END[th]) + "</span>");
    document.body.appendChild(band);
    snd("win");
    if (th === "astrobot" && !calm) {
      for (var j = 0; j < 14; j++) (function (k) {
        setTimeout(function () {
          var b = el("span", "sl-rain ab-rain", ROBOT);
          b.style.left = rnd(4, 92) + "vw";
          b.style.animationDuration = rnd(1.6, 2.6).toFixed(2) + "s";
          document.body.appendChild(b);
          setTimeout(function () { b.remove(); }, 3200);
        }, k * 110);
      })(j);
    }
    if (th === "slime" && !calm) {
      for (var i = 0; i < 14; i++) (function (k) {
        setTimeout(function () {
          var s = el("span", "sl-rain", slimeSvg(SLIMES[k % SLIMES.length]));
          s.style.left = rnd(4, 92) + "vw";
          s.style.animationDuration = rnd(1.6, 2.6).toFixed(2) + "s";
          document.body.appendChild(s);
          setTimeout(function () { s.remove(); }, 3200);
        }, k * 110);
      })(i);
    }
    setTimeout(function () { band.classList.add("out"); }, 3000);
    setTimeout(function () { band.remove(); }, 3700);
  }
  window.addEventListener("scroll", function () {
    if (window.scrollY < 100) endShown = false;
    checkEnd();
  }, { passive: true });

  // Éclair de lumière quand on choisit le thème
  function sweep() {
    if (calm) return;
    var s = el("div", "fx-sweep fx-sweep-" + theme());
    document.body.appendChild(s);
    setTimeout(function () { s.remove(); }, 1400);
  }

  // =====================================================================
  // Vitrines, comme le thème Premium (bot à gauche, parties célèbres à droite) :
  //  - Palesang       : carte « La chasse » à gauche, messages de chasseurs à droite
  //  - God of War III : carte « Combat contre les dieux » à gauche, le Panthéon à droite
  // (seulement sur les grands écrans ; sur les petits, le bouton rond en bas à droite suffit)
  // =====================================================================
  var NOTES = [
    { fr: "La lune est rouge ce soir. Reste prudent.", en: "The moon is red tonight. Stay careful.", es: "La luna está roja esta noche. Ten cuidado." },
    { fr: "Le sang soigne… mais il change aussi celui qui le boit.", en: "Blood heals… but it also changes those who drink it.", es: "La sangre cura… pero también cambia a quien la bebe." },
    { fr: "Les Échos de sang s’échangent contre du courage à la boutique.", en: "Blood Echoes can be traded for courage at the shop.", es: "Los Ecos de sangre se cambian por valor en la tienda." },
    { fr: "Plus de Lucidité, plus de secrets révélés.", en: "More Insight, more secrets revealed.", es: "Más Perspicacia, más secretos revelados." },
    { fr: "Un secret attend tout en bas. Continue de descendre.", en: "A secret waits at the very bottom. Keep going down.", es: "Un secreto espera abajo del todo. Sigue bajando." },
    { fr: "Frappe au bon moment, pas avant.", en: "Strike at the right moment, not before.", es: "Golpea en el momento justo, no antes." },
    { fr: "Courage, chasseur : la nuit finira.", en: "Take heart, hunter: the night will end.", es: "Ánimo, cazador: la noche terminará." },
    { fr: "Méfie-toi des corbeaux. Ils regardent.", en: "Beware the crows. They are watching.", es: "Cuidado con los cuervos. Están mirando." }
  ];
  // Dark Souls III : messages écrits au sol, comme ceux que les joueurs se laissent
  var DS_NOTES = [
    { fr: "Feu de camp devant.", en: "Bonfire ahead.", es: "Hoguera adelante." },
    { fr: "Essaie la roulade.", en: "Try rolling.", es: "Prueba a rodar." },
    { fr: "Ennemi puissant devant. Courage.", en: "Strong foe ahead. Be brave.", es: "Enemigo poderoso adelante. Valor." },
    { fr: "Attention : coup retardé. Attends…", en: "Beware: delayed attack. Wait…", es: "Cuidado: ataque retardado. Espera…" },
    { fr: "Les âmes achètent de la force à la boutique.", en: "Souls buy strength at the shop.", es: "Las almas compran fuerza en la tienda." },
    { fr: "Un feu attend tout en bas. Descends.", en: "A bonfire waits at the very bottom. Go down.", es: "Una hoguera espera abajo del todo. Baja." },
    { fr: "Louange au soleil !", en: "Praise the Sun!", es: "¡Alabado sea el sol!" },
    { fr: "Repose-toi près du feu, Sans-braise.", en: "Rest by the fire, Unkindled.", es: "Descansa junto al fuego, Deshecho." }
  ];
  var SC = {
    lunesang: { ico: "🩸", name: HT.title, count: HT.count, key: "fx-hunt", total: BOSSES.length, notes: NOTES,
      head: { fr: "Message d’un chasseur", en: "A hunter’s message", es: "Mensaje de un cazador" }, sign: { fr: "un chasseur inconnu", en: "an unknown hunter", es: "un cazador desconocido" } },
    gow3: { ico: "⚡", name: GT.title, count: GT.count, key: "fx-gods", total: GODS.length },
    ds3: { ico: "🔥", name: DT.title, count: DT.count, key: "fx-ds3", total: LORDS.length, notes: DS_NOTES,
      head: { fr: "Message au sol", en: "Message on the ground", es: "Mensaje en el suelo" }, sign: { fr: "un Sans-braise inconnu", en: "an unknown Unkindled", es: "un Deshecho desconocido" } }
  };
  var scCard = null, scShow = null, scTimer = 0, scNote = 0, scFor = null;
  function showcase(th) {
    clearInterval(scTimer);
    if (scCard) { scCard.remove(); scCard = null; }
    if (scShow) { scShow.remove(); scShow = null; }
    scFor = SC[th] ? th : null;
    if (!scFor) return;
    var c = SC[th];
    scCard = el("button", "sc-card sc-" + th + " fx-ui");
    scCard.type = "button";
    scCard.addEventListener("click", function (e) { e.stopPropagation(); openPanel(); });
    document.body.appendChild(scCard);
    scShow = el("div", "sc-show sc-" + th + " fx-ui");
    scShow.setAttribute("aria-hidden", "true");
    document.body.appendChild(scShow);
    scNote = c.notes ? Math.floor(Math.random() * c.notes.length) : 0;
    paintShowcase();
    // Le compteur suit les victoires ; les messages changent toutes les 7 secondes
    scTimer = setInterval(function () {
      var cc = SC[scFor];
      if (cc && cc.notes && !calm) {
        var t = scShow && scShow.querySelector(".sc-note");
        if (t) { t.classList.add("out"); setTimeout(function () { scNote = (scNote + 1) % cc.notes.length; paintShowcase(); }, 400); return; }
      }
      paintShowcase();
    }, c.notes ? 7000 : 1500);
  }
  function paintShowcase() {
    if (!scFor || !scCard) return;
    var c = SC[scFor], done = Math.min(load(c.key, 0), c.total);
    scCard.innerHTML = '<span class="sc-ico">' + c.ico + '</span><span class="sc-txt">' + L(c.name) + '</span><span class="sc-sub">' + L(c.count) + " : " + done + " / " + c.total + "</span>";
    scCard.title = L(c.name);
    if (c.notes) {
      scShow.innerHTML = '<p class="sc-head">✉ ' + L(c.head) + '</p>' +
        '<p class="sc-note">« ' + L(c.notes[scNote % c.notes.length]) + ' »</p>' +
        '<p class="sc-sign">— ' + L(c.sign) + "</p>";
    } else {
      scShow.innerHTML = '<p class="sc-head">Ω ' + L({ fr: "Le Panthéon", en: "The Pantheon", es: "El Panteón" }) + '</p><ul class="sc-gods">' +
        GODS.map(function (g, k) { return '<li class="' + (k < done ? "down" : k === done ? "next" : "") + '">' + (k < done ? "✕ " : k === done ? "⚔ " : "") + L(g.n) + "</li>"; }).join("") + "</ul>" +
        '<p class="sc-sign">' + (done >= GODS.length ? L({ fr: "L’Olympe est tombé.", en: "Olympus has fallen.", es: "El Olimpo ha caído." }) : L({ fr: "Prochain dieu à abattre", en: "Next god to slay", es: "Próximo dios a derrotar" }) + " : " + L(GODS[done].n)) + "</p>";
    }
  }
  new MutationObserver(function () { paintShowcase(); }).observe(html, { attributes: true, attributeFilter: ["lang"] });

  // =====================================================================
  // Suivre le thème choisi (et la langue)
  // =====================================================================
  var was = null;
  function update() {
    var now = theme();
    if (now === was) return;
    var fxNow = FX.indexOf(now) > -1, fxWas = FX.indexOf(was) > -1;
    if (fxWas) { stopCanvas(); showQuotes(false); showUi(false); stopSlimes(); showInsight(false); showBeast(false); stopAstro(); endShown = false; }
    if (QUOTE_ONLY.indexOf(was) > -1) showQuotes(false);
    if (QUOTE_ONLY.indexOf(now) > -1) showQuotes(true);
    if (fxNow) {
      startCanvas(); showQuotes(true); showUi(true);
      if (now === "slime") startSlimes();
      if (now === "lunesang") showInsight(true);
      if (now === "astrobot") startAstro();
      if (was !== null) sweep();   // pas d'éclair au chargement de la page
    }
    showBeast(now === "bloodborne");   // le Monstre clérical vit dans le thème Bloodborne
    showGow(now === "gow3");
    showcase(now);
    was = now;
  }
  new MutationObserver(update).observe(html, { attributes: true, attributeFilter: ["data-theme"] });
  new MutationObserver(function () {
    paintQuote();
    if (!isFx()) return; paintCounter(); paintMute();
    if (theme() === "lunesang") showInsight(true);
    if (gameBtn) { gameBtn.title = L(GAME_NAME[theme()]); gameBtn.setAttribute("aria-label", gameBtn.title); }
    if (panel) openPanel();
  }).observe(html, { attributes: true, attributeFilter: ["lang"] });
  update();
})();
