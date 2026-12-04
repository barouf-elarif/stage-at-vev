// Thème « Magnat de la Riviera » (laboratoire) : un jeu de plateau maison où l'on achète des lieux de Nice,
// des bornes de recharge, et où l'on construit des villas. De 2 à 4 joueurs : humains sur le même écran (chacun son tour) et/ou bots.
// Durée au choix : 30 ou 60 tours (ensuite le plus riche gagne), ou sans limite (jusqu'à ce qu'il ne reste qu'un joueur).
// 24 cases : Départ, Embouteillage, Plage, Radar aux coins ; 16 lieux en 8 couleurs ; 2 bornes ; 2 cases Surprise.
(function () {
  var html = document.documentElement;
  function L(o) { return typeof o === "string" ? o : (o[html.lang] || o.fr); }
  function lg() { return html.lang === "en" || html.lang === "es" ? html.lang : "fr"; }

  // ---------- Plateau ----------
  var COL = { A: "#c8553d", B: "#e9a23b", C: "#7bb661", D: "#2fa4a9", E: "#3d7dd8", F: "#8e5cc4", G: "#d6457a", H: "#1f2f5c" };
  function P(n, g, price) { return { t: "prop", n: n, g: g, price: price, base: Math.max(4, Math.round(price / 12)), villa: Math.round(price / 20) * 10 }; }
  var CARD = { t: "card", n: { fr: "Surprise", en: "Surprise", es: "Sorpresa" }, ico: "❓" };
  var SQ = [
    { t: "go", n: { fr: "Départ", en: "Start", es: "Salida" }, ico: "🏁" },
    P("Port Lympia", "A", 60), CARD, P("Vieux-Nice", "A", 60), P("Cimiez", "B", 100), P("Mont Boron", "B", 120),
    { t: "jam", n: { fr: "Embouteillage", en: "Traffic jam", es: "Atasco" }, ico: "🚦" },
    P("Place Garibaldi", "C", 140), P("Place Masséna", "C", 160), { t: "borne", n: "Borne Gare Thiers", price: 200, ico: "⚡" },
    P("Rauba-Capeù", "D", 180), P("Colline du Château", "D", 200),
    { t: "free", n: { fr: "Plage", en: "Beach", es: "Playa" }, ico: "🏖️" },
    P("Jardin Albert-Ier", "E", 220), CARD, P("Coulée verte", "E", 240), P("Cours Saleya", "F", 260), P("Avenue Jean-Médecin", "F", 280),
    { t: "radar", n: { fr: "Radar", en: "Speed camera", es: "Radar" }, ico: "📸" },
    P("Opéra", "G", 300), P("Le Negresco", "G", 320), { t: "borne", n: "Borne Aéroport", price: 200, ico: "⚡" },
    P("Promenade des Anglais", "H", 350), P("Baie des Anges", "H", 400)
  ];
  var MULT = [1, 5, 12, 25];   // loyer avec 0, 1, 2 ou 3 villas (sur un groupe complet ; 0 villa = loyer doublé)
  // case n° i -> ligne / colonne de la grille 7 × 7 (le Départ en bas à droite, on tourne dans le sens des aiguilles d'une montre)
  function cell(i) {
    if (i <= 6) return [7, 7 - i];
    if (i <= 12) return [7 - (i - 6), 1];
    if (i <= 18) return [1, 1 + (i - 12)];
    return [1 + (i - 18), 7];
  }

  // ---------- Textes ----------
  var T = {
    card: { fr: "Jouer au Magnat", en: "Play Magnate", es: "Jugar al Magnate" },
    title: { fr: "🎲 Magnat de la Riviera", en: "🎲 Riviera Magnate", es: "🎲 Magnate de la Riviera" },
    hum: { fr: "Joueurs", en: "Players", es: "Jugadores" },
    opp: { fr: "Bots", en: "Bots", es: "Bots" },
    len: { fr: "Durée", en: "Length", es: "Duración" },
    lens: function (n) { return n ? { fr: n + " tours", en: n + " rounds", es: n + " rondas" } : { fr: "sans limite", en: "no limit", es: "sin límite" }; },
    player: function (n) { return { fr: "Joueur " + n, en: "Player " + n, es: "Jugador " + n }; },
    turnOf: { fr: "À toi, ", en: "Your turn, ", es: "Te toca, " },
    winner: { fr: "🏆 {p} gagne : tous les autres ont fait faillite !", en: "🏆 {p} wins: everyone else went bankrupt!", es: "🏆 ¡{p} gana: todos los demás han quebrado!" },
    endAll: { fr: "🏁 Fin des {n} tours : {p} est le plus riche avec {w} € !", en: "🏁 {n} rounds done: {p} is the richest with {w} €!", es: "🏁 Fin de las {n} rondas: ¡{p} es el más rico con {w} €!" },
    newg: { fr: "↺ Nouvelle partie", en: "↺ New game", es: "↺ Nueva partida" },
    close: { fr: "Fermer", en: "Close", es: "Cerrar" },
    roll: { fr: "🎲 Lancer les dés", en: "🎲 Roll the dice", es: "🎲 Tirar los dados" },
    buy: { fr: "Acheter", en: "Buy", es: "Comprar" },
    pass: { fr: "Ne pas acheter", en: "Don't buy", es: "No comprar" },
    end: { fr: "Fin du tour ➜", en: "End turn ➜", es: "Fin del turno ➜" },
    build: { fr: "🏠 Construire une villa", en: "🏠 Build a villa", es: "🏠 Construir una villa" },
    you: { fr: "Toi", en: "You", es: "Tú" },
    yourTurn: { fr: "À toi de jouer !", en: "Your turn!", es: "¡Te toca!" },
    botTurn: { fr: "Au tour de ", en: "Turn: ", es: "Turno de " },
    owner: { fr: "Propriétaire", en: "Owner", es: "Propietario" },
    bank: { fr: "à vendre", en: "for sale", es: "en venta" },
    price: { fr: "Prix", en: "Price", es: "Precio" },
    rent: { fr: "Loyer", en: "Rent", es: "Alquiler" },
    villas: { fr: "Villas", en: "Villas", es: "Villas" },
    hint: { fr: "Clique sur une case pour la voir. Avec toutes les cases d’une couleur, tu peux y construire des villas (3 max).", en: "Click a square to see it. Own every square of a colour to build villas there (3 max).", es: "Haz clic en una casilla para verla. Con todas las casillas de un color puedes construir villas (3 máx.)." },
    win: { fr: "🏆 Tu as gagné : tous les autres ont fait faillite !", en: "🏆 You win: everyone else went bankrupt!", es: "🏆 ¡Has ganado: todos los demás han quebrado!" },
    lose: { fr: "💸 Faillite… la partie est perdue.", en: "💸 Bankrupt… you lost the game.", es: "💸 Quiebra… has perdido la partida." },
    score: { fr: "Victoires", en: "Wins", es: "Victorias" },
    round: { fr: "Tour", en: "Round", es: "Ronda" },
    worth: { fr: "fortune", en: "net worth", es: "fortuna" },
    endWin: { fr: "🏆 Fin des {n} tours : tu es le plus riche avec {w} € !", en: "🏆 {n} rounds done: you are the richest with {w} €!", es: "🏆 Fin de las {n} rondas: ¡eres el más rico con {w} €!" },
    endLose: { fr: "🏁 Fin des {n} tours : {p} gagne avec {w} € (toi : {m} €).", en: "🏁 {n} rounds done: {p} wins with {w} € (you: {m} €).", es: "🏁 Fin de las {n} rondas: gana {p} con {w} € (tú: {m} €)." }
  };
  // Messages du journal de la partie
  var M = {
    fr: { rolled: "lance {a} + {b}", dbl: "double : rejoue !", go: "passe par le Départ : +200 €", bought: "achète {n} ({p} €)", rent: "paie {p} € de loyer à {o}",
          jam: "est coincé dans l’embouteillage : passe son prochain tour", stuck: "est encore dans l’embouteillage", beach: "se repose à la plage 🏖️",
          radar: "est flashé par le radar : −100 €", poor: "n’a pas assez pour acheter {n}", villa: "construit une villa sur {n} (−{p} €)",
          sell: "vend une villa sur {n} (+{p} €)", sellp: "revend {n} à la banque (+{p} €)", broke: "fait faillite 💸", card: "pioche : {c}" },
    en: { rolled: "rolls {a} + {b}", dbl: "doubles: rolls again!", go: "passes Start: +200 €", bought: "buys {n} ({p} €)", rent: "pays {p} € rent to {o}",
          jam: "is stuck in a traffic jam: skips the next turn", stuck: "is still stuck in the traffic jam", beach: "relaxes at the beach 🏖️",
          radar: "gets caught by the speed camera: −100 €", poor: "can’t afford {n}", villa: "builds a villa on {n} (−{p} €)",
          sell: "sells a villa on {n} (+{p} €)", sellp: "sells {n} back to the bank (+{p} €)", broke: "goes bankrupt 💸", card: "draws: {c}" },
    es: { rolled: "tira {a} + {b}", dbl: "dobles: ¡vuelve a tirar!", go: "pasa por la Salida: +200 €", bought: "compra {n} ({p} €)", rent: "paga {p} € de alquiler a {o}",
          jam: "está atrapado en el atasco: pierde el próximo turno", stuck: "sigue en el atasco", beach: "descansa en la playa 🏖️",
          radar: "es cazado por el radar: −100 €", poor: "no puede comprar {n}", villa: "construye una villa en {n} (−{p} €)",
          sell: "vende una villa en {n} (+{p} €)", sellp: "devuelve {n} al banco (+{p} €)", broke: "quiebra 💸", card: "saca: {c}" }
  };
  function msg(k, o) { return M[lg()][k].replace(/\{(\w)\}/g, function (_, x) { return o[x]; }); }
  var CARDS = [
    { txt: { fr: "Ton stage est validé : +150 €", en: "Your internship is approved: +150 €", es: "Tus prácticas están validadas: +150 €" }, money: 150 },
    { txt: { fr: "Tu as gagné un concours de maquettes : +100 €", en: "You won a model-making contest: +100 €", es: "Ganaste un concurso de maquetas: +100 €" }, money: 100 },
    { txt: { fr: "Tu as oublié de débrancher ta voiture de la borne : −50 €", en: "You forgot to unplug your car from the charger: −50 €", es: "Olvidaste desconectar tu coche del cargador: −50 €" }, money: -50 },
    { txt: { fr: "Batterie pleine : avance de 4 cases", en: "Battery full: move forward 4 squares", es: "Batería llena: avanza 4 casillas" }, step: 4 },
    { txt: { fr: "Demi-tour : recule de 3 cases", en: "U-turn: move back 3 squares", es: "Media vuelta: retrocede 3 casillas" }, step: -3 },
    { txt: { fr: "Retour au Départ", en: "Back to Start", es: "Vuelve a la Salida" }, to: 0 },
    { txt: { fr: "Direction la plage !", en: "Off to the beach!", es: "¡Rumbo a la playa!" }, to: 12 },
    { txt: { fr: "C’est ton anniversaire : chaque joueur te donne 20 €", en: "It’s your birthday: every player gives you 20 €", es: "Es tu cumpleaños: cada jugador te da 20 €" }, bday: 20 },
    { txt: { fr: "Entretien de tes villas : 25 € par villa", en: "Villa upkeep: 25 € per villa", es: "Mantenimiento de tus villas: 25 € por villa" }, upkeep: 25 }
  ];

  // ---------- Partie ----------
  var PAWNS = [
    { ico: "🚗", col: "#e63946", bot: "Corail" },
    { ico: "⛵", col: "#3d7dd8", bot: "Azur" },
    { ico: "🛵", col: "#5a9a3c", bot: "Olive" },
    { ico: "🚲", col: "#8e5cc4", bot: "Lavande" }
  ];
  // nbHum joueurs humains (sur le même écran), puis nbBots bots ; maxR = nombre de tours (0 = sans limite)
  var nbHum = 1, maxR = 60;
  var g = null, nbBots = 2, card = null, modal = null, timer = null, waiting = null;
  function addWin() { try { localStorage.setItem("magnat-wins", wins() + 1); } catch (e) {} paintCard(); }   // seulement seul contre les bots
  function wins() { try { return +localStorage.getItem("magnat-wins") || 0; } catch (e) { return 0; } }
  function nm(p) { return L(p.name); }
  function sqName(i) { return L(SQ[i].n); }

  function newGame() {
    clearTimeout(timer); waiting = null;
    g = { pl: [], own: SQ.map(function () { return -1; }), vil: SQ.map(function () { return 0; }), turn: 0, phase: "roll",
          dice: [1, 1], dbl: 0, log: [], sel: -1, over: false, result: "", round: 1 };
    for (var k = 0; k < nbHum + nbBots; k++) {
      var bot = k >= nbHum;
      g.pl.push({ name: bot ? PAWNS[k].bot : nbHum === 1 ? T.you : T.player(k + 1), ico: PAWNS[k].ico, col: PAWNS[k].col, bot: bot, money: 1500, pos: 0, out: false, skip: false });
    }
  }
  function log(p, text) { g.log.unshift(p.ico + " " + nm(p) + " : " + text); g.log.length = Math.min(g.log.length, 8); }
  function cur() { return g.pl[g.turn]; }
  function group(c) { var out = []; SQ.forEach(function (s, i) { if (s.g === c) out.push(i); }); return out; }
  function hasSet(pi, c) { return group(c).every(function (i) { return g.own[i] === pi; }); }
  function rentOf(i) {
    var s = SQ[i], o = g.own[i];
    if (s.t === "borne") return 50 * SQ.filter(function (x, j) { return x.t === "borne" && g.own[j] === o; }).length;
    if (g.vil[i]) return s.base * MULT[g.vil[i]];
    return hasSet(o, s.g) ? s.base * 2 : s.base;
  }
  function canBuild(pi, i) {
    var s = SQ[i];
    if (s.t !== "prop" || g.own[i] !== pi || g.vil[i] >= 3 || !hasSet(pi, s.g) || g.pl[pi].money < s.villa) return false;
    // on construit de façon équilibrée : pas de 2e villa ici tant que l'autre case du groupe n'en a pas 1
    return group(s.g).every(function (j) { return g.vil[j] >= g.vil[i]; });
  }
  function build(pi, i) { var s = SQ[i]; g.pl[pi].money -= s.villa; g.vil[i]++; log(g.pl[pi], msg("villa", { n: sqName(i), p: s.villa })); }

  // Payer : si l'argent manque, on revend des villas puis des lieux à la banque (à moitié prix) ; sinon c'est la faillite.
  function pay(pi, amount, to) {
    var p = g.pl[pi];
    p.money -= amount;
    if (p.money < 0) raise(pi);
    var given = amount;
    if (p.money < 0) { given = amount + p.money; bankrupt(pi); }
    if (to >= 0 && to !== pi) g.pl[to].money += given;
  }
  function raise(pi) {
    var p = g.pl[pi], i;
    for (var guard = 0; p.money < 0 && guard < 60; guard++) {
      var withV = -1;
      for (i = SQ.length - 1; i >= 0; i--) if (g.own[i] === pi && g.vil[i] > 0) { withV = i; break; }
      if (withV >= 0) { var h = SQ[withV].villa / 2; g.vil[withV]--; p.money += h; log(p, msg("sell", { n: sqName(withV), p: h })); continue; }
      var prop = -1;
      for (i = 0; i < SQ.length; i++) if (g.own[i] === pi) { prop = i; break; }
      if (prop < 0) break;
      var half = SQ[prop].price / 2; g.own[prop] = -1; p.money += half; log(p, msg("sellp", { n: sqName(prop), p: half }));
    }
  }
  function bankrupt(pi) {
    var p = g.pl[pi];
    p.out = true; p.money = 0;
    SQ.forEach(function (s, i) { if (g.own[i] === pi) { g.own[i] = -1; g.vil[i] = 0; } });
    log(p, msg("broke", {}));
    var alive = g.pl.filter(function (x) { return !x.out; });
    var humans = alive.filter(function (x) { return !x.bot; });
    if (!humans.length) { g.over = true; g.result = L(T.lose); }   // plus aucun humain en jeu
    else if (alive.length === 1) {
      g.over = true;
      if (nbHum === 1) { g.result = L(T.win); addWin(); }
      else g.result = L(T.winner).replace("{p}", alive[0].ico + " " + nm(alive[0]));
    }
  }

  function moveBy(pi, steps) {
    var p = g.pl[pi], to = (p.pos + steps + SQ.length) % SQ.length;
    if (steps > 0 && to < p.pos) { p.money += 200; log(p, msg("go", {})); }
    p.pos = to;
  }
  function moveTo(pi, to) { var p = g.pl[pi]; if (to <= p.pos) { p.money += 200; log(p, msg("go", {})); } p.pos = to; }

  // Ce qui se passe sur la case où l'on arrive
  function land(pi, depth) {
    var p = g.pl[pi], i = p.pos, s = SQ[i];
    if (s.t === "jam") { p.skip = true; log(p, msg("jam", {})); }
    else if (s.t === "free") log(p, msg("beach", {}));
    else if (s.t === "radar") { log(p, msg("radar", {})); pay(pi, 100, -1); }
    else if (s.t === "card" && depth < 3) {
      var c = CARDS[Math.floor(Math.random() * CARDS.length)];
      log(p, msg("card", { c: L(c.txt) }));
      if (c.money > 0) p.money += c.money;
      else if (c.money < 0) pay(pi, -c.money, -1);
      else if (c.step) { moveBy(pi, c.step); land(pi, depth + 1); }
      else if (c.to !== undefined) { moveTo(pi, c.to); land(pi, depth + 1); }
      else if (c.bday) g.pl.forEach(function (o, k) { if (k !== pi && !o.out && !g.over) pay(k, c.bday, pi); });
      else if (c.upkeep) { var n = g.vil.reduce(function (a, v, j) { return a + (g.own[j] === pi ? v : 0); }, 0); if (n) pay(pi, n * c.upkeep, -1); }
    }
    else if (s.t === "prop" || s.t === "borne") {
      var o = g.own[i];
      if (o === -1) {
        if (p.money < s.price) log(p, msg("poor", { n: sqName(i) }));
        else if (p.bot) { if (p.money - s.price >= 120 || Math.random() < .25) buy(pi, i); }
        else { g.phase = "buy"; g.sel = i; }
      } else if (o !== pi) {
        var r = rentOf(i);
        log(p, msg("rent", { p: r, o: nm(g.pl[o]) }));
        pay(pi, r, o);
      }
    }
  }
  function buy(pi, i) { var p = g.pl[pi]; p.money -= SQ[i].price; g.own[i] = pi; log(p, msg("bought", { n: sqName(i), p: SQ[i].price })); }

  // Déroulement des tours (les bots jouent tout seuls, seulement quand la fenêtre est ouverte)
  function later(fn, ms) { clearTimeout(timer); timer = setTimeout(function () { if (!modal) { waiting = fn; return; } fn(); }, ms); }
  function startTurn() {
    if (g.over) return draw();
    var p = cur();
    if (p.out) return nextTurn();
    g.phase = "roll"; g.dbl = 0;
    if (p.skip) { p.skip = false; log(p, msg("stuck", {})); g.phase = "end"; draw(); return later(nextTurn, 900); }
    draw();
    if (p.bot) later(rollDice, 800);
  }
  function rollDice() {
    var pi = g.turn, p = cur(), a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6);
    g.dice = [a, b];
    log(p, msg("rolled", { a: a, b: b }));
    if (window.premiumClack) window.premiumClack();
    moveBy(pi, a + b);
    g.phase = "end";
    land(pi, 0);
    if (g.over) return draw();
    var again = a === b && !p.skip && !p.out && g.dbl < 2;
    if (g.phase === "buy") { g.again = again; return draw(); }
    afterMove(again);
  }
  function afterMove(again) {
    var p = cur();
    if (again) { g.dbl++; log(p, msg("dbl", {})); }
    if (p.bot) {
      botBuild(g.turn);
      draw();
      later(again ? rollDice : nextTurn, 900);
    } else {
      g.phase = again ? "roll" : "end";
      draw();
    }
  }
  function nextTurn() {
    if (g.over) return draw();
    var before = g.turn;
    for (var k = 1; k <= g.pl.length; k++) { var n = (g.turn + k) % g.pl.length; if (!g.pl[n].out) { g.turn = n; break; } }
    if (g.turn <= before && ++g.round > maxR && maxR) { g.round = maxR; return endByWealth(); }
    startTurn();
  }
  // Fortune = argent + prix des lieux + villas construites
  function worth(pi) {
    return g.pl[pi].money + SQ.reduce(function (a, s, i) { return a + (g.own[i] === pi ? s.price + g.vil[i] * (s.villa || 0) : 0); }, 0);
  }
  function endByWealth() {
    var best = -1;
    g.pl.forEach(function (p, k) { if (!p.out && (best < 0 || worth(k) > worth(best))) best = k; });
    g.over = true;
    var fill = function (t, o) { return L(t).replace(/\{(\w)\}/g, function (_, x) { return o[x]; }); };
    var who = g.pl[best].ico + " " + nm(g.pl[best]);
    if (nbHum > 1) g.result = fill(T.endAll, { n: maxR, p: who, w: worth(best) });
    else if (best === 0) { g.result = fill(T.endWin, { n: maxR, w: worth(0) }); addWin(); }
    else g.result = fill(T.endLose, { n: maxR, p: who, w: worth(best), m: worth(0) });
    draw();
  }
  function botBuild(pi) {
    for (var tries = 0; tries < 6; tries++) {
      var best = -1;
      for (var i = SQ.length - 1; i >= 0; i--) if (canBuild(pi, i) && g.pl[pi].money - SQ[i].villa >= 250) { best = i; break; }
      if (best < 0) return;
      build(pi, best);
    }
  }

  // ---------- Interface ----------
  function isOn() { return html.dataset.theme === "magnat"; }
  function showCard(on) {
    if (on && !card) {
      card = document.createElement("button");
      card.type = "button"; card.className = "mg-card";
      card.addEventListener("click", function (e) { e.stopPropagation(); open(); });
      document.body.appendChild(card);
      paintCard();
    } else if (!on) { if (card) { card.remove(); card = null; } close(); }
  }
  function paintCard() {
    if (!card) return;
    card.innerHTML = '<span class="mg-card-ico">🎲</span><span class="mg-card-txt">' + L(T.card) + '</span><span class="mg-card-wins">' + L(T.score) + " : " + wins() + "</span>";
    card.title = L(T.card);
  }
  function open() {
    if (modal) return;
    modal = document.createElement("div");
    modal.className = "mg-modal";
    modal.innerHTML = '<div class="mg-box" role="dialog" aria-label="' + L(T.title) + '"></div>';
    modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
    document.body.appendChild(modal);
    if (!g) { newGame(); startTurn(); }
    draw();
    if (waiting) { var f = waiting; waiting = null; later(f, 500); }
  }
  function close() { if (modal) { modal.remove(); modal = null; } }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

  var DIE = "⚀⚁⚂⚃⚄⚅";
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function info(i) {
    var s = SQ[i], o = g.own[i], h = '<div class="mg-info">';
    h += '<p class="mg-info-name">' + (s.g ? '<span class="mg-chip" style="background:' + COL[s.g] + '"></span>' : (s.ico || "") + " ") + esc(sqName(i)) + "</p>";
    if (s.price) {
      h += "<p>" + L(T.price) + " : " + s.price + " € · " + L(T.owner) + " : " + (o < 0 ? L(T.bank) : g.pl[o].ico + " " + esc(nm(g.pl[o]))) + "</p>";
      if (s.t === "prop") h += "<p>" + L(T.rent) + " : " + s.base + " € · ×2 " + (lg() === "fr" ? "avec la couleur" : lg() === "es" ? "con el color" : "with the set") + " · 🏠 " + MULT.slice(1).map(function (m) { return s.base * m; }).join(" / ") + " € · " + L(T.villas) + " : " + g.vil[i] + "/3 (" + s.villa + " €)</p>";
      else h += "<p>" + L(T.rent) + " : 50 € / 100 €</p>";
      if (o >= 0 && s.t === "prop" && o !== g.turn) h += "<p>" + L(T.rent) + " → " + rentOf(i) + " €</p>";
    }
    return h + "</div>";
  }
  function draw() {
    if (!modal || !g) return;
    var box = modal.querySelector(".mg-box"), p = cur(), cells = "";
    for (var i = 0; i < SQ.length; i++) {
      var s = SQ[i], rc = cell(i), o = g.own[i];
      var pawns = g.pl.filter(function (x) { return !x.out && x.pos === i; }).map(function (x) { return '<span class="mg-pawn" style="--c:' + x.col + '">' + x.ico + "</span>"; }).join("");
      cells += '<button type="button" class="mg-sq mg-t-' + s.t + (g.sel === i ? " sel" : "") + (rc[0] === 1 || rc[0] === 7 ? (rc[1] === 1 || rc[1] === 7 ? " corner" : "") : "") +
        '" data-i="' + i + '" style="grid-row:' + rc[0] + ";grid-column:" + rc[1] + (o >= 0 ? ";--own:" + g.pl[o].col : "") + '">' +
        (s.g ? '<span class="mg-band" style="background:' + COL[s.g] + '">' + (g.vil[i] ? "🏠".repeat(g.vil[i]) : "") + "</span>" : '<span class="mg-ico">' + s.ico + "</span>") +
        '<span class="mg-name">' + esc(sqName(i)) + "</span>" +
        (s.price ? '<span class="mg-price">' + (o >= 0 ? g.pl[o].ico : s.price + " €") + "</span>" : "") +
        (pawns ? '<span class="mg-pawns">' + pawns + "</span>" : "") + "</button>";
    }
    var players = g.pl.map(function (x, k) {
      return '<li class="' + (k === g.turn && !g.over ? "now" : "") + (x.out ? " out" : "") + '" style="--c:' + x.col + '" title="' + L(T.worth) + " : " + worth(k) + ' €">' + x.ico + " " + esc(nm(x)) + " <b>" + x.money + " €</b></li>";
    }).join("");
    var human = !p.bot && !g.over, btns = "";
    if (human && g.phase === "roll") btns += '<button type="button" class="mg-act mg-roll">' + L(T.roll) + "</button>";
    if (human && g.phase === "buy") btns += '<button type="button" class="mg-act mg-buy">' + L(T.buy) + " " + esc(sqName(g.sel)) + " (" + SQ[g.sel].price + " €)</button>" +
                                            '<button type="button" class="mg-act ghost mg-pass">' + L(T.pass) + "</button>";
    if (human && g.phase === "end") btns += '<button type="button" class="mg-act mg-end">' + L(T.end) + "</button>";
    if (human && g.phase !== "buy" && g.sel >= 0 && canBuild(g.turn, g.sel)) btns += '<button type="button" class="mg-act ghost mg-build">' + L(T.build) + " (" + SQ[g.sel].villa + " €)</button>";
    var status = g.over ? g.result : p.bot ? L(T.botTurn) + p.ico + " " + esc(nm(p)) + "…" : nbHum > 1 ? L(T.turnOf) + p.ico + " " + esc(nm(p)) + " !" : L(T.yourTurn);
    var sel = function (cls, vals, cur, lab) { return '<select class="' + cls + '">' + vals.map(function (v) { return '<option value="' + v + '"' + (v === cur ? " selected" : "") + ">" + L(lab(v)) + "</option>"; }).join("") + "</select>"; };
    box.innerHTML =
      '<button type="button" class="mg-close" aria-label="' + L(T.close) + '">×</button>' +
      '<div class="mg-head"><p class="mg-title">' + L(T.title) + "</p>" +
      '<label>' + L(T.hum) + " " + sel("mg-hum", [1, 2, 3, 4], nbHum, function (v) { return String(v); }) + "</label>" +
      '<label>' + L(T.opp) + " " + sel("mg-nb", [0, 1, 2, 3].filter(function (v) { return nbHum + v >= 2 && nbHum + v <= 4; }), nbBots, function (v) { return String(v); }) + "</label>" +
      '<label>' + L(T.len) + " " + sel("mg-len", [30, 60, 0], maxR, T.lens) + "</label>" +
      '<button type="button" class="mg-new">' + L(T.newg) + "</button></div>" +
      '<div class="mg-board">' + cells +
        '<div class="mg-center">' +
          '<ul class="mg-players">' + players + "</ul>" +
          '<p class="mg-dice" aria-label="' + g.dice.join(" + ") + '">' + DIE[g.dice[0] - 1] + DIE[g.dice[1] - 1] + '<span class="mg-round">' + L(T.round) + " " + g.round + (maxR ? "/" + maxR : "") + "</span></p>" +
          '<p class="mg-status' + (g.over ? " over" : "") + '" role="status" aria-live="polite">' + status + "</p>" +
          '<div class="mg-btns">' + btns + "</div>" +
          (g.sel >= 0 ? info(g.sel) : '<p class="mg-hint">' + L(T.hint) + "</p>") +
          '<ol class="mg-log">' + g.log.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ol>" +
        "</div></div>" +
      '<p class="mg-wins">' + L(T.score) + " : " + wins() + "</p>";
    box.querySelector(".mg-close").onclick = close;
    box.querySelector(".mg-new").onclick = function () { newGame(); startTurn(); };
    box.querySelector(".mg-nb").onchange = function () { nbBots = +this.value; newGame(); startTurn(); };
    box.querySelector(".mg-hum").onchange = function () {
      nbHum = +this.value;
      nbBots = Math.max(nbHum === 1 ? 1 : 0, Math.min(nbBots, 4 - nbHum));   // 2 à 4 joueurs en tout
      newGame(); startTurn();
    };
    box.querySelector(".mg-len").onchange = function () { maxR = +this.value; if (g.round > maxR && maxR) { newGame(); startTurn(); } else draw(); };
    box.querySelector(".mg-board").onclick = function (e) {
      var b = e.target.closest(".mg-sq"); if (!b || g.phase === "buy") return;
      var i = +b.dataset.i; g.sel = g.sel === i ? -1 : i; draw();
    };
    var on = function (sel, fn) { var el = box.querySelector(sel); if (el) el.onclick = fn; };
    on(".mg-roll", function () { g.sel = -1; rollDice(); });
    on(".mg-buy", function () { buy(g.turn, g.sel); g.phase = "end"; afterMove(g.again); });
    on(".mg-pass", function () { g.phase = "end"; afterMove(g.again); });
    on(".mg-end", function () { g.sel = -1; nextTurn(); });
    on(".mg-build", function () { build(g.turn, g.sel); draw(); });
  }

  new MutationObserver(function () { showCard(isOn()); }).observe(html, { attributes: true, attributeFilter: ["data-theme"] });
  new MutationObserver(function () { paintCard(); draw(); }).observe(html, { attributes: true, attributeFilter: ["lang"] });
  showCard(isOn());
  window.magnat = { state: function () { return g; }, SQ: SQ };   // pour les tests
})();
