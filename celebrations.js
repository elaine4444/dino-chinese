/* ============================================================
   DINO ANSWER CELEBRATIONS — VERSION 1

   Load LAST, after the other app scripts.
   Celebrates newly recorded successful answers.
   Does not modify scores, food, dinosaurs or learning results.
   ============================================================ */

(() => {
  "use strict";

  if (window.dinoCelebrationsInstalled) return;

  if (
    typeof state === "undefined" ||
    !state ||
    typeof render !== "function"
  ) {
    console.error(
      "Celebrations could not start. " +
      "Load celebrations.js after the other app scripts."
    );
    return;
  }

  window.dinoCelebrationsInstalled = true;

  const previousRender = render;
  const seen = new WeakSet();

  let activeCelebration = null;
  let removalTimer = null;

  function results() {
    return Array.isArray(state.learningLog)
      ? state.learningLog
      : [];
  }

  /*
    Do not celebrate old answers when opening or reloading
    the app.
  */
  results().forEach(row => {
    if (row && typeof row === "object") {
      seen.add(row);
    }
  });

  const style = document.createElement("style");

  style.textContent = `
    .dino-cheer {
      position:fixed;
      bottom:max(20px,env(safe-area-inset-bottom));
      left:50%;
      transform:translateX(-50%);
      z-index:1000;

      width:min(340px,calc(100vw - 32px));
      padding:16px 20px;

      border:3px solid #b1d18d;
      border-radius:30px;
      background:rgba(255,253,238,.98);
      box-shadow:0 12px 36px rgba(33,92,69,.2);

      text-align:center;
      color:#215c45;

      /*
        The celebration never blocks answer or Next buttons.
      */
      pointer-events:none;
    }

    .dino-cheer-character {
      position:relative;
      font-size:76px;
      line-height:1.15;
      margin:2px auto 10px;
      width:110px;
      animation:dino-cheer-bounce 480ms ease-in-out 3;
      transform-origin:center bottom;
    }

    .dino-cheer-message {
      font-family:system-ui,-apple-system,"Segoe UI",sans-serif;
      font-size:27px;
      font-weight:850;
      line-height:1.25;
      margin:6px 0;
    }

    .dino-cheer-footprints {
      font-size:23px;
      line-height:1.4;
      margin-top:8px;
    }

    .dino-cheer-star {
      position:absolute;
      font-size:27px;
      opacity:0;
      animation:dino-cheer-star 1200ms ease-out forwards;
    }

    .dino-cheer-star.one {
      left:-20px;
      top:20px;
      --star-drift:-28px;
      animation-delay:50ms;
    }

    .dino-cheer-star.two {
      right:-15px;
      top:10px;
      --star-drift:25px;
      animation-delay:180ms;
    }

    .dino-cheer-star.three {
      left:42px;
      top:0;
      --star-drift:5px;
      animation-delay:320ms;
    }

    @keyframes dino-cheer-bounce {
      0%,100% {
        transform:translateY(0) rotate(0);
      }
      45% {
        transform:translateY(-13px) rotate(-7deg);
      }
      75% {
        transform:translateY(-3px) rotate(5deg);
      }
    }

    @keyframes dino-cheer-star {
      0% {
        opacity:0;
        transform:translate(0,12px) scale(.5);
      }
      25% {
        opacity:1;
      }
      75% {
        opacity:1;
      }
      100% {
        opacity:0;
        transform:
          translate(var(--star-drift),-60px)
          scale(1.15);
      }
    }

    @media(prefers-reduced-motion:reduce) {
      .dino-cheer-character,
      .dino-cheer-star {
        animation:none;
      }

      .dino-cheer-star {
        opacity:1;
      }
    }
  `;

  document.head.append(style);

  function choose(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

  function encouragement(row) {
    if (row.outcome === "helped") {
      return row.attempts > 1
        ? choose([
            "You kept trying!",
            "You found it!",
            "We did it together!"
          ])
        : choose([
            "We did it together!",
            "A little help. You did it!",
            "Let's keep exploring!"
          ]);
    }

    if (row.type === "build") {
      return choose([
        "You built it!",
        "Your sentence is ready!",
        "Great building!"
      ]);
    }

    if (row.type === "read") {
      return choose([
        "You read it!",
        "Dino loved your reading!",
        "You read that sentence!"
      ]);
    }

    return choose([
      "You found it!",
      "Great matching!",
      "That's the match!",
      "A match for Dino!"
    ]);
  }

  function clearCelebration() {
    clearTimeout(removalTimer);

    if (activeCelebration) {
      activeCelebration.remove();
      activeCelebration = null;
    }
  }

  function celebrate(row) {
    clearCelebration();

    const box = document.createElement("div");
    box.className = "dino-cheer";

    /*
      Announce the short encouragement without moving
      keyboard focus or demanding another interaction.
    */
    box.setAttribute("role", "status");
    box.setAttribute("aria-live", "polite");
    box.setAttribute("aria-atomic", "true");

    const dinosaur = document.createElement("div");
    dinosaur.className = "dino-cheer-character";
    dinosaur.setAttribute("aria-hidden", "true");
    dinosaur.textContent = "🦕";

    [
      ["one", "⭐"],
      ["two", "✨"],
      ["three", "💚"]
    ].forEach(([position, picture]) => {
      const star = document.createElement("span");
      star.className = `dino-cheer-star ${position}`;
      star.textContent = picture;
      dinosaur.append(star);
    });

    const message = document.createElement("div");
    message.className = "dino-cheer-message";
    message.textContent = encouragement(row);

    const footprints = document.createElement("div");
    footprints.className = "dino-cheer-footprints";

    const earned = Number(row.points) || 0;

    footprints.textContent =
      earned === 2
        ? "👣 👣"
        : "👣";

    footprints.setAttribute(
      "aria-label",
      `${earned} answer footprints earned`
    );

    box.append(dinosaur, message, footprints);
    document.body.append(box);

    activeCelebration = box;

    removalTimer = setTimeout(
      clearCelebration,
      2200
    );
  }

  /*
    The learning module saves a result before rendering.
    Watch for NEW saved result objects—not repeated renders
    of an answer that was already completed.
  */
  render = function(...args) {
    /*
      Remove the previous celebration when the child moves
      to another screen or starts another interaction.
    */
    clearCelebration();

    const output = previousRender.apply(this, args);

    let newestSuccess = null;

    results().forEach(row => {
      if (!row || typeof row !== "object") return;
      if (seen.has(row)) return;

      seen.add(row);

      if (
        row.outcome === "independent" ||
        row.outcome === "helped"
      ) {
        newestSuccess = row;
      }
    });

    if (newestSuccess) {
      celebrate(newestSuccess);
    }

    return output;
  };

  /*
    Visible installation check for the parent.
  */
  const controls = document.getElementById("parentControls");

  if (controls) {
    const confirmation = document.createElement("p");
    confirmation.textContent =
      "✅ Answer celebrations: version 1";
    confirmation.style.cssText =
      "font-weight:700;color:#215c45;margin-top:18px;";
    controls.append(confirmation);
  }

  console.info("Dinosaur answer celebrations version 1 loaded.");
})();
