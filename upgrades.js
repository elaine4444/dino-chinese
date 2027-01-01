/* DINO PARK UPGRADE — VERSION 1
   Requires the original Dino Chinese Adventure index.html.
*/
(() => {
  "use strict";

  if (window.dinoParkUpgradeInstalled) return;
  window.dinoParkUpgradeInstalled = true;

  if (
    typeof DAYS === "undefined" ||
    typeof state === "undefined" ||
    !state ||
    typeof render !== "function" ||
    DAYS.length !== 65
  ) {
    const warning = document.createElement("p");
    warning.textContent =
      "The dinosaur upgrade could not start. " +
      "Please check that the original app loads first.";
    warning.style.cssText =
      "padding:20px;background:#fff0c6;color:#203c32;";
    document.body.prepend(warning);
    return;
  }

  /*
    65 unique species, one for each lesson.
    The letter selects a simplified cartoon body shape.
    These pictures are playful icons, not scientific reconstructions.
  */
  const SPECIES = `
Tyrannosaurus rex|t
Triceratops horridus|h
Stegosaurus stenops|s
Brachiosaurus altithorax|l
Ankylosaurus magniventris|a
Velociraptor mongoliensis|f
Diplodocus carnegii|l
Parasaurolophus walkeri|d
Spinosaurus aegyptiacus|v
Allosaurus fragilis|t
Apatosaurus louisae|l
Carnotaurus sastrei|t
Iguanodon bernissartensis|d
Pachycephalosaurus wyomingensis|p
Styracosaurus albertensis|h
Deinonychus antirrhopus|f
Baryonyx walkeri|t
Therizinosaurus cheloniformis|f
Gallimimus bullatus|f
Oviraptor philoceratops|f
Maiasaura peeblesorum|d
Corythosaurus casuarius|d
Lambeosaurus lambei|d
Edmontosaurus annectens|d
Camarasaurus lentus|l
Argentinosaurus huinculensis|l
Amargasaurus cazaui|l
Kentrosaurus aethiopicus|s
Euoplocephalus tutus|a
Saichania chulsanensis|a
Protoceratops andrewsi|h
Psittacosaurus mongoliensis|h
Centrosaurus apertus|h
Chasmosaurus belli|h
Pentaceratops sternbergii|h
Pachyrhinosaurus canadensis|h
Albertosaurus sarcophagus|t
Gorgosaurus libratus|t
Daspletosaurus torosus|t
Tarbosaurus bataar|t
Acrocanthosaurus atokensis|v
Carcharodontosaurus saharicus|t
Giganotosaurus carolinii|t
Mapusaurus roseae|t
Ceratosaurus nasicornis|t
Dilophosaurus wetherilli|d
Coelophysis bauri|t
Compsognathus longipes|t
Sinosauropteryx prima|f
Microraptor gui|f
Caudipteryx zoui|f
Beipiaosaurus inexpectus|f
Deinocheirus mirificus|f
Ornithomimus velox|f
Struthiomimus altus|f
Dryosaurus altus|d
Hypsilophodon foxii|d
Heterodontosaurus tucki|p
Lesothosaurus diagnosticus|d
Plateosaurus trossingensis|l
Massospondylus carinatus|l
Herrerasaurus ischigualastensis|t
Eoraptor lunensis|t
Mussaurus patagonicus|l
Nigersaurus taqueti|l
  `.trim().split("\n").map((line, id) => {
    const [name, shape] = line.trim().split("|");
    return { id, name, shape };
  });

  if (
    SPECIES.length !== 65 ||
    new Set(SPECIES.map(item => item.name)).size !== 65
  ) {
    alert("The dinosaur list must contain 65 unique species.");
    return;
  }

  const originalRender = render;
  const originalRenderDone = renderDone;
  const originalSelectDay = selectDay;

  let parkOpen = false;
  let feedingMessage = "";

  const style = document.createElement("style");
  style.textContent = `
    .park-toolbar {
      display:flex;
      justify-content:center;
      gap:12px;
      flex-wrap:wrap;
      margin:18px 0;
    }

    .egg-box {
      background:linear-gradient(135deg,#f1f9df,#fff5ce);
      border:2px solid #cfdfb6;
      border-radius:24px;
      padding:18px;
      margin-bottom:24px;
    }

    .egg-picture {
      font-size:64px;
      line-height:1.2;
      margin:8px;
    }

    .egg-progress {
      width:min(440px,100%);
      height:18px;
      display:block;
      margin:12px auto;
    }

    .egg-caption {
      margin:8px 0;
      font-weight:700;
    }

    .park-grid {
      display:grid;
      grid-template-columns:repeat(auto-fit,minmax(205px,1fr));
      gap:16px;
      margin-top:24px;
    }

    .park-card {
      border:2px solid #d1dfbf;
      background:#fffef8;
      border-radius:24px;
      padding:16px;
      text-align:center;
    }

    .park-card h3 {
      margin:8px 0;
      font-size:1.15rem;
      overflow-wrap:anywhere;
    }

    .park-card p {
      margin:7px 0;
    }

    .park-card button {
      margin-top:10px;
    }

    .park-art {
      width:100%;
      max-width:230px;
      display:block;
      margin:0 auto;
    }

    .hatch-button {
      width:160px;
      height:185px;
      font-size:80px;
      background:#fff0ba;
      border:4px dashed #cda145;
      color:#203c32;
      border-radius:50% 50% 42% 42%;
      margin:20px;
    }

    .new-dinosaur {
      max-width:350px;
      margin:20px auto;
      background:#f1f8de;
      padding:20px;
      border-radius:28px;
      border:3px solid #c6dba6;
    }

    .park-small {
      color:#58675e;
      font-size:.9rem;
    }

    .park-celebrate {
      animation:park-pop .65s ease-out;
    }

    @keyframes park-pop {
      0% {transform:scale(.65) rotate(-7deg);opacity:.2}
      65% {transform:scale(1.08) rotate(4deg);opacity:1}
      100% {transform:scale(1) rotate(0)}
    }

    @media(prefers-reduced-motion:reduce) {
      .park-celebrate {animation:none}
    }
  `;
  document.head.append(style);

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function action(label, handler, className = "") {
    const node = make("button", className, label);
    node.type = "button";
    node.addEventListener("click", handler);
    return node;
  }

  function parkData() {
    if (
      !state.dinosaurPark ||
      state.dinosaurPark.version !== 1
    ) {
      state.dinosaurPark = {
        version: 1,
        byLesson: {},
        food: 0,
        feeds: {}
      };

      /*
        Convert previously completed lessons into dinosaurs.
        Do not erase existing reading progress.
      */
      DAYS.forEach(day => {
        if (!state.completed[day.index]) return;

        const id = Object.keys(
          state.dinosaurPark.byLesson
        ).length;

        state.dinosaurPark.byLesson[day.index] = id;

        const record = state.records[day.index];

        if (record && record.stage === "done") {
          record.parkReward = {
            type: "previous",
            id
          };
        }
      });

      saveState();
    }

    return state.dinosaurPark;
  }

  function ownedIds() {
    return Object.values(parkData().byLesson);
  }

  function ownsLesson(lessonIndex) {
    return Object.prototype.hasOwnProperty.call(
      parkData().byLesson,
      String(lessonIndex)
    );
  }

  function nextSpeciesId() {
    const used = new Set(ownedIds());

    const next = SPECIES.find(
      dinosaur => !used.has(dinosaur.id)
    );

    return next ? next.id : null;
  }

  /*
    Original, simplified SVG cartoon artwork.
    Different families have different shapes.
    Each species also receives its own color and markings.
  */
  function dinosaurArt(id) {
    const dinosaur = SPECIES[id];
    const hue = (id * 137.508 + 100) % 360;
    const body = `hsl(${hue},52%,55%)`;
    const dark = `hsl(${hue},45%,32%)`;
    const light = `hsl(${hue},70%,83%)`;

    const svg = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "svg"
    );

    svg.setAttribute("viewBox", "0 0 260 175");
    svg.setAttribute("class", "park-art");
    svg.setAttribute("role", "img");
    svg.setAttribute(
      "aria-label",
      `${dinosaur.name}, playful cartoon icon`
    );

    let drawing = "";

    if (dinosaur.shape === "l") {
      drawing = `
        <path d="M78 119 Q30 115 12 82 Q36 101 91 97"
          fill="${body}"/>
        <ellipse cx="121" cy="111" rx="55" ry="30"
          fill="${body}"/>
        <path d="M151 105 Q166 85 170 37
          Q171 16 188 20 L206 25
          Q219 31 208 43 L190 43
          Q192 96 168 122Z"
          fill="${body}"/>
        <rect x="88" y="121" width="17" height="36"
          rx="7" fill="${dark}"/>
        <rect x="139" y="121" width="17" height="36"
          rx="7" fill="${dark}"/>
        <circle cx="199" cy="30" r="3.5" fill="#17382d"/>
        <path d="M204 38l8-1" stroke="#17382d"
          stroke-width="2" fill="none"/>
      `;
    } else if (
      ["h", "a", "s"].includes(dinosaur.shape)
    ) {
      drawing = `
        <path d="M77 111 Q29 103 13 77
          Q32 119 79 129Z" fill="${body}"/>
        <ellipse cx="126" cy="109" rx="61" ry="35"
          fill="${body}"/>
        <rect x="85" y="123" width="19" height="34"
          rx="7" fill="${dark}"/>
        <rect x="148" y="123" width="19" height="34"
          rx="7" fill="${dark}"/>
        <ellipse cx="193" cy="111" rx="29" ry="23"
          fill="${body}"/>
        <circle cx="202" cy="105" r="3.5" fill="#17382d"/>
        <path d="M205 120q9 3 13-3" stroke="#17382d"
          stroke-width="2" fill="none"/>
      `;

      if (dinosaur.shape === "h") {
        drawing += `
          <ellipse cx="176" cy="98" rx="22" ry="31"
            fill="${dark}"/>
          <ellipse cx="195" cy="112" rx="26" ry="22"
            fill="${body}"/>
          <path d="M190 95l10-25 4 29
            M208 101l23-12-16 22"
            fill="#fff1c7"/>
          <circle cx="202" cy="106" r="3.5" fill="#17382d"/>
          <path d="M205 122q9 3 13-3" stroke="#17382d"
            stroke-width="2" fill="none"/>
        `;
      }

      if (dinosaur.shape === "s") {
        drawing += `
          <path d="M68 91l5-27 22 19
            7-34 21 29 18-35 13 37
            24-21 1 31"
            fill="${dark}" stroke="${dark}"
            stroke-linejoin="round"/>
        `;
      }

      if (dinosaur.shape === "a") {
        drawing += `
          <path d="M73 103Q122 46 176 98"
            fill="${dark}"/>
          <path d="M87 91l12-8 10 7
            M114 81l12-7 11 9
            M141 87l12-6 10 9"
            fill="none" stroke="${light}" stroke-width="6"/>
          <circle cx="22" cy="92" r="13" fill="${dark}"/>
        `;
      }
    } else {
      drawing = `
        <path d="M113 115 Q55 130 19 102
          Q66 110 104 88Z" fill="${body}"/>
        <ellipse cx="132" cy="106" rx="42" ry="35"
          fill="${body}"/>
        <path d="M146 100L164 61
          Q170 43 193 47 L218 57
          Q232 68 217 82 L182 84
          L168 120Z" fill="${body}"/>
        <path d="M121 126l-12 27h30
          M150 129l8 24h27"
          fill="none" stroke="${dark}" stroke-width="13"
          stroke-linecap="round"/>
        <path d="M160 100l23 12 10-6"
          fill="none" stroke="${dark}" stroke-width="8"
          stroke-linecap="round"/>
        <circle cx="205" cy="61" r="4" fill="#17382d"/>
        <path d="M211 75l13-2" stroke="#17382d"
          stroke-width="2" fill="none"/>
      `;

      if (dinosaur.shape === "v") {
        drawing += `
          <path d="M90 87Q103 15 128 34
            Q151 38 161 77Z" fill="${dark}"/>
        `;
      }

      if (dinosaur.shape === "d") {
        drawing += `
          <path d="M178 48Q149 12 139 31
            L165 66Z" fill="${dark}"/>
        `;
      }

      if (dinosaur.shape === "p") {
        drawing += `
          <path d="M170 58Q190 13 217 54Z"
            fill="${light}"/>
        `;
      }

      if (dinosaur.shape === "f") {
        drawing += `
          <path d="M111 85l-5-19 17 11
            2-22 13 22 12-20 3 30"
            fill="${dark}"/>
          <path d="M163 98l18 12-22 9"
            fill="${light}"/>
        `;
      }
    }

    let spots = "";

    for (let i = 0; i < 3 + id % 4; i++) {
      const x = 99 + (i * 13) % 49;
      const y = 97 + (i * 11) % 25;

      spots += `
        <circle cx="${x}" cy="${y}"
          r="${3 + id % 3}" fill="${light}" opacity=".85"/>
      `;
    }

    svg.innerHTML = `
      <ellipse cx="132" cy="159" rx="107" ry="9"
        fill="#bedba3"/>
      ${drawing}
      ${spots}
    `;

    return svg;
  }

  function updateFootprints(record) {
    const readCount =
      record.stage === "done"
        ? 10
        : record.stage === "sentences"
          ? record.sentence
          : 0;

    record.parkRead = Math.max(
      record.parkRead || 0,
      readCount
    );

    record.parkCorrect = Math.max(
      record.parkCorrect || 0,
      record.quiz || 0
    );
  }

  function eggMeter(record) {
    const box = make("div", "egg-box");
    const totalQuestions = record.questions.length;

    const cardFraction = Math.min(
      1,
      record.card / Math.max(1, record.deck.length)
    );

    let progress = Math.round(cardFraction * 20);

    if (record.stage === "quiz") {
      progress = 20 + Math.round(
        record.quiz / Math.max(1, totalQuestions) * 20
      );
    }

    if (record.stage === "sentences") {
      progress = 40 + Math.round(
        (record.parkRead || 0) / 10 * 60
      );
    }

    if (record.stage === "done") progress = 100;

    let picture = "🥚";
    let message = "Let's help our dinosaur egg!";

    if (progress >= 20) {
      picture = "🥚✨";
      message = "A little crack! Keep exploring.";
    }

    if (progress >= 40) {
      picture = "🐣";
      message = "The baby dinosaur is peeking out!";
    }

    if (progress >= 70) {
      picture = "🐣🦕";
      message = "Almost ready to hatch!";
    }

    if (progress === 100) {
      picture = "✨🥚✨";
      message = ownsLesson(state.day)
        ? "Adventure complete!"
        : "Your new dinosaur is ready to hatch!";
    }

    const footprints =
      (record.parkCorrect || 0) +
      (record.parkRead || 0);

    box.append(
      make("div", "egg-picture", picture),
      make("p", "egg-caption", message)
    );

    const meter = document.createElement("progress");
    meter.className = "egg-progress";
    meter.max = 100;
    meter.value = progress;
    meter.setAttribute("aria-label", "Egg hatching progress");

    box.append(
      meter,
      make(
        "p",
        "park-small",
        `👣 ${footprints} footprints this adventure`
      )
    );

    return box;
  }

  function toolbar() {
    const bar = make("div", "park-toolbar");
    const park = parkData();

    bar.append(
      action(
        `🌴 My Dinosaur Park (${ownedIds().length}/65)`,
        () => {
          stopSpeech();
          parkOpen = true;
          feedingMessage = "";
          render();
        },
        "gold"
      ),
      make(
        "span",
        "badge",
        `🧺 ${park.food} dinosaur snacks`
      )
    );

    return bar;
  }

  function showPark() {
    const park = parkData();
    const play = document.getElementById("play");

    play.replaceChildren();
    play.className = "panel center";

    play.append(
      make("h2", "", "🌴 My Dinosaur Park"),
      make(
        "p",
        "",
        `${ownedIds().length} different species collected`
      ),
      make(
        "p",
        "badge",
        `🧺 ${park.food} dinosaur snacks`
      )
    );

    const controls = make("div", "actions");

    controls.append(
      action(
        "👣 Back to my adventure",
        () => {
          parkOpen = false;
          feedingMessage = "";
          render();
        },
        "secondary"
      )
    );

    play.append(controls);

    if (feedingMessage) {
      play.append(
        make("p", "egg-caption", feedingMessage)
      );
    }

    const ids = ownedIds();

    if (!ids.length) {
      play.append(
        make("div", "dino", "🥚"),
        make(
          "p",
          "",
          "Finish your first adventure and hatch an egg " +
          "to welcome a dinosaur!"
        )
      );
      return;
    }

    const grid = make("div", "park-grid");

    ids.forEach(id => {
      const dinosaur = SPECIES[id];
      const feeds = park.feeds[id] || 0;
      const card = make("article", "park-card");

      card.append(
        dinosaurArt(id),
        make("h3", "", dinosaur.name),
        make(
          "p",
          "park-small",
          `Friendship treats: ${feeds} 💚`
        )
      );

      const feed = action(
        "🧺 Give a snack",
        () => {
          const current = parkData();

          if (current.food < 1) {
            feedingMessage =
              "Replay an adventure to earn more snacks. " +
              "Your dinosaurs are happy to wait!";
            render();
            return;
          }

          current.food--;

          current.feeds[id] =
            (current.feeds[id] || 0) + 1;

          saveState();

          feedingMessage =
            `💚 ${dinosaur.name} enjoyed a pretend snack!`;

          render();
        },
        "secondary"
      );

      card.append(feed);
      grid.append(card);
    });

    play.append(
      grid,
      make(
        "p",
        "park-small",
        "Snacks are pretend friendship treats. " +
        "Dinosaurs never lose happiness or need daily feeding."
      ),
      make(
        "p",
        "park-small",
        "Pictures are simplified cartoon icons, " +
        "not scientific reconstructions."
      )
    );
  }

  function hatchDinosaur(record) {
    const park = parkData();

    /*
      The saved reward prevents extra dinosaurs from
      repeated clicks or page reloads.
    */
    if (record.parkReward) return;
    if (ownsLesson(state.day)) return;

    const id = nextSpeciesId();

    if (id === null) {
      setStatus("Your park contains all 65 species!");
      return;
    }

    park.byLesson[state.day] = id;

    record.parkReward = {
      type: "dinosaur",
      id
    };

    saveState();
    render();

    setStatus(
      `Welcome, ${SPECIES[id].name}!`
    );
  }

  /*
    Replace only the old completion screen.
    The original curriculum and lesson activities stay intact.
  */
  renderDone = function(parent, day) {
    const park = parkData();
    const record = getRecord();

    /*
      A completed replay earns snacks only once per run.
      Restarting the lesson creates a fresh run.
    */
    if (
      ownsLesson(day.index) &&
      !record.parkReward
    ) {
      park.food += 3;

      record.parkReward = {
        type: "food",
        amount: 3
      };

      saveState();
    }

    parent.append(
      make("span", "badge", "Adventure complete")
    );

    if (!ownsLesson(day.index)) {
      parent.append(
        make("h2", "", "Your dinosaur is ready!"),
        make(
          "p",
          "",
          "Tap the egg to meet a new dinosaur friend."
        )
      );

      const hatch = action(
        "🥚",
        () => hatchDinosaur(record),
        "hatch-button"
      );

      hatch.setAttribute(
        "aria-label",
        "Hatch a new dinosaur species"
      );

      parent.append(hatch);

      parent.append(
        make(
          "p",
          "park-small",
          "Every new lesson unlocks a species " +
          "you have not collected before."
        )
      );
    } else {
      const id = park.byLesson[day.index];
      const dinosaur = SPECIES[id];

      const isFood =
        record.parkReward &&
        record.parkReward.type === "food";

      parent.append(
        make(
          "h2",
          "",
          isFood
            ? "You earned 3 dinosaur snacks!"
            : "Meet your dinosaur friend!"
        )
      );

      const card = make(
        "div",
        "new-dinosaur park-celebrate"
      );

      card.append(
        dinosaurArt(id),
        make("h3", "", dinosaur.name)
      );

      if (isFood) {
        card.append(
          make("p", "", "🧺 +3 snacks"),
          make(
            "p",
            "park-small",
            "Visit your park and feed a dinosaur."
          )
        );
      } else {
        card.append(
          make(
            "p",
            "",
            "A different species for your collection!"
          )
        );
      }

      parent.append(card);

      const actions = make("div", "actions");

      actions.append(
        action(
          "🌴 Visit my dinosaur park",
          () => {
            parkOpen = true;
            feedingMessage = "";
            render();
          },
          "gold"
        ),
        action(
          "🔁 Replay for 3 snacks",
          () => restartLesson(),
          "secondary"
        )
      );

      const next = day.index + 1;

      if (
        next < DAYS.length &&
        allowed(next)
      ) {
        actions.append(
          action(
            "👣 Next available adventure",
            () => selectDay(next),
            "secondary"
          )
        );
      }

      parent.append(actions);

      if (
        next < DAYS.length &&
        !allowed(next)
      ) {
        parent.append(
          make(
            "p",
            "park-small",
            "Your next adventure is scheduled for " +
            displayDate(lessonDates[next]) + "."
          )
        );
      }
    }
  };

  /*
    Keep using the existing rendering system,
    adding the egg meter and park button.
  */
  render = function() {
    parkData();

    if (allowed(state.day)) {
      const record = getRecord();
      updateFootprints(record);
      saveState();
    }

    originalRender();

    const meta = document.getElementById("lessonMeta");

    if (meta && meta.lastElementChild) {
      meta.lastElementChild.textContent =
        `${ownedIds().length}/65 dinosaur species`;
    }

    if (parkOpen) {
      showPark();
      return;
    }

    const play = document.getElementById("play");

    if (allowed(state.day)) {
      play.prepend(eggMeter(getRecord()));
    }

    play.append(toolbar());
  };

  selectDay = function(index) {
    parkOpen = false;
    feedingMessage = "";
    originalSelectDay(index);
  };

  /*
    Existing buttons were connected before this file loaded.
    Capture handlers close the park before those buttons run.
  */
  [
    "todayButton",
    "repeatLesson",
    "resetProgress"
  ].forEach(id => {
    const node = document.getElementById(id);

    if (node) {
      node.addEventListener(
        "click",
        () => {
          parkOpen = false;
          feedingMessage = "";
        },
        true
      );
    }
  });

  [
    "lessonSelect",
    "startDate",
    "previewAll"
  ].forEach(id => {
    const node = document.getElementById(id);

    if (node) {
      node.addEventListener(
        "change",
        () => {
          parkOpen = false;
          feedingMessage = "";
        },
        true
      );
    }
  });

  parkData();
  render();

  console.info(
    "Dinosaur Park upgrade loaded: " +
    "65 unique species, egg hatching, " +
    "footprints and feeding rewards."
  );
})();
