// Gestes tactiles pour le téléphone
//  - window.vibe(motif) : fait vibrer le téléphone (si le navigateur le permet et si les sons ne sont pas coupés)
//  - secouer le téléphone envoie l'évènement « site-shake » : la citation change et le thème réagit (voir effets.js)
// Sur iPhone, il faut d'abord autoriser l'accès aux mouvements : on le demande au premier toucher de l'écran.
(function () {
  function muted() { try { return localStorage.getItem("premium-mute") === "1"; } catch (e) { return false; } }
  window.vibe = function (pattern) {
    if (!pattern || muted() || !navigator.vibrate) return;
    try { navigator.vibrate(pattern); } catch (e) {}
  };

  // ---------- Secouer le téléphone ----------
  var lastShake = 0, last = null;
  function onMotion(e) {
    var a = e.accelerationIncludingGravity;
    if (!a || a.x === null) return;
    if (last) {
      var d = Math.abs(a.x - last.x) + Math.abs(a.y - last.y) + Math.abs(a.z - last.z);
      var now = Date.now();
      if (d > 32 && now - lastShake > 1200) {   // une vraie secousse, pas un simple mouvement de la main
        lastShake = now;
        window.vibe(40);
        window.dispatchEvent(new CustomEvent("site-shake"));
      }
    }
    last = { x: a.x, y: a.y, z: a.z };
  }
  function listen() { window.addEventListener("devicemotion", onMotion, { passive: true }); }
  if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") {
    // iPhone : demander la permission au premier toucher
    var ask = function () {
      document.removeEventListener("touchend", ask);
      DeviceMotionEvent.requestPermission().then(function (r) { if (r === "granted") listen(); }).catch(function () {});
    };
    document.addEventListener("touchend", ask);
  } else if (typeof DeviceMotionEvent !== "undefined") listen();
})();
