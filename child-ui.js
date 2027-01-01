/* ============================================================
   DINO FRIENDLY SCREEN — VERSION 2

   Short words + helpful pictures.
   Keeps the original learning activities and scoring.
   Load after learning.js.
   ============================================================ */

(() => {
  "use strict";

  if (window.dinoFriendlyScreenInstalled) return;

  const play = document.getElementById("play");
  const parents = document.getElementById("parentControls");

  if (!play || !parents) return;

  window.dinoFriendlyScreenInstalled = true;

  const containsChinese = text =>
    /\p{Script=Han}/u.test(text);

  const style = document.createElement("style");

  style.textContent = `
    body.friendly-dino {
      background:linear-gradient(#edf7df,#fff9e8);
    }

    .friendly-dino header {
      padding-top:16px;
    }

    .friendly-dino header h1 {
      font-size:clamp(24px,5vw,34px);
    }

    .friendly-dino header .subtitle {
      display:none;
    }

    .friendly-dino #play {
      padding:22px 18px;
    }

    .friendly-dino #play h2 {
      font-size:clamp(24px,5vw,32px);
      margin:12px 0;
    }

    .friendly-dino #play > .dino {
      font-size:54px;
      margin:6px;
    }

    .friendly-dino .friendly-button {
      min-height:68px;
      padding:14px 20px;
      font-size:23px;
      border-radius:22px;
    }

    .friendly-dino .actions {
      gap:12px;
      margin-top:18px;
    }

    .friendly-dino .learning-answer {
      font-size:clamp(36px,7vw,54px);
      min-height:88px;
      min-width:90px;
    }

    .friendly-dino .learning-text {
      font-size:clamp(40px,8vw,64px);
      margin:22px auto;
    }

    .friendly-dino .context {
      font-size:clamp(29px,6vw,42px);
    }

    .friendly-dino .friendly-instruction {
      font-size:21px;
      color:#315340;
      margin:12px auto 18px;
      max-width:600px;
      line-height:1.5;
    }

    .friendly-dino .learning-feedback,
    .friendly-dino #status {
      font-size:23px;
      line-height:1.5;
    }

    .friendly-dino .egg-box {
      padding:12px;
      margin-bottom:20px;
    }

    .friendly-dino .egg-picture {
      font-size:48px;
      margin:5px;
    }

    .friendly-dino .egg-caption {
      margin:7px 0;
      font-size:19px;
    }

    .friendly-dino .egg-progress {
      height:18px;
    }

    .friendly-dino .friendly-adult {
      text-align:left;
      padding:12px;
      border:2px dashed #c5d3b9;
      border-radius:18px;
      margin:22px auto;
      max-width:650px;
    }

    .friendly-dino .friendly-adult > summary {
      font-size:18px;
    }

    .friendly-dino .park-card h3,
    .friendly-dino .new-dinosaur h3 {
      font-size:1.05rem;
    }

    .friendly-dino .friendly-hidden {
      display:none !important;
    }

    @media(max-width:460px) {
      .friendly-dino .friendly-button {
        font-size:21px;
        min-height:64px;
        padding:12px 16px;
      }
    }
  `;

  document.head.append(style);
  document.body.classList.add("friendly-dino");

  function changeText(element, text) {
    if (element.textContent !== text) {
      element.textContent = text;
    }
  }

  /*
    Save the original wording for accessibility and hover help.
    Chinese answer choices are never rewritten.
  */
  function relabel(element, shortText) {
    if (!element.dataset.friendlyOriginal) {
      element.dataset.friendlyOriginal =
        element.textContent.trim();
    }

    element.setAttribute(
      "aria-label",
      element.dataset.friendlyOriginal
    );

    element.title =
      element.dataset.friendlyOriginal;

    changeText(element, shortText);
  }

  function originalText(element) {
    return element.dataset.friendlyOriginal ||
      element.textContent.trim();
  }

  function shortButton(text) {
    if (/hear it.*counts as help/i.test(text)) {
      return "🔊 Listen with help";
    }

    if (/hear character/i.test(text)) return "🔊 Listen";
    if (/hear example|hear sentence/i.test(text)) {
      return "🔊 Sentence";
    }

    if (/^.*listen$/i.test(text)) return "🔊 Listen";

    if (/check my sentence|check answer/i.test(text)) {
      return "✅ Check";
    }

    if (/show a clue|show.*hint/i.test(text)) {
      return "💡 Help";
    }

    if (/give a snack|feed/i.test(text)) {
      return "🍎 Feed";
    }

    if (/visit my dinosaur park|my dinosaur park/i.test(text)) {
      return "🦕 My dinos";
    }

    if (/back to my adventure/i.test(text)) {
      return "↩ Back";
    }

    if (/replay.*snacks/i.test(text)) {
      return "🔁 Play for snacks";
    }

    if (/replay|practise.*again|restart/i.test(text)) {
      return "🔁 Play again";
    }

    if (/finish adventure/i.test(text)) {
      return "🥚 Finish";
    }

    if (/previous/i.test(text)) return "⬅ Back";
    if (/reveal next/i.test(text)) return "👣 Show one";
    if (/show sentence/i.test(text)) return "👀 Show all";
    if (/we read it/i.test(text)) return "✓ Next";

    if (/next/i.test(text)) return "➜ Next";

    if (/today.*adventure/i.test(text)) {
      return "🏠 My lesson";
    }

    return null;
  }

  function shortHeading(text) {
    if (/meet today's characters/i.test(text)) {
      return "👀 Meet a character";
    }

    if (/familiar character|hello again/i.test(text)) {
      return "👋 Remember this?";
    }

    if (/complete a sentence/i.test(text)) {
      return "🧩 What's missing?";
    }

    if (/build a sentence/i.test(text)) {
      return "🧱 Build a sentence";
    }

    if (/read to a parent/i.test(text)) {
      return "📖 Your turn to read";
    }

    if (/find the way|which egg/i.test(text)) {
      return "🦕 Find the match";
    }

    if (/your dinosaur is ready/i.test(text)) {
      return "🥚 Ready to hatch!";
    }

    if (/dinosaur egg has hatched/i.test(text)) {
      return "🦕 A new friend!";
    }

    if (/meet your dinosaur friend/i.test(text)) {
      return "🦕 Meet your dino!";
    }

    if (/earned 3 dinosaur snacks/i.test(text)) {
      return "🍎 Three snacks!";
    }

    if (/my dinosaur park/i.test(text)) {
      return "🌴 My dinos";
    }

    return null;
  }

  /*
    One short task instruction beneath the heading.
    It changes with the activity.
  */
  function instructionFor(headingText) {
    if (/meet today's|familiar character|hello again/i.test(headingText)) {
      return "Look. Listen. Say it with me.";
    }

    if (/complete a sentence/i.test(headingText)) {
      return "Listen. Tap the missing word.";
    }

    if (/build a sentence/i.test(headingText)) {
      return "Listen. Put the words in order.";
    }

    if (/read to a parent/i.test(headingText)) {
      return "Read it to your grown-up.";
    }

    if (/find the way|which egg/i.test(headingText)) {
      return "Listen. Tap the match.";
    }

    if (/your dinosaur is ready/i.test(headingText)) {
      return "Tap the egg!";
    }

    return "";
  }

  function shortenParagraph(paragraph) {
    const text = originalText(paragraph);

    /*
      Never simplify Chinese learning content.
    */
    if (containsChinese(text)) return;

    if (/teaching time.*no score/i.test(text)) {
      paragraph.classList.add("friendly-hidden");
      return;
    }

    if (/^hear a character/i.test(text)) {
      relabel(paragraph, "🔊 Find the character.");
      return;
    }

    if (/^hear a word/i.test(text)) {
      relabel(paragraph, "🔊 Find the word.");
      return;
    }

    if (/^sentence activity /i.test(text)) {
      const number = text.match(/\d+\/10/);
      relabel(
        paragraph,
        number ? `📖 ${number[0]}` : "📖 Reading time"
      );
      return;
    }

    if (
      /listen, then tap the word tiles/i.test(text) ||
      /let your child try reading/i.test(text) ||
      /reveal one character at a time/i.test(text) ||
      /tap the character to hear it/i.test(text)
    ) {
      paragraph.classList.add("friendly-hidden");
      return;
    }

    if (/press listen first/i.test(text)) {
      relabel(paragraph, "🔊 Listen first.");
      return;
    }

    if (/reading together counts/i.test(text)) {
      paragraph.classList.add("friendly-hidden");
      return;
    }

    if (/egg meter shows adventure completion/i.test(text)) {
      /*
        Retain the explanation as hover/accessibility help
        on the meter instead of a child-facing paragraph.
      */
      const meter = play.querySelector(".egg-progress");

      if (meter) {
        meter.title = text;
        meter.setAttribute(
          "aria-label",
          "Adventure progress, not a reading score"
        );
      }

      paragraph.classList.add("friendly-hidden");
      return;
    }

    if (/every new lesson unlocks a species/i.test(text)) {
      relabel(paragraph, "A new lesson. A new dino!");
      return;
    }

    if (/different species for your collection/i.test(text)) {
      relabel(paragraph, "A new friend for your park!");
      return;
    }

    if (/visit your park and feed/i.test(text)) {
      relabel(paragraph, "Feed a dino in your park.");
      return;
    }

    if (/finish your first adventure/i.test(text)) {
      relabel(paragraph, "Finish a lesson to hatch a dino.");
      return;
    }

    if (/pictures are simplified cartoon/i.test(text)) {
      paragraph.classList.add("friendly-hidden");
      return;
    }

    if (/snacks are pretend friendship treats/i.test(text)) {
      relabel(paragraph, "Your dinos are happy to wait. 💚");
      return;
    }

    if (/friendship treats:/i.test(text)) {
      relabel(
        paragraph,
        `💚 ${text.match(/\d+/)?.[0] || "0"}`
      );
      return;
    }

    if (/first try! two footprints/i.test(text)) {
      relabel(paragraph, "👣👣 You got it!");
      return;
    }

    if (/practised with help.*one footprint/i.test(text)) {
      relabel(paragraph, "👣 We did it together!");
      return;
    }

    if (/not quite.*listen again/i.test(text)) {
      relabel(paragraph, "🔊 Let's try again.");
      return;
    }

    if (/not yet is okay/i.test(text)) {
      relabel(paragraph, "🌱 We'll try another day.");
      return;
    }

    if (/now choose an answer/i.test(text)) {
      relabel(paragraph, "👉 Your turn.");
      return;
    }

    if (/answer footprints/i.test(text)) {
      const number = text.match(/\d+/)?.[0] || "0";
      relabel(paragraph, `👣 ${number} footprints`);
      return;
    }

    if (/meet the characters.*teaching is unscored/i.test(text)) {
      relabel(paragraph, "👀 Let's learn!");
    }
  }

  /*
    Reading assessment remains explicitly labeled for adults.
    It is tucked away, not replaced with ambiguous symbols.
  */
  function foldAdultAssessment() {
    play.querySelectorAll("div.learning-parent").forEach(box => {
      if (box.closest(".friendly-adult")) return;

      const assessment = Array.from(
        box.querySelectorAll("button")
      ).some(button =>
        /read independently/i.test(button.textContent)
      );

      if (!assessment) return;

      const details = document.createElement("details");
      details.className = "friendly-adult";

      const summary = document.createElement("summary");
      summary.textContent = "👨‍👩‍👧 Grown-up";

      box.before(details);
      details.append(summary, box);
    });
  }

  function simplify() {
    observer.disconnect();

    try {
      const title = document.querySelector("header h1");

      if (title) {
        changeText(title, "🦕 Dino Adventure");
      }

      const home = document.getElementById("todayButton");

      if (home) {
        relabel(home, "🏠 My lesson");
        home.classList.add("friendly-button");
      }

      const settings = parents.querySelector(":scope > summary");

      if (settings) {
        relabel(settings, "⚙️ Parent controls");
      }

      /*
        Keep useful orientation, but shorten the badges.
      */
      const meta = document.getElementById("lessonMeta");

      if (meta) {
        Array.from(meta.children).forEach(badge => {
          const text = originalText(badge);

          const day = text.match(/Week (\d+).*Day (\d+)/i);

          if (day) {
            relabel(
              badge,
              `Week ${day[1]} · Day ${day[2]}`
            );
          } else if (
            /species|🥚/.test(text)
          ) {
            const total = text.match(/\d+/)?.[0] || "0";
            relabel(badge, `🦕 ${total}`);
          } else {
            badge.classList.add("friendly-hidden");
          }
        });
      }

      foldAdultAssessment();

      /*
        Short button labels outside adult controls.
      */
      play.querySelectorAll("button").forEach(button => {
        if (
          button.closest("details, .learning-parent")
        ) {
          return;
        }

        const text = originalText(button);

        if (containsChinese(text)) return;

        if (button.classList.contains("hatch-button")) {
          button.setAttribute(
            "aria-label",
            "Tap to hatch a dinosaur"
          );
          button.title = "Tap to hatch!";
          return;
        }

        const label = shortButton(text);

        if (label) {
          relabel(button, label);
          button.classList.add("friendly-button");
        }
      });

      /*
        Short headings plus a single main instruction.
      */
      play.querySelectorAll("h2").forEach(heading => {
        if (heading.closest("details")) return;

        const text = originalText(heading);
        const label = shortHeading(text);

        if (label) relabel(heading, label);

        const instruction = instructionFor(text);

        if (instruction) {
          let helper = heading.nextElementSibling;

          if (
            !helper?.classList.contains("friendly-instruction")
          ) {
            helper = document.createElement("p");
            helper.className = "friendly-instruction";
            heading.after(helper);
          }

          changeText(helper, instruction);
        }
      });

      play.querySelectorAll("p").forEach(paragraph => {
        if (
          paragraph.classList.contains("friendly-instruction") ||
          paragraph.closest("details, .learning-parent")
        ) {
          return;
        }

        shortenParagraph(paragraph);
      });

      /*
        Short names for adult foldouts.
        Their contents remain fully explained.
      */
      play.querySelectorAll("details > summary").forEach(summary => {
        const text = originalText(summary);

        if (/parent audio alternative/i.test(text)) {
          relabel(summary, "👨‍👩‍👧 Grown-up: read aloud");
        } else if (/parent.*results/i.test(text)) {
          relabel(summary, "📊 Grown-up results");
        } else if (/parent clue/i.test(text)) {
          relabel(summary, "💡 Grown-up clue");
        }
      });

      play.querySelectorAll(
        ".learning-build > span.muted"
      ).forEach(placeholder => {
        relabel(placeholder, "🧩 Put words here");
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

  simplify();

  console.info(
    "Dino friendly screen version 2 loaded."
  );
})();
