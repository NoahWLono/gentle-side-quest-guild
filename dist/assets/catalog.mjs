export const catalog = Object.freeze({
  schemaVersion: 1,
  capacities: [
    { id: "thirty_seconds", label: "About 30 seconds", shortLabel: "30 sec", seconds: 30, symbol: "½" },
    { id: "two_minutes", label: "About 2 minutes", shortLabel: "2 min", seconds: 120, symbol: "2" },
    { id: "five_minutes", label: "About 5 minutes", shortLabel: "5 min", seconds: 300, symbol: "5" },
    { id: "choose_for_me", label: "Choose for me", shortLabel: "Chosen: 30 sec", seconds: 30, resolvesTo: "thirty_seconds", symbol: "?" }
  ],
  families: [
    {
      id: "tidying",
      label: "Tidying",
      symbol: "□",
      openers: [
        { id: "tidy-30-name-home", capacities: ["thirty_seconds"], title: "Name one home", instruction: "Name one lightweight, unbreakable item already within reach and its usual home. Moving it is optional.", cue: "One item and one home are identified.", continue: "Name one more item and its usual home, or finish here.", estimatedMaxSeconds: 30 },
        { id: "tidy-30-hand-patch", capacities: ["thirty_seconds"], title: "Define a tiny patch", instruction: "Choose a patch of space no wider than your hand. Name what belongs there.", cue: "One very small boundary and its purpose are clear.", continue: "Name one item that belongs inside that boundary.", estimatedMaxSeconds: 30 },
        { id: "tidy-120-one-item", capacities: ["two_minutes"], title: "Rehome one safe item", instruction: "Choose one lightweight, unbreakable item already within reach. Place it in its usual home. If that location is not nearby, write down the location instead.", cue: "One item is home, or its home is recorded.", continue: "Repeat with one more lightweight, unbreakable item within reach.", estimatedMaxSeconds: 120 },
        { id: "tidy-120-pair", capacities: ["two_minutes"], title: "Make one small pair", instruction: "Choose two lightweight, unbreakable items within reach that belong together. Group the pair and end there.", cue: "Two related items form one visible pair.", continue: "Name the pair’s usual home without moving farther.", estimatedMaxSeconds: 120 },
        { id: "tidy-300-paper-patch", capacities: ["five_minutes"], title: "Clear one paper-sized patch", instruction: "Choose a safe surface patch no wider than a sheet of paper. Separate what belongs there from what belongs elsewhere. Leave the second group in place for later.", cue: "One paper-sized patch contains what belongs there.", continue: "Choose one item from the second group and name its home.", estimatedMaxSeconds: 300 },
        { id: "tidy-300-three-items", capacities: ["five_minutes"], title: "Sort up to three", instruction: "Choose up to three lightweight, unbreakable items within reach. Group them by usual home. Movement beyond your current spot is not required.", cue: "Up to three items are grouped by destination.", continue: "Place one group in its nearby home, or record that home.", estimatedMaxSeconds: 300 }
      ]
    },
    {
      id: "admin",
      label: "Admin",
      symbol: "§",
      openers: [
        { id: "admin-30-name", capacities: ["thirty_seconds"], title: "Name the case", instruction: "Write the name of the paper, page, or message involved. Add one field or fact it will require.", cue: "The case and one requirement are named.", continue: "Name one more field or fact without answering it.", estimatedMaxSeconds: 30 },
        { id: "admin-30-location", capacities: ["thirty_seconds"], title: "Record where it lives", instruction: "Write the exact location of the relevant paper or page. No opening or commitment is part of this move.", cue: "The case now has a known location.", continue: "Add one word describing what the case needs next.", estimatedMaxSeconds: 30 },
        { id: "admin-120-field", capacities: ["two_minutes"], title: "Reveal one field", instruction: "Place the relevant paper in view, or write the exact page name. List one field that needs an answer. End there.", cue: "One required field is visible or named.", continue: "Write the source that could answer that field later.", estimatedMaxSeconds: 120 },
        { id: "admin-120-known-missing", capacities: ["two_minutes"], title: "Separate known from missing", instruction: "Make two headings: known and missing. Put one short fact under either heading.", cue: "One fact has a clear status.", continue: "Add one short fact under the other heading.", estimatedMaxSeconds: 120 },
        { id: "admin-300-map", capacities: ["five_minutes"], title: "Make a three-line map", instruction: "Make a three-line map labeled known, missing, and next. Fill one line under each. End before taking any external action.", cue: "Known, missing, and next each have one line.", continue: "Circle the line that changes the least and can be reversed.", estimatedMaxSeconds: 300 },
        { id: "admin-300-fields", capacities: ["five_minutes"], title: "Inventory three requirements", instruction: "List up to three fields, facts, or decisions the case may require. Mark one that already has an answer.", cue: "Up to three requirements are visible and one is marked.", continue: "Name where one missing answer may be found later.", estimatedMaxSeconds: 300 }
      ]
    },
    {
      id: "study",
      label: "Study",
      symbol: "?",
      openers: [
        { id: "study-30-question", capacities: ["thirty_seconds"], title: "Write one question", instruction: "Write one question you want the material to answer. Keep it broad enough for a short section to help.", cue: "One study question exists.", continue: "Underline the most important word in the question.", estimatedMaxSeconds: 30 },
        { id: "study-30-heading", capacities: ["thirty_seconds"], title: "Find one heading", instruction: "Look at the material’s title or headings. Copy one heading that appears relevant.", cue: "One likely heading is recorded.", continue: "Write one question that heading might answer.", estimatedMaxSeconds: 30 },
        { id: "study-120-scan", capacities: ["two_minutes"], title: "Scan for one likely section", instruction: "Place the material beside one written question. Scan headings until one seems relevant. Reading the section is not required yet.", cue: "One question and one likely section are visible.", continue: "Read the first sentence of that section and pause.", estimatedMaxSeconds: 120 },
        { id: "study-120-terms", capacities: ["two_minutes"], title: "Collect two terms", instruction: "Scan one short section and write down two repeated or unfamiliar terms. Definitions can wait.", cue: "Two study terms are visible.", continue: "Put a question mark beside the less familiar term.", estimatedMaxSeconds: 120 },
        { id: "study-300-summary", capacities: ["five_minutes"], title: "Read one bounded section", instruction: "Read one short section and write a five-word summary. End at the section boundary even if more remains.", cue: "One section has a five-word summary.", continue: "Write one follow-up question and finish there.", estimatedMaxSeconds: 300 },
        { id: "study-300-map", capacities: ["five_minutes"], title: "Make a tiny concept map", instruction: "Choose one term from the material. Add two connected words or ideas without polishing the diagram.", cue: "One term has two visible connections.", continue: "Add one question beside the weaker connection.", estimatedMaxSeconds: 300 }
      ]
    },
    {
      id: "creative",
      label: "Creative",
      symbol: "✦",
      openers: [
        { id: "creative-30-seed", capacities: ["thirty_seconds"], title: "Plant a rough seed", instruction: "Create a temporary page titled ‘rough seed.’ Add three words or one rough mark. Editing is outside this move.", cue: "A deliberately rough seed exists.", continue: "Add one unrelated word or mark and keep both.", estimatedMaxSeconds: 30 },
        { id: "creative-30-question", capacities: ["thirty_seconds"], title: "Ask the work one question", instruction: "Write one question the unfinished work could answer. A response is not required yet.", cue: "The work has one generative question.", continue: "Write the shortest possible answer fragment.", estimatedMaxSeconds: 30 },
        { id: "creative-120-fragments", capacities: ["two_minutes"], title: "Make three fragments", instruction: "Make three disconnected words, shapes, notes, or sounds on a temporary surface. Leave them unedited.", cue: "Three raw fragments are visible.", continue: "Draw or write one connection between any two fragments.", estimatedMaxSeconds: 120 },
        { id: "creative-120-bad-version", capacities: ["two_minutes"], title: "Authorize a bad version", instruction: "Make a disposable draft titled ‘bad version.’ Add one sentence, phrase, or rough mark without revision.", cue: "A temporary imperfect version exists.", continue: "Add one more fragment without revising the first.", estimatedMaxSeconds: 120 },
        { id: "creative-300-variations", capacities: ["five_minutes"], title: "Make three tiny variations", instruction: "Create three brief variations of one idea. Keep each variation small and leave comparison for later.", cue: "Three small variations exist side by side.", continue: "Circle the variation that makes you most curious, not the most polished.", estimatedMaxSeconds: 300 },
        { id: "creative-300-container", capacities: ["five_minutes"], title: "Build a temporary container", instruction: "Create a temporary page with three headings: keep, wonder, and discard later. Add one fragment under each.", cue: "Three fragments have provisional places.", continue: "Add one fragment under any heading and finish.", estimatedMaxSeconds: 300 }
      ]
    },
    {
      id: "getting_ready",
      label: "Getting ready",
      symbol: "→",
      openers: [
        { id: "ready-30-name", capacities: ["thirty_seconds"], title: "Name the next object", instruction: "Name the next object, document, or screen the task will need. Movement is not part of this move.", cue: "The next needed thing is named.", continue: "Write its current location if you know it.", estimatedMaxSeconds: 30 },
        { id: "ready-30-finish", capacities: ["thirty_seconds"], title: "Define ready enough", instruction: "Write four words describing what ready enough would look like.", cue: "Ready enough has a short definition.", continue: "Underline the easiest condition to notice.", estimatedMaxSeconds: 30 },
        { id: "ready-120-visible", capacities: ["two_minutes"], title: "Prepare one safe item", instruction: "Put one lightweight, safe item where it will be visible and reachable. If movement does not fit, write its location instead.", cue: "One needed item is visible, reachable, or located in writing.", continue: "Name the next needed item without retrieving it.", estimatedMaxSeconds: 120 },
        { id: "ready-120-order", capacities: ["two_minutes"], title: "Choose the first of three", instruction: "List up to three things that would make the task ready. Mark the one that must come first.", cue: "One short readiness list has a first item.", continue: "Add a visible completion cue beside the first item.", estimatedMaxSeconds: 120 },
        { id: "ready-300-list", capacities: ["five_minutes"], title: "Make a three-item readiness list", instruction: "Make a three-item readiness list. Prepare the first lightweight, safe item, or record where it is.", cue: "The list exists and its first item is prepared or located.", continue: "Mark which remaining item can wait longest.", estimatedMaxSeconds: 300 },
        { id: "ready-300-space", capacities: ["five_minutes"], title: "Prepare one work zone", instruction: "Define a work zone no wider than a sheet of paper or one screen. Put one needed item or document in that zone.", cue: "One bounded zone contains one needed thing.", continue: "Add one short note stating the first action for later.", estimatedMaxSeconds: 300 }
      ]
    },
    {
      id: "connection",
      label: "Connection",
      symbol: "↔",
      openers: [
        { id: "connect-30-six-words", capacities: ["thirty_seconds"], title: "Write six private words", instruction: "Write the person’s initials and six words you may want them to know. Keep the note private.", cue: "Six private words exist beside initials.", continue: "Add one factual word and keep the note private.", estimatedMaxSeconds: 30 },
        { id: "connect-30-intention", capacities: ["thirty_seconds"], title: "Name the intention", instruction: "Write one word for what you want the connection to carry, such as clarity, warmth, or curiosity. Keep it private.", cue: "One private intention word is visible.", continue: "Add one fact the other person may need to understand later.", estimatedMaxSeconds: 30 },
        { id: "connect-120-sentence", capacities: ["two_minutes"], title: "Draft one private sentence", instruction: "Draft one factual sentence in a temporary note. Keep it private and make no commitment beyond the draft.", cue: "One private factual sentence exists.", continue: "Add one sentence about what you hope happens next.", estimatedMaxSeconds: 120 },
        { id: "connect-120-question", capacities: ["two_minutes"], title: "Draft one open question", instruction: "Write one respectful, open question in a private note. No response or action is required.", cue: "One private open question exists.", continue: "Write one reason the answer would help.", estimatedMaxSeconds: 120 },
        { id: "connect-300-two-tones", capacities: ["five_minutes"], title: "Try two private tones", instruction: "Draft two private versions of one sentence: one plain and one warm. Keep both as drafts.", cue: "Two private drafts express the same point in different tones.", continue: "Underline the clearest phrase across both drafts.", estimatedMaxSeconds: 300 },
        { id: "connect-300-facts-feeling", capacities: ["five_minutes"], title: "Separate fact from feeling", instruction: "In a private note, write one observable fact and one feeling or preference. Keep both separate and uncommitted.", cue: "One fact and one feeling or preference are visible.", continue: "Add one open question beneath them.", estimatedMaxSeconds: 300 }
      ]
    },
    {
      id: "digital",
      label: "Digital",
      symbol: "⌘",
      openers: [
        { id: "digital-30-name", capacities: ["thirty_seconds"], title: "Name the exact file", instruction: "Write the exact file, folder, or screen involved. Make no change to it yet.", cue: "The digital location is named precisely.", continue: "Add one word describing the next visible change.", estimatedMaxSeconds: 30 },
        { id: "digital-30-finished", capacities: ["thirty_seconds"], title: "Define the visible finish", instruction: "Write one visible sign that would mean the digital task is finished enough.", cue: "One observable finish condition exists.", continue: "Name the smallest reversible change that points toward it.", estimatedMaxSeconds: 30 },
        { id: "digital-120-locate", capacities: ["two_minutes"], title: "Locate without changing", instruction: "Locate the relevant file or screen and read its title. Leave its contents unchanged.", cue: "The correct digital place is open or precisely located.", continue: "Write one fact about what the screen needs next.", estimatedMaxSeconds: 120 },
        { id: "digital-120-map", capacities: ["two_minutes"], title: "Map two digital places", instruction: "In a temporary note, name the two files, folders, or screens most relevant to the task.", cue: "Two digital places are listed together.", continue: "Mark which one contains the starting point.", estimatedMaxSeconds: 120 },
        { id: "digital-300-two-facts", capacities: ["five_minutes"], title: "Write a two-fact brief", instruction: "Create a temporary note with two facts: where the task lives and what finished enough would look like. Leave the source unchanged.", cue: "The location and finish condition are both written.", continue: "Add one reversible first change to consider later.", estimatedMaxSeconds: 300 },
        { id: "digital-300-inventory", capacities: ["five_minutes"], title: "Inventory the visible pieces", instruction: "List up to three files, tabs, or screens involved. Mark one as the likely starting point without changing any content.", cue: "Up to three digital pieces are listed and one is marked.", continue: "Write one reason the marked place comes first.", estimatedMaxSeconds: 300 }
      ]
    },
    {
      id: "other",
      label: "Something else",
      symbol: "…",
      openers: [
        { id: "other-30-done", capacities: ["thirty_seconds"], title: "Define finished enough", instruction: "Write a four-word definition of finished enough. Keep it general and reversible.", cue: "Finished enough has four words.", continue: "Circle the word that matters most.", estimatedMaxSeconds: 30 },
        { id: "other-30-verb", capacities: ["thirty_seconds"], title: "Name one reversible verb", instruction: "Write one safe, reversible verb that could begin the task. Keep the move on paper for now.", cue: "One possible opening verb is visible.", continue: "Add one visible cue that would show the verb is complete.", estimatedMaxSeconds: 30 },
        { id: "other-120-cue", capacities: ["two_minutes"], title: "Pair a move with a cue", instruction: "Write one safe, reversible opening move and one visible cue that would show it is complete. Take no external action yet.", cue: "One move and one completion cue are paired.", continue: "Make the move smaller in one clear way.", estimatedMaxSeconds: 120 },
        { id: "other-120-boundary", capacities: ["two_minutes"], title: "Draw the boundary", instruction: "Write what this task includes and one thing it does not include today.", cue: "The task has one inclusion and one boundary.", continue: "Add a four-word finished-enough condition.", estimatedMaxSeconds: 120 },
        { id: "other-300-map", capacities: ["five_minutes"], title: "Make a five-line map", instruction: "Write five short lines: task, finished enough, known, missing, and first reversible move. Take no external action yet.", cue: "The task has a five-line map.", continue: "Circle the line that needs the least effort to clarify.", estimatedMaxSeconds: 300 },
        { id: "other-300-unknown", capacities: ["five_minutes"], title: "Name one unknown", instruction: "Write a five-word definition of finished enough. Below it, name one missing item or fact and one appropriate place to look later.", cue: "Finished enough and one unknown are visible.", continue: "Write one question the later source could answer.", estimatedMaxSeconds: 300 }
      ]
    }
  ],
  frictions: [
    {
      id: "unclear",
      label: "Can’t see the first step",
      symbol: "?",
      reducers: [
        { id: "unclear-visible-change", instruction: "Write the first visible change that would prove the task has begun." },
        { id: "unclear-verb-cue", instruction: "Pair one reversible verb with one observable completion cue." }
      ]
    },
    {
      id: "too_many_parts",
      label: "Too many parts",
      symbol: "≡",
      reducers: [
        { id: "parts-hide-later", instruction: "Hide every later stage. Keep one action and one completion cue." },
        { id: "parts-one-box", instruction: "Put every later part in a box labeled ‘not this move.’" }
      ]
    },
    {
      id: "emotionally_loaded",
      label: "Emotionally loaded",
      symbol: "!",
      reducers: [
        { id: "loaded-narrow-view", instruction: "Cover or minimize everything except the single relevant field, line, or object." },
        { id: "loaded-facts-first", instruction: "Keep the first move factual and private. Tone and interpretation can wait." }
      ]
    },
    {
      id: "low_battery",
      label: "Low battery",
      symbol: "▱",
      reducers: [
        { id: "battery-stay", instruction: "Remain where you are if that fits. Naming the move counts when movement does not." },
        { id: "battery-reduce", instruction: "Use the least demanding version that still creates a visible cue." }
      ]
    },
    {
      id: "perfectionism",
      label: "Perfectionism",
      symbol: "◇",
      reducers: [
        { id: "perfect-temporary", instruction: "Use a temporary surface that owes nobody permanence." },
        { id: "perfect-rough", instruction: "Label the result ‘rough evidence’ and leave revision for another docket." }
      ]
    },
    {
      id: "missing_item_or_info",
      label: "Missing item or info",
      symbol: "⌕",
      reducers: [
        { id: "missing-name-source", instruction: "Name the missing item or fact and one appropriate place to look later. End before looking." },
        { id: "missing-placeholder", instruction: "Write a visible placeholder for the missing piece so the gap has a boundary." }
      ]
    },
    {
      id: "boring",
      label: "Boring as wallpaper",
      symbol: "—",
      reducers: [
        { id: "boring-detail", instruction: "Pair the move with one harmless detail already present, such as a color, shape, or texture." },
        { id: "boring-civil-service", instruction: "Treat the move as one civil-service stamp: brief, specific, and finished when marked." }
      ]
    },
    {
      id: "unsure",
      label: "Not sure",
      symbol: "≈",
      reducers: [
        { id: "unsure-reversible", instruction: "Choose the option that changes the least and can be undone." },
        { id: "unsure-observe", instruction: "Prefer naming or observing before changing anything." }
      ]
    }
  ],
  stamps: ["SUFFICIENTLY BEGUN", "QUEST ENOUGH", "CASE OPENED", "FIRST MOVE FILED", "HONOURABLE START"]
});
