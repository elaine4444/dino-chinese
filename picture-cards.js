/* ============================================================
   DINO PICTURE TEACHING CARDS — VERSION 1

   Load AFTER learning.js and child-ui.js.

   Pictures appear only in the teaching/review cards.
   Scored questions, reading results and rewards are unchanged.
   ============================================================ */

(() => {
  "use strict";

  if (window.dinoPictureCardsInstalled) return;

  if (
    typeof renderCards !== "function" ||
    typeof render !== "function"
  ) {
    console.error(
      "Picture cards could not start. " +
      "Load picture-cards.js after the other app scripts."
    );
    return;
  }

  window.dinoPictureCardsInstalled = true;

  /*
    Format:
    character | picture | familiar word | parent context

    Context pictures illustrate a situation, not a literal
    dictionary definition of every abstract character.
  */
  const DATA = `
我|🙋|我|Point to yourself while saying the word.
你|🫵|你|Point gently to your child.
媽|👩|媽媽|Point to Mum or a familiar family photograph.
爸|👨|爸爸|Point to Dad or a familiar family photograph.
愛|🫂❤️|愛|Give a cuddle or make a heart with your hands.
好|😊👍|好|Give a thumbs-up and use a familiar positive example.
看|👀📖|看|Point to your eyes, then look at a book together.
的|👩🧸|媽媽的|Show an object belonging to Mum. Use the whole phrase.
是|👉👩|是媽媽|Point to Mum and identify her in a familiar sentence.
大|🐘|大|Compare this with the small mouse. Spread your arms wide.
小|🐁|小|Compare this with the large elephant. Bring your hands close.
人|🧍|人|Point to a person in the room.
不|🙅|不|Shake your head gently and give a familiar negative example.
有|🙋⚽|有|Hold a ball to show that you have one.
嗎|🤔❓|嗎|Use a familiar question. The picture means asking, not a literal translation.
也|👩❤️🐈  👨❤️🐈|也|Mum likes the cat. Dad does too. Emphasize the whole sentence.
這|👇🧸|這|Point to a toy close to you.
那|👉🧸|那|Point to a toy farther away.
他|👦|他|Refer to a boy or man in a picture. Contrast in context, not by sound alone.
她|👧|她|Refer to a girl or woman in a picture. Contrast in context, not by sound alone.
在|🦕🏠|在家|Show where the dinosaur is. Use the whole phrase.
家|🏠|家|Point to your home or a picture of it.
來|🧸➡️🙋|來|Move a toy toward yourself.
去|🙋➡️🏠|去|Move a toy away toward a toy house.
要|🙋👉⚽|要|Let your child indicate a toy they want.
吃|😋🍚|吃|Pretend to eat.
喝|🥤|喝|Pretend to drink from a cup.
水|💧|水|Show real water in a cup.
飯|🍚|飯|Point to a bowl of rice or food at a meal.
了|🍚➡️🥣|吃飯了|Use a completed-event example. This picture shows a finished meal; it does not explain every use.
和|🐈➕🐕|貓和狗|Point to the cat and the dog together.
都|🐈💧  🐕💧|都喝水|Both animals drink water. Indicate the whole group.
一|⚽|一|Count one ball.
個|⚽|一個球|Count one ball using the whole classifier phrase.
隻|🐈|一隻貓|Count one cat using the whole classifier phrase.
貓|🐈|小貓|Point to the cat picture.
兩|⚽⚽|兩個球|Count two balls together.
狗|🐕|小狗|Point to the dog picture.
很|🐘|很大|Spread your arms and say the whole phrase. The picture illustrates very big.
可|🐈💗|可愛|Teach within the word for cute, not as a standalone picture meaning.
上|⬆️🦕|上|Move a toy upward or place it above another object.
下|⬇️🦕|下|Move a toy downward or place it below another object.
裡|📦🧸|裡面|Put a real toy inside a box.
外|🧸  📦|外面|Put the toy outside the box.
面|📦🧸|裡面|Teach this character within a position word such as inside.
門|🚪|門|Point to a real door.
開|🚪↗️|開門|Demonstrate opening a door safely.
關|🚪↙️|關門|Demonstrate closing a door safely.
書|📖|書|Hold up a book.
車|🚗|車|Show a toy car.
球|⚽|球|Show a real ball.
玩|🧸⚽|玩|Play briefly with a toy.
走|🚶|走|Walk a few steps.
跑|🏃|跑|Act out running with your fingers or a toy.
坐|🪑|坐|Sit down together.
回|🦕➡️🏠|回家|Move the dinosaur back to its house.
今|📅👇|今天|Point to today on a calendar and say the whole word.
天|🌤️|天|Point to the sky. Also explain its use within today and tomorrow in context.
明|📅➡️|明天|Point to the next day on a calendar.
雨|🌧️|下雨|Point to the rain.
太|☀️|太陽|Teach within the word for sun.
陽|☀️|太陽|Teach within the word for sun.
月|🌙|月亮|Point to a picture of the moon.
亮|✨🌙|月亮|Use the moon word and a familiar example of something bright.
紅|🔴🌷|紅花|Point to a red flower or red object.
花|🌷|花|Point to a flower.
黃|🟡🌼|黃花|Point to a yellow flower or yellow object.
草|🌱|小草|Point to grass.
藍|🔵|藍|Point to a blue object.
樹|🌳|大樹|Point to a tree.
白|⚪🐈|白貓|Point to a white object or white cat.
黑|⚫🐕|黑狗|Point to a black object or black dog.
手|✋|手|Hold up your hand.
洗|🧼🫧|洗手|Pretend to wash hands.
腳|🦶|腳|Point to your foot.
頭|🧑|頭|Point gently to your head.
眼|👀|眼睛|Point to your eyes and say the whole word.
睛|👀|眼睛|Teach within the word for eyes.
笑|😄|笑|Smile or laugh together.
哭|😢|哭|Name the feeling in the picture. Do not ask your child to become upset.
喜|😊❤️|喜歡|Teach within the word for like.
歡|😊❤️|喜歡|Teach within the word for like.
想|💭🧸|想|Use a familiar sentence about thinking of or wanting something.
給|🤲🧸|給|Hand a toy to your child.
請|🤲🥤|請喝水|Offer a drink politely and use the whole phrase.
謝|🎁💛|謝謝|Give a toy and model saying thank you.
對|💛🤝|對不起|Teach within the apology phrase. The picture is a conversation cue, not a definition.
起|🧍⬆️|起來|Stand up or help a toy sit up. This is a different context from the apology phrase.
早|🌅|早安|Use a morning greeting with the sunrise picture.
安|🌅👋|早安|Teach within the morning greeting.
晚|🌆|晚安|Use an evening or bedtime greeting.
睡|🛏️😴|睡覺|Pretend a toy is sleeping.
覺|😴|睡覺|Teach within the word for sleep; isolated pronunciation may differ by context.
說|🗣️|說|Pretend to speak to a toy.
故|📖🦕|故事|Teach within the word for story.
事|📖🦕|故事|Teach within the word for story.
們|🧒🧒🧒|我們|Indicate a group including yourself and use the whole word.
朋|🧒🤝🧒|朋友|Teach within the word for friend.
友|🧒🤝🧒|朋友|Teach within the word for friend.
到|🦕➡️🏠📍|到家|Move the dinosaur until it arrives home.
見|👀🦕|看見|Look for a toy, then notice it together.
再|🔁|再|Repeat a simple action and use a familiar phrase meaning again.
能|🧒💪|能|Use a familiar example of being able to do something.
會|🧒🧼✋|會洗手|Demonstrate a learned skill and use the whole phrase.
  `;

  const pictures = new Map();

  DATA.trim().split("\n").forEach(line => {
    const [character, picture, word, context] =
      line.trim().split("|");

    pictures.set(character, {
      picture,
      word,
      context
    });
  });

  const style = document.createElement("style");

  style.textContent = `
    .picture-teaching-pair {
      display:flex;
      justify-content:center;
      align-items:center;
      gap:20px;
      flex-wrap:wrap;
      margin:18px auto;
    }

    .picture-teaching-pair .big-character {
      margin:0;
    }

    .picture-teaching-panel {
      display:flex;
      flex-direction:column;
      align-items:center;
      justify-content:center;
      gap:12px;
      width:240px;
      min-height:220px;
      padding:20px;
      border:2px solid #c6dba9;
      border-radius:30px;
      background:#f2f9e5;
    }

    .picture-teaching-art {
      font-size:68px;
      line-height:1.5;
      text-align:center;
      overflow-wrap:anywhere;
      max-width:100%;
    }

    .picture-teaching-word {
      font-family:
        "Microsoft JhengHei","PingFang TC",sans-serif;
      color:#215c45;
      font-size:34px;
      line-height:1.4;
    }

    .picture-teaching-word mark {
      background:#ffe69a;
      color:inherit;
      border-radius:8px;
      padding:0 3px;
    }

    .picture-parent-note {
      text-align:left;
      max-width:600px;
      margin:16px auto;
      padding:10px 14px;
      border:1px dashed #bfd1ac;
      border-radius:14px;
    }

    .picture-parent-note summary {
      font-size:16px;
    }

    .picture-parent-note p {
      font-size:16px;
      line-height:1.5;
    }

    @media(max-width:520px) {
      .picture-teaching-pair {
        gap:12px;
      }

      .picture-teaching-pair .big-character {
        width:140px;
        height:160px;
        font-size:94px;
      }

      .picture-teaching-panel {
        width:140px;
        min-height:160px;
        padding:10px;
      }

      .picture-teaching-art {
        font-size:44px;
      }

      .picture-teaching-word {
        font-size:27px;
      }
    }
  `;

  document.head.append(style);

  const previousCards = renderCards;

  renderCards = function(parent, day, record) {
    /*
      Keep the original card, audio buttons and navigation.
    */
    previousCards(parent, day, record);

    if (record.stage !== "cards") return;

    const card = parent.querySelector(".big-character");

    if (!card) return;

    const character = record.deck[record.card];
    const entry = pictures.get(character);

    if (!entry) return;

    const pair = document.createElement("div");
    pair.className = "picture-teaching-pair";

    card.before(pair);
    pair.append(card);

    const panel = document.createElement("div");
    panel.className = "picture-teaching-panel";

    const art = document.createElement("div");
    art.className = "picture-teaching-art";
    art.textContent = entry.picture;

    /*
      The adjacent character and parent description supply
      context. Emoji artwork itself is decorative.
    */
    art.setAttribute("aria-hidden", "true");

    panel.append(art);

    /*
      Show a familiar word only when all its characters have
      already been introduced in this lesson or earlier.
    */
    const safeWord = Array.from(entry.word).every(
      char => day.known.includes(char)
    );

    if (safeWord && entry.word !== character) {
      const word = document.createElement("div");

      word.className = "picture-teaching-word";
      word.lang = "zh-Hant";

      Array.from(entry.word).forEach(char => {
        const part = document.createElement(
          char === character ? "mark" : "span"
        );

        part.textContent = char;
        word.append(part);
      });

      panel.append(word);
    }

    pair.append(panel);

    /*
      Keep longer explanations behind a parent foldout,
      particularly for abstract or context-sensitive words.
    */
    const note = document.createElement("details");
    note.className = "picture-parent-note";

    const summary = document.createElement("summary");
    summary.textContent = "👨‍👩‍👧 Picture tip";

    const explanation = document.createElement("p");
    explanation.textContent = entry.context;

    note.append(summary, explanation);
    pair.after(note);
  };

  /*
    Refresh the current screen using the new card renderer.
    This does not change saved progress or scores.
  */
  render();

  console.info("Dino picture teaching cards loaded.");
})();
