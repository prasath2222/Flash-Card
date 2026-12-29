const fs = require('fs');
const path = require('path');

const INDEX_PATH = path.resolve(__dirname, '..', 'index.html');
const lines = fs.readFileSync(INDEX_PATH, 'utf8').split('\n');

// Find exact line of split1DeckCards
const split1LineIdx = lines.findIndex((l) => l.startsWith('var split1DeckCards = ['));
if (split1LineIdx === -1) {
  throw new Error('Could not find var split1DeckCards in index.html');
}

const rawLine = lines[split1LineIdx];
const match = rawLine.match(/^var split1DeckCards\s*=\s*(\[[\s\S]*\]);\s*$/);
if (!match) {
  throw new Error('Unexpected format on split1DeckCards line');
}

const oldCards = JSON.parse(match[1]);
if (oldCards.length !== 439) {
  throw new Error(`Expected 439 cards in split1DeckCards, got ${oldCards.length}`);
}

const byWord = new Map();
oldCards.forEach((c) => byWord.set(c.word, c));

// =========================================================================
// 1. LOGICAL LEARNING ORDER (ALL 439 CONCEPTS, 15 COHESIVE CATEGORIES)
//    pronouns → determiners/demonstratives → questions/connectors →
//    prepositions/space → modal/helper verbs → frequency/time →
//    numbers/calendar → essential action verbs
// =========================================================================
const ORDER_GROUPS = [
  ['Category 1: Pronouns — Person & Possessive Families', [
    // 1st person singular
    'I', 'ME', 'MY', 'MINE', 'MYSELF',
    // 2nd person
    'YOU', 'YOUR', 'YOURS', 'YOURSELF', 'YOURSELVES',
    // 3rd person masculine
    'HE', 'HIM', 'HIS', 'HIMSELF',
    // 3rd person feminine (right beside HE so shared Woh / Use / Uska / Su / Suyo are obvious!)
    'SHE', 'HER', 'HERS', 'HERSELF',
    // 3rd person neuter
    'IT', 'ITS', 'ITSELF',
    // 1st person plural
    'WE', 'US', 'OUR', 'OURS', 'OURSELVES',
    // 3rd person plural
    'THEY', 'THEM', 'THEIR', 'THEIRS', 'THEMSELVES',
    // General reflexive concept
    'SELF'
  ]],
  ['Category 2: Determiners, Demonstratives & Indefinites', [
    // Articles
    'A / AN', 'THE',
    // Demonstratives (near sg/pl, far sg/pl)
    'THIS', 'THESE', 'THAT', 'THOSE',
    // Identity & comparison determiners
    'SAME', 'DIFFERENT', 'OTHER', 'ANOTHER', 'SUCH',
    // Indefinite pronoun sets (grouped in matching Person / Thing / Place trios)
    'SOMEONE / SOMEBODY', 'SOMETHING', 'SOMEWHERE',
    'ANYONE / ANYBODY', 'ANYTHING', 'ANYWHERE',
    'EVERYONE / EVERYBODY', 'EVERYTHING', 'EVERYWHERE',
    'NO ONE / NOBODY', 'NOTHING', 'NOWHERE',
    // Quantifiers & scales
    'ALL', 'EVERY / EACH', 'BOTH', 'EITHER', 'NEITHER', 'NONE',
    'SOME', 'ANY', 'ENOUGH', 'MANY', 'MUCH', 'SEVERAL', 'FEW', 'LITTLE',
    'MORE', 'MOST', 'LESS', 'LEAST'
  ]],
  ['Category 3: Question Words & Relatives', [
    'WHO / WHOM', 'WHOSE', 'WHAT', 'WHAT KIND', 'WHICH', 'WHICH ONE',
    'WHERE', 'WHEN', 'WHY', 'HOW',
    'HOW MUCH', 'HOW MANY', 'HOW LONG', 'HOW FAR', 'HOW OFTEN',
    'WHATEVER', 'WHENEVER'
  ]],
  ['Category 4: Connectors, Affirmations & Focus Words', [
    'YES', 'NO / NOT', 'MAYBE / PERHAPS', 'PROBABLY', 'DEFINITELY / CERTAINLY',
    'AND', 'OR', 'BUT', 'SO', 'BECAUSE', 'IF', 'UNLESS', 'WHETHER',
    'ALTHOUGH / THOUGH / EVEN THOUGH', 'HOWEVER', 'WHILE / WHEREAS', 'MEANWHILE',
    'INSTEAD', 'OTHERWISE', 'THEREFORE', 'MOREOVER / BESIDES', 'AS', 'THAN',
    'FOR EXAMPLE', 'IN FACT', 'ACTUALLY', 'TRULY',
    'VERY', 'TOO', 'EXTREMELY', 'REALLY', 'QUITE', 'RATHER',
    'ALMOST / NEARLY', 'ONLY', 'JUST', 'EVEN', 'ALSO / AS WELL', 'ESPECIALLY / PARTICULARLY'
  ]],
  ['Category 5: Spatial, Direction & Time Prepositions', [
    'IN', 'ON', 'AT', 'TO', 'FROM', 'FOR', 'OF', 'WITH', 'WITHOUT', 'BY', 'ABOUT',
    'INTO', 'OUT OF', 'INSIDE', 'OUTSIDE', 'WITHIN',
    'THROUGH', 'ACROSS', 'ALONG', 'AROUND', 'BEYOND', 'TOWARD', 'AGAINST',
    'UP', 'DOWN', 'ABOVE', 'OVER', 'UNDER / BELOW',
    'IN FRONT OF', 'BEHIND', 'BESIDE / NEXT TO', 'BETWEEN', 'AMONG', 'NEAR', 'FAR',
    'HERE', 'THERE', 'AHEAD / FORWARD', 'BACKWARD', 'UPSTAIRS', 'DOWNSTAIRS',
    'BEFORE', 'AFTER', 'DURING', 'SINCE', 'UNTIL', 'AGO',
    'BECAUSE OF', 'INSTEAD OF', 'DESPITE', 'EXCEPT', 'ACCORDING TO'
  ]],
  ['Category 6: Helper & Modal Verbs', [
    'BE', 'HAVE', 'DO',
    'CAN', 'COULD', 'WILL', 'WOULD', 'SHOULD', 'MUST', 'MAY / MIGHT', 'NEED', 'USED TO'
  ]],
  ['Category 7: Frequency & Time Adverbs', [
    'ALWAYS', 'USUALLY / NORMALLY', 'OFTEN', 'SOMETIMES', 'OCCASIONALLY', 'RARELY', 'NEVER', 'EVER',
    'DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY',
    'YESTERDAY', 'TODAY', 'TONIGHT', 'TOMORROW',
    'NOW', 'THEN', 'SOON', 'ALREADY', 'STILL', 'EARLY', 'LATE',
    'IMMEDIATELY', 'SUDDENLY', 'RECENTLY / LATELY', 'FINALLY', 'EVENTUALLY', 'AGAIN'
  ]],
  ['Category 8: Numbers, Time Units & Calendar', [
    'ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN',
    'HUNDRED', 'THOUSAND', 'MILLION / BILLION',
    'FIRST', 'SECOND', 'THIRD', 'HALF', 'QUARTER', 'DOUBLE', 'TOTAL',
    'TIME', 'MOMENT', 'MINUTE', 'HOUR', 'DAY',
    'MORNING', 'NOON / MIDNIGHT', 'AFTERNOON', 'EVENING', 'NIGHT',
    'WEEK / WEEKEND', 'DAYS OF THE WEEK', 'MONTH', 'YEAR', 'DECADE / CENTURY', 'CALENDAR',
    'SEASON', 'SPRING', 'SUMMER', 'AUTUMN', 'WINTER'
  ]],
  ['Category 9: Action Verbs — Movement & Position', [
    'GO', 'COME', 'LEAVE', 'ARRIVE', 'REACH', 'RETURN', 'STAY / REMAIN',
    'ENTER', 'EXIT', 'CROSS', 'FOLLOW', 'LEAD',
    'MOVE', 'WALK', 'RUN', 'JUMP', 'CLIMB', 'SWIM', 'FLY', 'DRIVE', 'RIDE', 'TRAVEL',
    'HURRY', 'FALL', 'SIT', 'STAND', 'TURN', 'STOP', 'WAIT', 'PASS'
  ]],
  ['Category 10: Action Verbs — Giving, Taking & Money', [
    'GIVE', 'TAKE', 'BRING', 'CARRY', 'SEND', 'HOLD', 'KEEP', 'PUT', 'SET',
    'PROVIDE', 'OFFER', 'SHARE', 'BUY', 'SELL', 'PAY', 'SPEND', 'SAVE',
    'ADD', 'INCLUDE', 'CHANGE', 'WIN', 'LOSE', 'SERVE', 'HAPPEN', 'APPEAR'
  ]],
  ['Category 11: Action Verbs — Communication & Social', [
    'SAY', 'TELL', 'SPEAK / TALK', 'ASK', 'ANSWER', 'QUESTION', 'CALL', 'SHOUT', 'EXPLAIN', 'REPEAT',
    'THANK', 'WELCOME', 'INVITE', 'VISIT', 'MEET', 'JOIN', 'CONNECT',
    'PROMISE', 'AGREE', 'DISAGREE', 'ACCEPT', 'REFUSE', 'FORGIVE', 'HELP', 'CARE', 'PROTECT', 'LET / ALLOW'
  ]],
  ['Category 12: Action Verbs — Senses, Expression & Feelings', [
    'SEE', 'LOOK', 'WATCH', 'SHOW', 'HEAR', 'LISTEN', 'TOUCH', 'SMELL', 'TASTE', 'FEEL',
    'LAUGH', 'SMILE', 'CRY', 'SING', 'DANCE', 'PLAY',
    'LIKE', 'LOVE', 'ENJOY', 'PREFER', 'HATE', 'FEAR', 'WORRY', 'TRUST'
  ]],
  ['Category 13: Action Verbs — Mind, Learning & Decisions', [
    'KNOW', 'UNDERSTAND', 'THINK', 'BELIEVE', 'CONSIDER', 'MEAN', 'REMEMBER', 'FORGET',
    'LEARN', 'STUDY', 'TEACH', 'READ', 'WRITE',
    'DECIDE', 'CHOOSE / PICK', 'COMPARE', 'CHECK', 'TEST',
    'PLAN', 'PREPARE', 'ORGANIZE', 'MANAGE', 'CONTROL', 'EXPECT', 'HOPE', 'WISH'
  ]],
  ['Category 14: Action Verbs — Making, Doing & Progress', [
    'MAKE', 'CREATE', 'BUILD', 'FIX', 'BREAK', 'CUT', 'OPEN', 'USE', 'WORK', 'TRY',
    'PRACTICE', 'IMPROVE', 'FIND', 'PUSH', 'PULL', 'THROW', 'CATCH', 'DROP', 'HIT', 'FIGHT',
    'START / BEGIN', 'CONTINUE', 'FINISH / COMPLETE', 'SUCCEED', 'FAIL'
  ]],
  ['Category 15: Action Verbs — Daily Life, Food & Home', [
    'EAT', 'DRINK', 'COOK', 'BAKE', 'BOIL', 'FRY',
    'WEAR', 'WASH', 'CLEAN', 'SWEEP', 'WIPE',
    'SLEEP', 'WAKE UP', 'REST', 'DREAM',
    'LIVE', 'GROW', 'DIE'
  ]]
];

// Validate exact 1-to-1 bijection
const orderedList = [];
const seenOrder = new Set();
for (const [category, words] of ORDER_GROUPS) {
  for (const w of words) {
    if (!byWord.has(w)) throw new Error(`Word not in original deck: ${w}`);
    if (seenOrder.has(w)) throw new Error(`Duplicate word in order list: ${w}`);
    seenOrder.add(w);
    orderedList.push({ word: w, category });
  }
}
if (orderedList.length !== 439) {
  const missing = [...byWord.keys()].filter((w) => !seenOrder.has(w));
  throw new Error(`Order list has ${orderedList.length}, missing: ${missing.join(', ')}`);
}

// Map word -> new 1-based card number
const newNumByWord = new Map();
orderedList.forEach((item, idx) => newNumByWord.set(item.word, idx + 1));

// =========================================================================
// 2. MODERN EVERYDAY TRANSLATIONS, DEVANAGARI & TAMIL BUG FIXES
//    Only touches cards that had typos, mixed-up Tamil, or outdated/textbook wording
// =========================================================================
const PATCHES = {
  // --- Pronouns ---
  'IT': {
    es: 'Eso / esto / lo',
    hi: 'Yeh / woh',
    hiDev: 'यह / वो',
    shortcutEs: '<strong>Eso / esto</strong> (things: "that / this") | <strong>Lo</strong> (object "it", e.g. <em>lo veo</em> = I see it)! Note: Spanish usually drops subject "it" (<em>Es fácil</em> = It is easy).'
  },
  'HER': {
    es: '1. Object: La / le | 2. Possessive: Su / sus',
    hi: '1. Object: Use / usko | 2. Possessive: Uska / uski / uske',
    hiDev: '1. Object: उसे / उसको | 2. Possessive: उसका / उसकी / उसके',
    tamil: 'அவளை / அவளுடைய'
  },
  'HIS': {
    es: 'Su / sus (standalone: suyo / suya / suyos / suyas)',
    hi: 'Uska / uski / uske',
    hiDev: 'उसका / उसकी / उसके',
    tamil: 'அவனுடைய / அவனுடையது'
  },
  'THESE': {
    hiDev: 'ये / इन'
  },
  'OTHER': {
    hiDev: 'दूसरा / दूसरी / दूसरे'
  },
  'SAME': {
    hiDev: 'वही / एक जैसा'
  },
  'SEVERAL': {
    hiDev: 'कई / कई सारे'
  },
  'MANY': {
    hiDev: 'बहुत सारे / कई'
  },
  'SOMEONE / SOMEBODY': {
    tamil: 'யாரோ (யாரோ ஒருவர்)'
  },
  'EVERYONE / EVERYBODY': {
    tamil: 'எல்லோரும் (அனைவரும்)'
  },
  'NO ONE / NOBODY': {
    tamil: 'யாரும் இல்லை'
  },
  'A / AN': {
    tamil: 'ஒரு / ஓர்'
  },
  'THE': {
    hi: 'No direct word (dropped in Hindi)',
    hiDev: '—'
  },
  'THAT': {
    tamil: '1. அது / அந்த (Pointing) / 2. என்று (Connector)'
  },
  'ALSO / AS WELL': {
    tamil: 'கூட / மேலும்'
  },
  'WHILE / WHEREAS': {
    tamil: '1. பொழுது / அதே சமயம் (While) / 2. மாறாக (Whereas)'
  },
  'SO': {
    hiDev: '1. Therefore: तो / इसलिए | 2. Degree: इतना'
  },
  'OTHERWISE': {
    hiDev: 'वरना / नहीं तो'
  },
  'IN FACT': {
    hiDev: 'असल में / सच तो यह है'
  },
  'AT': {
    hiDev: '1. Specific place: पर / में | 2. Specific time: बजे / पर'
  },
  'THROUGH': {
    hiDev: 'के आर-पार / में से'
  },
  'AROUND': {
    hiDev: 'आस-पास / के चारों ओर'
  },
  'BESIDE / NEXT TO': {
    hiDev: 'के बगल में / ठीक पास'
  },
  'EXCEPT': {
    hi: 'Ke alawa / chhod kar',
    hiDev: 'के अलावा / छोड़ कर'
  },
  'THERE': {
    hiDev: 'वहाँ / उधर'
  },
  'BE': {
    hiDev: '1. Permanent identity/nature: होना | 2. Temporary state/location: होना / रहना'
  },
  'HAVE': {
    hiDev: '1. Possession: पास होना | 2. Auxiliary perfect: चुका होना'
  },
  'WILL': {
    hiDev: 'गा / गे / गी'
  },
  'WOULD': {
    hiDev: 'ता / ते / ती'
  },
  'MUST': {
    hiDev: 'ज़रूर ... चाहिए / पड़ना'
  },
  'ZERO': {
    hi: 'Zero / shunya',
    hiDev: 'ज़ीरो / शून्य'
  },
  'HUNDRED': {
    tamil: 'நூறு'
  },
  'FIRST': {
    hiDev: 'पहला / पहली'
  },
  'HALF': {
    hiDev: 'आधा / आधी / आधे'
  },
  'MINUTE': {
    tamil: 'நிமிடம்'
  },
  'MONTH': {
    hiDev: 'महीना'
  },
  'DECADE / CENTURY': {
    hiDev: '1. 10 years: दस साल | 2. 100 years: सदी / सौ साल'
  },
  'SPRING': {
    tamil: '1. வசந்த காலம் (Season) / 2. சுருள் / ஸ்பிரிங் (Coil)'
  },
  'USE': {
    hi: 'Use karna / istemaal karna',
    hiDev: 'यूज़ करना / इस्तेमाल करना'
  },
  'SAY': {
    hiDev: 'कहना / बोलना'
  },
  'MAKE': {
    hiDev: '1. Construct/prepare: बनाना | 2. Compel/force: करवाना / मजबूर करना'
  },
  'THINK': {
    hiDev: '1. Ponder/reflect: सोचना | 2. Opinion/belief: लगना / मानना'
  },
  'LOOK': {
    hiDev: '1. Direct vision: देखना | 2. Appear/seem: दिखना / लगना'
  },
  'TELL': {
    hiDev: 'बताना / सुनाना'
  },
  'CALL': {
    es: '1. Phone: Llamar | 2. Summon/name: Llamar',
    hi: '1. Phone: Phone karna / call karna | 2. Summon/name: Bulana',
    hiDev: '1. Phone: फ़ोन करना / कॉल करना | 2. Summon/name: बुलाना'
  },
  'ASK': {
    hiDev: '1. Inquire: पूछना | 2. Request: माँगना / कहना'
  },
  'FEEL': {
    hiDev: '1. Emotion/sensation: महसूस करना / लगना | 2. Touch: छू कर देखना'
  },
  'LEAVE': {
    hi: '1. Depart/exit: Nikalna / jaana | 2. Leave behind: Chhodna / bhool aana',
    hiDev: '1. Depart/exit: निकलना / जाना | 2. Leave behind: छोड़ना / भूल आना'
  },
  'KEEP': {
    tamil: 'வைத்திருப்பது / தொடர்வது',
    hiDev: '1. Store/retain: रखना | 2. Continue action: जारी रखना / रहना'
  },
  'SPEAK / TALK': {
    tamil: 'பேசுவது'
  },
  'TURN': {
    hi: '1. Rotate/pivot: Ghumna / mudna / ghumana / modna | 2. Change state: Ban jaana / badalna | 3. One\'s turn/order: Baari',
    hiDev: '1. Rotate/pivot: घूमना / मुड़ना / घुमाना / मोड़ना | 2. Change state: बन जाना / बदलना | 3. One\'s turn/order: बारी'
  },
  'HEAR': {
    hiDev: 'सुनना / सुनाई देना'
  },
  'LIKE': {
    hiDev: '1. Enjoy: पसंद करना / अच्छा लगना | 2. Similar to: जैसे / की तरह'
  },
  'LIVE': {
    hiDev: '1. Reside: रहना | 2. Be alive: जीना / ज़िंदा होना'
  },
  'BELIEVE': {
    hiDev: '1. Faith/trust: विश्वास करना / भरोसा करना | 2. Opinion: लगना / मानना'
  },
  'HOLD': {
    hi: '1. Grip/carry: Pakadna / thaamna | 2. Host event: Rakhna / karwana',
    hiDev: '1. Grip/carry: पकड़ना / थामना | 2. Host event: रखना / करवाना'
  },
  'MEET': {
    es: '1. Encounter: Quedar con / encontrarse con / reunirse | 2. First time: Conocer',
    hiDev: '1. Encounter: मिलना / मुलाक़ात करना | 2. First time: पहली बार मिलना / जान-पहचान होना'
  },
  'CONTINUE': {
    hi: 'Jaari rakhna / chalte rehna',
    hiDev: 'जारी रखना / चलते रहना'
  },
  'LOSE': {
    hiDev: '1. Misplace item: खोना / खो देना | 2. Be defeated: हारना'
  },
  'LEAD': {
    hiDev: '1. Guide/command: रास्ता दिखाना / आगे रहना | 2. Heavy metal: सीसा'
  },
  'UNDERSTAND': {
    tamil: 'புரிந்து கொள்வது'
  },
  'WATCH': {
    hiDev: '1. Look attentively: देखना / नज़र रखना | 2. Wristwatch: घड़ी',
    tamil: '1. கவனித்துப் பார் (Observe) / 2. கைக்கடிகாரம் (Wristwatch)'
  },
  'STOP': {
    hi: '1. Halt motion: Rukna / rokna | 2. Quit an action: Band karna / chhodna',
    hiDev: '1. Halt motion: रुकना / रोकना | 2. Quit an action: बंद करना / छोड़ना'
  },
  'CREATE': {
    hiDev: 'बनाना / पैदा करना'
  },
  'READ': {
    hiDev: 'पढ़ना'
  },
  'OPEN': {
    hiDev: '1. Verb: खोलना | 2. Adjective: खुला / खुली / खुले'
  },
  'OFFER': {
    hi: '1. Verb - propose/give: Offer karna / dena | 2. Noun - deal/discount: Offer / chhoot',
    hiDev: '1. Verb - propose/give: ऑफर करना / देना | 2. Noun - deal/discount: ऑफर / छूट'
  },
  'APPEAR': {
    hiDev: '1. Become visible: सामने आना / दिखना | 2. Seem: लगना / दिखना'
  },
  'DIE': {
    hiDev: 'मरना / गुज़र जाना'
  },
  'EXPECT': {
    hi: 'Umeed karna / lagna',
    hiDev: 'उम्मीद करना / लगना'
  },
  'BUILD': {
    hiDev: 'बनाना',
    tamil: 'கட்டுவது (உருவாக்குவது)'
  },
  'CUT': {
    hiDev: '1. Slice/sever: काटना | 2. Wound: घाव / चोट'
  },
  'STAY / REMAIN': {
    hiDev: 'रुकना / ठहरना / रहना / बने रहना'
  },
  'CHOOSE / PICK': {
    hiDev: '1. Select: चुनना | 2. Harvest/pluck: तोड़ना / उठाना'
  },
  'PASS': {
    hiDev: '1. Exam: सफल होना / पास होना | 2. Hand over: आगे बढ़ाना / देना | 3. Move past: आगे निकलना / गुज़रना'
  },
  'BREAK': {
    hi: '1. Damage/fracture: Tootna / todna | 2. Pause/intermission: Break / aaram',
    hiDev: '1. Damage/fracture: टूटना / तोड़ना | 2. Pause/intermission: ब्रेक / आराम'
  },
  'CARRY': {
    hiDev: 'उठाना / ले जाना',
    tamil: 'சுமப்பது (எடுத்துச் செல்வது)'
  },
  'DROP': {
    hi: '1. Let fall: Girana / chhodna | 2. Liquid bead: Boond',
    hiDev: '1. Let fall: गिराना / छोड़ना | 2. Liquid bead: बूँद'
  },
  'HIT': {
    hiDev: '1. Strike: मारना / ठोकना | 2. Success: सफलता / कामयाबी'
  },
  'CONNECT': {
    hiDev: 'जोड़ना / मिलाना'
  },
  'DRIVE': {
    hiDev: 'गाड़ी चलाना'
  },
  'RIDE': {
    hiDev: '1. Cycle/horseback: चलाना / सवारी करना | 2. Passenger trip: सवारी'
  },
  'FLY': {
    hi: '1. Move in air: Udna / udaana | 2. Insect: Makkhi',
    hiDev: '1. Move in air: उड़ना / उड़ाना | 2. Insect: मक्खी'
  },
  'LISTEN': {
    hiDev: 'सुनना / ध्यान से सुनना'
  },
  'SMELL': {
    hiDev: '1. Detect scent: सूँघना | 2. Emit scent: महकना / बदबू आना | 3. Noun - scent: खुशबू / बदबू'
  },
  'COOK': {
    hiDev: '1. Verb: पकाना / खाना बनाना | 2. Person: रसोइया / बावर्ची'
  },
  'BAKE': {
    hiDev: 'सेकना / ओवन में पकाना'
  },
  'BOIL': {
    hi: 'Ubalna / ubaalna',
    hiDev: 'उबलना / उबालना'
  },
  'FRY': {
    hiDev: 'तलना'
  },
  'WASH': {
    hiDev: 'धोना / साफ़ करना'
  },
  'WAKE UP': {
    hiDev: 'जागना / उठना / नींद खुलना'
  },
  'REST': {
    hiDev: '1. Relaxation: आराम करना / आराम | 2. Remainder: बाकी / बचा हुआ'
  },
  'TEACH': {
    hiDev: 'पढ़ाना / सिखाना'
  },
  'STUDY': {
    hiDev: '1. Academic learning: पढ़ाई करना / पढ़ना | 2. Noun - research/room: पढ़ाई / कमरा'
  },
  'ANSWER': {
    hiDev: '1. Reply to query: जवाब देना | 2. Phone/door: फ़ोन उठाना / दरवाज़ा खोलना'
  },
  'QUESTION': {
    hiDev: '1. Inquiry: सवाल | 2. Doubt/challenge: सवाल उठाना / शक करना'
  },
  'CHECK': {
    hi: '1. Inspect/verify: Check karna / dekhna | 2. Restaurant bill: Bill / hisaab',
    hiDev: '1. Inspect/verify: चेक करना / देखना | 2. Restaurant bill: बिल / हिसाब'
  },
  'TEST': {
    hi: '1. Exam: Test / exam / pariksha | 2. Trial/experiment: Aazmana / parakhna',
    hiDev: '1. Exam: टेस्ट / एग्ज़ाम / परीक्षा | 2. Trial/experiment: आज़माना / परखना'
  },
  'PLAN': {
    hiDev: '1. Strategy: प्लान / योजना | 2. Prepare ahead: प्लान बनाना / तैयारी करना'
  },
  'ORGANIZE': {
    hi: 'Organize karna / theek se lagana',
    hiDev: 'ऑर्गनाइज़ करना / ठीक से लगाना'
  },
  'MANAGE': {
    hi: '1. Supervise/direct: Sambhalna / manage karna | 2. Cope successfully: Jugaad lagana / kar paana',
    hiDev: '1. Supervise/direct: संभालना / मैनेज करना | 2. Cope successfully: जुगाड़ लगाना / कर पाना'
  },
  'CONTROL': {
    hi: '1. Regulate/dominate: Control karna / kaabu mein rakhna | 2. Device/remote: Remote / control',
    hiDev: '1. Regulate/dominate: कंट्रोल करना / क़ाबू में रखना | 2. Device/remote: रिमोट / कंट्रोल'
  },
  'REFUSE': {
    hiDev: 'मना करना / इनकार करना'
  },
  'CARE': {
    hiDev: '1. Matter/concern: परवाह करना / फ़र्क पड़ना | 2. Look after: ख़्याल रखना / देखभाल करना'
  },
  'THANK': {
    hiDev: 'शुक्रिया कहना / धन्यवाद देना'
  },
  'INVITE': {
    hi: 'Bulana / invite karna',
    hiDev: 'बुलाना / इनवाइट करना'
  },
  'VISIT': {
    hiDev: '1. Verb: मिलने जाना / घूमने जाना | 2. Noun: मुलाक़ात'
  },
  'FAIL': {
    hiDev: '1. Not succeed/flunk: फ़ेल होना | 2. Malfunction: ख़राब होना / काम न करना'
  },
  'IMPROVE': {
    hiDev: 'सुधारना / बेहतर बनाना'
  },
  'PRACTICE': {
    hi: '1. Verb - train/rehearse: Practice karna / abhyaas karna | 2. Noun - custom/routine: Aadat / riwaaj',
    hiDev: '1. Verb - train/rehearse: प्रैक्टिस करना / अभ्यास करना | 2. Noun - custom/routine: आदत / रिवाज'
  },
  'REPEAT': {
    hiDev: 'दोहराना / फिर से कहना'
  },
  'DECIDE': {
    hi: 'Decide karna / faisla karna / tay karna',
    hiDev: 'डिसाइड करना / फ़ैसला करना / तय करना'
  },
  'AGREE': {
    hi: 'Agree karna / sehmat hona / maan jaana',
    hiDev: 'एग्री करना / सहमत होना / मान जाना'
  },
  'DISAGREE': {
    hi: 'Disagree karna / sehmat na hona / na maanna',
    hiDev: 'डिसएग्री करना / सहमत न होना / न मानना'
  },
  'SUCCEED': {
    hi: '1. Achieve victory: Kamyaab hona / safal hona | 2. Take over role: Jagah lena / pad sambhalna',
    hiDev: '1. Achieve victory: कामयाब होना / सफल होना | 2. Take over role: जगह लेना / पद संभालना'
  },
  'WAIT': {
    es: 'Esperar',
    hi: 'Wait karna / intezaar karna / rukna',
    hiDev: 'वेट करना / इंतज़ार करना / रुकना'
  },
  'HOPE': {
    hi: '1. Verb: Umeed karna / umeed rakhna | 2. Noun: Umeed',
    hiDev: '1. Verb: उम्मीद करना / उम्मीद रखना | 2. Noun: उम्मीद'
  },
  'TRY': {
    hi: '1. Attempt: Try karna / koshish karna | 2. Sample/test: Try karna / aazmana',
    hiDev: '1. Attempt: ट्राई करना / कोशिश करना | 2. Sample/test: ट्राई करना / आज़माना'
  }
};

// Also clean up common Devanagari typo patterns inside any shortcutHi string
function fixShortcutHiTypos(s) {
  if (!s) return s;
  return s
    .replace(/बानाना/g, 'बनाना')
    .replace(/छोरना/g, 'छोड़ना')
    .replace(/छोर कर/g, 'छोड़ कर')
    .replace(/पकङा/g, 'पकाना')
    .replace(/लग्न/g, 'लगना')
    .replace(/हार्न/g, 'हारना')
    .replace(/साड़ी/g, 'सदी')
    .replace(/उधार(?=\s|$|<)/g, 'उधर')
    .replace(/बागल/g, 'बगल')
    .replace(/दुसरे/g, 'दूसरे')
    .replace(/तोह/g, 'तो')
    .replace(/वार्ना/g, 'वरना')
    .replace(/केहना/g, 'कहना')
    .replace(/रेहना/g, 'रहना')
    .replace(/मेहसूस/g, 'महसूस')
    .replace(/पडना/g, 'पड़ना')
    .replace(/पढना/g, 'पढ़ना')
    .replace(/पढाई/g, 'पढ़ाई')
    .replace(/पेहली/g, 'पहली')
    .replace(/घडी/g, 'घड़ी')
    .replace(/फ़ैल/g, 'फ़ेल')
    .replace(/फ़ैल/g, 'फ़ेल')
    .replace(/\(intransitive\)\s*vs\s*\w+\s*\(transitive\)/gi, '')
    .replace(/\(transitive\)\s*\/\s*.*?\(intransitive\)/gi, '')
    .replace(/\(intransitive\)/gi, '')
    .replace(/\(transitive\)/gi, '');
}

// =========================================================================
// 3. BUILD NEW RE-INDEXED 439 CARDS
// =========================================================================
const newCards = orderedList.map((item, idx) => {
  const newNum = idx + 1;
  const orig = byWord.get(item.word);
  const patch = PATCHES[item.word] || {};

  const card = {
    ...orig,
    id: `t1_${newNum}`,
    originalNum: newNum,
    num: newNum,
    displayNum: newNum,
    category: item.category,
    trans: {
      es: patch.es !== undefined ? patch.es : orig.trans.es,
      hi: patch.hi !== undefined ? patch.hi : orig.trans.hi
    },
    tamil: patch.tamil !== undefined ? patch.tamil : orig.tamil,
    hiDevanagari: patch.hiDev !== undefined ? patch.hiDev : (orig.hiDevanagari || ''),
    shortcutEs: patch.shortcutEs !== undefined ? patch.shortcutEs : (orig.shortcutEs || ''),
    shortcutHi: patch.shortcutHi !== undefined ? patch.shortcutHi : fixShortcutHiTypos(orig.shortcutHi || '')
  };

  if (!card.gifUrl && card.imageUrl) card.gifUrl = card.imageUrl;
  return card;
});

// =========================================================================
// 4. EXPLICIT SHARED-FORM CONNECTION NOTES FOR SHORTCUT MEMORIES
//    Every pronoun/possessive family + every genuine shared Spanish/Hindi form
// =========================================================================
const CUSTOM_SHARED_ES = {
  'I': null,
  'ME': null,
  'MY': '<strong>Shared family:</strong> Unstressed <strong>mi / mis</strong> goes before a noun (compare stressed <strong>MINE</strong> = <em>mío/a</em> right next to it).',
  'MINE': '<strong>Shared family:</strong> Stressed <strong>mío / mía / míos / mías</strong> stands alone without a noun (paired with <strong>MY</strong> = <em>mi/mis</em>).',
  'YOU': '<strong>Formal tie:</strong> Formal <strong>usted</strong> uses the same 3rd-person verb & possessive forms (<strong>su / sus</strong>, <strong>suyo/a</strong>) as HE/SHE/THEY.',
  'YOUR': '<strong>Shared form:</strong> Polite <strong>su / sus</strong> is the EXACT same word used for <strong>HIS</strong>, <strong>HER</strong>, <strong>ITS</strong>, and <strong>THEIR</strong> — context tells who owns it! Casual uses <em>tu / tus</em>.',
  'YOURS': '<strong>Shared form:</strong> Polite <strong>suyo / suya / suyos / suyas</strong> is the EXACT same word used for <strong>HIS</strong> (standalone), <strong>HERS</strong>, and <strong>THEIRS</strong> — context tells who owns it! Casual uses <em>tuyo/a</em>.',
  'HIM': '<strong>Shared form:</strong> Indirect object <strong>le</strong> ("to/for him") is the EXACT same word as <strong>HER</strong> ("to/for her") — context tells gender!',
  'HIS': '<strong>Shared form:</strong> Spanish uses the EXACT same <strong>su / sus</strong> for <strong>HIS</strong>, <strong>HER</strong>, <strong>ITS</strong>, <strong>THEIR</strong>, and formal <strong>YOUR</strong> (and <strong>suyo/a</strong> for standalone HIS, HERS, THEIRS, formal YOURS). Context tells the owner!',
  'HER': '<strong>Shared form:</strong> Possessive <strong>su / sus</strong> is the EXACT same word used for <strong>HIS</strong>, <strong>ITS</strong>, <strong>THEIR</strong>, and formal <strong>YOUR</strong>! And indirect object <strong>le</strong> matches <strong>HIM</strong> — context decides!',
  'HERS': '<strong>Shared form:</strong> <strong>suyo / suya / suyos / suyas</strong> is the EXACT same word used for <strong>HIS</strong> (standalone), <strong>THEIRS</strong>, and formal <strong>YOURS</strong> — context tells who owns it, and the ending matches the item owned!',
  'IT': '<strong>Shared form:</strong> <strong>eso</strong> is shared with <strong>THAT</strong> and <strong>esto</strong> is shared with <strong>THIS</strong>.',
  'ITS': '<strong>Shared form:</strong> <strong>su / sus</strong> is the EXACT same word used for <strong>HIS</strong>, <strong>HER</strong>, <strong>THEIR</strong>, and formal <strong>YOUR</strong> — context tells the owner!',
  'THEM': '<strong>Shared form:</strong> <strong>los / las</strong> also mean <strong>THE</strong> (plural) — before a verb they mean "them", before a noun they mean "the"!',
  'THEIR': '<strong>Shared form:</strong> <strong>su / sus</strong> is the EXACT same word used for <strong>HIS</strong>, <strong>HER</strong>, <strong>ITS</strong>, and formal <strong>YOUR</strong> — context tells the owner!',
  'THEIRS': '<strong>Shared form:</strong> <strong>el suyo / la suya / los suyos / las suyas</strong> matches formal <strong>YOURS</strong> and <strong>HERS / HIS</strong> (standalone) — context tells who owns it!',
  'A / AN': '<strong>Shared form:</strong> <strong>un / una</strong> is the exact same word as the number <strong>ONE</strong> (<em>uno/una</em>).',
  'THIS': '<strong>Shared form:</strong> Neuter <strong>esto</strong> is also used for <strong>IT</strong> (when pointing at something close).',
  'THAT': '<strong>Shared form:</strong> Neuter <strong>eso</strong> is also used for <strong>IT</strong> (when pointing at something farther).',
  'OTHER': '<strong>Shared form:</strong> <strong>otro / otra</strong> is the exact same word used for <strong>ANOTHER</strong> (never say <em>un otro</em> in Spanish!).',
  'ANOTHER': '<strong>Shared form:</strong> <strong>otro / otra</strong> is the exact same word used for <strong>OTHER</strong> (Spanish drops "un" before <em>otro</em>).',
  'ALL': '<strong>Shared form:</strong> <strong>todo</strong> also means <strong>EVERYTHING</strong>, and <strong>todos</strong> also means <strong>EVERYONE</strong>!',
  'EVERYONE / EVERYBODY': '<strong>Shared form:</strong> <strong>todos</strong> is also the plural of <strong>ALL</strong>!',
  'EVERYTHING': '<strong>Shared form:</strong> <strong>todo</strong> is also singular <strong>ALL</strong>!',
  'TOMORROW': '<strong>Shared form:</strong> <strong>mañana</strong> means BOTH <strong>TOMORROW</strong> and <strong>MORNING</strong> (<em>por la mañana</em> = in the morning)!',
  'MORNING': '<strong>Shared form:</strong> <strong>mañana</strong> means BOTH <strong>MORNING</strong> and <strong>TOMORROW</strong> — context tells which!',
  'AFTERNOON': '<strong>Shared form:</strong> <strong>tarde</strong> means <strong>AFTERNOON</strong>, <strong>EVENING</strong> (early), and the adverb <strong>LATE</strong>!',
  'EVENING': '<strong>Shared form:</strong> <strong>tarde</strong> overlaps with <strong>AFTERNOON / LATE</strong>, and <strong>noche</strong> overlaps with <strong>NIGHT</strong>!',
  'DO': '<strong>Shared form:</strong> Spanish uses the EXACT same verb <strong>hacer</strong> for both <strong>DO</strong> and <strong>MAKE</strong>!',
  'MAKE': '<strong>Shared form:</strong> Spanish uses the EXACT same verb <strong>hacer</strong> for both <strong>MAKE</strong> and <strong>DO</strong>!',
  'SAY': '<strong>Shared form:</strong> <strong>decir</strong> is used for both <strong>SAY</strong> and <strong>TELL</strong>!',
  'TELL': '<strong>Shared form:</strong> <strong>decir</strong> is used for both <strong>TELL</strong> and <strong>SAY</strong>!',
  'SHOW': '<strong>Shared form:</strong> <strong>enseñar</strong> means both <strong>SHOW</strong> and <strong>TEACH</strong>!',
  'TEACH': '<strong>Shared form:</strong> <strong>enseñar</strong> means both <strong>TEACH</strong> and <strong>SHOW</strong>!',
  'WAIT': '<strong>Shared form:</strong> <strong>esperar</strong> means ALL THREE: <strong>WAIT</strong>, <strong>HOPE</strong>, and <strong>EXPECT</strong> — context decides!',
  'HOPE': '<strong>Shared form:</strong> <strong>esperar</strong> means ALL THREE: <strong>HOPE</strong>, <strong>WAIT</strong>, and <strong>EXPECT</strong>!',
  'EXPECT': '<strong>Shared form:</strong> <strong>esperar</strong> means ALL THREE: <strong>EXPECT</strong>, <strong>WAIT</strong>, and <strong>HOPE</strong>!',
  'KNOW': '<strong>Shared form:</strong> <strong>conocer</strong> (knowing a person/place) is also used for <strong>MEET</strong> (meeting for the first time)!',
  'MEET': '<strong>Shared form:</strong> <strong>conocer</strong> also means <strong>KNOW</strong> (a person or place)!',
  'IF': '<strong>Accent alert:</strong> <strong>si</strong> (no accent) means <strong>IF</strong> and <strong>WHETHER</strong> — whereas <strong>sí</strong> (with accent) means <strong>YES</strong>!',
  'WHETHER': '<strong>Shared form:</strong> <strong>si</strong> is the exact same word as <strong>IF</strong> (contrast <strong>sí</strong> = YES)!',
  'AS': '<strong>Shared form:</strong> <strong>como</strong> (no accent) means both <strong>AS</strong> and <strong>LIKE</strong> — whereas <strong>cómo</strong> (with accent) means <strong>HOW</strong>!',
  'LIKE': '<strong>Shared form:</strong> <strong>como</strong> (no accent) means both <strong>LIKE</strong> and <strong>AS</strong> (contrast <strong>cómo</strong> = HOW)!',
  'IN': '<strong>Shared form:</strong> <strong>en</strong> covers ALL THREE: <strong>IN</strong>, <strong>ON</strong>, and <strong>AT</strong>!',
  'ON': '<strong>Shared form:</strong> <strong>en</strong> covers ALL THREE: <strong>ON</strong>, <strong>IN</strong>, and <strong>AT</strong>!',
  'AT': '<strong>Shared form:</strong> <strong>en</strong> covers ALL THREE: <strong>AT</strong>, <strong>IN</strong>, and <strong>ON</strong>!'
};

const CUSTOM_SHARED_HI = {
  'I': null,
  'ME': null,
  'MY': '<strong>Shared form:</strong> Hindi uses the EXACT same <strong>mera / meri / mere</strong> for BOTH <strong>MY</strong> and <strong>MINE</strong> — the ending matches the owned noun (masc. <em>-a</em>, fem. <em>-i</em>, plural <em>-e</em>)!',
  'MINE': '<strong>Shared form:</strong> Hindi uses the EXACT same <strong>mera / meri / mere</strong> for BOTH <strong>MINE</strong> and <strong>MY</strong>!',
  'YOUR': '<strong>Shared form:</strong> Hindi uses the EXACT same <strong>tumhara / tumhari / tumhare</strong> (casual) and <strong>aapka / aapki / aapke</strong> (polite) for BOTH <strong>YOUR</strong> and <strong>YOURS</strong>!',
  'YOURS': '<strong>Shared form:</strong> Hindi uses the EXACT same <strong>tumhara/i/e</strong> (casual) and <strong>aapka/i/e</strong> (polite) for BOTH <strong>YOURS</strong> and <strong>YOUR</strong>!',
  'HE': '<strong>Shared form:</strong> Hindi uses the EXACT same <strong>woh</strong> for <strong>HE</strong>, <strong>SHE</strong>, <strong>IT</strong>, <strong>THAT</strong>, <strong>THEY</strong>, and <strong>THOSE</strong> — the verb ending & context tell who you mean!',
  'SHE': '<strong>Shared form:</strong> Hindi uses the EXACT same <strong>woh</strong> for <strong>SHE</strong>, <strong>HE</strong>, <strong>IT</strong>, <strong>THAT</strong>, <strong>THEY</strong>, and <strong>THOSE</strong> — the verb ending & context tell gender and number!',
  'HIM': '<strong>Shared form:</strong> Hindi uses the EXACT same <strong>use / usko</strong> for BOTH <strong>HIM</strong> and <strong>HER</strong> (object) — context tells gender!',
  'HIS': '<strong>Shared form:</strong> Hindi uses the EXACT same <strong>uska / uski / uske</strong> for <strong>HIS</strong>, <strong>HER</strong> (possessive), and <strong>HERS</strong> — <em>-ka/-ki/-ke</em> matches the OWNED thing, NOT the owner!',
  'HER': '<strong>Shared form:</strong> Object <strong>use / usko</strong> matches <strong>HIM</strong>, AND possessive <strong>uska / uski / uske</strong> matches <strong>HIS</strong> and <strong>HERS</strong> — <em>-ka/-ki/-ke</em> agrees with the owned noun, NOT the owner!',
  'HERS': '<strong>Shared form:</strong> Hindi uses the EXACT same <strong>uska / uski / uske</strong> for <strong>HERS</strong>, <strong>HER</strong> (possessive), and <strong>HIS</strong> — context tells whether it belongs to him or her!',
  'HIMSELF': '<strong>Shared form:</strong> Hindi uses the EXACT same <strong>woh khud</strong> for BOTH <strong>HIMSELF</strong> and <strong>HERSELF</strong> — verb gender tells who!',
  'HERSELF': '<strong>Shared form:</strong> Hindi uses the EXACT same <strong>woh khud</strong> for BOTH <strong>HERSELF</strong> and <strong>HIMSELF</strong> — verb gender tells who!',
  'IT': '<strong>Shared form:</strong> <strong>yeh</strong> is shared with <strong>THIS / THESE</strong> (near), and <strong>woh</strong> is shared with <strong>THAT / THOSE / HE / SHE / THEY</strong> (far)!',
  'THIS': '<strong>Shared form:</strong> <strong>yeh</strong> is shared with <strong>IT</strong> and <strong>THESE</strong> (context & verb tell singular vs plural)!',
  'THESE': '<strong>Shared form:</strong> <strong>yeh</strong> is shared with <strong>THIS</strong> and <strong>IT</strong> (plural verb shows "these")!',
  'THAT': '<strong>Shared form:</strong> <strong>woh</strong> is shared with <strong>HE</strong>, <strong>SHE</strong>, <strong>IT</strong>, <strong>THEY</strong>, and <strong>THOSE</strong>!',
  'THOSE': '<strong>Shared form:</strong> <strong>woh</strong> is shared with <strong>THAT</strong>, <strong>THEY</strong>, <strong>HE</strong>, <strong>SHE</strong>, and <strong>IT</strong> (plural verb shows "those")!',
  'OUR': '<strong>Shared form:</strong> Hindi uses the EXACT same <strong>hamara / hamari / hamare</strong> for BOTH <strong>OUR</strong> and <strong>OURS</strong>!',
  'OURS': '<strong>Shared form:</strong> Hindi uses the EXACT same <strong>hamara / hamari / hamare</strong> for BOTH <strong>OURS</strong> and <strong>OUR</strong>!',
  'THEY': '<strong>Shared form:</strong> <strong>woh</strong> is shared with <strong>HE</strong>, <strong>SHE</strong>, <strong>IT</strong>, <strong>THAT</strong>, and <strong>THOSE</strong> — say <strong>woh log</strong> whenever you want to be unmistakably plural!',
  'THEIR': '<strong>Shared form:</strong> Hindi uses the EXACT same <strong>unka / unki / unke</strong> for BOTH <strong>THEIR</strong> and <strong>THEIRS</strong>!',
  'THEIRS': '<strong>Shared form:</strong> Hindi uses the EXACT same <strong>unka / unki / unke</strong> for BOTH <strong>THEIRS</strong> and <strong>THEIR</strong>!',
  'A / AN': '<strong>Shared form:</strong> <strong>ek</strong> is the EXACT same word as the number <strong>ONE</strong>!',
  'ONE': '<strong>Shared form:</strong> <strong>ek</strong> is the EXACT same word as the article <strong>A / AN</strong>!',
  'YESTERDAY': '<strong>Shared form:</strong> Hindi uses the EXACT same word <strong>kal</strong> for BOTH <strong>YESTERDAY</strong> and <strong>TOMORROW</strong> — past vs future verb tense tells which!',
  'TOMORROW': '<strong>Shared form:</strong> Hindi uses the EXACT same word <strong>kal</strong> for BOTH <strong>TOMORROW</strong> and <strong>YESTERDAY</strong> — future vs past verb tense tells which!',
  'SEE': '<strong>Shared form:</strong> <strong>dekhna</strong> is used for <strong>SEE</strong>, <strong>LOOK</strong>, <strong>WATCH</strong>, and <strong>CHECK</strong>!',
  'LOOK': '<strong>Shared form:</strong> <strong>dekhna</strong> is shared with <strong>SEE</strong>, <strong>WATCH</strong>, and <strong>CHECK</strong>; <strong>lagna</strong> is shared with <strong>APPEAR / FEEL / THINK</strong>!',
  'WATCH': '<strong>Shared form:</strong> <strong>dekhna</strong> is shared with <strong>SEE</strong>, <strong>LOOK</strong>, and <strong>CHECK</strong>!',
  'HEAR': '<strong>Shared form:</strong> Hindi uses <strong>sunna</strong> for BOTH <strong>HEAR</strong> and <strong>LISTEN</strong>!',
  'LISTEN': '<strong>Shared form:</strong> Hindi uses <strong>sunna</strong> for BOTH <strong>LISTEN</strong> and <strong>HEAR</strong>!',
  'MAKE': '<strong>Shared form:</strong> <strong>banana</strong> is used for <strong>MAKE</strong>, <strong>CREATE</strong>, and <strong>BUILD</strong>!',
  'CREATE': '<strong>Shared form:</strong> <strong>banana</strong> is used for <strong>CREATE</strong>, <strong>MAKE</strong>, and <strong>BUILD</strong>!',
  'BUILD': '<strong>Shared form:</strong> <strong>banana</strong> is used for <strong>BUILD</strong>, <strong>MAKE</strong>, and <strong>CREATE</strong>!',
  'READ': '<strong>Shared form:</strong> <strong>padhna</strong> is used for BOTH <strong>READ</strong> and <strong>STUDY</strong> (contrast <strong>padhana</strong> = TEACH)!',
  'STUDY': '<strong>Shared form:</strong> <strong>padhna</strong> is used for BOTH <strong>STUDY</strong> and <strong>READ</strong> (contrast <strong>padhana</strong> = TEACH)!',
  'PUT': '<strong>Shared form:</strong> <strong>rakhna</strong> is used for <strong>PUT</strong>, <strong>KEEP</strong>, and <strong>HOLD</strong>!',
  'KEEP': '<strong>Shared form:</strong> <strong>rakhna</strong> is used for <strong>KEEP</strong>, <strong>PUT</strong>, and <strong>HOLD</strong>!',
  'OTHER': '<strong>Shared form:</strong> <strong>doosra / doosri / doosre</strong> is shared across <strong>OTHER</strong>, <strong>ANOTHER</strong>, and <strong>SECOND</strong>!',
  'ANOTHER': '<strong>Shared form:</strong> <strong>doosra</strong> is shared with <strong>OTHER</strong> and <strong>SECOND</strong>!',
  'SECOND': '<strong>Shared form:</strong> <strong>doosra / doosri</strong> is shared with <strong>OTHER</strong> and <strong>ANOTHER</strong>!',
  'EVEN': '<strong>Shared form:</strong> <strong>bhi</strong> is shared across <strong>EVEN</strong>, <strong>ALSO / AS WELL</strong>, and <strong>TOO</strong>!',
  'ALSO / AS WELL': '<strong>Shared form:</strong> <strong>bhi</strong> is shared across <strong>ALSO</strong>, <strong>EVEN</strong>, and <strong>TOO</strong>!',
  'TOO': '<strong>Shared form:</strong> <strong>bhi</strong> is shared across <strong>TOO</strong>, <strong>ALSO / AS WELL</strong>, and <strong>EVEN</strong>!'
};

// Automatically detect other shared full-word translations across the 439 deck
function extractTokens(str) {
  if (!str) return [];
  const cleaned = str
    .replace(/\b\d+\.\s*[^:|]+:/g, ' ')
    .replace(/\([^)]*\)/g, ' ');
  return [...new Set(
    cleaned
      .split(/[|/,;]/)
      .map((s) => s.trim().toLowerCase().replace(/^[.…]+|[.…!?]+$/g, ''))
      .filter((s) => s.length >= 2 && s.length <= 26 && !/^no direct/.test(s) && !/^standalone/.test(s))
  )];
}

// Generic words too noisy to annotate everywhere
const NOISY_ES = new Set(['de', 'que', 'no', 'en', 'un', 'una', 'el', 'la', 'los', 'las', 'a', 'se', 'por', 'para', 'con', 'me', 'te', 'lo']);
const NOISY_HI = new Set(['karna', 'hona', 'dena', 'lena', 'aana', 'jaana', 'se', 'ke', 'ki', 'ka', 'par', 'mein', 'na', 'nahi']);

function buildSharedMap(lang, noisySet) {
  const m = new Map();
  newCards.forEach((c) => {
    const raw = lang === 'es' ? c.trans.es : c.trans.hi;
    extractTokens(raw).forEach((tok) => {
      if (noisySet.has(tok) && tok.length <= 3) return;
      if (!m.has(tok)) m.set(tok, []);
      m.get(tok).push(c);
    });
  });
  return m;
}

const esSharedMap = buildSharedMap('es', NOISY_ES);
const hiSharedMap = buildSharedMap('hi', NOISY_HI);

function appendAutoSharedNote(card, lang, customMap, sharedMap, noisySet) {
  const field = lang === 'es' ? 'shortcutEs' : 'shortcutHi';
  let current = card[field] || '';

  // Skip if already has a Shared form note
  if (/Shared form:|Shared family:|Accent alert:/i.test(current)) return;

  if (customMap[card.word] === null) return; // explicitly none
  if (customMap[card.word]) {
    card[field] = current ? `${current}<br>${customMap[card.word]}` : customMap[card.word];
    return;
  }

  // Otherwise auto-detect up to 2 meaningful shared translations
  const raw = lang === 'es' ? card.trans.es : card.trans.hi;
  const tokens = extractTokens(raw);
  const hits = [];
  for (const tok of tokens) {
    if (noisySet.has(tok)) continue;
    const peers = (sharedMap.get(tok) || []).filter((p) => p.word !== card.word);
    if (peers.length >= 1 && peers.length <= 5) {
      hits.push({ tok, peers });
    }
    if (hits.length >= 2) break;
  }

  if (hits.length === 0) return;
  const parts = hits.map(({ tok, peers }) => {
    const list = peers.slice(0, 4).map((p) => `<strong>${p.word}</strong> (#${p.num})`).join(', ');
    return `<em>"${tok}"</em> is also used for ${list}`;
  });
  const note = `<strong>Shared form:</strong> ${parts.join(' · ')}. Context tells which!`;
  card[field] = current ? `${current}<br>${note}` : note;
}

// Run custom + automatic shared-form notes across all 439 cards
newCards.forEach((c) => {
  appendAutoSharedNote(c, 'es', CUSTOM_SHARED_ES, esSharedMap, NOISY_ES);
  appendAutoSharedNote(c, 'hi', CUSTOM_SHARED_HI, hiSharedMap, NOISY_HI);
});

// =========================================================================
// 5. WRITE UPDATED split1DeckCards BACK TO index.html (ONLY THAT LINE!)
// =========================================================================
const serialized = `var split1DeckCards = ${JSON.stringify(newCards)};`;
lines[split1LineIdx] = serialized;
fs.writeFileSync(INDEX_PATH, lines.join('\n'), 'utf8');

// =========================================================================
// 6. REPORT & SANITY VERIFICATION
// =========================================================================
const esNotes = newCards.filter((c) => /Shared form:|Shared family:|Accent alert:/i.test(c.shortcutEs)).length;
const hiNotes = newCards.filter((c) => /Shared form:|Shared family:|Accent alert:/i.test(c.shortcutHi)).length;
const missingDev = newCards.filter((c) => !c.hiDevanagari).length;
const missingImg = newCards.filter((c) => !c.imageUrl).length;
const missingTa = newCards.filter((c) => !c.tamil).length;

console.log(`Updated split1DeckCards (${newCards.length} cards) on line ${split1LineIdx + 1}`);
console.log(`Shared-form notes added -> ES: ${esNotes} cards, HI: ${hiNotes} cards`);
console.log(`Missing hiDevanagari: ${missingDev}, Missing imageUrl: ${missingImg}, Missing tamil: ${missingTa}`);
console.log('First 32 cards (Category 1 Pronouns):');
console.log(newCards.slice(0, 32).map((c) => `${c.num}:${c.word}`).join('  '));
console.log('\nCategories summary:');
const catCount = new Map();
newCards.forEach((c) => catCount.set(c.category, (catCount.get(c.category) || 0) + 1));
for (const [k, v] of catCount.entries()) console.log(`  ${k}: ${v}`);
