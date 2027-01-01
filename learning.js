/* ============================================================
   DINO ACTIVE LEARNING — VERSION 1

   Load AFTER the original app and upgrades.js.
   Uses the existing curriculum, audio, storage and dinosaur park.

   No microphone or automatic speech recognition.
   ============================================================ */

(() => {
  "use strict";

  if (window.dinoActiveLearningInstalled) return;

  if (
    typeof state === "undefined" ||
    !state ||
    typeof DAYS === "undefined" ||
    typeof render !== "function" ||
    typeof getRecord !== "function"
  ) {
    alert(
      "The learning module could not start. " +
      "Check that learning.js loads after upgrades.js."
    );
    return;
  }

  window.dinoActiveLearningInstalled = true;

  const previousGetRecord = getRecord;
  const previousRender = render;
  const previousDone = renderDone;

  const $ = id => document.getElementById(id);
  const han = text => Array.from(text).filter(
    c => /\p{Script=Han}/u.test(c)
  ).join("");

  const TASK_NAMES = {
    character: "Hear a character",
    word: "Hear a word",
    complete: "Complete a sentence",
    build: "Build a sentence",
    read: "Read to a parent"
  };

  /*
    Controlled word bank.
    Words are offered only when every character has
    already been introduced.
  */
  const WORDS = `
    媽媽 爸爸 大人 小貓 小狗
    裡面 外面 上面 下面
    今天 明天 太陽 月亮
    紅花 黃花 白花 小草 大樹 小樹
    白貓 黑狗 眼睛
    喜歡 一起 早安 晚安
    睡覺 故事 我們 你們 他們 她們
    朋友 看到 看見 再見 對不起 謝謝
    看書 玩球 喝水 吃飯 回家
    洗手 洗頭 洗腳 開門 關門 坐下
    起來
  `.trim().split(/\s+/);

  /*
    Avoid offering these identical Cantonese readings
    against each other in isolated-character listening.
    This is a small curriculum-specific exclusion list,
    not a complete pronunciation dictionary.
  */
  const HOMOPHONE_GROUPS = ["他她", "在再", "是事"];

  function sameSound(a, b) {
    return a === b || HOMOPHONE_GROUPS.some(
      group => group.includes(a) && group.includes(b)
    );
  }

  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function btn(text, handler, className = "secondary") {
    const el = node("button", className, text);
    el.type = "button";
    el.addEventListener("click", handler);
    return el;
  }

  function mixed(items) {
    const copy = [...items];

    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
  }

  function logbook() {
    if (!Array.isArray(state.learningLog)) {
      state.learningLog = [];
    }
    return state.learningLog;
  }

  function knownWords(day) {
    return WORDS.filter(word =>
      Array.from(word).every(c => day.known.includes(c))
    );
  }

  function tokenize(sentence) {
    const text = han(sentence);
    const dictionary = [...WORDS].sort(
      (a, b) => b.length - a.length
    );

    const result = [];
    let position = 0;

    while (position < text.length) {
      const word = dictionary.find(
        item => text.startsWith(item, position)
      );

      if (word) {
        result.push(word);
        position += word.length;
      } else {
        result.push(text[position]);
        position++;
      }
    }

    return result;
  }

  function question(type, target, choices = [], extra = {}) {
    return {
      type,
      target,
      choices: mixed(choices),
      attempts: 0,
      hinted: false,
      presented: false,
      source: "",
      order: [],
      result: null,
      ...extra
    };
  }

  function makeLearning(day, record) {
    const words = knownWords(day);

    /*
      Favor characters introduced today, plus older
      characters whose most recent first try was unsuccessful.
    */
    function needsReview(char) {
      const rows = logbook().filter(
        row => row.type === "character" && row.target === char
      );

      return !rows.length || !rows[rows.length - 1].firstTry;
    }

    const old = mixed(
      day.known.filter(c => !day.added.includes(c))
    ).sort(
      (a, b) => Number(needsReview(b)) - Number(needsReview(a))
    );

    const targets = [
      ...mixed(day.added).slice(0, 2),
      ...old
    ];

    for (const char of mixed(day.known)) {
      if (!targets.includes(char)) targets.push(char);
    }

    const quiz = targets.slice(0, 3).map(target => {
      const distractors = mixed(
        day.known.filter(c => !sameSound(c, target))
      ).slice(0, 2);

      return question(
        "character",
        target,
        [target, ...distractors]
      );
    });

    const inSentences = words.filter(word =>
      day.sentences.some(sentence => sentence.includes(word))
    );

    const newWords = inSentences.filter(word =>
      Array.from(word).some(c => day.added.includes(c))
    );

    const wordTargets = [
      ...mixed(newWords),
      ...mixed(inSentences),
      ...mixed(words)
    ].filter((word, index, list) => list.indexOf(word) === index);

    wordTargets.slice(0, 2).forEach(target => {
      const alternatives = mixed(
        words.filter(word => word !== target)
      ).slice(0, 2);

      if (alternatives.length) {
        quiz.push(question(
          "word",
          target,
          [target, ...alternatives]
        ));
      }
    });

    const sentences = day.sentences.map((sentence, index) => {
      const tokens = tokenize(sentence);

      /*
        Four parent-reading activities and three each
        of sentence completion and sentence building.
      */
      if (index === 9 || index % 3 === 2) {
        return question(
          "read",
          sentence,
          [],
          { sentence }
        );
      }

      if (index % 3 === 1) {
        return question(
          "build",
          han(sentence),
          [],
          {
            sentence,
            tokens,
            pool: mixed(tokens.map((text, id) => ({ text, id })))
          }
        );
      }

      let blank = tokens.findIndex(
        token => token.length > 1
      );

      if (blank < 0) blank = tokens.length - 1;

      const target = tokens[blank];

      const alternatives = mixed([
        ...words.filter(word => word !== target),
        ...day.known.filter(c => c !== target)
      ]);

      const unique = [...new Set(alternatives)].slice(0, 2);

      return question(
        "complete",
        target,
        [target, ...unique],
        { sentence, tokens, blank }
      );
    });

    return {
      version: 1,
      run: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      quiz,
      quizPosition: 0,
      sentences,
      feedback: ""
    };
  }

  /*
    Upgrade unfinished lessons to the new activity format.
    Previously completed lessons remain completed.
    Replaying them creates a new measured practice run.
  */
  getRecord = function() {
    const record = previousGetRecord();

    if (!record.learning || record.learning.version !== 1) {
      record.learning = makeLearning(DAYS[state.day], record);

      if (record.stage !== "done") {
        record.stage = "cards";
        record.card = 0;
        record.quiz = 0;
        record.sentence = 0;
        record.reveal = 0;
        record.parkRead = 0;
        record.parkCorrect = 0;
      }

      saveState();
    }

    return record;
  };

  const css = document.createElement("style");

  css.textContent = `
    .learning-heading {
      margin:18px 0 8px;
    }

    .learning-text {
      font-family:"Microsoft JhengHei","PingFang TC",sans-serif;
      font-size:clamp(30px,6vw,48px);
      line-height:1.8;
      margin:24px auto;
      overflow-wrap:anywhere;
    }

    .learning-choices, .learning-tiles {
      display:flex;
      flex-wrap:wrap;
      gap:12px;
      justify-content:center;
      margin:20px auto;
    }

    .learning-answer {
      font-family:"Microsoft JhengHei","PingFang TC",sans-serif;
      font-size:clamp(28px,5vw,42px);
      min-width:90px;
      min-height:78px;
    }

    .learning-build {
      border:3px dashed #bed19f;
      background:#f4f9e9;
      border-radius:20px;
      padding:18px;
      min-height:100px;
      margin:20px 0;
    }

    .learning-feedback {
      min-height:32px;
      font-weight:750;
      color:#215c45;
      margin:16px 0;
    }

    .learning-parent {
      margin:24px auto;
      padding:16px;
      border:2px solid #d6dfcb;
      border-radius:18px;
      max-width:650px;
      text-align:left;
    }

    .learning-report {
      margin-top:24px;
      border-top:2px solid #d6dfcb;
      padding-top:18px;
    }
  `;

  document.head.append(css);

  function heading(parent, title, description) {
    parent.append(
      node("div", "dino", "🦕"),
      node("h2", "learning-heading", title),
      node("p", "muted", description)
    );
  }

  function feedback(parent, learning) {
    const message = node(
      "p",
      "learning-feedback",
      learning.feedback || ""
    );

    message.setAttribute("role", "status");
    message.setAttribute("aria-live", "polite");
    parent.append(message);
  }

  function update() {
    saveState();
    render();
  }

  function promptText(q) {
    return q.sentence || q.target;
  }

  function audioPrompt(parent, q, learning, readMode = false) {
    const controls = node("div", "actions");

    controls.append(btn(
      readMode
        ? "🔊 Hear it — counts as help"
        : "🔊 Listen",
      () => {
        if (
          typeof selectedVoice !== "function" ||
          !selectedVoice()
        ) {
          speak(promptText(q));
          return;
        }

        if (readMode) q.hinted = true;

        q.presented = true;
        q.source = "device";

        saveState();
        speak(promptText(q));
        render();
      }
    ));

    parent.append(controls);

    if (!readMode) {
      const fallback = node("details", "learning-parent");

      fallback.append(
        node("summary", "", "Parent audio alternative")
      );

      const text = node(
        "p",
        "context han",
        promptText(q)
      );

      text.lang = "zh-Hant";
      fallback.append(text);

      fallback.append(node(
        "p",
        "muted",
        "If audio is unavailable, read the prompt aloud " +
        "without showing this answer to your child."
      ));

      fallback.append(btn(
        "I read the prompt aloud",
        () => {
          q.presented = true;
          q.source = "parent";
          learning.feedback = "Now choose an answer.";
          update();
        }
      ));

      parent.append(fallback);
    }
  }

  function recordResult(q, record, outcome) {
    if (q.result) return;

    const independent =
      outcome === "independent" &&
      q.attempts === 1 &&
      !q.hinted;

    q.result = {
      outcome: independent
        ? "independent"
        : outcome === "notYet"
          ? "notYet"
          : "helped",
      firstTry: independent,
      points: independent ? 2 : outcome === "notYet" ? 0 : 1
    };

    logbook().push({
      run: record.learning.run,
      date: new Date().toISOString(),
      lesson: state.day,
      type: q.type,
      target: q.target,
      sentence: q.sentence || "",
      attempts: q.attempts,
      hinted: q.hinted,
      promptSource: q.source || "",
      outcome: q.result.outcome,
      firstTry: independent,
      points: q.result.points
    });

    record.learning.feedback = independent
      ? "👣👣 First try! Two footprints."
      : outcome === "notYet"
        ? "🌱 Not yet is okay. We can revisit this."
        : "👣 You practised with help. One footprint.";

    saveState();
  }

  function submit(q, record, answer) {
    if (q.result) return;

    q.attempts++;

    if (answer === q.target) {
      recordResult(q, record, "independent");
    } else {
      record.learning.feedback =
        "🦕 Not quite. Listen again, or ask for a clue.";

      if (q.type === "build") q.order = [];
    }

    update();
  }

  function hint(parent, q, record) {
    parent.append(btn(
      "🌿 Show a clue",
      () => {
        q.hinted = true;
        record.learning.feedback =
          q.type === "build"
            ? `Let's read together: ${q.sentence}`
            : `Look for: ${q.target}`;

        update();
      },
      "quiet"
    ));

    parent.append(btn(
      "Parent: not yet / move on",
      () => {
        recordResult(q, record, "notYet");
        update();
      },
      "quiet"
    ));
  }

  function nextQuestion(parent, q, record, phase) {
    if (!q.result) return;

    parent.append(btn(
      "👣 Next",
      () => {
        stopSpeech();

        const learning = record.learning;
        learning.feedback = "";

        if (phase === "quiz") {
          learning.quizPosition++;

          /*
            Keep legacy indexes valid for the dinosaur module.
          */
          record.quiz = Math.min(
            learning.quizPosition,
            record.questions.length
          );

          if (
            learning.quizPosition >= learning.quiz.length
          ) {
            record.stage = "sentences";
            record.sentence = 0;
          }
        } else if (record.sentence < 9) {
          record.sentence++;
        } else {
          record.stage = "done";
          state.completed[state.day] = true;
        }

        update();
      },
      "gold"
    ));
  }

  function choiceActivity(parent, q, record) {
    const group = node("div", "learning-choices");

    q.choices.forEach(choice => {
      const answer = btn(
        choice,
        () => submit(q, record, choice),
        "secondary learning-answer"
      );

      answer.lang = "zh-Hant";

      answer.disabled =
        !!q.result || !q.presented;

      group.append(answer);
    });

    parent.append(group);

    if (!q.presented) {
      parent.append(node(
        "p",
        "muted",
        "Press Listen first, or use the parent audio alternative."
      ));
    }

    if (!q.result) {
      const tools = node("div", "actions");
      hint(tools, q, record);
      parent.append(tools);
    }
  }

  /* ----------------------------------------------------------
     1. UNSCORED TEACHING
     ---------------------------------------------------------- */

  renderCards = function(parent, day, record) {
    if (record.card >= record.deck.length) {
      record.stage = "quiz";
      update();
      return;
    }

    const char = record.deck[record.card];
    const isNew = day.added.includes(char);

    heading(
      parent,
      isNew
        ? "Meet today's characters"
        : "Say hello to a familiar character",
      "Teaching time — no score and no test."
    );

    const card = btn(
      char,
      () => speak(char),
      `big-character${isNew ? " new" : ""}`
    );

    card.lang = "zh-Hant";
    parent.append(card);

    const example =
      day.sentences.find(s => s.includes(char)) ||
      DAYS.slice(0, day.index + 1)
        .flatMap(d => d.sentences)
        .find(s => s.includes(char));

    const text = node("p", "context han", example || "");
    text.lang = "zh-Hant";
    parent.append(text);

    const controls = node("div", "actions");

    controls.append(
      btn("🔊 Hear character", () => speak(char)),
      btn(
        "🔊 Hear example",
        () => speak(example || char)
      ),
      btn(
        "Next character →",
        () => {
          stopSpeech();

          state.charStats[char] = ++state.tick;
          record.card++;

          if (record.card >= record.deck.length) {
            record.stage = "quiz";
          }

          update();
        },
        "gold"
      )
    );

    parent.append(controls);
  };

  /* ----------------------------------------------------------
     2. CHARACTER AND WORD QUESTIONS
     ---------------------------------------------------------- */

  renderQuiz = function(parent, day, record) {
    const learning = record.learning;
    const q = learning.quiz[learning.quizPosition];

    if (!q) {
      record.stage = "sentences";
      update();
      return;
    }

    heading(
      parent,
      "Help Dino find the way",
      `${TASK_NAMES[q.type]} · ` +
      `${learning.quizPosition + 1}/${learning.quiz.length}`
    );

    audioPrompt(parent, q, learning);
    choiceActivity(parent, q, record);
    feedback(parent, learning);
    nextQuestion(parent, q, record, "quiz");
  };

  /* ----------------------------------------------------------
     3. TEN ACTIVE SENTENCE ACTIVITIES
     ---------------------------------------------------------- */

  renderSentences = function(parent, day, record) {
    const learning = record.learning;
    const q = learning.sentences[record.sentence];

    heading(
      parent,
      TASK_NAMES[q.type],
      `Sentence activity ${record.sentence + 1}/10`
    );

    if (q.type === "complete") {
      const shown = q.tokens.map(
        (token, index) => index === q.blank ? "＿" : token
      ).join("");

      const text = node("p", "learning-text", shown);
      text.lang = "zh-Hant";
      parent.append(text);

      audioPrompt(parent, q, learning);
      choiceActivity(parent, q, record);
    }

    if (q.type === "build") {
      parent.append(node(
        "p",
        "muted",
        "Listen, then tap the word tiles in order. " +
        "Tap a chosen tile to remove it."
      ));

      audioPrompt(parent, q, learning);

      const built = node(
        "div",
        "learning-build learning-tiles"
      );

      if (!q.order.length) {
        built.append(node(
          "span",
          "muted",
          "Your sentence goes here"
        ));
      }

      q.order.forEach((poolIndex, orderIndex) => {
        const tile = btn(
          q.pool[poolIndex].text,
          () => {
            q.order.splice(orderIndex, 1);
            update();
          },
          "gold learning-answer"
        );

        tile.disabled = !!q.result;
        built.append(tile);
      });

      parent.append(built);

      const available = node(
        "div",
        "learning-tiles"
      );

      q.pool.forEach((tile, poolIndex) => {
        const choice = btn(
          tile.text,
          () => {
            q.order.push(poolIndex);
            update();
          },
          "secondary learning-answer"
        );

        choice.disabled =
          !!q.result ||
          !q.presented ||
          q.order.includes(poolIndex);

        available.append(choice);
      });

      parent.append(available);

      const controls = node("div", "actions");

      const check = btn(
        "Check my sentence",
        () => {
          const answer = q.order.map(
            index => q.pool[index].text
          ).join("");

          submit(q, record, answer);
        },
        "gold"
      );

      check.disabled =
        !!q.result ||
        !q.presented ||
        q.order.length !== q.pool.length;

      controls.append(check);

      if (!q.result) hint(controls, q, record);

      parent.append(controls);
    }

    if (q.type === "read") {
      parent.append(node(
        "p",
        "muted",
        "Let your child try reading before playing any audio."
      ));

      const text = node(
        "p",
        "learning-text",
        q.sentence
      );

      text.lang = "zh-Hant";
      parent.append(text);

      if (!q.result) {
        audioPrompt(parent, q, learning, true);

        const controls = node(
          "div",
          "learning-parent"
        );

        controls.append(node(
          "p",
          "",
          "Parent observation — no microphone is used."
        ));

        const buttons = node("div", "actions");

        buttons.append(
          btn(
            "Read independently",
            () => {
              q.attempts = 1;
              recordResult(q, record, "independent");
              update();
            },
            "gold"
          ),
          btn(
            "Needed help",
            () => {
              q.hinted = true;
              q.attempts = 1;
              recordResult(q, record, "helped");
              update();
            }
          ),
          btn(
            "Not yet",
            () => {
              recordResult(q, record, "notYet");
              update();
            }
          )
        );

        controls.append(buttons);
        parent.append(controls);

        if (q.hinted) {
          parent.append(node(
            "p",
            "muted",
            "Audio was used, so this will be recorded " +
            "as supported reading, not independent reading."
          ));
        }
      }
    }

    feedback(parent, learning);
    nextQuestion(parent, q, record, "sentence");
  };

  /* ----------------------------------------------------------
     RESULTS
     ---------------------------------------------------------- */

  function runRows(record) {
    return logbook().filter(
      row => row.run === record.learning.run
    );
  }

  function summary(parent, record) {
    const rows = runRows(record);
    if (!rows.length) return;

    const first = rows.filter(r => r.firstTry).length;
    const helped = rows.filter(
      r => r.outcome === "helped"
    ).length;
    const notYet = rows.filter(
      r => r.outcome === "notYet"
    ).length;

    const details = node(
      "details",
      "learning-parent"
    );

    details.append(
      node("summary", "", "Parent: this adventure's results"),
      node(
        "p",
        "",
        `${first} first-try / independent · ` +
        `${helped} with help or retries · ` +
        `${notYet} not yet`
      ),
      node(
        "p",
        "muted",
        "These combine different activity types. " +
        "Use the detailed report to distinguish listening, " +
        "sentence construction and parent-observed reading."
      )
    );

    parent.append(details);
  }

  renderDone = function(parent, day) {
    previousDone(parent, day);
    summary(parent, getRecord());
  };

  function drawReport() {
    const content = $("learningReportContent");
    if (!content) return;

    content.replaceChildren();

    const rows = logbook();

    content.append(node(
      "p",
      "muted",
      "First try means correct before any wrong submission " +
      "or answer clue. Replaying the listening prompt is " +
      "allowed. Parent-read prompts are labeled separately. " +
      "Results are observations, not proof of mastery."
    ));

    if (!rows.length) {
      content.append(node(
        "p",
        "",
        "No measured answers yet. Start or replay a lesson."
      ));
      return;
    }

    const groups = new Map();

    rows.forEach(row => {
      const key = JSON.stringify([row.type, row.target]);

      if (!groups.has(key)) {
        groups.set(key, {
          type: row.type,
          target: row.target,
          total: 0,
          first: 0,
          helped: 0,
          notYet: 0,
          attempts: 0,
          parentPrompts: 0,
          last: ""
        });
      }

      const group = groups.get(key);

      group.total++;
      group.first += row.firstTry ? 1 : 0;
      group.helped += row.outcome === "helped" ? 1 : 0;
      group.notYet += row.outcome === "notYet" ? 1 : 0;
      group.attempts += row.attempts;
      group.parentPrompts += row.promptSource === "parent" ? 1 : 0;
      group.last = row.date;
    });

    const wrap = node("div", "table-wrap");
    const table = document.createElement("table");
    const head = document.createElement("thead");
    const tr = document.createElement("tr");

    [
      "Activity",
      "Target",
      "First try",
      "With help",
      "Not yet",
      "Submitted attempts",
      "Parent prompts",
      "Last practised"
    ].forEach(label => tr.append(node("th", "", label)));

    head.append(tr);
    table.append(head);

    const body = document.createElement("tbody");

    [...groups.values()]
      .sort((a, b) => b.last.localeCompare(a.last))
      .forEach(group => {
        const row = document.createElement("tr");

        [
          TASK_NAMES[group.type],
          group.target,
          `${group.first}/${group.total}`,
          group.helped,
          group.notYet,
          group.attempts,
          group.parentPrompts,
          new Date(group.last).toLocaleDateString()
        ].forEach(value => {
          row.append(node("td", "", String(value)));
        });

        body.append(row);
      });

    table.append(body);
    wrap.append(table);
    content.append(wrap);

    content.append(node(
      "p",
      "muted",
      "For build-a-sentence activities, an attempt means " +
      "pressing Check, not moving individual tiles. " +
      "Unfinished activities are not yet included in this table."
    ));
  }

  function installReport() {
    if ($("learningReport")) return;

    const details = node(
      "details",
      "learning-report"
    );

    details.id = "learningReport";

    details.append(
      node("summary", "", "📊 Learning results"),
      node("div", "", "")
    );

    details.lastElementChild.id =
      "learningReportContent";

    details.addEventListener("toggle", () => {
      if (details.open) drawReport();
    });

    $("parentControls").append(details);
  }

  /*
    Answer footprints are separate from the egg meter.
    The egg meter measures adventure completion,
    not reading ability.
  */
  function updateEggDisplay(record) {
    const box = document.querySelector(
      "#play > .egg-box"
    );

    if (!box) return;

    const rows = runRows(record);

    const points = rows.reduce(
      (sum, row) => sum + row.points,
      0
    );

    const learning = record.learning;
    let progress = 0;

    if (record.stage === "cards") {
      progress = Math.round(
        20 * record.card /
        Math.max(1, record.deck.length)
      );
    } else if (record.stage === "quiz") {
      progress = 20 + Math.round(
        20 * learning.quizPosition /
        Math.max(1, learning.quiz.length)
      );
    } else if (record.stage === "sentences") {
      const finished = learning.sentences.filter(
        question => question.result
      ).length;

      progress = 40 + finished * 6;
    } else {
      progress = 100;
    }

    box.replaceChildren(
      node(
        "div",
        "egg-picture",
        progress >= 100
          ? "✨🥚✨"
          : progress >= 40
            ? "🐣"
            : "🥚"
      ),
      node(
        "p",
        "egg-caption",
        record.stage === "cards"
          ? "Meet the characters — teaching is unscored"
          : "Help Dino find the way"
      )
    );

    const meter =
      document.createElement("progress");

    meter.className = "egg-progress";
    meter.max = 100;
    meter.value = progress;

    meter.setAttribute(
      "aria-label",
      "Adventure completion progress"
    );

    box.append(
      meter,
      node(
        "p",
        "park-small",
        `👣 ${points} answer footprints · ` +
        "2 for first try, 1 after help"
      ),
      node(
        "p",
        "park-small",
        "The egg meter shows adventure completion, " +
        "not reading ability."
      )
    );
  }

  render = function() {
    if (allowed(state.day)) {
      getRecord();
    }

    previousRender();
    installReport();

    if (allowed(state.day)) {
      updateEggDisplay(getRecord());
    }

    if ($("learningReport")?.open) {
      drawReport();
    }
  };

  logbook();
  render();

  console.info(
    "Dino Active Learning version 1 loaded."
  );
})();
