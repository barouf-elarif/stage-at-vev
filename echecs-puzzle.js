// Puzzle « mat en 1 » ouvert à tous, dans la partie Échecs de la page Centres d'intérêt
// (le thème Échecs Premium a sa propre version, avec aussi des « mat en 2 »)
(function () {
  var box = document.getElementById("ep-puzzle");
  if (!box) return;
  var html = document.documentElement;
  function L(o) { return o[html.lang] || o.fr; }

  var GLYPH = { K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙", k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
  // La position de chaque puzzle (rangée 8 en haut), et le coup qui fait échec et mat
  var PUZZLES = [
    { board: ["......k.", ".....ppp", "........", "........", "........", "........", ".....PPP", "R.....K."], sol: "a1a8",
      name: { fr: "Le mat du couloir", en: "Back-rank mate", es: "El mate del pasillo" } },
    { board: ["r.bqkb.r", "pppp.ppp", "..n..n..", "....p..Q", "..B.P...", "........", "PPPP.PPP", "RNB.K.NR"], sol: "h5f7",
      name: { fr: "Le coup du berger", en: "Scholar’s mate", es: "El mate del pastor" } },
    { board: ["......rk", "......pp", "........", "......N.", "........", "........", ".....PPP", "......K."], sol: "g5f7",
      name: { fr: "Le mat à l’étouffée", en: "Smothered mate", es: "El mate de la coz" } },
    { board: [".......k", ".....ppp", "........", ".......Q", "........", "...B....", ".....PPP", "......K."], sol: "h5h7",
      name: { fr: "La dame soutenue par le fou", en: "Queen backed by the bishop", es: "La dama apoyada por el alfil" } },
    { board: ["k.......", "........", ".K......", "........", "........", "........", "........", ".......R"], sol: "h1h8",
      name: { fr: "Finale roi et tour", en: "King and rook endgame", es: "Final de rey y torre" } }
  ];
  var T = {
    title: { fr: "♞ À toi de jouer : mat en 1", en: "♞ Your move: mate in 1", es: "♞ Te toca: mate en 1" },
    sub: { fr: "Les Blancs jouent. Clique sur une pièce blanche, puis sur la case où elle fait échec et mat.", en: "White to play. Click a white piece, then the square where it delivers checkmate.", es: "Juegan las blancas. Haz clic en una pieza blanca y luego en la casilla donde da jaque mate." },
    right: { fr: "Échec et mat ! Bravo ♛", en: "Checkmate! Well done ♛", es: "¡Jaque mate! Bravo ♛" },
    wrong: { fr: "Pas tout à fait… essaie encore !", en: "Not quite… try again!", es: "No del todo… ¡inténtalo otra vez!" },
    next: { fr: "Puzzle suivant ›", en: "Next puzzle ›", es: "Siguiente puzzle ›" }
  };
  var index = 0, sel = null, done = false;

  function draw() {
    var P = PUZZLES[index], cells = "";
    sel = null; done = false;
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
      var ch = P.board[r][f], name = String.fromCharCode(97 + f) + (8 - r);
      cells += '<button type="button" class="ep-sq ' + ((r + f) % 2 ? "dark" : "light") + '" data-sq="' + name + '"' +
               (ch !== "." ? ' data-color="' + (ch === ch.toUpperCase() ? "w" : "b") + '"' : "") + ' aria-label="' + name + '">' +
               (ch !== "." ? '<span class="ep-piece ' + (ch === ch.toUpperCase() ? "w" : "b") + '">' + GLYPH[ch] + "</span>" : "") + "</button>";
    }
    box.innerHTML = '<p class="ep-title">' + L(T.title) + "</p>" +
      '<p class="ep-sub">' + L(T.sub) + "</p>" +
      '<div class="ep-board">' + cells + "</div>" +
      '<p class="ep-msg" role="status" aria-live="polite"></p>' +
      '<div class="ep-foot"><span>' + (index + 1) + " / " + PUZZLES.length + " · " + L(P.name) + '</span><button type="button" class="ep-next">' + L(T.next) + "</button></div>";
  }

  box.addEventListener("click", function (e) {
    if (e.target.closest(".ep-next")) { index = (index + 1) % PUZZLES.length; draw(); return; }
    var sq = e.target.closest(".ep-sq");
    if (!sq || done) return;
    var msg = box.querySelector(".ep-msg");
    if (sq.dataset.color === "w") {   // choisir (ou changer) la pièce blanche
      if (sel) sel.classList.remove("sel");
      sel = sq; sq.classList.add("sel");
      return;
    }
    if (!sel) return;
    if (sel.dataset.sq + sq.dataset.sq === PUZZLES[index].sol) {
      done = true;
      sq.innerHTML = ""; sq.appendChild(sel.querySelector(".ep-piece"));
      sel.classList.remove("sel"); sq.classList.add("mate");
      msg.textContent = L(T.right); msg.className = "ep-msg ok";
    } else {
      msg.textContent = L(T.wrong); msg.className = "ep-msg ko";
      var b = box.querySelector(".ep-board");
      b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
      sel.classList.remove("sel"); sel = null;
    }
  });

  // Le puzzle est caché au départ : un bouton l'affiche (ou le cache)
  var BTN = { show: { fr: "♞ Jouer à un puzzle d’échecs", en: "♞ Play a chess puzzle", es: "♞ Jugar a un puzzle de ajedrez" },
              hide: { fr: "✕ Masquer le puzzle", en: "✕ Hide the puzzle", es: "✕ Ocultar el puzzle" } };
  var toggle = document.createElement("button");
  toggle.type = "button"; toggle.className = "ep-toggle";
  toggle.setAttribute("aria-controls", "ep-puzzle");
  var holder = document.getElementById("ep-toggles");
  if (holder) holder.appendChild(toggle); else box.parentNode.insertBefore(toggle, box);
  function paintToggle() { toggle.textContent = L(box.hidden ? BTN.show : BTN.hide); toggle.setAttribute("aria-expanded", box.hidden ? "false" : "true"); }
  toggle.addEventListener("click", function () { box.hidden = !box.hidden; paintToggle(); });
  box.hidden = true;

  // Changement de langue : réécrire le puzzle et le bouton
  new MutationObserver(function () { draw(); paintToggle(); }).observe(html, { attributes: true, attributeFilter: ["lang"] });
  draw(); paintToggle();
})();
