/* ============================================================
   HAPPY DINO FEEDING — VERSION 1

   Load last, after the other app scripts.
   Adds visual feedback to the existing feeding action.
   Does not award food or change reward calculations.
   ============================================================ */

(() => {
  "use strict";

  if (window.happyDinoFeedingInstalled) return;
  window.happyDinoFeedingInstalled = true;

  let busy = false;

  const style = document.createElement("style");

  style.textContent = `
    .park-card {
      position:relative;
    }

    .happy-feed-food {
      position:absolute;
      z-index:5;
      pointer-events:none;
      font-size:38px;
      line-height:1;
      transform:translate(-50%,-50%);
      animation:happy-food-flight 650ms ease-in forwards;
    }

    .happy-feed-hearts {
      position:absolute;
      top:12px;
      left:0;
      right:0;
      z-index:6;
      pointer-events:none;
      font-size:34px;
      text-align:center;
      opacity:0;
      animation:happy-hearts 900ms 650ms ease-out forwards;
    }

    .happy-feed-message {
      min-height:34px;
      margin:10px 0;
      color:#215c45;
      font-size:24px;
      font-weight:800;
      text-align:center;
    }

    .happy-feed-active .park-art {
      animation:happy-dino-bob 340ms 600ms ease-in-out 3;
      transform-origin:center bottom;
    }

    .happy-feed-mouth {
      opacity:0;
      transform-box:fill-box;
      transform-origin:center;
      animation:happy-dino-chomp 260ms 600ms ease-in-out 4;
    }

    @keyframes happy-food-flight {
      0% {
        transform:translate(-50%,-50%) scale(1);
        opacity:1;
      }
      75% {
        opacity:1;
      }
      100% {
        transform:
          translate(
            calc(-50% + var(--food-x)),
            calc(-50% + var(--food-y))
          )
          scale(.2)
          rotate(35deg);
        opacity:0;
      }
    }

    @keyframes happy-dino-bob {
      0%,100% {transform:translateY(0) rotate(0)}
      50% {transform:translateY(-7px) rotate(-3deg)}
    }

    @keyframes happy-dino-chomp {
      0%,100% {opacity:0;transform:scaleY(.2)}
      50% {opacity:1;transform:scaleY(1)}
    }

    @keyframes happy-hearts {
      0% {
        opacity:0;
        transform:translateY(15px) scale(.7);
      }
      30% {
        opacity:1;
        transform:translateY(0) scale(1.1);
      }
      75% {opacity:1}
      100% {
        opacity:0;
        transform:translateY(-35px) scale(1);
      }
    }

    @media(prefers-reduced-motion:reduce) {
      .happy-feed-active .park-art,
      .happy-feed-food,
      .happy-feed-hearts,
      .happy-feed-mouth {
        animation:none !important;
      }

      .happy-feed-food,
      .happy-feed-mouth {
        display:none;
      }

      .happy-feed-hearts {
        opacity:1;
      }
    }
  `;

  document.head.append(style);

  function feedButtonFrom(event) {
    const target = event.target;

    if (!(target instanceof Element)) return null;

    const button = target.closest("button");

    if (!button || !button.closest(".park-card")) {
      return null;
    }

    const label = [
      button.textContent,
      button.getAttribute("aria-label"),
      button.dataset.friendlyOriginal
    ].filter(Boolean).join(" ");

    return /feed|give a snack/i.test(label)
      ? button
      : null;
  }

  function park() {
    return typeof state !== "undefined"
      ? state.dinosaurPark
      : null;
  }

  function cardName(card) {
    return card.querySelector("h3")?.textContent.trim() || "";
  }

  function findCurrentCard(name) {
    return Array.from(
      document.querySelectorAll("#play .park-card")
    ).find(card => cardName(card) === name);
  }

  /*
    Approximate mouth positions in the existing cartoon SVGs.
    These match its three main body layouts.
  */
  function mouthPosition(name) {
    if (
      /Brachiosaurus|Diplodocus|Apatosaurus|Camarasaurus|Argentinosaurus|Amargasaurus|Plateosaurus|Massospondylus|Mussaurus|Nigersaurus/i
        .test(name)
    ) {
      return { x: 207, y: 38 };
    }

    if (
      /Triceratops|Stegosaurus|Ankylosaurus|Styracosaurus|Kentrosaurus|Euoplocephalus|Saichania|Protoceratops|Psittacosaurus|Centrosaurus|Chasmosaurus|Pentaceratops|Pachyrhinosaurus/i
        .test(name)
    ) {
      return { x: 211, y: 120 };
    }

    return { x: 216, y: 75 };
  }

  function animateFeeding(card, name) {
    const svg = card.querySelector("svg.park-art");
    const button = card.querySelector("button");

    if (!svg || !button) {
      busy = false;
      return;
    }

    const point = mouthPosition(name);
    const cardBox = card.getBoundingClientRect();
    const artBox = svg.getBoundingClientRect();
    const buttonBox = button.getBoundingClientRect();

    const startX =
      buttonBox.left - cardBox.left + buttonBox.width / 2;

    const startY =
      buttonBox.top - cardBox.top;

    const endX =
      artBox.left - cardBox.left +
      artBox.width * point.x / 260;

    const endY =
      artBox.top - cardBox.top +
      artBox.height * point.y / 175;

    const food = document.createElement("div");
    food.className = "happy-feed-food";
    food.textContent = "🍎";
    food.setAttribute("aria-hidden", "true");

    food.style.left = `${startX}px`;
    food.style.top = `${startY}px`;
    food.style.setProperty("--food-x", `${endX - startX}px`);
    food.style.setProperty("--food-y", `${endY - startY}px`);

    const hearts = document.createElement("div");
    hearts.className = "happy-feed-hearts";
    hearts.textContent = "💚 ✨ 💚";
    hearts.setAttribute("aria-hidden", "true");

    const message = document.createElement("div");
    message.className = "happy-feed-message";
    message.setAttribute("role", "status");
    message.setAttribute("aria-live", "polite");

    /*
      A small cartoon mouth overlays the existing artwork.
    */
    const ns = "http://www.w3.org/2000/svg";
    const mouth = document.createElementNS(ns, "g");
    mouth.classList.add("happy-feed-mouth");
    mouth.setAttribute("aria-hidden", "true");

    const opening = document.createElementNS(ns, "ellipse");
    opening.setAttribute("cx", point.x);
    opening.setAttribute("cy", point.y);
    opening.setAttribute("rx", "8");
    opening.setAttribute("ry", "6");
    opening.setAttribute("fill", "#493128");

    const tongue = document.createElementNS(ns, "ellipse");
    tongue.setAttribute("cx", point.x);
    tongue.setAttribute("cy", point.y + 3);
    tongue.setAttribute("rx", "4");
    tongue.setAttribute("ry", "2");
    tongue.setAttribute("fill", "#f49ca2");

    mouth.append(opening, tongue);
    svg.append(mouth);

    card.append(food, hearts, message);
    card.classList.add("happy-feed-active");

    /*
      Temporarily disable feed buttons in the current park.
      Their previous disabled states are restored afterward.
    */
    const buttons = Array.from(
      document.querySelectorAll("#play .park-card button")
    ).map(element => ({
      element,
      wasDisabled: element.disabled
    }));

    buttons.forEach(({ element }) => {
      element.disabled = true;
    });

    setTimeout(() => {
      if (message.isConnected) message.textContent = "Yum! 💚";
    }, 700);

    setTimeout(() => {
      food.remove();
      hearts.remove();
      mouth.remove();
      card.classList.remove("happy-feed-active");

      buttons.forEach(({ element, wasDisabled }) => {
        if (element.isConnected) {
          element.disabled = wasDisabled;
        }
      });

      busy = false;
    }, 1900);

    setTimeout(() => message.remove(), 3100);
  }

  /*
    Let the original feed handler spend ONE snack and update
    friendship. After its redraw, animate the matching card.

    Nothing is deducted here.
  */
  document.addEventListener("click", event => {
    const button = feedButtonFrom(event);

    if (!button) return;

    if (busy) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }

    const data = park();

    if (!data || Number(data.food) < 1) {
      return; // Existing "no snacks" behavior remains.
    }

    const name = cardName(button.closest(".park-card"));
    const before = Number(data.food);

   busy = true;

    /*
      Wait until the original Feed button has spent the snack
      and rebuilt the dinosaur park.
    */
    setTimeout(() => {
      try {
        const after = Number(park()?.food);

        if (after !== before - 1) {
          busy = false;
          console.warn(
            "Feeding animation skipped: no snack was spent."
          );
          return;
        }

        const currentCard = findCurrentCard(name);

        if (!currentCard) {
          busy = false;
          console.warn(
            "Feeding animation skipped: dinosaur card not found."
          );
          return;
        }

        animateFeeding(currentCard, name);

      } catch (error) {
        busy = false;
        console.error("Feeding animation error:", error);
      }
    }, 0);

  }, true);

  /*
    Visible confirmation that the repaired file loaded.
  */
  const controls = document.getElementById("parentControls");

  if (controls) {
    const confirmation = document.createElement("p");
    confirmation.textContent = "✅ Feeding animation: version 3";
    confirmation.style.cssText =
      "color:#215c45;font-weight:700;margin-top:20px;";
    controls.append(confirmation);
  }

  console.info("Happy dinosaur feeding version 3 loaded.");
})();
