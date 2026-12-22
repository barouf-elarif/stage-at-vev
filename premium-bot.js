// Thème Échecs Premium : jouer contre un bot, ou à deux sur le même écran (à gauche de l'écran, à l'opposé des parties célèbres)
// Petit moteur d'échecs maison : coups légaux (roque, prise en passant, promotion en dame),
// échec, mat et pat ; le bot cherche le meilleur coup à 1, 2 ou 3 demi-coups selon le niveau.
(function () {
  var html = document.documentElement;
  function L(o) { return o[html.lang] || o.fr; }
  var GLYPH = { K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙", k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
  var VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  var T = {
    card: { fr: "Jouer aux échecs", en: "Play chess", es: "Jugar al ajedrez" },
    title: { fr: "♚ Partie contre le bot", en: "♚ Game against the bot", es: "♚ Partida contra el bot" },
    title2: { fr: "♚ Partie à deux", en: "♚ Two-player game", es: "♚ Partida a dos" },
    mode: { fr: "Adversaire", en: "Opponent", es: "Rival" },
    modes: [{ fr: "Le bot", en: "The bot", es: "El bot" }, { fr: "À deux (même écran)", en: "Two players (same screen)", es: "A dos (misma pantalla)" }],
    flip: { fr: "Tourner l’échiquier à chaque coup", en: "Flip the board after each move", es: "Girar el tablero en cada jugada" },
    turnW: { fr: "Aux Blancs de jouer.", en: "White to move.", es: "Juegan las blancas." },
    turnB: { fr: "Aux Noirs de jouer.", en: "Black to move.", es: "Juegan las negras." },
    winW: { fr: "Échec et mat ! Les Blancs gagnent ♛", en: "Checkmate! White wins ♛", es: "¡Jaque mate! Ganan las blancas ♛" },
    winB: { fr: "Échec et mat ! Les Noirs gagnent ♛", en: "Checkmate! Black wins ♛", es: "¡Jaque mate! Ganan las negras ♛" },
    undo2: { fr: "↶ Annuler le dernier coup", en: "↶ Undo last move", es: "↶ Deshacer la última jugada" },
    level: { fr: "Niveau", en: "Level", es: "Nivel" },
    lv: [{ fr: "Facile", en: "Easy", es: "Fácil" }, { fr: "Moyen", en: "Medium", es: "Medio" }, { fr: "Difficile", en: "Hard", es: "Difícil" }],
    color: { fr: "Je joue", en: "I play", es: "Juego con" },
    white: { fr: "les Blancs", en: "White", es: "blancas" }, black: { fr: "les Noirs", en: "Black", es: "negras" },
    newg: { fr: "↺ Nouvelle partie", en: "↺ New game", es: "↺ Nueva partida" },
    undo: { fr: "↶ Annuler mon coup", en: "↶ Undo my move", es: "↶ Deshacer mi jugada" },
    close: { fr: "Fermer", en: "Close", es: "Cerrar" },
    you: { fr: "À toi de jouer.", en: "Your move.", es: "Te toca." },
    think: { fr: "Le bot réfléchit…", en: "The bot is thinking…", es: "El bot está pensando…" },
    check: { fr: " Échec !", en: " Check!", es: " ¡Jaque!" },
    win: { fr: "Échec et mat ! Tu as gagné ♛", en: "Checkmate! You win ♛", es: "¡Jaque mate! Has ganado ♛" },
    lose: { fr: "Échec et mat… le bot a gagné.", en: "Checkmate… the bot wins.", es: "Jaque mate… gana el bot." },
    draw: { fr: "Pat : partie nulle.", en: "Stalemate: draw.", es: "Ahogado: tablas." },
    score: { fr: "Victoires", en: "Wins", es: "Victorias" }
  };

  // ---------- Moteur ----------
  // Case = 0..63, a8 = 0, h1 = 63. Les Blancs sont en majuscules.
  function startPos() {
    return { b: "rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR".split(""),
             w: true, castle: { K: true, Q: true, k: true, q: true }, ep: -1 };
  }
  function isW(p) { return p !== "." && p === p.toUpperCase(); }
  function own(p, white) { return p !== "." && isW(p) === white; }
  function clone(s) { return { b: s.b.slice(), w: s.w, castle: { K: s.castle.K, Q: s.castle.Q, k: s.castle.k, q: s.castle.q }, ep: s.ep }; }
  var KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  var KG = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  var DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]], ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  function at(r, f) { return r >= 0 && r < 8 && f >= 0 && f < 8 ? r * 8 + f : -1; }

  // La case sq est-elle attaquée par le camp « byWhite » ?
  function attacked(b, sq, byWhite) {
    var r = sq >> 3, f = sq & 7, i, t, p;
    var pr = byWhite ? r + 1 : r - 1;   // un pion blanc attaque vers le haut (rangée plus petite)
    for (i = -1; i <= 1; i += 2) { t = at(pr, f + i); if (t >= 0 && b[t] === (byWhite ? "P" : "p")) return true; }
    for (i = 0; i < 8; i++) { t = at(r + KN[i][0], f + KN[i][1]); if (t >= 0 && b[t] === (byWhite ? "N" : "n")) return true; }
    for (i = 0; i < 8; i++) { t = at(r + KG[i][0], f + KG[i][1]); if (t >= 0 && b[t] === (byWhite ? "K" : "k")) return true; }
    function ray(dirs, a, c) {
      for (var d = 0; d < 4; d++) {
        var rr = r + dirs[d][0], ff = f + dirs[d][1];
        while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) {
          p = b[rr * 8 + ff];
          if (p !== ".") { if (isW(p) === byWhite && (p.toLowerCase() === a || p.toLowerCase() === c)) return true; break; }
          rr += dirs[d][0]; ff += dirs[d][1];
        }
      }
      return false;
    }
    return ray(DIAG, "b", "q") || ray(ORTH, "r", "q");
  }
  function kingSq(b, white) { return b.indexOf(white ? "K" : "k"); }
  function inCheck(s, white) { return attacked(s.b, kingSq(s.b, white), !white); }

  function pseudo(s) {
    var b = s.b, w = s.w, out = [];
    for (var sq = 0; sq < 64; sq++) {
      var p = b[sq]; if (!own(p, w)) continue;
      var r = sq >> 3, f = sq & 7, k = p.toLowerCase(), t, i;
      if (k === "p") {
        var dir = w ? -1 : 1, start = w ? 6 : 1;
        t = at(r + dir, f);
        if (t >= 0 && b[t] === ".") {
          out.push({ f: sq, t: t });
          var t2 = at(r + 2 * dir, f);
          if (r === start && b[t2] === ".") out.push({ f: sq, t: t2, dbl: true });
        }
        for (i = -1; i <= 1; i += 2) {
          t = at(r + dir, f + i); if (t < 0) continue;
          if (b[t] !== "." && !own(b[t], w)) out.push({ f: sq, t: t });
          else if (t === s.ep) out.push({ f: sq, t: t, ep: true });
        }
      } else if (k === "n" || k === "k") {
        var set = k === "n" ? KN : KG;
        for (i = 0; i < 8; i++) { t = at(r + set[i][0], f + set[i][1]); if (t >= 0 && !own(b[t], w)) out.push({ f: sq, t: t }); }
        if (k === "k") {   // roque
          var row = w ? 7 : 0, K = w ? "K" : "k", Q = w ? "Q" : "q";
          if (sq === row * 8 + 4 && !attacked(b, sq, !w)) {
            if (s.castle[K] && b[row * 8 + 5] === "." && b[row * 8 + 6] === "." && !attacked(b, row * 8 + 5, !w)) out.push({ f: sq, t: row * 8 + 6, castle: "k" });
            if (s.castle[Q] && b[row * 8 + 3] === "." && b[row * 8 + 2] === "." && b[row * 8 + 1] === "." && !attacked(b, row * 8 + 3, !w)) out.push({ f: sq, t: row * 8 + 2, castle: "q" });
          }
        }
      } else {
        var dirs = k === "b" ? DIAG : k === "r" ? ORTH : DIAG.concat(ORTH);
        for (i = 0; i < dirs.length; i++) {
          var rr = r + dirs[i][0], ff = f + dirs[i][1];
          while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) {
            t = rr * 8 + ff;
            if (b[t] === ".") out.push({ f: sq, t: t });
            else { if (!own(b[t], w)) out.push({ f: sq, t: t }); break; }
            rr += dirs[i][0]; ff += dirs[i][1];
          }
        }
      }
    }
    return out;
  }
  function play(s, m) {
    var n = clone(s), b = n.b, p = b[m.f], w = s.w;
    m.cap = b[m.t] !== "." ? b[m.t] : (m.ep ? (w ? "p" : "P") : null);
    b[m.t] = p; b[m.f] = ".";
    if (m.ep) b[m.t + (w ? 8 : -8)] = ".";
    if (p.toLowerCase() === "p" && (m.t < 8 || m.t >= 56)) { b[m.t] = w ? "Q" : "q"; m.promo = true; }
    if (m.castle) {
      var row = w ? 7 : 0;
      if (m.castle === "k") { b[row * 8 + 5] = b[row * 8 + 7]; b[row * 8 + 7] = "."; }
      else { b[row * 8 + 3] = b[row * 8]; b[row * 8] = "."; }
    }
    n.ep = m.dbl ? (m.f + m.t) / 2 : -1;
    if (p === "K") { n.castle.K = n.castle.Q = false; }
    if (p === "k") { n.castle.k = n.castle.q = false; }
    [[63, "K"], [56, "Q"], [7, "k"], [0, "q"]].forEach(function (c) { if (m.f === c[0] || m.t === c[0]) n.castle[c[1]] = false; });
    n.w = !w;
    return n;
  }
  function legal(s) { return pseudo(s).filter(function (m) { return !inCheck(play(s, m), s.w); }); }

  // ---------- Bot ----------
  // Évaluation : le matériel, plus un petit bonus pour les pièces au centre et les pions avancés
  function evaluate(b) {
    var sc = 0;
    for (var sq = 0; sq < 64; sq++) {
      var p = b[sq]; if (p === ".") continue;
      var k = p.toLowerCase(), r = sq >> 3, f = sq & 7, v = VAL[k];
      var center = 3.5 - Math.max(Math.abs(3.5 - r), Math.abs(3.5 - f));
      if (k === "n" || k === "b") v += center * 8;
      if (k === "p") v += (isW(p) ? 6 - r : r - 1) * 6 + (f > 1 && f < 6 ? 4 : 0);
      sc += isW(p) ? v : -v;
    }
    return sc;
  }
  function search(s, depth, alpha, beta) {
    var moves = legal(s);
    if (!moves.length) return inCheck(s, s.w) ? -100000 - depth : 0;
    if (depth === 0) return (s.w ? 1 : -1) * evaluate(s.b);
    moves.sort(function (a, b) { return (b.cap ? VAL[b.cap.toLowerCase()] : 0) - (a.cap ? VAL[a.cap.toLowerCase()] : 0); });
    for (var i = 0; i < moves.length; i++) {
      var sc = -search(play(s, moves[i]), depth - 1, -beta, -alpha);
      if (sc >= beta) return beta;
      if (sc > alpha) alpha = sc;
    }
    return alpha;
  }
  function botMove(s, level) {
    var moves = legal(s);
    moves.forEach(function (m) { var n = play(s, m); m.n = n; });
    if (level === 0 && Math.random() < .5) return moves[Math.floor(Math.random() * moves.length)];   // facile : souvent au hasard
    var depth = [1, 2, 3][level], best = -Infinity, bests = [];
    moves.forEach(function (m) {
      var sc = -search(m.n, depth - 1, -Infinity, Infinity) + Math.random() * (level === 2 ? 4 : 20);
      if (sc > best) { best = sc; bests = [m]; }
    });
    return bests[0];
  }

  // ---------- Interface ----------
  var card = null, modal = null, st = null, hist = [], sel = -1, last = null, level = 1, meWhite = true, over = false;
  // duo : partie à deux sur le même écran (pas de bot) ; flip : l'échiquier se tourne vers le joueur dont c'est le tour
  var duo = false, flip = false;
  function mover() { return duo ? st.w : meWhite; }   // la couleur que l'on peut jouer en ce moment
  function isPremium() { return html.dataset.theme === "premium"; }
  function wins() { try { return +localStorage.getItem("premium-bot-wins") || 0; } catch (e) { return 0; } }

  function showCard(on) {
    if (on && !card) {
      card = document.createElement("button");
      card.type = "button"; card.className = "pb-card";
      card.addEventListener("click", function (e) { e.stopPropagation(); open(); });
      document.body.appendChild(card);
      paintCard();
    } else if (!on) { if (card) { card.remove(); card = null; } close(); }
  }
  function paintCard() {
    if (!card) return;
    card.innerHTML = '<span class="pb-card-ico">♚</span><span class="pb-card-txt">' + L(T.card) + '</span><span class="pb-card-wins">' + L(T.score) + " : " + wins() + "</span>";
    card.title = L(T.card);
  }
  function open() {
    if (modal) return;
    modal = document.createElement("div");
    modal.className = "pb-modal";
    modal.innerHTML = '<div class="pb-box" role="dialog" aria-label="' + L(T.title) + '"></div>';
    modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
    document.body.appendChild(modal);
    if (!st) newGame();
    draw();
  }
  function close() { if (modal) { modal.remove(); modal = null; } }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

  function newGame() {
    st = startPos(); hist = []; sel = -1; last = null; over = false;
    if (!duo && !meWhite) setTimeout(botTurn, 400);
  }
  function status() {
    var moves = legal(st), check = inCheck(st, st.w);
    if (!moves.length) {
      over = true;
      if (!check) return L(T.draw);
      if (duo) return st.w ? L(T.winB) : L(T.winW);
      return st.w !== meWhite ? L(T.win) : L(T.lose);
    }
    if (duo) return (st.w ? L(T.turnW) : L(T.turnB)) + (check ? L(T.check) : "");
    return (st.w === meWhite ? L(T.you) : L(T.think)) + (check ? L(T.check) : "");
  }
  function draw() {
    if (!modal) return;
    var box = modal.querySelector(".pb-box"), targets = {};
    if (sel >= 0) legal(st).forEach(function (m) { if (m.f === sel) targets[m.t] = true; });
    var cells = "", check = inCheck(st, st.w) ? kingSq(st.b, st.w) : -1;
    for (var i = 0; i < 64; i++) {
      var whiteDown = duo ? (flip ? st.w : true) : meWhite;
      var sq = whiteDown ? i : 63 - i, p = st.b[sq], r = sq >> 3, f = sq & 7;
      var cls = "pb-sq " + ((r + f) % 2 ? "dark" : "light") + (sq === sel ? " sel" : "") + (targets[sq] ? (p !== "." ? " cap" : " dot") : "") +
                (last && (sq === last.f || sq === last.t) ? " last" : "") + (sq === check ? " chk" : "");
      cells += '<button type="button" class="' + cls + '" data-sq="' + sq + '" aria-label="' + "abcdefgh"[f] + (8 - r) + '">' +
               (p !== "." ? '<span class="pb-piece ' + (isW(p) ? "w" : "b") + '">' + GLYPH[p] + "</span>" : "") + "</button>";
    }
    var msg = status();
    box.innerHTML =
      '<button type="button" class="pb-close" aria-label="' + L(T.close) + '">×</button>' +
      '<p class="pb-title">' + L(duo ? T.title2 : T.title) + "</p>" +
      '<div class="pb-opts"><label>' + L(T.mode) + ' <select class="pb-mode">' + T.modes.map(function (o, k) { return '<option value="' + k + '"' + (k === (duo ? 1 : 0) ? " selected" : "") + ">" + L(o) + "</option>"; }).join("") + "</select></label>" +
      (duo ? '<label class="pb-flip"><input type="checkbox" class="pb-flip-box"' + (flip ? " checked" : "") + "> " + L(T.flip) + "</label></div>" :
      '<label>' + L(T.level) + ' <select class="pb-level">' + T.lv.map(function (o, k) { return '<option value="' + k + '"' + (k === level ? " selected" : "") + ">" + L(o) + "</option>"; }).join("") + "</select></label>" +
      '<label>' + L(T.color) + ' <select class="pb-color"><option value="w"' + (meWhite ? " selected" : "") + ">" + L(T.white) + '</option><option value="b"' + (!meWhite ? " selected" : "") + ">" + L(T.black) + "</option></select></label></div>") +
      '<div class="pb-board">' + cells + "</div>" +
      '<p class="pb-msg' + (over ? " over" : "") + '" role="status" aria-live="polite">' + msg + "</p>" +
      '<div class="pb-foot"><button type="button" class="pb-undo"' + (hist.length && (duo || (st.w === meWhite && !over)) ? "" : " disabled") + ">" + L(duo ? T.undo2 : T.undo) + '</button><button type="button" class="pb-new">' + L(T.newg) + "</button></div>" +
      (duo ? "" : '<p class="pb-wins">' + L(T.score) + " : " + wins() + "</p>");
    box.querySelector(".pb-close").onclick = close;
    box.querySelector(".pb-new").onclick = function () { newGame(); draw(); };
    box.querySelector(".pb-undo").onclick = function () { if (hist.length) { st = hist.pop(); sel = -1; last = null; over = false; draw(); } };
    box.querySelector(".pb-mode").onchange = function () { duo = this.value === "1"; newGame(); draw(); };
    if (duo) box.querySelector(".pb-flip-box").onchange = function () { flip = this.checked; draw(); };
    else {
      box.querySelector(".pb-level").onchange = function () { level = +this.value; };
      box.querySelector(".pb-color").onchange = function () { meWhite = this.value === "w"; newGame(); draw(); };
    }
    box.querySelector(".pb-board").onclick = onSquare;
  }
  function onSquare(e) {
    var b = e.target.closest(".pb-sq");
    if (!b || over || st.w !== mover()) return;
    var sq = +b.dataset.sq;
    if (own(st.b[sq], st.w)) { sel = sq === sel ? -1 : sq; draw(); return; }
    if (sel < 0) return;
    var m = legal(st).filter(function (x) { return x.f === sel && x.t === sq; })[0];
    if (!m) { sel = -1; draw(); return; }
    hist.push(st);
    st = play(st, m); last = m; sel = -1;
    if (window.premiumClack) window.premiumClack();
    draw();
    if (!legal(st).length) { finish(); return; }
    if (!duo) setTimeout(botTurn, 350);
  }
  function botTurn() {
    if (duo || over || !st || st.w === meWhite) return;
    var m = botMove(st, level);
    if (!m) return;
    st = play(st, m); last = m;
    if (window.premiumClack) window.premiumClack();
    draw();
    if (!legal(st).length) finish();
  }
  function finish() {
    var moves = legal(st);
    if (!duo && !moves.length && inCheck(st, st.w) && st.w !== meWhite) {   // le bot est mat (seulement contre le bot)
      try { localStorage.setItem("premium-bot-wins", wins() + 1); } catch (e) {}
      if (window.premiumChime) window.premiumChime();
      paintCard();
    }
    over = true;
    draw();
  }

  new MutationObserver(function () { showCard(isPremium()); }).observe(html, { attributes: true, attributeFilter: ["data-theme"] });
  new MutationObserver(function () { paintCard(); draw(); }).observe(html, { attributes: true, attributeFilter: ["lang"] });
  showCard(isPremium());
  window.premiumBot = { startPos: startPos, legal: legal, play: play, inCheck: inCheck, botMove: botMove, kingSq: kingSq, own: own };   // pour les tests
})();
