/* ============================================================
   DINO CHILD-FRIENDLY SCREEN — VERSION 1

   Load after learning.js.
   Changes presentation, not scoring or saved progress.
   ============================================================ */

(() => {
  "use strict";

  if (window.dinoChildUIInstalled) return;
  window.dinoChildUIInstalled = true;

  const play = document.getElementById("play");
  const parents = document.getElementById("parentControls");

  if (!play || !parents) return;

  const hasChinese = text => /\p{Script=Han}/u.test(text);

  const style = document.createElement("style");

  style.textContent = `
    /* Keep text accessible without displaying it visually. */
    .kid-sr {
      position:absolute !important;
      width:1px !important;
      height:1px !important;
      padding:0 !important;
      margin:-1px !important;
      overflow:hidden !important;
      clip:rect(0,0,0,0) !important;
      white-space:nowrap !important;
      border:0 !important;
    }

    body.kid-ui {
      background:linear-gradient(#e9f5d5,#fff8df);
    }

    .kid-ui header {
      padding-top:14px;
      padding-bottom:4px;
    }

    .kid-ui header h1 {
      font-size:48px;
      line-height:1.2;
    }

    .kid-ui header .subtitle,
    .kid-ui #lessonMeta {
      display:none;
    }

    .kid-ui #play {
      padding:20px 16px;
    }

    .kid-ui .kid-icon-button {
      min-width:80px;
      min-height:76px;
      padding:12px 18px;
      font-size:38px !important;
      line-height:1.2;
      border-radius:24px;
    }

    .kid-ui .learning-answer,
    .kid-ui .choice {
      font-size:clamp(38px,7vw,58px);
      min-height:88px;
    }

    .kid-ui .learning-text {
      font-size:clamp(40px,8vw,66px);
    }

    .kid-ui .context {
      font-size:clamp(30px,6vw,44px);
    }

    .kid-ui .actions {
      gap:14px;
      margin-top:18px;
    }

    .kid-ui .kid-task-picture {
      font-size:42px;
      margin:10px 0;
      line-height:1.3;
    }

    .kid-ui .egg-box {
      padding:12px;
      margin-bottom:16px;
    }

    .kid-ui .egg-picture {
      font-size:56px;
    }

    .kid-ui .egg-progress {
      height:20px;
    }

    .kid-ui .learning-feedback,
    .kid-ui #status {
      font-size:32px;
      line-height:1.5;
    }

    .kid-ui .kid-adult-box {
      text-align:left;
      border:2px dashed #bdcdb3;
      border-radius:18px;
      padding:12px;
      margin:20px auto;
      max-width:650px;
    }

    .kid-ui .kid-adult-box > summary,
    .kid-ui #parentControls > summary {
      font-size:28px;
    }

    .kid-ui footer {
      display:none;
    }

    .kid-ui.kid-parent-open footer {
      display:block;
    }

    .kid-ui .park-card h3,
    .kid-ui .new-dinosaur h3 {
      font-size:1rem;
    }

    @media(max-width:460px) {
      .kid-ui .kid-icon-button {
        min-width:72px;
        min-height:72px;
        padding:10px 14px;
      }
    }
  `;

  document.head.append(style);
  document.body.classList.add("kid-ui");

  /*
    Keep a descriptive accessible label.
    The title also gives parents a mouse-hover explanation.
  */
  function showSymbol(element, symbol, label) {
    const description = label || element.textContent.trim();

    element.setAttribute("aria-label", description);
    element.setAttribute("title", description);

    if (
      element.textContent !== symbol ||
      !element.firstElementChild?.hasAttribute("aria-hidden")
    ) {
      const span = document.createElement("span");
      span.textContent = symbol;
      span.setAttribute("aria-hidden", "true");
      element.replaceChildren(span);
    }
  }

  function hideVisually(element) {
    element.classList.add("kid-sr");
  }

  function buttonSymbol(text) {
    if (/hear character/i.test(text)) return "🔊";
    if (/hear example|hear sentence/i.test(text)) return "🔊📖";
    if (/hear it|listen/i.test(text)) return "🔊";

    if (/check my sentence|check answer/i.test(text)) return "✅";

    if (/show a clue|show.*hint/i.test(text)) return "💡";

    if (/give a snack|feed/i.test(text)) return "🍎";

    if (/visit my dinosaur park|my dinosaur park/i.test(text)) {
      return "🌴🦕";
    }

    if (/back to my adventure/i.test(text)) return "↩️";

    if (/replay|practise.*again|restart/i.test(text)) return "🔁";

    if (/finish adventure/i.test(text)) return "🥚✨";

    if (/previous/i.test(text)) return "⬅️";

    if (/reveal next/i.test(text)) return "👣";
    if (/show sentence/i.test(text)) return "👀";
    if (/we read it/i.test(text)) return "➜";

    if (/next/i.test(text)) return "➜";

    if (/today.*adventure/i.test(text)) return "🏠";

    if (/go to sentences/i.test(text)) return "📖";

    return null;
  }

  function taskPicture(text) {
    if (/meet|familiar character/i.test(text)) return "🦕 👀";
    if (/complete a sentence/i.test(text)) return "🧩";
    if (/build a sentence/i.test(text)) return "🧱 ➜ 📖";
    if (/read to a parent/i.test(text)) return "📖 👨‍👩‍👧";
    if (/find the way|which egg/i.test(text)) return "🔊 👉 🥚";
    if (/ready|hatch/i.test(text)) return "🥚✨";
    if (/park/i.test(text)) return "🌴🦕";
    if (/snack/i.test(text)) return "🍎🍎🍎";
    if (/friend/i.test(text)) return "🦕💚";
    return "🦕";
  }

  function feedbackPicture(text) {
    if (/not quite|try another|try again/i.test(text)) {
      return "🔊 🔁";
    }

    if (/not yet/i.test(text)) return "🌱💚";

    if (/two footprints|first try/i.test(text)) return "👣👣⭐";

    if (/one footprint|with help/i.test(text)) return "👣💚";

    if (/found it|lovely|welcome/i.test(text)) return "⭐🦕";

    if (/snack|treat/i.test(text)) return "🍎💚";

    return "🦕💚";
  }

  /*
    Parent reading marks must remain clear.
    Put their labeled controls inside an adult-only foldout.
    This is not a password lock.
  */
  function foldParentReadingControls() {
    play.querySelectorAll("div.learning-parent").forEach(box => {
      if (box.closest(".kid-adult-box")) return;

      const isReadingAssessment = Array.from(
        box.querySelectorAll("button")
      ).some(button =>
        /read independently/i.test(button.textContent)
      );

      if (!isReadingAssessment) return;

      const details = document.createElement("details");
      details.className = "kid-adult-box";

      const summary = document.createElement("summary");
      summary.textContent = "👨‍👩‍👧";
      summary.setAttribute(
        "aria-label",
        "Parent: mark reading independently, with help, or not yet"
      );
      summary.title = "Parent reading assessment";

      box.before(details);
      details.append(summary, box);
    });
  }

  function simplify() {
    observer.disconnect();

    try {
      const title = document.querySelector("header h1");

      if (title) {
        showSymbol(title, "🦕🥚", "Dino Chinese Adventure");
      }

      const home = document.getElementById("todayButton");

      if (home && !home.classList.contains("kid-icon-button")) {
        showSymbol(home, "🏠", "Today's adventure");
        home.classList.add("kid-icon-button");
      }

      const settings = parents.querySelector(":scope > summary");

      if (settings) {
        showSymbol(settings, "⚙️", "Parent controls and curriculum");
      }

      document.body.classList.toggle(
        "kid-parent-open",
        parents.open
      );

      foldParentReadingControls();

      /*
        Replace child-facing navigation labels only.
        Never replace Chinese answer choices.
        Leave controls inside adult foldouts labeled.
      */
      play.querySelectorAll("button").forEach(button => {
        if (button.closest("details, .learning-parent")) return;
        if (button.classList.contains("kid-icon-button")) return;

        const text = button.textContent.trim();

        if (hasChinese(text)) return;

        const symbol = buttonSymbol(text);

        if (symbol) {
          showSymbol(button, symbol, text);
          button.classList.add("kid-icon-button");
        } else if (/^🥚$/.test(text)) {
          button.setAttribute("aria-label", "Hatch dinosaur");
        }
      });

      /*
        Parent help and session results remain available,
        but use a small picture on their closed foldouts.
      */
      play.querySelectorAll("details > summary").forEach(summary => {
        const text = summary.textContent.trim();

        if (/parent audio alternative/i.test(text)) {
          showSymbol(summary, "👨‍👩‍👧🔊", text);
        } else if (/parent.*results/i.test(text)) {
          showSymbol(summary, "👨‍👩‍👧📊", text);
        } else if (/parent clue/i.test(text)) {
          showSymbol(summary, "👨‍👩‍👧💡", text);
        }
      });

      /*
        Hide instructional headings visually but retain
        their accessible text. Show one picture instead.
      */
      play.querySelectorAll("h2").forEach(heading => {
        if (heading.closest("details")) return;

        hideVisually(heading);

        let picture = heading.nextElementSibling;

        if (!picture?.classList.contains("kid-task-picture")) {
          picture = document.createElement("div");
          picture.className = "kid-task-picture";
          picture.setAttribute("aria-hidden", "true");
          picture.textContent = taskPicture(heading.textContent);
          heading.after(picture);
        }
      });

      /*
        Hide explanatory English paragraphs in the play area.
        Preserve Chinese learning content, adult controls,
        dinosaur names, and visible feedback.
      */
      play.querySelectorAll("p").forEach(paragraph => {
        if (
          paragraph.closest(
            "details, .learning-parent, .park-card, .new-dinosaur"
          )
        ) {
          return;
        }

        const text = paragraph.textContent.trim();

        if (hasChinese(text)) return;

        if (paragraph.classList.contains("learning-feedback")) {
          if (!text) return;

          if (!paragraph.dataset.kidFeedback) {
            paragraph.dataset.kidFeedback = "true";
            showSymbol(
              paragraph,
              feedbackPicture(text),
              text
            );
          }

          return;
        }

        hideVisually(paragraph);
      });

      /*
        Remove English stage badges in the child area.
        Keep snack quantities as pictures and numbers.
      */
      play.querySelectorAll(".badge").forEach(badge => {
        if (badge.closest("details")) return;

        const text = badge.textContent.trim();

        if (/snack/i.test(text)) {
          const quantity = text.match(/\d+/)?.[0] || "0";
          showSymbol(badge, `🍎 ${quantity}`, text);
        } else if (/[A-Za-z]/.test(text)) {
          hideVisually(badge);
        }
      });

      const status = document.getElementById("status");

      if (
        status &&
        status.textContent.trim() &&
        /[A-Za-z]/.test(status.textContent) &&
        !hasChinese(status.textContent)
      ) {
        const text = status.textContent.trim();
        showSymbol(status, feedbackPicture(text), text);
      }

      /*
        An empty sentence-building area uses a picture
        instead of "Your sentence goes here".
      */
      play.querySelectorAll(
        ".learning-build > span.muted"
      ).forEach(placeholder => {
        showSymbol(
          placeholder,
          "🧩",
          "Your sentence goes here"
        );
      });
    } finally {
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }
  }

  const observer = new MutationObserver(simplify);

  parents.addEventListener("toggle", () => {
    document.body.classList.toggle(
      "kid-parent-open",
      parents.open
    );
  });

  simplify();

  console.info("Dino child-friendly screen loaded.");
})();
