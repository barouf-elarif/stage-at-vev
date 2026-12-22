// Une vraie partie d'échecs, à côté du puzzle de la page Centres d'intérêt.
// Elle n'apparaît que si le thème Échecs Premium est débloqué (classe has-premium sur <html>), dans tous les thèmes.
// Le moteur (coups légaux, échec, mat, bot) est celui de premium-bot.js.
(function () {
  var box = document.getElementById("ep-game"), holder = document.getElementById("ep-toggles");
  if (!box || !holder) return;
  var html = document.documentElement;
  function L(o) { return o[html.lang] || o.fr; }
  var GLYPH = { K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙", k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
  var T = {
    show: { fr: "♚ Jouer une partie d’échecs", en: "♚ Play a chess game", es: "♚ Jugar una partida de ajedrez" },
    hide: { fr: "✕ Masquer la partie", en: "✕ Hide the game", es: "✕ Ocultar la partida" },
    title: { fr: "♚ Partie d’échecs", en: "♚ Chess game", es: "♚ Partida de ajedrez" },
    mode: { fr: "Adversaire", en: "Opponent", es: "Rival" },
    modes: [{ fr: "Le bot", en: "The bot", es: "El bot" }, { fr: "À deux (même écran)", en: "Two players (same screen)", es: "A dos (misma pantalla)" }],
    level: { fr: "Niveau", en: "Level", es: "Nivel" },
    lv: [{ fr: "Facile", en: "Easy", es: "Fácil" }, { fr: "Moyen", en: "Medium", es: "Medio" }, { fr: "Difficile", en: "Hard", es: "Difícil" }],
    color: { fr: "Je joue", en: "I play", es: "Juego con" },
    white: { fr: "les Blancs", en: "White", es: "blancas" }, black: { fr: "les Noirs", en: "Black", es: "negras" },
    you: { fr: "À toi de jouer.", en: "Your move.", es: "Te toca." },
    think: { fr: "Le bot réfléchit…", en: "The bot is thinking…", es: "El bot está pensando…" },
    turnW: { fr: "Aux Blancs de jouer.", en: "White to move.", es: "Juegan las blancas." },
    turnB: { fr: "Aux Noirs de jouer.", en: "Black to move.", es: "Juegan las negras." },
    check: { fr: " Échec !", en: " Check!", es: " ¡Jaque!" },
    win: { fr: "Échec et mat ! Tu as gagné ♛", en: "Checkmate! You win ♛", es: "¡Jaque mate! Has ganado ♛" },
    lose: { fr: "Échec et mat… le bot a gagné.", en: "Checkmate… the bot wins.", es: "Jaque mate… gana el bot." },
    winW: { fr: "Échec et mat ! Les Blancs gagnent ♛", en: "Checkmate! White wins ♛", es: "¡Jaque mate! Ganan las blancas ♛" },
    winB: { fr: "Échec et mat ! Les Noirs gagnent ♛", en: "Checkmate! Black wins ♛", es: "¡Jaque mate! Ganan las negras ♛" },
    draw: { fr: "Pat : partie nulle.", en: "Stalemate: draw.", es: "Ahogado: tablas." },
    undo: { fr: "↶ Annuler", en: "↶ Undo", es: "↶ Deshacer" },
    newg: { fr: "↺ Nouvelle partie", en: "↺ New game", es: "↺ Nueva partida" },
    wins: { fr: "Victoires", en: "Wins", es: "Victorias" }
  };
  var E = null;   // le moteur, pris dans premium-bot.js au premier affichage
  var st = null, hist = [], sel = -1, last = null, over = false, level = 1, meWhite = true, duo = false;

  function wins() { try { return +localStorage.getItem("premium-bot-wins") || 0; } catch (e) { return 0; } }
  function isW(p) { return p !== "." && p === p.toUpperCase(); }
  function unlocked() { return html.classList.contains("has-premium"); }

  function newGame() { st = E.startPos(); hist = []; sel = -1; last = null; over = false; if (!duo && !meWhite) setTimeout(botTurn, 400); }
  function status() {
    var moves = E.legal(st), chk = E.inCheck(st, st.w);
    if (!moves.length) {
      over = true;
      if (!chk) return L(T.draw);
      if (duo) return st.w ? L(T.winB) : L(T.winW);
      return st.w !== meWhite ? L(T.win) : L(T.lose);
    }
    var base = duo ? (st.w ? L(T.turnW) : L(T.turnB)) : (st.w === meWhite ? L(T.you) : L(T.think));
    return base + (chk ? L(T.check) : "");
  }
  function opts(list, cur) { return list.map(function (o, k) { return '<option value="' + k + '"' + (k === cur ? " selected" : "") + ">" + L(o) + "</option>"; }).join(""); }
  function draw() {
    if (!E || box.hidden) return;
    var targets = {}, i;
    if (sel >= 0) E.legal(st).forEach(function (m) { if (m.f === sel) targets[m.t] = true; });
    var chkSq = E.inCheck(st, st.w) ? E.kingSq(st.b, st.w) : -1, cells = "", whiteDown = duo ? true : meWhite;
    for (i = 0; i < 64; i++) {
      var sq = whiteDown ? i : 63 - i, p = st.b[sq], r = sq >> 3, f = sq & 7;
      var cls = "ep-sq " + ((r + f) % 2 ? "dark" : "light") + (sq === sel ? " sel" : "") + (targets[sq] ? (p !== "." ? " cap" : " dot") : "") +
                (last && (sq === last.f || sq === last.t) ? " last" : "") + (sq === chkSq ? " chk" : "");
      cells += '<button type="button" class="' + cls + '" data-sq="' + sq + '" aria-label="' + "abcdefgh"[f] + (8 - r) + '">' +
               (p !== "." ? '<span class="ep-piece ' + (isW(p) ? "w" : "b") + '">' + GLYPH[p] + "</span>" : "") + "</button>";
    }
    var msg = status();
    box.innerHTML = '<p class="ep-title">' + L(T.title) + "</p>" +
      '<div class="eg-opts"><label>' + L(T.mode) + ' <select class="eg-mode">' + opts(T.modes, duo ? 1 : 0) + "</select></label>" +
      (duo ? "" : '<label>' + L(T.level) + ' <select class="eg-level">' + opts(T.lv, level) + "</select></label>" +
        '<label>' + L(T.color) + ' <select class="eg-color"><option value="w"' + (meWhite ? " selected" : "") + ">" + L(T.white) + '</option><option value="b"' + (!meWhite ? " selected" : "") + ">" + L(T.black) + "</option></select></label>") +
      '</div><div class="ep-board">' + cells + "</div>" +
      '<p class="ep-msg' + (over ? " ok" : "") + '" role="status" aria-live="polite">' + msg + "</p>" +
      '<div class="ep-foot"><span>' + (duo ? "" : L(T.wins) + " : " + wins()) + '</span><span class="eg-btns"><button type="button" class="ep-next eg-undo"' +
      (hist.length && (duo || (st.w === meWhite && !over)) ? "" : " disabled") + ">" + L(T.undo) + '</button> <button type="button" class="ep-next eg-new">' + L(T.newg) + "</button></span></div>";
  }
  function botTurn() {
    if (duo || over || !st || st.w === meWhite) return;
    var m = E.botMove(st, level);
    if (!m) return;
    st = E.play(st, m); last = m;
    if (window.premiumClack) window.premiumClack();
    draw();
    if (!E.legal(st).length) finish();
  }
  function finish() {
    if (!duo && E.inCheck(st, st.w) && st.w !== meWhite) {   // le bot est mat
      try { localStorage.setItem("premium-bot-wins", wins() + 1); } catch (e) {}
      if (window.premiumChime) window.premiumChime();
    }
    over = true; draw();
  }
  box.addEventListener("click", function (e) {
    if (e.target.closest(".eg-new")) { newGame(); draw(); return; }
    if (e.target.closest(".eg-undo")) { if (hist.length) { st = hist.pop(); if (!duo && hist.length && st.w !== meWhite) st = hist.pop(); sel = -1; last = null; over = false; draw(); } return; }
    var b = e.target.closest(".ep-sq");
    if (!b || over || !st || (!duo && st.w !== meWhite)) return;
    var sq = +b.dataset.sq;
    if (E.own(st.b[sq], st.w)) { sel = sq === sel ? -1 : sq; draw(); return; }
    if (sel < 0) return;
    var m = E.legal(st).filter(function (x) { return x.f === sel && x.t === sq; })[0];
    if (!m) { sel = -1; draw(); return; }
    hist.push(st); st = E.play(st, m); last = m; sel = -1;
    if (window.premiumClack) window.premiumClack();
    draw();
    if (!E.legal(st).length) { finish(); return; }
    if (!duo) setTimeout(botTurn, 350);
  });
  box.addEventListener("change", function (e) {
    var c = e.target;
    if (c.classList.contains("eg-mode")) { duo = c.value === "1"; newGame(); draw(); }
    else if (c.classList.contains("eg-level")) level = +c.value;
    else if (c.classList.contains("eg-color")) { meWhite = c.value === "w"; newGame(); draw(); }
  });

  // Le bouton qui ouvre la partie : visible seulement quand le thème Premium est débloqué (voir le CSS : html.has-premium)
  var toggle = document.createElement("button");
  toggle.type = "button"; toggle.className = "ep-toggle ep-game-toggle";
  toggle.setAttribute("aria-controls", "ep-game");
  holder.appendChild(toggle);
  function paintToggle() { toggle.textContent = L(box.hidden ? T.show : T.hide); toggle.setAttribute("aria-expanded", box.hidden ? "false" : "true"); }
  toggle.addEventListener("click", function () {
    E = E || window.premiumBot;
    if (!E) return;
    box.hidden = !box.hidden;
    if (!box.hidden && !st) newGame();
    paintToggle(); draw();
  });
  new MutationObserver(function () { paintToggle(); draw(); }).observe(html, { attributes: true, attributeFilter: ["lang"] });
  // Si le thème Premium est reverrouillé (réinitialisation), on referme la partie
  new MutationObserver(function () { if (!unlocked() && !box.hidden) { box.hidden = true; paintToggle(); } }).observe(html, { attributes: true, attributeFilter: ["class"] });
  paintToggle();
})();
