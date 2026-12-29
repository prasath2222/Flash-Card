const fs = require("fs");

const htmlPath = "index.html";
const html = fs.readFileSync(htmlPath, "utf8");
const lines = html.split("\n");

// 1. Atomic, natural spoken Tamil for ALL 122 multi-meaning cards in Split 1
const split1TamilFixes = {
  6: "1. நீ (சாதாரணம்) | 2. நீங்கள் (மரியாதை) | 3. நீங்க எல்லாரும்",
  7: "1. உன்னோட / உன் | 2. உங்க / உங்கள்",
  8: "1. உன்னோடது | 2. உங்களுடையது / உங்களோடது",
  9: "1. நீயே / நீயாகவே | 2. நீங்களே / நீங்களாகவே",
  16: "1. அவளை / அவளுக்கு | 2. அவளோட / அவளுடைய",
  59: "1. ரெண்டில் ஏதாவது ஒன்னு | 2. அதுவும் இல்லை / கூட இல்லை",
  63: "1. ஏதாவது / கொஞ்சம் | 2. எதுவானாலும் / யாரானாலும்",
  69: "1. கொஞ்சம் | 2. சின்ன / குட்டி",
  81: "1. எப்போது / எப்போ? | 2. அப்போது / போது",
  92: "1. இல்லை / இல்லவே இல்லை | 2. இல்லை / கூடாது (வேண்டாம்)",
  99: "1. அதனால் / சோ | 2. அவ்வளவு / ரொம்ப",
  112: "1. போல / மாதிரி | 2. ஏன்னா / போது",
  119: "1. ரொம்ப அதிகம் / அளவுக்கு மீறி | 2. கூட / உம்",
  121: "1. நிஜமா / உண்மையா | 2. ரொம்ப / மிகவும்",
  123: "1. கொஞ்சம் / ஓரளவு | 2. அதைவிட / அதுக்கு பதில்",
  126: "1. மட்டும் / வெறும் | 2. இப்போதான் / சற்று முன் | 3. நியாயமான / சரியான",
  131: "1. மேலே / மீது | 2. ஆன்ல இருக்கு / ஓடுது",
  132: "1. இடத்தில் / அங்கே | 2. மணிக்கு / நேரத்தில்",
  133: "1. க்கு / நோக்கி | 2. செய்வதற்காக / க்கு",
  135: "1. க்காக / க்கு | 2. காரணத்தால் / வரை",
  139: "1. பக்கத்தில் / அருகில் | 2. மூலம் / ஆல் | 3. குள் / வரைக்கும்",
  140: "1. பற்றி / குறித்து | 2. சுமார் / கிட்டத்தட்ட",
  156: "1. மேலாக / தாண்டி | 2. முடிஞ்சுடுச்சு / காலி",
  171: "1. முன்னாடி / முன்பு | 2. எதிரில் / முன்னால்",
  174: "1. அப்போதிருந்து / இருந்து | 2. ஏன்னா / காரணத்தால்",
  182: "1. நிரந்தரமாக இரு / ஆகு | 2. இப்போ இரு (நிலை / இடம்)",
  183: "1. வச்சிருக்கு / இருக்கு | 2. முடிச்சிருக்கேன் (துணை வினை)",
  186: "1. முடிஞ்சது | 2. முடியுமா? / முடியும்",
  192: "1. தேவைப்படுது / வேண்டும் | 2. தேவை / அவசியம்",
  211: "1. அப்போது / அந்த நேரத்தில் | 2. அப்புறம் / பிறகு",
  214: "1. இன்னும் | 2. அசையாமல் / அமைதியாக",
  241: "1. கால் பங்கு (1/4) | 2. கால் மணி நேரம் (15 நிமிடம்)",
  244: "1. நேரம் / டைம் | 2. தடவை / முறை",
  250: "1. மதியம் (12 மணி) | 2. நள்ளிரவு (12 மணி)",
  254: "1. வாரம் | 2. வீக்கெண்ட் / வார இறுதி",
  258: "1. பத்து வருஷம் (டிகேட்) | 2. நூறு வருஷம் (நூற்றாண்டு)",
  269: "1. போய்ச் சேருவது / வருவது | 2. கை நீட்டி எடுப்பது",
  270: "1. திரும்பி வருவது | 2. திருப்பிக் கொடுப்பது",
  273: "1. வெளியே போவது | 2. வெளியே போகும் வழி (எக்ஸிட்)",
  274: "1. கடப்பது / தாண்டுவது | 2. சிலுவை / X குறி",
  275: "1. பின்னாடி போவது / ஃபாலோ செய்வது | 2. சொல்றதைக் கேட்பது / கடைப்பிடிப்பது",
  277: "1. நகர்வது / நகர்த்துவது | 2. வீடு மாறுவது (ஷிஃப்ட் ஆவது)",
  283: "1. பறப்பது | 2. ஈ",
  285: "1. ஓட்டுவது / சவாரி செய்வது | 2. பயணம் / லிஃப்ட் (ரைட்)",
  286: "1. பயணம் செய்வது | 2. பயணம் / ட்ரிப்",
  287: "1. அவசரப்படுவது | 2. அவசரம்",
  288: "1. விழுவது | 2. இலையுதிர் காலம்",
  290: "1. நிப்பது / நிற்பது | 2. பொறுத்துக் கொள்வது / தாங்குவது",
  291: "1. திரும்புவது / திருப்புவது | 2. மாறுவது | 3. உன் முறை / டர்ன்",
  292: "1. நிக்குறது / நிறுத்துவது | 2. விட்டுவிடுவது / நிறுத்திடுவது",
  294: "1. பாஸ் ஆவது (தேர்ச்சி) | 2. எடுத்துக் கொடுப்பது | 3. கடந்து போவது",
  296: "1. எடுப்பது / வாங்குவது | 2. கொண்டு போவது",
  300: "1. பிடிப்பது | 2. நடத்துவது (நிகழ்ச்சி)",
  301: "1. வைத்திருப்பது / பத்திரமா வச்சிருப்பது | 2. தொடர்ந்து செய்வது",
  303: "1. அமைப்பது / செட் பண்றது | 2. செட் / தொகுப்பு",
  305: "1. கொடுப்பது / ஆஃபர் பண்றது | 2. ஆஃபர் / தள்ளுபடி",
  310: "1. செலவு செய்வது (பணம்) | 2. நேரம் செலவிடுவது",
  311: "1. காப்பாற்றுவது | 2. சேமிப்பது / சேவ் செய்வது",
  312: "1. சேர்ப்பது / ஆட் பண்றது | 2. கூட்டுவது (கணக்கு)",
  314: "1. மாற்றுவது / மாறுவது | 2. சில்லறை",
  316: "1. தொலைப்பது / காணாமல் போவது | 2. தோற்பது",
  317: "1. பரிமாறுவது / சர்வ் பண்றது | 2. சேவை செய்வது / உதவுவது",
  319: "1. வருவது / தோன்றுவது | 2. மாதிரி தெரிவது",
  323: "1. கேள்வி கேட்பது | 2. கேட்பது (வேண்டுகோள்)",
  324: "1. பதில் சொல்வது / பதில் | 2. போன் எடுப்பது / கதவு திறப்பது",
  325: "1. கேள்வி | 2. கேள்வி கேட்பது / சந்தேகிப்பது",
  326: "1. போன் / கால் செய்வது | 2. கூப்பிடுவது / பெயரிடுவது",
  331: "1. வரவேற்பது | 2. பரவாயில்லை (தேங்க்ஸுக்கு பதில்)",
  333: "1. போய் பார்ப்பது | 2. சந்திப்பு / விசிட்",
  334: "1. சந்திப்பது | 2. முதன்முறையா அறிமுகமாவது",
  335: "1. சேர்வது / ஜாயின் பண்றது | 2. இணைப்பது / ஒட்டுவது",
  337: "1. சத்தியம் / வாக்கு கொடுப்பது | 2. சத்தியம் / வாக்குறுதி",
  344: "1. அக்கறை / கவலைப்படுவது | 2. பார்த்துக் கொள்வது (கவனிப்பது)",
  347: "1. பார்ப்பது | 2. புரிஞ்சது / புரியுது",
  348: "1. பார்ப்பது / கவனிப்பது | 2. மாதிரி தெரிவது",
  350: "1. காட்டுவது | 2. ஷோ / நிகழ்ச்சி",
  353: "1. தொடுவது | 2. மனதைத் தொடுவது",
  354: "1. நுகர்வது / மோந்து பார்ப்பது | 2. வாசனை வருவது | 3. வாசனை / நாற்றம்",
  355: "1. ருசித்துப் பார்ப்பது | 2. ருசியா இருப்பது | 3. ருசி / டேஸ்ட்",
  356: "1. உணர்வது / தோணுவது | 2. தொட்டுப் பார்ப்பது",
  358: "1. சிரிப்பது / புன்னகைப்பது | 2. புன்னகை / சிரிப்பு",
  359: "1. அழுவது | 2. கத்துவது",
  361: "1. ஆடுவது / டான்ஸ் ஆடுவது | 2. நடனம் / டான்ஸ்",
  362: "1. விளையாடுவது | 2. இசை வாசிப்பது | 3. நாடகம்",
  363: "1. பிடிப்பது / விரும்புவது | 2. மாதிரி / போல",
  364: "1. காதலிப்பது / ரொம்ப பிடிப்பது | 2. அன்பு / காதல்",
  367: "1. வெறுப்பது | 2. வெறுப்பு",
  368: "1. பயப்படுவது | 2. பயம்",
  369: "1. கவலைப்படுவது | 2. கவலை",
  370: "1. நம்புவது | 2. நம்பிக்கை",
  371: "1. விஷயம் தெரிவது | 2. ஆளை / இடத்தை தெரிவது",
  373: "1. யோசிப்பது / நினைப்பது | 2. கருத்து / எனக்கு தோணுது",
  374: "1. நம்புவது | 2. கருத்து / நினைப்பது",
  376: "1. அர்த்தம் | 2. நோக்கம் / எண்ணம் | 3. மோசமான / திமிரான",
  380: "1. படிப்பது | 2. படிப்பு / ஸ்டடி ரூம்",
  385: "1. தேர்ந்தெடுப்பது | 2. பறிப்பது / எடுப்பது",
  388: "1. தேர்வு / டெஸ்ட் | 2. டெஸ்ட் பண்றது / முயற்சி செய்வது",
  389: "1. பிளான் / திட்டம் | 2. பிளான் பண்றது / ஏற்பாடு செய்வது",
  392: "1. சமாளிப்பது / மேனேஜ் பண்றது | 2. எப்படியோ செய்து முடிப்பது",
  393: "1. கட்டுப்படுத்துவது / கண்ட்ரோல் பண்றது | 2. ரிமோட் / கண்ட்ரோல்",
  395: "1. நம்புறது / எதிர்பார்ப்பது | 2. நம்பிக்கை",
  396: "1. விரும்புவது / ஆசைப்படுவது | 2. ஆசை / விருப்பம்",
  397: "1. செய்வது / உருவாக்குவது | 2. கட்டாயப்படுத்துவது / செய்ய வைப்பது",
  400: "1. சரிசெய்வது / ரிப்பேர் பண்றது | 2. பொருத்துவது / இறுக்கி மாட்டுவது",
  401: "1. உடைப்பது / உடைவது | 2. பிரேக் / இடைவெளி",
  402: "1. வெட்டுவது / கட் பண்றது | 2. வெட்டுக்காயம்",
  406: "1. முயற்சி செய்வது / ட்ரை பண்றது | 2. ட்ரை பண்ணிப் பார்ப்பது (ருசி / சோதனை)",
  407: "1. பயிற்சி செய்வது / பிராக்டிஸ் பண்றது | 2. பழக்கம் / வழக்கம்",
  413: "1. பிடிப்பது (கேட்ச்) | 2. பஸ் / ட்ரெயின் பிடிப்பது | 3. காய்ச்சல் / சளி பிடிப்பது",
  414: "1. கீழே போடுவது / நழுவ விடுவது | 2. துளி / சொட்டு",
  415: "1. அடிப்பது | 2. ஹிட் / வெற்றி",
  416: "1. சண்டை போடுவது | 2. சண்டை",
  419: "1. முடிப்பது / ஃபினிஷ் பண்றது | 2. முழுமையான / முழுவதும்",
  420: "1. வெற்றி பெறுவது / ஜெயிப்பது | 2. பதவியேற்பது / அடுத்து வருவது",
  421: "1. ஃபெயில் ஆவது / தோற்பது | 2. ரிப்பேர் ஆவது / வேலை செய்யாமல் போவது",
  423: "1. குடிப்பது | 2. சரக்கு / மதுபானம்",
  424: "1. சமைப்பது | 2. சமையல்காரர் / குக்",
  433: "1. தூங்குவது | 2. தூக்கம்",
  435: "1. ஓய்வெடுப்பது / ஓய்வு | 2. பாக்கி / மிச்சம்",
  436: "1. கனவு காண்பது / கனவு | 2. லட்சியம் / ஆசைக் கனவு",
  437: "1. வசிப்பது / தங்கி இருப்பது | 2. உயிரோடு வாழ்வது",
  438: "1. வளர்வது / பெருசாவது | 2. செடி வளர்ப்பது / பயிரிடுவது"
};

// 2. Modern spoken Tamil replacements in Splits 2–8 (fixing textbook-only & wrong Tamil!)
const otherTamilFixes = {
  349: "1. கவனித்துப் பார்ப்பது / வாட்ச் பண்றது | 2. கை வாட்ச் / கடிகாரம்",
  637: "மருத்துவமனை / ஆஸ்பத்திரி / கிளினிக்",
  700: "ஃபிரிட்ஜ் / குளிர்சாதனப் பெட்டி",
  736: "கடிகாரம் / கிளாக்",
  781: "கார் / வண்டி",
  782: "சைக்கிள் / பைக்",
  784: "பஸ்",
  787: "டாக்ஸி / கேப் / ஆட்டோ",
  788: "ஃபிளைட் / விமானம்",
  807: "டிக்கெட்",
  808: "பாஸ்போர்ட்",
  815: "காலேஜ் / பல்கலைக்கழகம்",
  816: "லைப்ரரி / நூலகம்",
  817: "சினிமா தியேட்டர் / நாடக அரங்கம்",
  820: "ஹோட்டல் / ரெஸ்டாரன்ட் / கஃபே", // Fixed wrong word காப்பகம்!
  892: "அக்கா / அண்ணன் / தம்பி / தங்கச்சி (உடன்பிறப்பு)",
  1126: "செஃப் / சமையல்காரர்",
  1164: "ஃபீஸ் / கட்டணம்",
  1271: "1. ஆடியன்ஸ் / கூட்டம் | 2. பார்ப்பவர் / வியூவர் | 3. கேட்பவர் / லிசனர்",
  1317: "ஸ்கிரீன் / மானிட்டர் / திரை",
  1322: "1. ஹார்ட்வேர் (கம்ப்யூட்டர் பாகங்கள்) | 2. சாஃப்ட்வேர் / ஆப்",
  1323: "கோட் / புரோகிராம்",
  1326: "சிப் / பிராசஸர்",
  1441: "ரூம்மேட் / ஃபிளாட்மேட்",
  1443: "1. ஃபர்னிச்சர் உள்ள வீடு | 2. காலியான வீடு (ஃபர்னிச்சர் இல்லாதது)"
};

// 3. Atomic modernization of remaining stiff/old/Spain-only ES & HI translations + matching shortcuts
const modernCardPatches = {
  284: {
    es: "Manejar / conducir",
    shortcutEs: "<strong>Manejar</strong> (Universal in LatAm movies, music & daily speech!) | <strong>Conducir</strong> (News & Spain!) = <em>Drive</em>!"
  },
  287: {
    es: "1. Verb - rush: Apurarse / darse prisa | 2. Noun: Prisa / apuro",
    shortcutEs: "1. Verb - rush: <strong>Apurarse</strong> (LatAm everyday!) | <strong>Darse prisa</strong> (Standard/Spain!) = <em>Hurry</em>!<br>2. Noun: <strong>Prisa / apuro</strong> (Haste/rush!) = <em>Hurry</em>!"
  },
  303: {
    hi: "1. Adjust/place: Lagana / set karna | 2. Group/collection: Set / jodi",
    hiDevanagari: "1. Adjust/place: लगाना / सेट करना | 2. Group/collection: सेट / जोड़ी",
    shortcutHi: "1. Adjust/place: <strong>Lagana / set karna</strong> (Everyday Hinglish for placing/adjusting!) = <em>Set</em>!<br>2. Group/collection: <strong>Set / jodi</strong> (Matching group or pair!) = <em>Set</em>!"
  },
  317: {
    hi: "1. Food/hospitality: Parosna / serve karna | 2. Fulfill duty: Kaam aana / seva karna",
    hiDevanagari: "1. Food/hospitality: परोसना / सर्व करना | 2. Fulfill duty: काम आना / सेवा करना"
  },
  325: {
    es: "1. Inquiry: Pregunta | 2. Doubt/challenge: Cuestionar / dudar",
    shortcutEs: "1. Inquiry: <strong>Pregunta</strong> (From Latin <em>Percontari</em> Inquire!) = <em>Question</em>!<br>2. Doubt/challenge: <strong>Cuestionar</strong> (Exact twin of <em>Question</em>!) | <strong>Dudar</strong> (Doubt!) = <em>Question</em>!"
  },
  330: {
    hi: "Shukriya kehna / thank you bolna",
    hiDevanagari: "शुक्रिया कहना / थैंक यू बोलना",
    shortcutHi: "<strong>Thank you bolna / shukriya kehna</strong> (Daily speech & movies say <em>thank you</em> or <em>shukriya</em>; <em>dhanyavaad</em> sounds formal/news!) = <em>Thank</em>!"
  },
  335: {
    es: "1. Become member: Unirse a / entrar a | 2. Connect parts: Unir / juntar",
    shortcutEs: "1. Become member: <strong>Unirse a</strong> (<em>Unite</em> with!) | <strong>Entrar a</strong> (Enter/join a group!) = <em>Join</em>!<br>2. Connect parts: <strong>Unir / juntar</strong> (Bring together!) = <em>Join</em>!"
  },
  356: {
    es: "1. Emotion/sensation: Sentir / sentirse | 2. Touch: Tocar / sentir",
    shortcutEs: "1. Emotion/sensation: <strong>Sentir / sentirse</strong> (Twin of <em>Sentiment / Sense</em>!) = <em>Feel</em>!<br>2. Touch: <strong>Tocar</strong> (Touch!) | <strong>Sentir</strong> (Feel texture!) = <em>Feel</em>!"
  },
  359: {
    es: "1. Weep tears: Llorar | 2. Call out/shout: Gritar",
    shortcutEs: "1. Weep tears: <strong>Llorar</strong> (From Latin <em>Plorare</em> = <em>Implore / Deplore</em>!) = <em>Cry</em>!<br>2. Call out/shout: <strong>Gritar</strong> (Shout out loud!) = <em>Cry out</em>!"
  },
  367: {
    es: "1. Verb: Odiar | 2. Noun: Odio",
    shortcutEs: "1. Verb: <strong>Odiar</strong> (Latin <em>Odium</em> — intense hatred!) = <em>Hate</em>!<br>2. Noun: <strong>Odio</strong> (Same root <em>Odium</em>!) = <em>Hate</em>!"
  },
  368: {
    es: "1. Verb: Tener miedo / temer | 2. Noun: Miedo",
    shortcutEs: "1. Verb: <strong>Tener miedo</strong> (Literally 'have fear' — everyday speech!) | <strong>Temer</strong> (News/formal!) = <em>Fear</em>!<br>2. Noun: <strong>Miedo</strong> (Fear!) = <em>Fear</em>!"
  },
  370: {
    es: "1. Verb: Confiar (en) | 2. Noun: Confianza",
    hi: "1. Verb: Bharosa karna / trust karna | 2. Noun: Bharosa / trust",
    hiDevanagari: "1. Verb: भरोसा करना / ट्रस्ट करना | 2. Noun: भरोसा / ट्रस्ट",
    shortcutEs: "1. Verb: <strong>Confiar en</strong> (Twin of <em>Confide</em>!) = <em>Trust</em>!<br>2. Noun: <strong>Confianza</strong> (Twin of <em>Confidence</em>!) = <em>Trust</em>!",
    shortcutHi: "1. Verb: <strong>Bharosa karna / trust karna</strong> (Movies & daily life! <em>Vishwas</em> is more formal/news!) = <em>Trust</em>!<br>2. Noun: <strong>Bharosa / trust</strong> (Reliance/confidence!) = <em>Trust</em>!"
  },
  374: {
    hi: "1. Faith/trust: Bharosa karna / yaqeen karna | 2. Opinion: Lagna / manna",
    hiDevanagari: "1. Faith/trust: भरोसा करना / यकीन करना | 2. Opinion: लगना / मानना",
    shortcutHi: "1. Faith/trust: <strong>Bharosa karna / yaqeen karna</strong> (Daily speech & Bollywood songs! <em>Vishwas</em> is formal!) = <em>Believe</em>!<br>2. Opinion: <strong>Lagna / manna</strong> ('Mujhe lagta hai' = I believe/think!) = <em>Believe</em>!"
  },
  385: {
    es: "1. Select: Elegir / escoger | 2. Harvest/pluck: Recoger / cortar",
    shortcutEs: "1. Select: <strong>Elegir</strong> (<em>Elect</em>!) | <strong>Escoger</strong> (Pick out — avoids slang <em>coger</em>!) = <em>Choose / Pick</em>!<br>2. Harvest/pluck: <strong>Recoger</strong> (Pick up/gather!) | <strong>Cortar</strong> (Pluck fruit/flowers!) = <em>Pick</em>!"
  },
  389: {
    hi: "1. Strategy: Plan | 2. Prepare ahead: Plan banana / taiyaari karna",
    hiDevanagari: "1. Strategy: प्लान | 2. Prepare ahead: प्लान बनाना / तैयारी करना",
    shortcutHi: "1. Strategy: <strong>Plan</strong> (Everyone says <em>plan</em> in daily speech! <em>Yojna</em> is only for govt/news!) = <em>Plan</em>!<br>2. Prepare ahead: <strong>Plan banana / taiyaari karna</strong> = <em>Plan</em>!"
  },
  393: {
    es: "1. Regulate/dominate: Controlar / dominar | 2. Device/remote: Control / control remoto",
    shortcutEs: "1. Regulate/dominate: <strong>Controlar / dominar</strong> (<em>Control / Dominate</em>!) = <em>Control</em>!<br>2. Device/remote: <strong>Control / control remoto</strong> (Movies/LatAm! Spain says <em>mando</em>!) = <em>Control</em>!"
  },
  396: {
    hi: "1. Desire: Chahna / wish karna | 2. Noun: Khwaahish / wish",
    hiDevanagari: "1. Desire: चाहना / विश करना | 2. Noun: ख्वाहिश / विश",
    shortcutHi: "1. Desire: <strong>Chahna / wish karna</strong> (Daily & songs!) = <em>Wish</em>!<br>2. Noun: <strong>Khwaahish / wish</strong> (Popular in songs & everyday speech! <em>Ichha</em> is textbook!) = <em>Wish</em>!"
  },
  415: {
    hi: "1. Strike: Maarna / thokna | 2. Success: Hit / kaamyaabi",
    hiDevanagari: "1. Strike: मारना / ठोकना | 2. Success: हिट / कामयाबी"
  },
  419: {
    es: "1. Verb - terminate/conclude: Terminar / acabar | 2. Adjective - entire: Completo / entero",
    shortcutEs: "1. Verb - terminate/conclude: <strong>Terminar</strong> (<em>Terminate</em>!) | <strong>Acabar</strong> (Finish up!) = <em>Finish</em>!<br>2. Adjective - entire: <strong>Completo / entero</strong> (<em>Complete / Entire</em>!) = <em>Complete</em>!"
  },
  420: {
    hi: "1. Achieve victory: Kaamyaab hona / jeetna | 2. Take over role: Jagah lena / pad sambhalna",
    hiDevanagari: "1. Achieve victory: कामयाब होना / जीतना | 2. Take over role: जगह लेना / पद संभालना"
  },
  421: {
    es: "1. Not succeed/flunk: Fallar / fracasar / reprobar | 2. Malfunction: Fallar / dejar de funcionar",
    shortcutEs: "1. Not succeed/flunk: <strong>Fallar</strong> (Fail/miss!) | <strong>Fracasar</strong> (Fail badly!) | <strong>Reprobar</strong> (Fail an exam!) = <em>Fail</em>!<br>2. Malfunction: <strong>Fallar / dejar de funcionar</strong> (Stop working!) = <em>Fail</em>!"
  },
  423: {
    es: "1. Consume liquid: Tomar / beber | 2. Alcohol: Trago / bebida",
    shortcutEs: "1. Consume liquid: <strong>Tomar</strong> (Most natural daily Spanish!) | <strong>Beber</strong> (Also used everywhere!) = <em>Drink</em>!<br>2. Alcohol: <strong>Trago / bebida</strong> (Order a drink!) = <em>Drink</em>!"
  },
  424: {
    hi: "1. Verb: Khaana banana / pakana | 2. Person: Cook / chef",
    hiDevanagari: "1. Verb: खाना बनाना / पकाना | 2. Person: कुक / शेफ",
    shortcutHi: "1. Verb: <strong>Khaana banana / pakana</strong> (Everyday Hindi!) = <em>Cook</em>!<br>2. Person: <strong>Cook / chef</strong> (What everyone says today — <em>bawarchi/rasoiya</em> is old/literary!) = <em>Cook</em>!"
  },
  442: {
    es: "1. Excellent: Genial / buenísimo | 2. Prominent/large: Gran / grande",
    shortcutEs: "1. Excellent: <strong>Genial / buenísimo</strong> (Modern daily speech & movies!) = <em>Great</em>!<br>2. Prominent/large: <strong>Gran / grande</strong> (<em>Grand</em> — <em>gran</em> goes before nouns!) = <em>Great</em>!"
  },
  702: {
    es: "1. Basin: Fregadero / lavabo | 2. Faucet: Llave / canilla",
    shortcutEs: "1. Basin: <strong>Fregadero</strong> (Kitchen sink!) / <strong>Lavabo</strong> (Bathroom sink!) = <em>Sink</em>!<br>2. Faucet: <strong>Llave</strong> (Most common across LatAm!) / <strong>Canilla</strong> (Argentina/Uruguay! Spain says <em>grifo</em>!) = <em>Tap / Faucet</em>!"
  },
  777: {
    es: "Lentes / lentes de sol",
    shortcutEs: "<strong>Lentes</strong> (Most common across LatAm movies & daily speech! Spain says <em>gafas</em>!) / <strong>Lentes de sol</strong> (Sunglasses!) = <em>Glasses / Sunglasses</em>!"
  },
  781: {
    es: "Carro / auto",
    shortcutEs: "<strong>Carro / auto</strong> (Used everywhere in LatAm movies, music & daily speech! Spain says <em>coche</em>!) = <em>Car</em>!"
  },
  913: {
    es: "1. Level surface: Plano / plana | 2. Apartment: Depa / departamento",
    shortcutEs: "1. Level surface: <strong>Plano / plana</strong> (<em>Plane / Plain</em>!) = <em>Flat</em>!<br>2. Apartment: <strong>Depa / departamento</strong> (Most common in LatAm! Spain says <em>piso</em>!) = <em>Flat / Apartment</em>!"
  },
  1126: {
    hi: "Chef / cook",
    hiDevanagari: "शेफ / कुक",
    shortcutHi: "<strong>Chef / cook</strong> (Used in daily life, restaurants & shows — <em>rasoiya</em> is old/bookish!) = <em>Chef / Cook</em>!"
  },
  1149: {
    hi: "1. Coordinated endeavor: Project | 2. Verb - cast image/predict: Parde par dikhana / aage ka sochna",
    hiDevanagari: "1. Coordinated endeavor: प्रोजेक्ट | 2. Verb - cast image/predict: पर्दे पर दिखाना / आगे का सोचना"
  },
  1346: {
    hi: "1. Acoustic art: Music / gaana | 2. Track: Gaana / song",
    hiDevanagari: "1. Acoustic art: म्यूज़िक / गाना | 2. Track: गाना / सॉन्ग"
  },
  1441: {
    es: "Roomie / compañero de cuarto",
    shortcutEs: "<strong>Roomie</strong> (Super common modern speech!) / <strong>Compañero de cuarto</strong> (Roommate! Spain says <em>compañero de piso</em>!) = <em>Roommate / Flatmate</em>!"
  }
};

// Ensure Compare/Shared notes aren't lost when patching shortcutEs/shortcutHi:
function preserveTrailingNotes(oldSc, newSc) {
  const m = String(oldSc || "").match(/(<br\s*\/?>\s*<strong>\s*(?:Compare|Shared|Modern|Daily|Formal|Memory|Tip|Pronunciation)[\s\S]*)$/i);
  if (m && !String(newSc || "").includes(m[1].trim().slice(0, 28))) {
    return newSc + m[1];
  }
  return newSc;
}

const deckNames = ["split1DeckCards", "split2DeckCards", "split5DeckCards", "split6DeckCards", "split7DeckCards", "split8DeckCards"];
let taSplit1Fixed = 0;
let taOtherFixed = 0;
let modernPatched = 0;

for (const name of deckNames) {
  const idx = lines.findIndex((l) => l.startsWith(`var ${name} = `));
  if (idx === -1) throw new Error(`Missing ${name}`);
  const prefix = `var ${name} = `;
  const raw = lines[idx].slice(prefix.length);
  const hasSemi = raw.trimEnd().endsWith(";");
  const arr = JSON.parse(raw.replace(/;\s*$/, ""));
  let dirty = false;

  for (const c of arr) {
    if (name === "split1DeckCards" && split1TamilFixes[c.num]) {
      c.tamil = split1TamilFixes[c.num];
      taSplit1Fixed++;
      dirty = true;
    }
    if (otherTamilFixes[c.num]) {
      c.tamil = otherTamilFixes[c.num];
      taOtherFixed++;
      dirty = true;
    }
    const patch = modernCardPatches[c.num];
    if (patch) {
      if (patch.es) c.trans.es = patch.es;
      if (patch.hi) c.trans.hi = patch.hi;
      if (patch.hiDevanagari) c.hiDevanagari = patch.hiDevanagari;
      if (patch.shortcutEs) c.shortcutEs = preserveTrailingNotes(c.shortcutEs, patch.shortcutEs);
      if (patch.shortcutHi) c.shortcutHi = preserveTrailingNotes(c.shortcutHi, patch.shortcutHi);
      modernPatched++;
      dirty = true;
    }
  }

  if (dirty) {
    lines[idx] = prefix + JSON.stringify(arr) + (hasSemi ? ";" : "");
  }
}

fs.writeFileSync(htmlPath, lines.join("\n"), "utf8");
console.log(`Updated Split 1 multi-meaning Tamil: ${taSplit1Fixed} cards`);
console.log(`Updated Splits 2–8 modern spoken Tamil: ${taOtherFixed} cards`);
console.log(`Applied atomic modern ES/HI + shortcut patches: ${modernPatched} cards`);
console.log(`Total lines preserved: ${lines.length}`);
