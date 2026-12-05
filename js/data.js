// Everything the site says lives here. Edit this file, not the pages.
// House rule for every string: no em dashes.
//
// Adding a project: add an object to `projects` with a `floor` id from
// `floors`. It appears in that room and gets its own page automatically.

export const site = {
  name: ['Safowan', 'Mostaque'],
  role: 'Developer, stylist and creative director',
  // the roof sign is a marquee: "Now showing" flips through these
  billing: ['Developer', 'Stylist', 'Creative director', 'Game maker', 'Editorial model', 'Dragon wrangler'],
  pitch:
    'I build the world, then I dress it. On the code side: a shop that writes your name in real stars, ' +
    'Roblox games full of sea monsters and a seafood kitchen, and study tools where two cats explain your flashcards. ' +
    "On the clothes side: fourteen productions as stylist and creative director, from MUSE's cultural editions to the VCFS runway.",
  where: 'Toronto / Kingston',
  now: 'Right now: building Tides of Qingdao on Roblox. Spear fish by day, cook the catch by night.',
  email: 'safowan123@gmail.com',
  // the CVs the Print CV buttons offer, one for each kind of role (Ctrl + P still prints the
  // site's own one page version). Phone numbers are taken out before a PDF goes in media/cv.
  cv: 'media/cv/Safowan_Mostaque_Resume.pdf',
  cvs: [
    { label: 'Software engineer', file: 'media/cv/Safowan_Mostaque_Resume.pdf' },
    { label: 'Game developer', file: 'media/cv/Safowan_Mostaque_Resume_Games.pdf' },
    { label: 'Stylist and creative director', file: 'media/cv/Safowan_Mostaque_Resume_Fashion.pdf' },
  ],
  links: [
    { label: 'LinkedIn', href: 'https://linkedin.com/in/safowanmostaque' },
    { label: 'GitHub', href: 'https://github.com/LostSaf' },
    { label: 'Written in Real Stars', href: 'https://writteninrealstars.com' },
  ],
};

// Little Me. Change these to look more like you.
export const me = {
  skin: '#b97a52', skinShade: '#93603e',
  hair: '#221b1e', hairLight: '#4a3940',
  hoodie: '#2b44e0', hoodieShade: '#1b2c9e', hoodieLight: '#6a7cff',
  pants: '#2b2833', shoe: '#fbfaf6', sole: '#cfc9bb',
};

// The building, top to bottom.
export const floors = [
  { id: 'studio', no: '7', name: 'Studio', blurb: 'Websites, and the machinery behind them.' },
  { id: 'lab', no: '6', name: 'Lab', blurb: 'Browser extensions and AI tools.' },
  { id: 'arcade', no: '5', name: 'Arcade', blurb: 'Games: Roblox in Luau, Unity in C#, and puzzles for the browser.' },
  { id: 'study', no: '4', name: 'Study', blurb: 'Study tools: Anki add-ons and a tooth trainer. Boba and Aloe sleep on the desk.' },
  { id: 'gifts', no: '3', name: 'Gifts', blurb: 'Websites I made for my girlfriend.' },
  { id: 'atelier', no: '2', name: 'Atelier', blurb: 'Fashion: creative direction and styling.' },
  { id: 'workshop', no: '1', name: 'Workshop', blurb: 'The tools. Pick one and the building lights up where I used it.' },
  { id: 'mailroom', no: 'G', name: 'Mailroom', blurb: 'Say hello.' },
];

const M = (p) => `media/${p}`;

export const projects = [
  // ---------------------------------------------------------------- studio
  {
    slug: 'written-in-real-stars', floor: 'studio',
    title: 'Written in Real Stars',
    short: 'A name spelled in real catalogued stars, a 3D universe, and a print shop behind it.',
    year: '2026', role: 'Solo: design, front end, order server, ads',
    tags: ['three.js', 'WebGL', 'Node', 'Stripe', 'Prodigi API', 'MediaPipe'],
    live: 'https://writteninrealstars.com',
    screen: M('wirs/og.jpg'),
    lede:
      "Type someone's name and it gets spelled across the night sky using only real catalogued stars, each one where it really is. " +
      'Fly out into a 3D universe and find their face in the same star field. People buy it as a print, and a lab prints it and posts it to them.',
    media: [
      { type: 'image', src: M('wirs/og.jpg'), caption: 'The front page: the name Betty, in real stars' },
      { type: 'image', src: M('wirs/face-example.jpg'), caption: 'A face print: the photo cut out on the device and drawn in stars' },
      { type: 'image', src: M('wirs/print-face-name-black-frame.jpg'), caption: 'Face and name, framed' },
      { type: 'image', src: M('wirs/print-a3.jpg'), caption: 'An A3 plate as the lab prints it' },
      { type: 'image', src: M('wirs/print-detail.jpg'), caption: 'Plate detail' },
      { type: 'image', src: M('wirs/style-celestial.jpg'), caption: 'The Celestial style' },
      { type: 'image', src: M('wirs/style-noir.jpg'), caption: 'The Noir style' },
    ],
    demos: [{ id: 'stars', title: 'The real sky, and a server that cannot be talked down', note: "2,035 Hipparcos stars from the site's own catalogue, coloured by their B minus V index. Drag to look around. The panel sends orders the way the page does." }],
    built: [
      'A 3D sky in three.js with stars placed at their true distances in light years, and 1,404 galaxies and nebulae you can fly into and through.',
      'Face prints: a photo is cut out on the device with a selfie segmenter running in WebAssembly, lit like a portrait, and checked in the browser for a face and for unsafe content before anything is uploaded.',
      "An order server in Node: Stripe Checkout, a webhook, and the Prodigi print API. Prices come from the server's own catalogue, so a forged request cannot buy an A2 for a dollar.",
      'The browser never holds the artwork. Before payment the server returns a watermarked preview at about 77 dpi. After payment the print file sits behind a signed link that expires, and no PDF is ever written to disk.',
      'Names are drawn on the server, so how a name becomes stars stays off the page.',
      'A Content-Security-Policy on every page, HSTS, consent gated ad measurement, and its own accessibility and privacy pages.',
    ],
    hard: [
      ['Printing what the screen shows', 'The screen draws in WebGL and the print is drawn on the server. The browser sends the star data it is already showing and the server draws the plate from it, so the print matches the preview star for star.'],
      ['A deploy file that quietly undid a setting', 'A deploy file edited for a price change re-applied an old environment value and would have failed every paid order at the print lab. It now pins the live value and every deploy is checked with a real quote.'],
      ['Tracking only with a yes', 'Ad measurement loads only after the visitor agrees, honours Global Privacy Control, and never sends names, emails or gift codes.'],
    ],
    numbers: [['132', 'commits since 2 Sep 2026'], ['5,046', 'catalogued background stars'], ['1,404', 'galaxies and nebulae'], ['~4,500', 'lines in the order server']],
  },
  {
    slug: 'ad-factory', floor: 'studio',
    title: 'The Ad Factory',
    short: 'Video ads made by code: web pages recorded frame by frame on a virtual clock, captioned and scored by script.',
    year: '2026', role: 'Solo: recorder, scenes, sound',
    tags: ['Headless Chrome', 'CDP', 'Python', 'PIL', 'ffmpeg', 'Audio synthesis'],
    screen: M('ads/one-for-each-of-them.jpg'), screenVideo: M('ads/one-for-each-of-them.mp4'),
    lede:
      'Every ad for Written in Real Stars is a web page. A recorder drives headless Chrome on a virtual clock and screenshots every frame, Python adds captions and a synthesised score timed to what happens on screen, and ffmpeg puts it together. These are real ads that ran.',
    media: [
      { type: 'video', src: M('ads/made-in-15-seconds.mp4'), poster: M('ads/made-in-15-seconds.jpg'), caption: 'Made in 15 seconds', sound: true, tall: true },
      { type: 'video', src: M('ads/one-for-each-of-them.mp4'), poster: M('ads/one-for-each-of-them.jpg'), caption: 'One for each of them', sound: true, tall: true },
      { type: 'video', src: M('ads/couple-not-a-candle.mp4'), poster: M('ads/couple-not-a-candle.jpg'), caption: 'A Christmas gift that is not another candle', sound: true, tall: true },
    ],
    demos: [{ id: 'clock', title: 'Why the recorder runs on a virtual clock', note: 'Same scene, same slow screenshots. The wall clock recorder misses whatever happens while a screenshot is being taken. The virtual clock recorder cannot.' }],
    built: [
      'A recorder that freezes page time and steps it one frame at a time, so every frame lands exactly where it should no matter how slow the screenshot was.',
      'Scenes as plain HTML: message threads with typing bubbles and link cards, story posts with word by word captions, gift lists styled as scrapbooks.',
      'Real print renders dropped into real room photos with a perspective warp, so a framed print in an ad is the actual product.',
      'Music beds and sound effects synthesised in Python and placed on the frames where things happen.',
    ],
    hard: [
      ['A still page never finishes', 'Chrome skips screenshots of a page that has not changed, so a still scene hung the recorder. A single changing pixel keeps frames coming.'],
      ['Timers stop between scenes', 'Page timers pause while nothing is being recorded, so each scene starts from a fresh navigation instead of picking up where the last left off.'],
    ],
    numbers: [['0', 'dropped frames'], ['6', 'ad formats'], ['4', 'platforms the ads run on']],
  },

  // ---------------------------------------------------------------- arcade
  {
    slug: 'tides-of-qingdao', floor: 'arcade',
    title: 'Tides of Qingdao',
    short: 'Spear fish by day, cook the catch at Old Sea House by night.',
    year: '2026', role: 'Solo: design, code, world building',
    tags: ['Luau', 'Roblox', 'Rojo', 'Selene', 'StyLua', 'Procedural animation'],
    screen: M('tides/thumbnail-1-key-art.jpg'), screenVideo: M('tides/dive.mp4'),
    cabinet: { marquee: '#ffcf3f', side: '#c8202f' },
    lede:
      "A diving and cooking game on Roblox. By day you spear fish across five seas, a sunken village, 23 caves and eight bosses. By night you cook what you caught into Shandong dishes at Old Sea House, the restaurant your grandmother wants back on its feet. Every clip below is the real game.",
    media: [
      { type: 'video', src: M('tides/dive.mp4'), poster: M('tides/dive.jpg'), caption: 'Diving the Cold Current with a sling spear' },
      { type: 'video', src: M('tides/reel.mp4'), poster: M('tides/reel.jpg'), caption: 'Reeling a fish in: keep the line tight' },
      { type: 'video', src: M('tides/caves.mp4'), poster: M('tides/caves.jpg'), caption: 'Hairtail Hollow, one of 23 caves' },
      { type: 'video', src: M('tides/catch.mp4'), poster: M('tides/catch.jpg'), caption: "Hammer's Reach, jellyfish and a catch" },
      { type: 'video', src: M('tides/town.mp4'), poster: M('tides/town.jpg'), caption: 'Back to the harbour' },
      { type: 'video', src: M('tides/kitchen.mp4'), poster: M('tides/kitchen.jpg'), caption: 'Old Sea House, closed until dinner' },
      { type: 'image', src: M('tides/thumbnail-1-key-art.jpg'), caption: 'Store page key art' },
      { type: 'image', src: M('tides/thumbnail-3-cook.jpg'), caption: 'Cook by night' },
      { type: 'image', src: M('tides/thumbnail-4-boss.jpg'), caption: 'The Guardian, a procedural dragon' },
      { type: 'image', src: M('tides/thumbnail-11-moray-queen.jpg'), caption: 'The Moray Queen' },
      { type: 'image', src: M('tides/thumbnail-9-rare-catches.jpg'), caption: 'A Rainbow Mythic Red Lionfish' },
      { type: 'image', src: M('tides/thumbnail-8-caves.jpg'), caption: 'Hidden caves' },
      { type: 'image', src: M('tides/thumbnail-7-story.jpg'), caption: 'Nainai Wei and the story' },
      { type: 'image', src: M('tides/thumbnail-6-town.jpg'), caption: 'Qingdao, the town' },
      { type: 'image', src: M('tides/thumbnail-5-weapons.jpg'), caption: '5 weapons and 42 spear skins' },
    ],
    demos: [
      { id: 'wok', title: 'The wok station, ported from Wok.luau', note: 'The same numbers as the game: an 8 second cook, a heat zone that drifts, four tosses. Then it is graded the way the server grades it, which also throws out any result that could not really happen.' },
      { id: 'rarity', title: 'Every catch roll, ported from Rarity.luau', note: 'The real tier weights, luck powers and mutation odds. Push luck up and watch the rarer tiers open up, the same way boosts work in game.' },
    ],
    built: [
      '58,586 lines of Luau across 153 files, kept in Git and synced into Roblox Studio with Rojo, linted with Selene and formatted with StyLua.',
      "Fish drawn as jointed copies on each player's screen over the server's solid fish: the spine bends, the tail beats faster with speed, fins scull and jaws open.",
      'Bosses rigged in code from generated meshes: a procedural dragon built from a chain of segments, a squid with ten arms, an eel laid along a travelling S curve.',
      'Four cooking minigames (wok, steamer, dumpling bench, braise), each scored on the client and re-graded on the server.',
      'Rarity tiers and mutations rolled on the server for every catch, with the odds shown to players in game.',
      'The whole map rebuilt by scripts that are safe to run again: the harbour, a church built from parts, caves carved out of the seabed, rock formations and eight boss arenas.',
    ],
    hard: [
      ['Walls that flickered', 'Faces sharing a plane flicker as black and white strips. Every neighbouring column, wedge and skin stands a hair proud by kind, so no two faces ever share one.'],
      ['Parts vanishing a million studs down', "A NaN in a part's position sends it a million studs down with no error. Every unit vector that can be zero is guarded, and nothing eases toward a NaN."],
      ['A second tail', 'Fish streaming in one piece at a time showed a late tail over the jointed copy. Fish now stream as one piece and are redrawn if they ever gain a part.'],
      ['Two projects, one machine', "Another game's sync server once overwrote this one's code. Every name here is now namespaced and it syncs on its own port."],
    ],
    numbers: [['174', 'commits since 25 Sep 2026'], ['153', 'Luau files'], ['23', 'caves'], ['8', 'bosses']],
  },
  {
    slug: 'bonk-a-brainrot', floor: 'arcade',
    title: 'Bonk a Brainrot',
    short: 'A party fighter above the goo. The higher your percent, the farther you fly.',
    year: '2026', role: 'Solo',
    tags: ['Luau', 'Roblox', 'Physics', 'Monetisation'],
    screen: M('bonk/thumbnail-1-bonk.jpg'),
    cabinet: { marquee: '#ff5fd0', side: '#7a3df0' },
    lede:
      'Grab a bat and fight on a floating island above the brainrot goo. Every bonk raises your percent, and the higher it gets the farther you fly. The floor crumbles every round, and the last brainrot standing wins.',
    media: [
      { type: 'image', src: M('bonk/thumbnail-1-bonk.jpg'), caption: 'BONK' },
      { type: 'image', src: M('bonk/thumbnail-2-last-one-standing.jpg'), caption: 'The island crumbles away' },
      { type: 'image', src: M('bonk/thumbnail-3-hatch-brainrots.jpg'), caption: 'Sixteen brainrot pets from two eggs' },
      { type: 'image', src: M('bonk/thumbnail-4-knock-into-the-goo.jpg'), caption: 'Knock them into the goo' },
    ],
    shop: [
      { img: M('bonk/game-pass-vip.png'), name: 'VIP', price: '249 Robux', text: '2x coins from everything, a golden bat, a VIP tag.' },
      { img: M('bonk/game-pass-plus-2-pet-slots.png'), name: '+2 Pet Slots', price: '149 Robux', text: 'Equip five brainrots instead of three.' },
      { img: M('bonk/product-pile-of-coins-500.png'), name: 'Pile of Coins', price: '25 Robux', text: '500 coins, enough for five eggs.' },
      { img: M('bonk/product-bag-of-coins-2000.png'), name: 'Bag of Coins', price: 'Developer product', text: '2,000 coins.' },
      { img: M('bonk/product-vault-of-coins-7500.png'), name: 'Vault of Coins', price: 'Developer product', text: '7,500 coins.' },
    ],
    demos: [],
    built: [
      'Knockback that scales with damage taken, so big hits late in a round turn into home runs.',
      'An island that falls apart tile by tile each round.',
      'Seven modes including Low Gravity, MEGA BONK, Saturnita Space and Bombardiro Blitz, plus power ups: espresso speed, a banana super jump and a mega bonk.',
      'Sixteen pets from two eggs, a secret one in the Golden Egg, pets that follow you and multiply your coins, daily rewards and a wins leaderboard.',
      'The store page, thumbnails, game passes and developer products, priced for the audience.',
    ],
    hard: [],
    numbers: [['7', 'modes'], ['16', 'pets'], ['2', 'eggs'], ['12 to 16', 'players a server']],
  },
  {
    slug: 'creature-collector', floor: 'arcade',
    title: 'Creature Collector',
    short: 'Catch creatures by day, hold camp against the spirit by night. The server owns everything.',
    year: '2026', role: 'Solo: design doc, systems, code',
    tags: ['Luau', 'Roblox', 'Server authority', 'Market research', 'Image to 3D'],
    screen: M('cc/icon-cat-a.jpg'),
    cabinet: { marquee: '#9ee6a8', side: '#1f3d6b' },
    lede:
      'A co-op game for squads of one to four. By day you catch creatures with a timing ring; they earn coins at camp. At night one spirit hunts the camp: it shrieks the name of its next target, then runs at the lanterns, a player or a creature. It is still in development, so the pictures below are the concept art the game is being built from.',
    media: [
      { type: 'image', src: M('cc/style-sheet-v1.jpg'), caption: 'The locked style sheet: Mossling, Glowmoth, Starwhisker and the spirit' },
      { type: 'image', src: M('cc/icon-cat-a.jpg'), caption: 'Icon draft: Starwhisker by a lantern, the spirit behind' },
      { type: 'image', src: M('cc/thumb-camp-a.jpg'), caption: 'Camp at night' },
      { type: 'image', src: M('cc/starwhisker-v1.jpg'), caption: 'Starwhisker, drawn for its 3D model' },
      { type: 'image', src: M('cc/spirit-v2-model-sheet.jpg'), caption: 'The spirit, one solid silhouette for image to 3D' },
      { type: 'image', src: M('cc/icon-moss-b.jpg'), caption: 'Mossling with a lantern' },
    ],
    demos: [{ id: 'server', title: 'The catch ring, and the server that grades it', note: "The ring is the game's shared Catch module, ported line for line: the client draws with it and the server grades with it. Catch something, then try the cheats. Every check in the log is one the real server makes, with its real limits." }],
    built: [
      'A server authoritative design: the client only draws the world and sends intents. Captures are distance checked, rolls use server randomness with weighted tables, and every remote is rate limited.',
      'Each creature gets a unique id when it is caught, so trading can point at it later.',
      'Offline earnings worked out from server time only, capped at eight hours.',
      'Services started in a fixed boot order, with debug commands that reach live server state during playtests.',
      'Concept art made with image models from a style sheet I locked first, then the spirit turned into a 3D model from its model sheet.',
      'A design doc built on research into the most played Roblox games, aimed at week two retention and playing with friends.',
    ],
    hard: [
      ['Testing through a live engine', 'Debug commands go through a bindable function in Studio so tests read the real running services instead of fresh copies of them.'],
      ['A spirit that fears light', 'The first camp art had the spirit holding a lantern. It is afraid of light in the design, so those drafts were kept only as drafts.'],
    ],
    numbers: [['114', 'commits'], ['93', 'Luau files'], ['18,189', 'lines'], ['1 to 4', 'players a squad']],
  },

  // ---------------------------------------------------------------- study
  {
    slug: 'boba-and-aloe', floor: 'study', card: 'v3',
    title: 'Boba & Aloe, the Study Cats',
    short: 'Two sleepy cats in the corner of Anki who wake up to explain your card with Claude.',
    year: '2026', role: 'Solo',
    tags: ['Python', 'Anki add-on API', 'Claude API', 'JavaScript', 'SVG'],
    lede:
      'Boba is a small black cat with green eyes. Aloe is fluffy, white and brown, with blue eyes. They sleep in the corner of the reviewer. Wake them and they explain the answer on the card you are looking at, or answer your own questions about it, using Claude, images on the card included.',
    media: [],
    demos: [{ id: 'cats', title: 'The real add-on, in a pretend reviewer', note: "This is the add-on's own cats.js and cats.css. Only Anki's bridge is pretend: in Anki the reply comes live from Claude, here it is one saved answer." }],
    built: [
      "A Python add-on that hooks Anki's reviewer and serves its own JavaScript and CSS into the card through Anki's web exports.",
      'Calls the Claude Messages API from Python with the card text and up to five of its images, each checked against the size the API accepts.',
      'Keeps a conversation per card, so a follow-up question knows what was already said.',
      'Both cats are one hand drawn SVG sharing animation classes, so they fall asleep and wake up together.',
      'A settings window for the key, model, shortcut, corner and extra instructions like "explain like I am a nursing student".',
    ],
    hard: [['Typing inside a card', "Anki's reviewer listens for single key shortcuts, so typing a question would have answered the card. The question box stops its key events from reaching the reviewer."]],
    numbers: [['2', 'cats'], ['376', 'lines of Python'], ['5', 'images per question']],
  },
  {
    slug: 'boba-3d', floor: 'study', card: 'v2',
    title: 'Boba the Study Cat, in 3D',
    short: 'Boba rendered in Blender from a rigged, fur-groomed model, walking onto your cards.',
    year: '2026', role: 'Solo: rig, grooming, render, code',
    tags: ['Blender', 'Cycles', 'Rigging', 'Sprite animation', 'Claude API'],
    lede:
      'Before Aloe moved in, Boba lived alone. In this version he is a sprite sheet rendered in Blender from a 3D model of him: he walks in, looks at you, lies down and falls asleep, and wakes up when you need him.',
    media: [{ type: 'image', src: M('anki/boba_sprite.webp'), caption: 'The sprite sheet: 64 frames rendered in Cycles', contain: true }],
    demos: [{ id: 'boba', title: 'The real sprite and player', note: "The add-on's own boba.js playing the Blender sprite sheet. Wake him, or let him doze back off." }],
    built: [
      'Took a stock cat model, re-proportioned it, rigged it with an anatomical feline skeleton and groomed Boba\'s black coat, eyes and whiskers.',
      'Rendered every move in Cycles into one sprite sheet: a walk cycle filmed on a treadmill, lying down, a sleeping breath, waking, blinks, an ear twitch and a tail flick.',
      'A small sprite player in JavaScript with idle behaviour, so he blinks and twitches while you study.',
    ],
    hard: [['Walking without sliding', 'A walk cycle rendered in place looks like ice skating once it moves. Boba moves forward by exactly one stride per cycle, measured off the render, so his paws stay planted.']],
    numbers: [['64', 'frames'], ['7', 'moves'], ['200 x 140', 'pixels a frame']],
    credit: 'Base model "Realistic cat" by Micael Martins on Sketchfab, used under the Sketchfab Standard licence.',
  },
  {
    slug: 'study-cat-mac', floor: 'study', card: 'v1',
    title: 'Boba, Study Cat for Mac',
    short: 'The first Boba: hold to talk, and hear the answer read back.',
    year: '2026', role: 'Solo',
    tags: ['Python', 'Qt', 'Qt Multimedia', 'Claude API'],
    lede:
      'The first version of Boba sat in a small floating window beside the reviewer. Hold to talk and ask about the card out loud, and have the answer read back to you a page at a time.',
    media: [],
    demos: [],
    built: [
      'Microphone recording through Qt Multimedia at 16 kHz, with clear messages when macOS will not give a microphone.',
      'Answers split into short pages for reading aloud.',
      'A frameless window you can drag anywhere, and an explain button added to the card itself.',
    ],
    hard: [],
    numbers: [['1.3.0', 'version'], ['6', 'Python modules']],
  },
  {
    slug: 'bigger-card-images', floor: 'study', card: 'tool',
    title: 'Bigger Card Images',
    short: 'Make the pictures on your flashcards bigger, on every card or just this one.',
    year: '2026', role: 'Solo',
    tags: ['Python', 'Qt', 'Anki add-on API', 'JavaScript'],
    lede:
      'The images on my flashcards were too small to study from, so I wrote an add-on. It resizes images on every card at once or on one card at a time, remembers each card, and works in the reviewer, the previewer and the card layout screen.',
    media: [],
    demos: [{ id: 'anki', title: 'The shortcuts, on real looking cards', note: 'Click the card, then use the add-on\'s keys: ] and [ for this card, } and { for all cards, \\ to reset this card, Ctrl+Shift+B to switch it all off.' }],
    built: [
      "Hooks into Anki's reviewer, previewer and card layout through its Python API and injects a small script into each card's web view.",
      'Two scales that multiply: one for all cards and one remembered per card, saved with the add-on\'s config.',
      'A Tools menu, a slider dialog, and keyboard shortcuts that never clash with Anki\'s own.',
      'Tested by hand through twelve scripted steps, each one screenshotted.',
    ],
    hard: [['Three screens, one behaviour', 'The reviewer, previewer and card layout screen are built differently and not every Anki version has all three. The add-on finds the ones that exist and treats them the same.']],
    numbers: [['~480', 'lines of Python and JS'], ['12', 'tested scenarios'], ['2.1.45+', 'Anki versions']],
  },
];

projects.push(
  // ---------------------------------------------------------------- lab
  {
    slug: 'earshot', floor: 'lab', icon: 'mic',
    title: 'Earshot',
    short: 'Notes that follow the conversation. Talk, and the right line scrolls into view.',
    year: '2026', role: 'Solo',
    tags: ['Web Speech API', 'Claude API', 'JavaScript', 'Wake Lock'],
    lede:
      'Tap the mic and talk. Earshot listens with the browser\'s speech recognition and keeps your notes scrolled to whatever you are talking about, so the right line is already in front of you. Word matching is instant; with a Claude key, Claude reads what was said, picks the section that actually answers it, and gives you an opening line to say while you find your place.',
    media: [],
    demos: [{ id: 'earshot', title: 'The real app, with sample lecture notes', note: 'This is Earshot itself. I swapped its bundled notes for three short sample lectures. Allow the microphone, press the mic and talk about one of them. Works in Chrome and Edge.' }],
    built: [
      'Continuous speech recognition in the browser, restarted on its own when it stops.',
      'Matching that ignores filler words, five sensitivity levels from very picky to eager, and keywords you can add under any heading to steer it.',
      'Optional Claude routing, for questions where the literal words are not in the notes.',
      'Note sets you can switch on and off, auto scroll that can be turned off, and a wake lock so the screen stays on while it listens.',
      'One HTML file. Notes stay on your device unless you switch Claude routing on.',
    ],
    hard: [['A listener that kept hanging up', "The browser's speech recognition quietly ends after a pause. Earshot starts it again a quarter of a second later for as long as you are listening, so it never just stops following."]],
    numbers: [['1', 'HTML file'], ['0', 'servers'], ['2', 'ways to match']],
  },
  {
    slug: 'screen-translator', floor: 'lab', icon: 'eye',
    title: 'Screen Translator',
    short: 'A Chrome extension that translates everything on the page, text inside images and scans included.',
    year: '2026', role: 'Solo',
    tags: ['Chrome extension', 'Manifest V3', 'Tesseract OCR', 'Claude API'],
    lede:
      'Translates everything on the page, including words inside images and scanned documents, and keeps the translation in place as you scroll.',
    media: [], demos: [],
    built: [
      'A Manifest V3 extension: content script on the page, a service worker in the background, and an offscreen document doing the heavy work.',
      'Tesseract OCR reads text out of images and scans in the offscreen document, so the page itself never stalls.',
      'Translations laid back over the original positions and kept there as you scroll.',
      'A right click menu, and network rules so images from other sites can be read.',
    ],
    hard: [],
    numbers: [['1.3.0', 'version'], ['3', 'extension contexts']],
  },
  {
    slug: 'live-page-translator', floor: 'lab', icon: 'globe',
    title: 'Live Page Translator',
    short: 'Translates a page in place, and keeps translating whatever loads in after.',
    year: '2026', role: 'Solo',
    tags: ['Chrome extension', 'Manifest V3', 'MutationObserver', 'LibreTranslate'],
    lede:
      'A Chrome and Edge extension that translates a page where it stands and keeps going as new text arrives: feeds, chats and single page apps included.',
    media: [], demos: [],
    built: [
      "A content script walks the page's text nodes and replaces them with their translation.",
      'A service worker calls any LibreTranslate compatible endpoint, public or self hosted.',
      'A MutationObserver catches text added after load and translates it too.',
    ],
    hard: [],
    numbers: [['1.0.0', 'version'], ['0', 'page reloads needed']],
  },
  {
    slug: 'doc-preview-to-pdf', floor: 'lab', icon: 'doc',
    title: 'Doc Preview to PDF',
    short: 'Turns a Google Docs or Drive preview into one PDF you can highlight.',
    year: '2026', role: 'Solo',
    tags: ['Chrome extension', 'Manifest V3', 'PDF', 'Canvas'],
    lede:
      'Goes through every page of a Google Docs or Google Drive preview, captures each one and saves them as a single PDF, with an invisible text layer so a PDF reader can search and highlight it.',
    media: [], demos: [],
    built: [
      'Finds the pages in the preview and outlines them first, so you can check it picked the right document.',
      'Scrolls through by itself with a progress panel; Esc cancels and still lets you keep what it captured.',
      'A sharper mode that zooms the tab to 2x while capturing, and a slow mode for pages that render late.',
      'An invisible text layer over every word where the page has real text behind it.',
    ],
    hard: [['Half drawn pages', 'Previews only draw a page once it scrolls into view, so a fast capture can catch it half drawn. The capture scrolls each page in and gives it time, with a slower setting for heavy documents.']],
    numbers: [['1.1.0', 'version'], ['2x', 'capture zoom']],
  },
  {
    slug: 'agent', floor: 'lab', icon: 'term',
    title: 'Agent',
    short: 'A terminal AI agent that plans a goal, works through it, and remembers between sessions.',
    year: '2026', role: 'Solo',
    tags: ['Python', 'Claude API', 'Agents', 'Memory'],
    live: 'https://github.com/LostSaf/Agent', liveLabel: 'Code on GitHub',
    lede:
      'Give it a goal in the terminal. A planner breaks it into steps, a loop works through them with tools for web search, fetching pages, running code and files, and a final call pulls the results together. It remembers facts and session summaries between runs.',
    media: [], demos: [],
    built: [
      'A planner that turns one goal into steps, run one at a time and then synthesised.',
      'Memory that keeps facts and session summaries across runs, with commands to show, forget or clear it.',
      'The session summary is written in a finally block, so it is saved even if a run fails.',
    ],
    hard: [],
    numbers: [['4', 'tools'], ['1', 'goal in, one answer out']],
  },
  {
    slug: 'meme-mirror', floor: 'lab', icon: 'cam',
    title: 'Meme Mirror',
    short: 'Strike a pose, pull a face or make a hand sign at your webcam, and the matching meme appears beside you.',
    year: '2026', role: 'Solo',
    tags: ['Python', 'MediaPipe', 'OpenCV', '3D pose matching', 'Threads'],
    live: 'https://github.com/LostSaf/MemeBot', liveLabel: 'Code on GitHub',
    download: 'media/memebot/MemeBot.zip', downloadLabel: 'Download MemeBot (zip, 24 MB)',
    lede:
      'Webcam in, meme out. Three MediaPipe models run on every frame: your body in 3D, your face and its expressions, and your hands. Each meme says whether it is about the body, the face or the hands, so a smile never spoils a T-pose. Hit one and it appears beside you with its sound. The download has the code, the models and the index; the meme pictures are left out, since they are other people\'s photos, and each match shows a label card instead.',
    media: [],
    demos: [{ id: 'meme', title: 'Meme Mirror, on your camera', note: "MemeBot's matcher, ported line for line from the Python and checked against it on the same inputs, running MediaPipe's own pose, face and hand models in your browser over the app's index of 62 memes. Nothing you do on camera leaves this page. The meme pictures are left out, so a match shows the meme's name and plays its sound." }],
    built: [
      'Pose, face and hand landmarks on every frame: 33 body points in 3D, 478 face points with 52 expression scores, and 21 points per hand reduced to which fingers are out.',
      'Poses compared as 3D bone directions in a frame that turns with your body, so where you stand, how far you are from the camera and how long your arms are stop mattering. A mirrored second pass means you never have to pose left handed.',
      'Where each hand lands, measured from its own shoulder in arm lengths, and how close it is to the eyes and mouth: that is what tells thinker from facepalm from salute.',
      'A match has to be close enough, beat the runner up by a margin, then win a vote across frames, so it never flickers between two memes.',
      'Face calibration: your resting expression is saved as a baseline, which cut false alarms on a resting face from 6.2% to 2.4%.',
      'Capture on its own thread into a single slot that is always overwritten, so every frame it works on is the newest one, not one from 400 ms ago.',
      'An importer that runs a folder of meme images through all three models, and a stress test that throws noise, odd proportions and a camera 30 degrees off at every pose.',
    ],
    hard: [
      ['2D was not enough', 'The first version matched flat landmarks: a limb pointed at the camera shrank to nothing, and every angle needed a correction for the picture\'s shape. Moving to MediaPipe\'s 3D skeleton took stress test misses from 50 in 1200 to 8.'],
      ['Thinker or facepalm', 'Their arms point the same way; only where the hand lands is different. Hand anchors and face contacts moved them from 0.131 apart to 0.330, far enough for the margin rule to tell them apart.'],
    ],
    numbers: [['3', 'models every frame'], ['62', 'memes indexed'], ['98%', 'of frames matched right'], ['9 in 1540', 'stress test misses']],
  },
  {
    slug: 'artificial-persona', floor: 'lab', icon: 'wave',
    title: 'ArtificialPersona',
    short: 'Team project: hear you, translate you, say it in another voice, and move your face to match.',
    year: '2023 to 2024', role: 'Team of seven',
    tags: ['Python', 'Whisper', 'GPT-3.5', 'Bark', 'ElevenLabs', 'Wav2Lip'],
    live: 'https://github.com/david-courtis/ArtificialPersona', liveLabel: 'Code on GitHub',
    lede:
      'A real time pipeline for talking anonymously, or in another language. Whisper transcribes what you say, GPT-3.5 translates each finished sentence, Bark or ElevenLabs speaks it in another voice, and Wav2Lip redraws the mouth on your webcam feed so your face says the new words.',
    builtTitle: 'What the team built',
    media: [],
    demos: [{ id: 'persona', title: 'The pipeline, run in your browser', note: "The phrase timing, the sentence buffer and the translation request are ported from the repo as written. The models need a GPU, so the browser stands in for them and says so: its speech recognition for Whisper, its built in translator for GPT-3.5 (Chrome has one), its voice for Bark. Wav2Lip shows the frame it would be fed. The Source tab is the repo's own code." }],
    built: [
      'Listening in the background in 1.2 second chunks, with noise reduction before Whisper, and a new line after 2.4 seconds of quiet.',
      'A sentence buffer that holds words back until a sentence is finished, so the translation never gets half a thought.',
      'Translation by GPT-3.5 between any two languages, set from the command line.',
      'Two voices: ElevenLabs multilingual v2, and Bark running locally instead.',
      'Audio gathered into two second chunks for the lip sync, with any excess put back on the queue.',
      'Wav2Lip on webcam frames: face detection, a 96 pixel face crop with the lower half masked, and 16 step mel windows of the new voice.',
      'Team: David Courtis, Ovil Miranda, Carter Moore, Zane Prance, Kanika Poonia, Faiz Farook and me.',
    ],
    hard: [],
    numbers: [['7', 'people'], ['6', 'stages'], ['15', 'commits'], ['4', 'models chained']],
  },

  // ---------------------------------------------------------------- study, dental
  {
    slug: 'toothid', floor: 'study', card: 'dental',
    title: 'ToothID',
    short: 'A dental anatomy trainer built from real patients\' teeth: name each one from three angles.',
    year: '2026', role: 'Solo',
    tags: ['3D software renderer', 'STL meshes', 'Python', 'Spaced repetition', 'Dental anatomy'],
    lede:
      'A practical exam trainer for tooth identification. Every question shows one real tooth, scanned from a real patient, from three angles at once, and asks which tooth it is. It started as an atlas with one tooth per position; this version uses real teeth from two different people, so you learn how the same tooth varies between mouths.',
    media: [],
    demos: [{ id: 'toothid', title: 'The real trainer, on 26 real teeth', note: "This is ToothID itself, running on Patient A's 26 teeth. Drag any of the three views to turn the tooth, scroll to zoom, then answer. The library, numbering drills and review are in the tabs. Patient B's 14 teeth download when the full app first runs." }],
    built: [
      'Its own 3D viewer for raw STL scans, binary or text: each tooth is parsed once and cached, then drawn on a plain canvas by a small renderer that sorts the triangles back to front and shades each one. Drag to rotate, scroll to zoom.',
      "Three views of the same tooth at once, at angles set by each question's protocol.",
      '15 three angle viewing protocols per tooth: up to 600 identification sets from 40 real teeth, and 180 side by side comparisons of the same tooth in two people.',
      'Practice modes for the exact tooth, a mixed bank, numbering systems (FDI, Universal, Palmer), morphology, and spaced review keyed to the positions you miss.',
      'Two crown prepared molars left out of the bank, so a crown preparation is never mistaken for natural anatomy.',
      'A Python launcher that downloads both datasets on first run and says exactly what to do if one is blocked.',
      'About ten builds over two days, from a one tooth atlas to real scans from two patients.',
    ],
    hard: [['Blank screens on some computers', 'An early build cleaned each high resolution scan separately in all three WebGL viewers and some machines gave up and showed nothing. The next build cleaned each tooth once and cached it; version 4 went further and draws with its own canvas renderer, so a weak or blocked GPU can never leave a panel blank.']],
    numbers: [['40', 'real teeth'], ['2', 'patients'], ['600', 'identification sets'], ['15', 'angles a tooth']],
    credit: 'Patient A: 3Dentes by Nate Saindon, CC BY-NC 4.0. Patient B: Diaz, Ferro Sanchez and Campo (2024), Mendeley Data, CC BY 4.0.',
  },

  // ---------------------------------------------------------------- arcade, Unity
  {
    slug: 'monsters-in-the-office', floor: 'arcade',
    title: "My Mom Needs Me Home for Dinner but There's Monsters in the Office",
    marquee: 'Monsters in the Office',
    short: 'Survival horror comedy in Unity: escape the office before dinner, and keep your mom updated.',
    year: '2024', role: 'Team of four, game design course',
    tags: ['Unity', 'C#', 'Game design', 'Team'],
    live: 'https://kamisama165.itch.io/my-mom-needs-me-home-for-dinner-but-theres-monsters-in-the-office', liveLabel: 'Play on itch.io',
    cabinet: { marquee: '#7cf0a0', side: '#1b1a22' },
    lede:
      "You are stuck at the office late at night and your mom wants you home for dinner. Find your way through a dim office maze while monsters hunt the light of your dying phone. Collect batteries, use what you find, survive the quick time events, and keep texting your mom so she does not ground you.",
    media: [], demos: [],
    built: [
      'Monsters drawn to the light from your phone, so the flashlight you need is also what gives you away.',
      'A battery that runs down, and batteries to find around the office.',
      'Quick time events, items to use, and staying quiet to stay alive.',
      'A mom meter: forget to text her and you lose.',
      'Made with Aryan Biswas, Kevin Hu and Hayden Chandler.',
    ],
    hard: [],
    numbers: [['4', 'people'], ['66 MB', 'download'], ['1', 'very patient mom']],
  },
  {
    slug: 'pencilbox-puzzles', floor: 'arcade',
    title: 'Pencilbox Puzzles',
    marquee: 'Pencilbox',
    short: 'Three pencil and paper logic games, a brand new board every time, and every one solvable by reasoning.',
    year: '2026', role: 'Solo',
    tags: ['JavaScript', 'Puzzle generation', 'Game design', 'HTML'],
    screen: M('pencilbox/screen.jpg'),
    cabinet: { marquee: '#ffd84a', side: '#2b3a67' },
    lede:
      'Linesweeper, Mines and Picture Cross, generated fresh every time you play. Each board has exactly one answer, and you can reach it by thinking it through, so Mines never makes you guess. Four levels each, from a 5 by 5 picture to a 16 by 16 minefield with 50 mines.',
    media: [
      { type: 'image', src: M('pencilbox/menu.jpg'), caption: 'Three games, each previewed on its card' },
      { type: 'image', src: M('pencilbox/linesweeper.jpg'), caption: 'Linesweeper: one closed loop, and numbers that count how many neighbours it touches' },
      { type: 'image', src: M('pencilbox/picture-cross.jpg'), caption: 'Picture Cross, half solved: clues fade as their line is met' },
    ],
    demos: [{ id: 'pencilbox', title: 'Play it', note: 'The whole game. Pick a puzzle and a level; every board is new.' }],
    built: [
      'Puzzle generators for all three games, each seeded, numbered and checked so a board has one answer.',
      'Linesweeper boards built from a random loop, with clues taken away while the answer stays unique.',
      'Mines with no guessing: your first dig is always safe, and a mine you hit can be taken back.',
      'Picture Cross clues that fade once their row or column is right, and drags that lock to a line so you can paint quickly.',
      'Undo, hints, a timer, sound and confetti, and it works with a mouse, a finger or the keyboard.',
      'One HTML file with no libraries.',
    ],
    hard: [],
    numbers: [['3', 'games'], ['4', 'levels each'], ['1', 'answer a board']],
  },
  {
    slug: 'ultimate-tic-tac-toe', floor: 'arcade',
    title: 'Ultimate Tic Tac Toe',
    marquee: 'Ultimate Tic Tac Toe',
    short: 'Nine boards, one winner. Play a friend on one screen or a computer that thinks ahead.',
    year: '2026', role: 'Solo',
    tags: ['JavaScript', 'Monte Carlo tree search', 'Web Audio', 'Game design'],
    screen: M('uttt/screen.jpg'),
    cabinet: { marquee: '#ff6b6b', side: '#24305e' },
    lede:
      'Tic tac toe on a board made of nine boards. Where you play sends your opponent: take the top right square of a small board and they must answer in the top right board. Win three small boards in a row to win the game. Play a friend on the same screen, or the computer at three levels.',
    media: [
      { type: 'image', src: M('uttt/game.jpg'), caption: 'Mid game: X has been sent to the right hand board' },
    ],
    demos: [{ id: 'uttt', title: 'Play it', note: 'The whole game. Two players on one screen, or against the computer.' }],
    built: [
      'A computer player that runs Monte Carlo tree search in a Web Worker, so it thinks without freezing the page.',
      'Three levels, and a computer that talks trash about what just happened.',
      'Every sound synthesised with Web Audio, and a looping soundtrack written in code.',
      'Undo, a running score, and the first player alternating each game.',
      'One HTML file with no libraries.',
    ],
    hard: [],
    numbers: [['9', 'boards'], ['81', 'squares'], ['3', 'computer levels']],
  },

  // ---------------------------------------------------------------- gifts
  {
    slug: 'girlfriends-day', floor: 'gifts', seal: '#d23b5a',
    title: "A National Girlfriend's Day card",
    short: 'A three page card: a title, our video, and an ending she can play again.',
    year: '2026', role: 'Solo',
    tags: ['Canvas', 'three.js', 'Web Audio', 'HTML'],
    lede:
      "A card for National Girlfriend's Day, made as a web page. It opens on a title page, moves to a page that plays a video of us, and ends on a finale she can replay, with music she can switch off and drawing on canvas throughout. It is hers, so it stays private here.",
    media: [], demos: [],
    built: [
      'Three pages that move from one to the next, each with its own drawn background.',
      'A video page, and music with an on and off switch.',
      'One HTML file she can open anywhere.',
    ],
    hard: [],
    numbers: [['3', 'pages'], ['1', 'person it is for']],
  },
  {
    slug: 'alone', floor: 'gifts', seal: '#3a2b6b',
    title: 'alone',
    short: 'A story you light yourself. His shadow holds what loneliness says, until she walks in.',
    year: '2026', role: 'Solo',
    tags: ['Canvas', 'Shadow casting', 'Interaction', 'HTML'],
    lede:
      'A night, one figure, and a light you hold. Wherever you point it, his shadow falls away from you, and the words living in that shadow (no one is coming, nobody asked, it never stops) only survive where it is still dark. Hold the light behind him and she walks in out of the dark, puts her arms around him, and the night gives way to a field in daylight.',
    media: [],
    demos: [{ id: 'alone', title: 'Hold the light', note: 'The piece itself. Move your cursor, or your finger, to move the light.' }],
    built: [
      'Shadows cast from your light by real geometry: the figures and the flowers are shapes, and their shadows are projected away from wherever your light is.',
      'A walk animated from a real gait cycle: heel strike, toe off, a pelvis that turns with the stride, arms swinging against the legs, a ponytail a beat behind.',
      'Her walk turning into a hug, and the whole scene washing white before the day comes up.',
      'Words drawn inside the shadow and masked by it, so the light really does erase them.',
      'Night giving way to a warm noon haze as the story moves on, with a vignette that dissolves with the dark.',
      'Depth layering, so flowers rooted nearer than the figure grow up over his feet.',
      'A figure drawn to real proportions, 7.6 heads tall, built from one half and mirrored.',
      'Canvas only, one HTML file, no libraries, and it calms down for people who prefer reduced motion.',
    ],
    hard: [],
    numbers: [['5', 'versions'], ['0', 'libraries'], ['1', 'HTML file']],
  },
  {
    slug: 'written-in-real-stars-gift', floor: 'gifts', seal: '#2b44e0', alias: 'written-in-real-stars',
    title: 'Written in Real Stars, the first one',
    short: 'Her name in real stars, before it was a shop. It still has a note to her hidden in the code.',
    year: '2026', role: 'Solo', tags: [], lede: '', media: [], demos: [], built: [], hard: [], numbers: [],
  },
);

export const earlier = [
  { title: 'CandieZ', text: 'Server authoritative trading for a live Roblox game past 10 million plays.' },
];

// Older and smaller things, kept on a shelf in the mailroom.
export const archive = [
  { title: 'LoL Winning Analysis', text: 'What wins League of Legends games, analysed in R.', year: '2023', href: 'https://github.com/LostSaf/LOL---Winning-Analysis' },
];

// Fashion, from the styling portfolio. Every photo of every shoot, in the portfolio's order.
const shots = (slug, n) => Array.from({ length: n }, (_, i) => `${slug}-${i + 1}.jpg`);
export const fashion = {
  url: '', // link to the full styling portfolio once it is online
  credits: ['MUSE Magazine', 'Project Red', 'QFIN', 'QFSF', 'VCFS'],
  productions: [
    { slug: 'perpendicular-dance', title: 'Perpendicular Dance', org: 'Personal', roles: ['Creative Director', 'Stylist', 'Logistics'],
      desc: 'A personal direction on fast burning love: two bodies, fleeting intimacy, traced in laser light and smoke. Concept, casting, set logistics and the full wardrobe sourced and styled by me.',
      photos: shots('perpendicular-dance', 32) },
    { slug: 'china', title: 'China', org: 'MUSE Magazine, Cultural Edition', roles: ['Stylist', 'Creative Assistant'],
      desc: "Styling and creative support for the China chapter of MUSE's Cultural Edition, translating its dress traditions and visual codes into wardrobe and editorial images.",
      photos: shots('china', 19) },
    { slug: 'india', title: 'India', org: 'MUSE Magazine, Cultural Edition', roles: ['Stylist', 'Creative Assistant'],
      desc: "Wardrobe and visual direction drawing on the subcontinent's textile heritage: bandhani, mirror work, sharara and gold laced silks.",
      photos: shots('india', 16) },
    { slug: 'in-exile', title: 'In Exile', org: 'Project Red, photoshoot', roles: ['Creative Director', 'Stylist'],
      desc: 'The Hermit. A directed photoshoot on belonging on your own terms: not fitting in, yet wholly at home in your own style. Concept and full wardrobe by me.',
      photos: shots('in-exile', 10) },
    { slug: 'in-exile-runway', title: 'In Exile Runway', org: 'Project Red, runway', roles: ['Stylist'],
      desc: 'In Exile, taken to the runway. Every look on stage styled by me: backstage, the walk, and the rack before the show.',
      photos: shots('in-exile-runway', 10) },
    { slug: 'iran', title: 'Iran', org: 'MUSE Magazine, Cultural Edition', roles: ['Stylist', 'Creative Assistant'],
      desc: 'Wardrobe and visual direction grounded in Persian heritage, weaving traditional symbols, textiles and craft objects into the editorial.',
      photos: shots('iran', 8) },
    { slug: 'moth-to-a-flame', title: 'Moth to a Flame', org: 'VCFS', roles: ['Model', 'Accessory Stylist'],
      desc: 'The pull of seductive, dangerous beauty in deep red and noir. Modelled the look and led the accessory direction.',
      photos: shots('moth-to-a-flame', 11) },
    { slug: 'luna', title: 'Luna', org: 'QFIN', roles: ['Stylist', 'Creative Assistant'],
      desc: "Conceived around Smashing Pumpkins' Luna: moonlit, violet blue intimacy in bedroom light and rhinestone pinned skin.",
      photos: shots('luna', 7) },
    { slug: 'spooky', title: 'Spooky', org: 'QFSF', roles: ['Stylist', 'Creative Assistant', 'Model Co-Head'],
      desc: 'A witchy, autumnal editorial built on candlelight, masks and forest edge melancholy. Styled the looks and co-led the modelling team.',
      photos: shots('spooky', 7) },
    { slug: 'vampire-rave', title: 'Vampire Rave', org: 'Personal', roles: ['Stylist', 'Model'],
      desc: 'A night of fangs, candlelight and blood red light: leather, pinstripes and chains at a vampire rave.',
      photos: shots('vampire-rave', 7) },
  ],
  more: ['Garden Club, MUSE Magazine', 'Second Skin, QFIN', 'A New Dawn, VCFS', 'Rearview, VCFS'],
  stats: [['14', 'productions'], ['5', 'organisations'], ['100%', 'wardrobe sourced by me']],
  // my own outfits, styled on me. Photos go in media/fashion/outfits (and a small copy in
  // media/fashion/thumbs/outfits); the wardrobe only appears once there is a look in it.
  // { photo: 'outfits/look-1.jpg', caption: 'What it is, in a line' }
  // the mannequin in the atelier wears looks drawn from my own outfit photos (photo is the
  // look it is based on); little Me can wear any of them too
  stand: [
    { id: 'visor', name: 'Visor', photo: 3, top: 'tank', c: '#1d1b24', C: '#111014', L: '#3a3644', i: '#c9ccd6', sleeves: '#1d1b24', p: '#22202a', P: '#121117', shoe: '#1b1a22', hat: 'helmet', chain: true },
    { id: 'leather', name: 'Leather night', photo: 5, top: 'long', c: '#1e1c24', C: '#0f0e13', L: '#5b5868', i: '#2b2833', p: '#ebe6dc', P: '#c8c1b3', shoe: '#1b1a22', eyes: 'shades', chain: true, sheen: true, flowers: true },
    { id: 'redchair', name: 'Red chair', photo: 11, top: 'crop', c: '#f4f1ea', C: '#d6d0c4', L: '#e6e1d6', i: '#24202c', p: '#8f939c', P: '#6b6f78', shoe: '#1b1a22', chain: true },
    { id: 'knit', name: 'Orange knit', photo: 15, top: 'jacket', c: '#e8742a', C: '#b8541a', L: '#ffa060', i: '#c8202f', p: '#3c7f8c', P: '#2a5d68', shoe: '#1b1a22', chain: true },
    { id: 'graffiti', name: 'Graffiti coat', photo: 18, top: 'long', c: '#1d1b22', C: '#0f0e13', L: '#34303e', i: '#f4f1ea', tie: '#1b1a22', p: '#5a2a4a', P: '#3d1a32', shoe: '#1b1a22', eyes: 'shades' },
    { id: 'suede', name: 'Brown suede', photo: 22, top: 'jacket', c: '#6b4430', C: '#4e3020', L: '#8a5a3c', i: '#efe1c8', tie: '#3b2a20', p: '#5a3a28', P: '#3f281b', shoe: '#1b1a22', chain: true },
    { id: 'yellow', name: 'Yellow jacket', photo: 26, top: 'jacket', c: '#f2c21b', C: '#c99a0e', L: '#ffe27a', i: '#efe1c8', tie: '#1b1a22', p: '#22202a', P: '#121117', shoe: '#1b1a22', eyes: 'shades' },
    { id: 'denim', name: 'Denim', photo: 27, top: 'jacket', c: '#3c5a8a', C: '#2a4068', L: '#6f8fbf', i: '#1d1b24', p: '#2a3550', P: '#1b2338', shoe: '#1b1a22', chain: true },
    { id: 'blazer', name: 'White blazer', photo: 29, top: 'jacket', c: '#f4f1ea', C: '#d6d0c4', L: '#ffffff', i: '#f4f1ea', tie: '#1b1a22', p: '#1d1b22', P: '#0f0e13', shoe: '#1b1a22', hat: 'cap', eyes: 'shades' },
    { id: 'captain', name: 'Purple coat', photo: 32, top: 'long', c: '#4a2a5e', C: '#321a42', L: '#6e4a86', i: '#1d1b24', p: '#1d1b22', P: '#0f0e13', shoe: '#1b1a22', hat: 'cap', eyes: 'shades', stripes: true },
  ],
  outfits: {
    title: 'Off duty',
    note: 'What I actually wear, and how I post it: styled by me, on me, edits and all.',
    // newest first; look 20 is no longer shown
    looks: [35, 36, ...Array.from({ length: 34 }, (_, i) => i + 1).filter((n) => n !== 20)].map((n) => ({ photo: `outfits/look-${String(n).padStart(2, '0')}.jpg` })),
  },
};

// Every skill points at where it was used.
export const skills = [
  { group: 'Web', items: [
    ['JavaScript', ['written-in-real-stars', 'ad-factory', 'boba-and-aloe', 'boba-3d', 'bigger-card-images', 'pencilbox-puzzles', 'ultimate-tic-tac-toe']],
    ['WebGL and GLSL', ['written-in-real-stars']],
    ['three.js', ['written-in-real-stars']],
    ['Canvas', ['ad-factory', 'alone']],
    ['HTML and CSS', ['written-in-real-stars', 'boba-and-aloe']],
  ]},
  { group: 'Back end', items: [
    ['Node and Express', ['written-in-real-stars']],
    ['Stripe', ['written-in-real-stars']],
    ['Webhooks and REST APIs', ['written-in-real-stars', 'boba-and-aloe']],
    ['Security', ['written-in-real-stars', 'creature-collector']],
    ['Docker, Render, Fly.io', ['written-in-real-stars']],
  ]},
  { group: 'Games', items: [
    ['Luau', ['tides-of-qingdao', 'creature-collector', 'bonk-a-brainrot']],
    ['Roblox Studio', ['tides-of-qingdao', 'creature-collector', 'bonk-a-brainrot']],
    ['Rojo, Selene, StyLua', ['tides-of-qingdao', 'creature-collector']],
    ['Procedural animation', ['tides-of-qingdao']],
    ['Server authority', ['creature-collector', 'tides-of-qingdao', 'written-in-real-stars']],
    ['Game design', ['tides-of-qingdao', 'creature-collector', 'bonk-a-brainrot', 'pencilbox-puzzles', 'ultimate-tic-tac-toe']],
  ]},
  { group: 'Everything else', items: [
    ['Python', ['bigger-card-images', 'boba-and-aloe', 'study-cat-mac', 'ad-factory', 'toothid', 'agent', 'meme-mirror']],
    ['Qt', ['bigger-card-images', 'study-cat-mac', 'boba-and-aloe']],
    ['Claude API', ['boba-and-aloe', 'boba-3d', 'study-cat-mac']],
    ['Blender', ['boba-3d']],
    ['On device ML', ['written-in-real-stars']],
    ['ffmpeg', ['ad-factory']],
    ['3D meshes', ['toothid', 'boba-3d']],
  ]},
];

export const bySlug = Object.fromEntries(projects.map((p) => [p.slug, p]));
export const floorOf = (slug) => floors.find((f) => f.id === bySlug[slug].floor);
