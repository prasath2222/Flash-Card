const fs = require('fs');
const path = require('path');

const INDEX_PATH = path.resolve(__dirname, '..', 'index.html');
const lines = fs.readFileSync(INDEX_PATH, 'utf8').split('\n');

const DECK_NAMES = [
  'split1DeckCards',
  'split2DeckCards',
  'split5DeckCards',
  'split6DeckCards',
  'split7DeckCards',
  'split8DeckCards'
];

// Load all 6 built-in decks
const decks = {};
const deckLineIdx = {};
for (const name of DECK_NAMES) {
  const idx = lines.findIndex((l) => l.startsWith(`var ${name} = [`));
  if (idx === -1) throw new Error(`Missing deck ${name}`);
  const m = lines[idx].match(new RegExp(`^var ${name}\\s*=\\s*(\\[[\\s\\S]*\\]);\\s*$`));
  if (!m) throw new Error(`Unexpected format for ${name}`);
  decks[name] = JSON.parse(m[1]);
  deckLineIdx[name] = idx;
}

const allCards = DECK_NAMES.flatMap((n) => decks[n]);
console.log(`Loaded ${allCards.length} total cards across ${DECK_NAMES.length} decks.`);

// =========================================================================
// 1. GLOBAL DEVANAGARI & SHORTCUT TYPO FIXER (ALL 1,446 CARDS)
// =========================================================================
function fixDevanagariText(s, word) {
  if (!s || typeof s !== 'string') return s;
  let out = s
    .replace(/बानाना/g, 'बनाना')
    .replace(/छोरना/g, 'छोड़ना')
    .replace(/छोर कर/g, 'छोड़ कर')
    .replace(/पकङा/g, 'पकाना')
    .replace(/लग्न/g, 'लगना')
    .replace(/हार्न/g, 'हारना')
    .replace(/साड़ी/g, 'सदी')
    .replace(/इधर-उधार/g, 'इधर-उधर')
    .replace(/बागल/g, 'बगल')
    .replace(/दुसरे/g, 'दूसरे')
    .replace(/तोह/g, 'तो')
    .replace(/वार्ना/g, 'वरना')
    .replace(/केहना/g, 'कहना')
    .replace(/रेहना/g, 'रहना')
    .replace(/रेहने/g, 'रहने')
    .replace(/मेहसूस/g, 'महसूस')
    .replace(/पडना/g, 'पड़ना')
    .replace(/पडोसी/g, 'पड़ोसी')
    .replace(/कपडा/g, 'कपड़ा')
    .replace(/घडी/g, 'घड़ी')
    .replace(/गाडी/g, 'गाड़ी')
    .replace(/सीढियाँ/g, 'सीढ़ियाँ')
    .replace(/चिडचिडा/g, 'चिड़चिड़ा')
    .replace(/पढना/g, 'पढ़ना')
    .replace(/पढने/g, 'पढ़ने')
    .replace(/पढाई-लिखै/g, 'पढ़ाई-लिखाई')
    .replace(/पढाई/g, 'पढ़ाई')
    .replace(/पेहली/g, 'पहली')
    .replace(/स्कालरशिप/g, 'स्कॉलरशिप')
    .replace(/फाॅर्स/g, 'फ़ोर्स')
    .replace(/माँ'ऍम/g, 'मैम')
    .replace(/सुन्न वाला/g, 'सुनने वाला')
    .replace(/लिस्टनेर/g, 'लिसनर')
    .replace(/मार्ना/g, 'मारना')
    .replace(/मार्ने/g, 'मारने')
    .replace(/निशाँ/g, 'निशान')
    .replace(/परेशां/g, 'परेशान')
    .replace(/आसमाँ/g, 'आसमान')
    .replace(/मूँह/g, 'मुँह')
    .replace(/पेअर/g, 'पैर')
    .replace(/ऊँगली/g, 'उँगली')
    .replace(/ाराम/g, 'आराम')
    .replace(/कस्सा हुआ/g, 'कसा हुआ')
    .replace(/चाक(?=\s*$|\s*\|)/g, 'चॉक')
    .replace(/सूति/g, 'सूती')
    .replace(/फ़ैल/g, 'फ़ेल')
    .replace(/फ़ैल/g, 'फ़ेल');

  // Targeted word-specific Devanagari corrections (avoid touching valid homographs)
  const w = String(word || '').toUpperCase();
  if (w === 'THROAT') out = out.replace(/गाला/g, 'गला');
  if (w === 'CHOKE') out = out.replace(/गाला घुटने \/ फन्दा लग्न|गाला घुटने \/ फन्दा लगना/g, 'गला घुटना / फंदा लगना');
  if (w === 'NARROW') out = out.replace(/टाँग/g, 'तंग');
  if (w === 'TIGHT') out = out.replace(/टाँग/g, 'तंग');
  if (w === 'BOTHER / DISTURB') out = out.replace(/टाँग करना/g, 'तंग करना');
  if (w === 'PUNCH') out = out.replace(/छेड़ करना/g, 'छेद करना');
  if (w === 'CRAMP / SPASM') out = 'ऐंठन / नस चढ़ना';
  if (w === 'COTTON / WOOL / SILK') out = out.replace(/ूँ/g, 'ऊन');
  if (w === 'THERE') out = out.replace(/उधार/g, 'उधर');
  return out;
}

// =========================================================================
// 2. MODERN EVERYDAY TRANSLATIONS (NEWS, MOVIES, MUSIC & DAILY SPEECH)
//    Replaces Spain-only, archaic, textbook, or stiff wording with what
//    native speakers actually say today (keeping concepts intact!)
// =========================================================================
const CARD_MODERN_PATCHES = {
  // Split 1 refinements
  'YOU': {
    es: '1. Informal: Tú / vos | 2. Formal: Usted | 3. Plural (all): Ustedes',
    addEsTip: '<strong>Modern tip:</strong> Movies, news & daily speech across 90% of the Spanish world use <strong>ustedes</strong> for "you all" (<em>vosotros</em> is only used in Spain).'
  },
  'YOURSELVES': {
    es: 'Ustedes mismos / ustedes mismas',
    addEsTip: '<strong>Modern tip:</strong> <strong>Ustedes mismos</strong> works across Latin America & formal Spain (Spain casual uses <em>vosotros mismos</em>).'
  },
  'CHOOSE / PICK': {
    addEsTip: '<strong>Modern tip:</strong> Prefer <strong>elegir / escoger / agarrar</strong> — avoid <em>coger</em> in Latin America (it is vulgar slang there!).'
  },
  'FAIL': {
    es: '1. Not succeed/flunk: Fallar / fracasar / reprobar | 2. Malfunction: Fallar / dejar de funcionar',
    addEsTip: '<strong>Daily & news:</strong> <strong>Fallar</strong> is the #1 everyday word (exams, machines, people); <em>suspender</em> is Spain-only for failing a class.'
  },
  'DIE': {
    es: 'Morir / morirse',
    addEsTip: '<strong>Daily vs News:</strong> Movies & daily speech say <strong>morir / morirse</strong>; TV news & obituaries use polite <strong>fallecer</strong> ("pass away").'
  },
  'TEST': {
    hi: '1. Exam: Test / exam | 2. Trial/check: Try karna / aazmana',
    hiDev: '1. Exam: टेस्ट / एग्ज़ाम | 2. Trial/check: ट्राई करना / आज़माना'
  },
  'PRACTICE': {
    hi: '1. Verb: Practice karna | 2. Habit/routine: Aadat / routine',
    hiDev: '1. Verb: प्रैक्टिस करना | 2. Habit/routine: आदत / रूटीन'
  },
  'DRIVE': {
    es: 'Manejar / conducir',
    addEsTip: '<strong>Daily vs News:</strong> Latin American movies & speech say <strong>manejar</strong>; Spain & road signs/news say <strong>conducir</strong>.'
  },

  // Split 2 modernizations
  'COOL': {
    es: '1. Slightly cold: Fresco / fresca | 2. Awesome: Genial / chévere / padre',
    addEsTip: '<strong>Movies & music:</strong> You will constantly hear <strong>genial</strong> (everywhere), <strong>chévere</strong> (Caribbean/South America), <strong>padre / chido</strong> (Mexico), and <strong>guay</strong> (Spain)!'
  },
  'CLEAN': {
    addEsTip: '<strong>Compare:</strong> Same word as verb <strong>CLEAN</strong> (#430, <em>limpiar</em> = to clean). Here as an adjective it agrees with the noun: <em>limpio / limpia</em>!'
  },
  'FATHER': {
    hi: 'Papa / abba / pita',
    hiDev: 'पापा / अब्बा / पिता',
    addHiTip: '<strong>Daily speech:</strong> Everyone says <strong>papa</strong> (or <strong>abba</strong>) at home; <strong>pita</strong> is mostly formal/written news.'
  },
  'HUSBAND': {
    hi: 'Pati / husband / shohar',
    hiDev: 'पति / हज़बैंड / शौहर'
  },
  'WIFE': {
    hi: 'Patni / wife / biwi',
    hiDev: 'पत्नी / वाइफ़ / बीवी'
  },
  'JUICE': {
    es: 'Jugo',
    addEsTip: '<strong>Modern tip:</strong> Almost all Spanish speakers say <strong>jugo</strong> (only Spain says <em>zumo</em>).'
  },
  'POTATO': {
    es: 'Papa',
    addEsTip: '<strong>Modern tip:</strong> Daily speech across Latin America & music/menus says <strong>papa</strong> (<em>patata</em> is Spain).'
  },
  'REFRIGERATOR': {
    es: 'Refri / nevera / refrigerador',
    addEsTip: '<strong>Daily speech:</strong> People shorten it to <strong>el refri</strong> (Mexico) or <strong>la nevera</strong> (Colombia/Spain/Caribbean) — rarely the full <em>refrigerador</em>!'
  },
  'SINK / TAP': {
    es: '1. Basin: Fregadero / lavabo | 2. Faucet: Llave / grifo',
    addEsTip: '<strong>Daily speech:</strong> <strong>Llave</strong> is most common in Latin America; <strong>grifo</strong> is used in Spain & Peru.'
  },
  'SWEATER': {
    es: 'Suéter / buzo / hoodie',
    addEsTip: '<strong>Modern tip:</strong> <strong>Suéter</strong> is universal (Spain says <em>jersey</em>; Argentina/Colombia often say <em>buzo</em>).'
  },
  'GLASSES / SUNGLASSES': {
    es: 'Lentes / gafas',
    addEsTip: '<strong>Daily speech:</strong> <strong>Lentes</strong> dominates in Latin America; <strong>gafas</strong> is common in Spain & Colombia.'
  },
  'CAR': {
    es: 'Carro / auto / coche',
    hi: 'Car / gaadi',
    hiDev: 'कार / गाड़ी',
    addEsTip: '<strong>Movies & daily speech:</strong> <strong>Carro</strong> (Mexico/Colombia/US), <strong>auto</strong> (Argentina/Chile), and <strong>coche</strong> (Spain/Mexico) all mean the exact same thing!'
  },
  'TICKET': {
    es: 'Boleto / ticket / entrada',
    hi: 'Ticket / pass',
    hiDev: 'टिकट / पास',
    addEsTip: '<strong>Daily speech:</strong> Say <strong>entrada</strong> for movies/concerts, <strong>boleto / ticket</strong> for travel & events (Spain uses <em>billete</em>).'
  },

  // Split 5 modernizations
  'SPOUSE / PARTNER': {
    es: 'Pareja / esposo / esposa',
    hi: 'Partner / pati-patni / life partner',
    hiDev: 'पार्टनर / पति-पत्नी / लाइफ़ पार्टनर',
    addEsTip: '<strong>Modern tip:</strong> Daily speech says <strong>mi pareja</strong> ("my partner") or <strong>esposo/a</strong>; <em>cónyuge</em> is only legal/paperwork Spanish.'
  },
  'FLAT': {
    es: '1. Level surface: Plano / plana | 2. Apartment: Depa / departamento / piso',
    addEsTip: '<strong>Movies & speech:</strong> <strong>Depa / departamento</strong> (Latin America) or <strong>piso</strong> (Spain) — both mean apartment!'
  },
  'GATHER / COLLECT': {
    es: 'Juntar / recoger / coleccionar',
    addEsTip: '<strong>Modern tip:</strong> Use <strong>recoger / juntar</strong> instead of bare <em>coger</em> (vulgar in much of Latin America!).'
  },

  // Split 6 modernizations
  'PLUMBER': {
    es: 'Plomero / fontanero',
    addEsTip: '<strong>Modern tip:</strong> <strong>Plomero</strong> in Latin America, <strong>fontanero</strong> in Spain.'
  },
  'DISPUTE / CONFLICT / CRISIS': {
    es: '1. Argument: Pelea / discusión / disputa | 2. Clash: Conflicto | 3. Emergency: Crisis',
    hi: '1. Argument: Jhagda / behas | 2. Clash: Ladai / takraav | 3. Emergency: Crisis / sankat',
    hiDev: '1. Argument: झगड़ा / बहस | 2. Clash: लड़ाई / टकराव | 3. Emergency: क्राइसिस / संकट'
  },
  'INVESTMENT / RISK': {
    hi: '1. Allocated capital: Investment / paisa lagana | 2. Hazardous peril: Risk / khatra',
    hiDev: '1. Allocated capital: इन्वेस्टमेंट / पैसा लगाना | 2. Hazardous peril: रिस्क / ख़तरा'
  },

  // Split 7 modernizations
  'EDUCATION / ACADEMIC': {
    hi: '1. Learning: Padhai-likhai / education | 2. Scholastic: Academic / padhai se juda',
    hiDev: '1. Learning: पढ़ाई-लिखाई / एजुकेशन | 2. Scholastic: अकादमिक / पढ़ाई से जुड़ा'
  },
  'PEN / PENCIL / RULER': {
    es: '1. Pen: Pluma / lapicero / bolígrafo | 2. Pencil: Lápiz | 3. Ruler: Regla',
    addEsTip: '<strong>Modern tip:</strong> Daily speech says <strong>pluma</strong> or <strong>lapicero</strong> (<em>bolígrafo / boli</em> in Spain).'
  },
  'SCHOLARSHIP / TUITION': {
    hi: '1. Grant: Scholarship | 2. Course fees: Fees / padhai ka kharcha',
    hiDev: '1. Grant: स्कॉलरशिप | 2. Course fees: फ़ीस / पढ़ाई का खर्चा'
  },
  'DISCOVERY / INVENTION': {
    hi: '1. Found existing: Discovery / khoj | 2. Created new: Invention / nayi cheez banana',
    hiDev: '1. Found existing: डिस्कवरी / खोज | 2. Created new: इन्वेंशन / नई चीज़ बनाना'
  },
  'ENERGY / FORCE': {
    hi: '1. Power: Energy / taaqat | 2. Push/pull: Force / zor',
    hiDev: '1. Power: एनर्जी / ताक़त | 2. Push/pull: फ़ोर्स / ज़ोर'
  },
  'CLOTH / FABRIC': {
    hi: 'Kapda / fabric',
    hiDev: 'कपड़ा / फ़ैब्रिक'
  },

  // Split 8 modernizations
  'FLATMATE / ROOMMATE': {
    es: 'Roomie / compañero de cuarto / de piso',
    addEsTip: '<strong>Modern speech:</strong> Young Spanish speakers frequently say <strong>roomie</strong> or <strong>compañero de cuarto</strong> (<em>compañero de piso</em> in Spain).'
  },
  'ACCOMMODATION / RESIDENCE': {
    hi: 'Rehne ki jagah / room / ghar',
    hiDev: 'रहने की जगह / रूम / घर'
  }
};

// Apply targeted modern patches + global Devanagari typo fixes to ALL 1,446 cards
let patchedCount = 0;
let devFixedCount = 0;
for (const card of allCards) {
  const beforeDev = card.hiDevanagari || '';
  const beforeSHi = card.shortcutHi || '';
  card.hiDevanagari = fixDevanagariText(card.hiDevanagari || '', card.word);
  card.shortcutHi = fixDevanagariText(card.shortcutHi || '', card.word);
  if (card.hiDevanagari !== beforeDev || card.shortcutHi !== beforeSHi) devFixedCount++;

  const patch = CARD_MODERN_PATCHES[card.word];
  if (patch) {
    // Disambiguate CLEAN (only patch adj CLEAN #474 in split2 with adj tip)
    if (card.word === 'CLEAN' && card.num === 430) continue;
    patchedCount++;
    if (patch.es !== undefined) card.trans.es = patch.es;
    if (patch.hi !== undefined) card.trans.hi = patch.hi;
    if (patch.hiDev !== undefined) card.hiDevanagari = patch.hiDev;
    if (patch.addEsTip && !card.shortcutEs.includes(patch.addEsTip.slice(0, 30))) {
      card.shortcutEs = `${card.shortcutEs}<br>${patch.addEsTip}`;
    }
    if (patch.addHiTip && !card.shortcutHi.includes(patch.addHiTip.slice(0, 30))) {
      card.shortcutHi = `${card.shortcutHi}<br>${patch.addHiTip}`;
    }
  }
}

// =========================================================================
// 3. DAILY / MOVIE / MUSIC / NEWS MEMORY COMPARISON NOTES (CROSS-DECK!)
//    Connects exact shared Spanish & Hindi words across ALL 1,446 cards!
// =========================================================================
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

const NOISY_ES = new Set(['de', 'que', 'no', 'en', 'un', 'una', 'el', 'la', 'los', 'las', 'a', 'se', 'por', 'para', 'con', 'me', 'te', 'lo', 'su', 'sus']);
const NOISY_HI = new Set(['karna', 'hona', 'dena', 'lena', 'aana', 'jaana', 'se', 'ke', 'ki', 'ka', 'par', 'mein', 'na', 'nahi', 'hai', 'aur']);

function buildSharedMap(lang, noisySet) {
  const m = new Map();
  for (const c of allCards) {
    const raw = lang === 'es' ? c.trans?.es : c.trans?.hi;
    extractTokens(raw).forEach((tok) => {
      if (noisySet.has(tok)) return;
      if (!m.has(tok)) m.set(tok, []);
      m.get(tok).push(c);
    });
  }
  return m;
}

const esSharedAll = buildSharedMap('es', NOISY_ES);
const hiSharedAll = buildSharedMap('hi', NOISY_HI);

let addedCompareEs = 0;
let addedCompareHi = 0;

// Add clean cross-deck compare notes to Splits 2-8 (and leave Split 1's hand-crafted notes intact!)
for (const deckName of DECK_NAMES) {
  if (deckName === 'split1DeckCards') continue;
  for (const card of decks[deckName]) {
    // Spanish cross-deck compare
    if (!/Shared form:|Shared family:|Accent alert:|Compare:/i.test(card.shortcutEs || '')) {
      const tokens = extractTokens(card.trans?.es);
      const hits = [];
      for (const tok of tokens) {
        if (NOISY_ES.has(tok)) continue;
        const peers = (esSharedAll.get(tok) || []).filter((p) => p.num !== card.num && p.word !== card.word);
        if (peers.length >= 1 && peers.length <= 4) {
          hits.push({ tok, peers });
        }
        if (hits.length >= 2) break;
      }
      if (hits.length > 0) {
        const parts = hits.map(({ tok, peers }) => {
          const list = peers.slice(0, 3).map((p) => `<strong>${p.word}</strong> (#${p.num})`).join(', ');
          return `<em>"${tok}"</em> is also used for ${list}`;
        });
        card.shortcutEs = `${card.shortcutEs || ''}<br><strong>Compare:</strong> ${parts.join(' · ')}. Context in speech/movies tells which!`;
        addedCompareEs++;
      }
    }

    // Hindi cross-deck compare
    if (!/Shared form:|Shared family:|Accent alert:|Compare:/i.test(card.shortcutHi || '')) {
      const tokens = extractTokens(card.trans?.hi);
      const hits = [];
      for (const tok of tokens) {
        if (NOISY_HI.has(tok)) continue;
        const peers = (hiSharedAll.get(tok) || []).filter((p) => p.num !== card.num && p.word !== card.word);
        if (peers.length >= 1 && peers.length <= 4) {
          hits.push({ tok, peers });
        }
        if (hits.length >= 2) break;
      }
      if (hits.length > 0) {
        const parts = hits.map(({ tok, peers }) => {
          const list = peers.slice(0, 3).map((p) => `<strong>${p.word}</strong> (#${p.num})`).join(', ');
          return `<em>"${tok}"</em> is also used for ${list}`;
        });
        card.shortcutHi = `${card.shortcutHi || ''}<br><strong>Compare:</strong> ${parts.join(' · ')}. Context in daily speech tells which!`;
        addedCompareHi++;
      }
    }
  }
}

// =========================================================================
// 4. WRITE ALL 6 UPDATED DECK ARRAYS BACK TO index.html (DATA ONLY!)
// =========================================================================
for (const name of DECK_NAMES) {
  lines[deckLineIdx[name]] = `var ${name} = ${JSON.stringify(decks[name])};`;
}
fs.writeFileSync(INDEX_PATH, lines.join('\n'), 'utf8');

console.log(`Updated ${allCards.length} cards across ${DECK_NAMES.length} decks!`);
console.log(`  Devanagari/typo fixes applied: ${devFixedCount} cards`);
console.log(`  Targeted modern movie/music/news patches: ${patchedCount} cards`);
console.log(`  New cross-deck Compare notes (Splits 2–8): ES=${addedCompareEs}, HI=${addedCompareHi}`);
console.log(`  UI/layout/code lines untouched: totalLines=${lines.length}`);
