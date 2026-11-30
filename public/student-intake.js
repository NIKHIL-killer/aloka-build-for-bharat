// Admission intake collects student context without assuming a campus, course,
// score, or intent. It is separate from the archived, campus-specific guides.
const lines = {
  start: ['Tell me where you are in your studies and what you’d like help with: choosing a course, applying for an exam, or finding a scholarship.',
    'మీరు ఇప్పుడు ఏం చదువుతున్నారు? కోర్సు ఎంచుకోవడమా, ప్రవేశ పరీక్షకు అప్లై చేయడమా, స్కాలర్‌షిప్ వెతకడమా? ఏ విషయంలో సాయం కావాలో చెప్పండి.',
    'आप अभी क्या पढ़ रहे हैं? कोर्स चुनना है, प्रवेश परीक्षा का फ़ॉर्म भरना है, या स्कॉलरशिप ढूँढ़नी है?'],
  class12: ['You’re at the Class 12 stage. Which subjects are you taking, and do you already have a course in mind?',
    'మీరు ఇంటర్ దశలో ఉన్నారు. మీ సబ్జెక్టులు ఏవి? ఏదైనా కోర్సు అనుకుంటున్నారా?',
    'आप बारहवीं के स्तर पर हैं। आपके विषय क्या हैं, और क्या आपने कोई कोर्स सोचा है?'],
  science: ['With your science subjects in mind, what do you want to explore: engineering, health sciences, or another degree?',
    'మీ సైన్స్ సబ్జెక్టులను బట్టి, ఏది చూడాలనుకుంటున్నారు? ఇంజనీరింగా, ఆరోగ్య శాస్త్రాలా, లేక ఇంకో డిగ్రీనా?',
    'अपने विज्ञान के विषयों को ध्यान में रखते हुए, आप क्या देखना चाहेंगे: इंजीनियरिंग, स्वास्थ्य विज्ञान, या कोई और डिग्री?'],
  commerce: ['Which direction interests you after school: commerce, business, law, or something else?',
    'ఇంటర్ తర్వాత మీకు ఏది ఇష్టం? కామర్స్, బిజినెస్, లా, లేక ఇంకేదైనా?',
    'बारहवीं के बाद आपकी रुचि किसमें है: कॉमर्स, बिज़नेस, कानून, या कुछ और?'],
  humanities: ['Which direction interests you after school: arts, social sciences, law, or something else?',
    'ఇంటర్ తర్వాత మీకు ఏది ఇష్టం? ఆర్ట్స్, సామాజిక శాస్త్రాలు, లా, లేక ఇంకేదైనా?',
    'बारहवीं के बाद आपकी रुचि किसमें है: आर्ट्स, सामाजिक विज्ञान, कानून, या कुछ और?'],
  engineering: ['For undergraduate engineering, which state or entrance exam are you looking at? If you’re undecided, tell me your state.',
    'ఇంజనీరింగ్ కోసం ఏ రాష్ట్రం లేదా ప్రవేశ పరీక్ష చూస్తున్నారు? ఇంకా నిర్ణయించకపోతే మీ రాష్ట్రం చెప్పండి.',
    'इंजीनियरिंग के लिए कौन सा राज्य या प्रवेश परीक्षा देख रहे हैं? अगर तय नहीं है, तो अपना राज्य बताइए।'],
  medical: ['Are you looking at MBBS or another health course? Their admissions and document requirements can differ.',
    'మీరు ఎంబీబీఎస్ చూస్తున్నారా, లేక మరో ఆరోగ్య కోర్సా? అడ్మిషన్, పత్రాల నియమాలు వేరు కావచ్చు.',
    'आप एमबीबीएस देख रहे हैं या कोई दूसरा स्वास्थ्य कोर्स? दाख़िले और दस्तावेज़ों की शर्तें अलग हो सकती हैं।'],
  undergraduate: ['Which undergraduate course are you considering, and in which state? The right application depends on both.',
    'మీరు ఏ డిగ్రీ కోర్సు, ఏ రాష్ట్రం అనుకుంటున్నారు? అప్లికేషన్ ఈ రెండింటి మీద ఆధారపడుతుంది.',
    'आप कौन सा स्नातक कोर्स और कौन सा राज्य देख रहे हैं? सही आवेदन दोनों पर निर्भर करता है।'],
  diploma: ['Are you looking for lateral entry into engineering, a different degree, or a scholarship? Tell me your state if you’re applying.',
    'డిప్లొమా తర్వాత ఇంజనీరింగ్‌లో లేటరల్ ఎంట్రీనా, ఇంకో డిగ్రీనా, స్కాలర్‌షిప్పా? అప్లై చేస్తుంటే మీ రాష్ట్రం చెప్పండి.',
    'डिप्लोमा के बाद इंजीनियरिंग में लैटरल एंट्री, कोई दूसरी डिग्री, या स्कॉलरशिप चाहिए? आवेदन के लिए अपना राज्य बताइए।'],
  degree: ['What would you like to do after your bachelor’s degree: a master’s such as MBA or MCA, or something else?',
    'మీ డిగ్రీ తర్వాత ఏం చేయాలనుకుంటున్నారు? ఎంబీఏ, ఎంసీఏ, లేక ఇంకేదైనా?',
    'बैचलर डिग्री के बाद आप क्या करना चाहते हैं: एमबीए, एमसीए, या कुछ और?'],
  mba: ['For MBA, do you have a college or entrance exam in mind? If not, tell me your state and I can help you narrow it down.',
    'ఎంబీఏ కోసం ఏదైనా కాలేజీ లేదా ప్రవేశ పరీక్ష అనుకున్నారా? లేకపోతే మీ రాష్ట్రం చెప్పండి.',
    'एमबीए के लिए कोई कॉलेज या प्रवेश परीक्षा सोची है? नहीं तो अपना राज्य बताइए, फिर हम विकल्प देखेंगे।'],
  unsupported: ['I don’t have a verified answer to that yet. Tell me the course, exam, or institution you mean, or say what you need to decide.',
    'దీనికి నాకు నిర్ధారించిన సమాధానం లేదు. ఏ కోర్సు, పరీక్ష, కాలేజీ గురించి అడుగుతున్నారో లేదా ఏ నిర్ణయం తీసుకోవాలో చెప్పండి.',
    'अभी मेरे पास इसका सत्यापित जवाब नहीं है। कोर्स, परीक्षा या संस्थान बताइए, या कहिए कि आपको क्या तय करना है।'],
  repeatSpeech: ['I didn’t catch the course or study stage. Try saying just the key words, or edit the transcript below.',
    'కోర్సు లేదా తరగతి సరిగ్గా వినిపించలేదు. ముఖ్యమైన పదాలు మాత్రమే మరోసారి చెప్పండి, లేదా కింద మార్చండి.',
    'कोर्स या कक्षा ठीक से सुनाई नहीं दी। सिर्फ़ मुख्य शब्द फिर से कहिए, या नीचे लिखा हुआ ठीक कीजिए।'],
  checkClass12: ['Did you mean you’re in Class 12? You can say yes, or tell me your study stage again.',
    'మీరు ఇంటర్ చదువుతున్నారని అన్నారా? అవును అని చెప్పండి, లేదా మీ తరగతి మళ్లీ చెప్పండి.',
    'क्या आपने कहा कि आप बारहवीं में हैं? हाँ कहिए, या अपनी कक्षा फिर से बताइए।'],
  switchStudent: ['Let’s start fresh. Is the next student in Class 12, doing a diploma, or studying for a degree?',
    'కొత్తగా మొదలుపెడదాం. తర్వాతి విద్యార్థి ఇంటర్, డిప్లొమా, లేక డిగ్రీ చదువుతున్నారా?',
    'फिर से शुरू करते हैं। अगला छात्र बारहवीं, डिप्लोमा, या डिग्री में है?'],
};
const normalize = raw => String(raw ?? '').normalize('NFKC').toLowerCase().replace(/[‌‍]/g, '')
  .replace(/[౦-౯०-९]/gu, digit => String(digit.codePointAt(0) - (digit >= '౦' ? 3174 : 2406)));
const class12 = /\b(?:class\s*(?:12(?:th)?|xii|twelve)|12th|twelfth|(?:12|xii)\s*(?:standard|class)|intermediate|inter second year)\b|పన్నెండో తరగతి|ఇంటర్|12\s*తరగతి|बारहवीं|बारहवी|12\s*(?:वीं|वी|कक्षा)|कक्षा\s*12/u;
const bachelor = /\b(?:graduat(?:e|ed|ion)|(?:completed|finished|after|have) (?:my |a )?(?:b\.?\s?tech|degree|bachelor(?:’s|'s)?|bca|bcom|bsc)|(?:do(?:ing)?|in) (?:my |a )?(?:bachelor(?:’s|'s)?|bca|bcom|bsc))\b|బీ\s*టెక్\s*(?:పూర్తి|అయి)|డిగ్రీ\s*పూర్తి|बी\s*टेक\s*(?:पूरा|हो गया)|स्नातक/u;
const diploma = /\b(?:i am|i'm|student|doing|completed|finished|after|have a)\b.{0,24}\b(?:diploma|polytechnic)\b|^(?:a )?(?:diploma|polytechnic)[.!]?$|(?:డిప్లొమా|డిప్లమా|పాలిటెక్నిక్).{0,24}(?:పూర్తి|చేస్తున్న|చదువు)|(?:डिप्लोमा|पॉलिटेक्निक).{0,26}(?:कर रहा|कर रही|कर चुका|कर चुकी|पूरा किया|पढ़)/u;
const mba = /\bm\s*\.?\s*b\s*\.?\s*a\b|ఎం\s*బ[ీి]\s*[ఏఎ]|एम\s*बी\s*ए/u;
const subjects = {
  science: /\b(?:pcm|mpc|pcb|bipc|science|physics|chemistry|biology)\b|ఎంపీసీ|బైపీసీ|ఫిజిక్స్|विज्ञान|पीसीएम|पीसीबी|फिजिक्स/u,
  commerce: /\b(?:commerce|accountancy|cec|mec)\b|కామర్స్|కామర్సు|कॉमर्स|वाणिज्य/u,
  humanities: /\b(?:humanities|arts|history|civics)\b|ఆర్ట్స్|మానవీయ|आर्ट्स|मानविकी/u,
};
const interests = {
  engineering: /\b(?:engineer\w*|b\.?\s*tech|computer science)\b|ఇంజనీరింగ్|బీ\s*టెక్|इंजीनियरिंग|बी\s*टेक/u,
  medical: /\b(?:mbbs|medical|medicine|health sciences|doctor)\b|ఎంబీబీఎస్|మెడికల్|एमबीबीएस|मेडिकल/u,
  undergraduate: /\b(?:bca|bba|bcom|bsc|llb|law|undergrad\w*)\b|బీసీఏ|బీబీఏ|बीसीए|बीबीए/u,
};

export const newStudent = raw => {
  const text = normalize(raw);
  const explicit = /\b(?:another|next|different|new) (?:student|person)\b|\b(?:my (?:friend|brother|sister)|for someone else)\b|మరో విద్యార్థి|ఇంకో విద్యార్థి|दूसर[ाेी] छात्र|अगला छात्र/u.test(text);
  return explicit || /^(?:start over|reset|new session|clear conversation|మళ్లీ మొదలు|फिर से शुरू)[.! ]*$/u.test(text);
};
export const mbaMentioned = raw => mba.test(normalize(raw));

export function studentTurn(previous, raw) {
  const text = normalize(raw);
  const changed = newStudent(text);
  const profile = changed ? {} : {...previous};
  const stage = class12.test(text) ? 'class12' : diploma.test(text) ? 'diploma' : bachelor.test(text) ? 'degree' : null;
  if (stage && profile.stage && profile.stage !== stage) {
    delete profile.subjects;
    delete profile.interest;
    delete profile.mba;
  }
  if (stage) profile.stage = stage;
  const subject = Object.entries(subjects).find(([, test]) => test.test(text))?.[0];
  const interest = Object.entries(interests).find(([, test]) => test.test(text))?.[0];
  const interested = interest && (profile.stage === 'class12' || /\b(want|study|apply|after|interested|admission|how)\b|చేయాలి|చదవాలి|करना|पढ़ना/u.test(text));
  if (interested && (!profile.stage || profile.stage === 'class12')) {
    profile.interest = interest;
    delete profile.mba;
  }
  if (subject && (stage === 'class12' || profile.stage === 'class12')) profile.subjects = subject;
  if (mba.test(text)) profile.mba = true;
  const englishPlace = '(?:(?:i am |i’m |i\'m |i live )?(?:in|from) )?';
  const statePatterns = [
    ['tg', new RegExp('^' + englishPlace + '(?:telangana|ts|tg)[.! ]*$', 'u'),
      /^(?:(?:నేను|మాది)\s+)?తెలంగాణ(?:ా)?(?:\s+(?:నుంచి|నుండి|లో|నుంచే)(?:\s+(?:వచ్చాను|ఉన్నాను|ఉంటాను))?)?[.! ]*$/u,
      /^(?:मैं\s+)?तेलंगाना(?:\s+(?:से|में)(?:\s+(?:हूँ|हूं|रहता हूँ|रहती हूँ))?)?[.!। ]*$/u],
    ['ap', new RegExp('^' + englishPlace + '(?:andhra pradesh|andhra|ap)[.! ]*$', 'u'),
      /^(?:(?:నేను|మాది)\s+)?ఆంధ్రప్రదేశ్(?:\s+(?:నుంచి|నుండి|లో)(?:\s+(?:వచ్చాను|ఉన్నాను|ఉంటాను))?)?[.! ]*$/u,
      /^(?:मैं\s+)?आंध्र प्रदेश(?:\s+(?:से|में)(?:\s+(?:हूँ|हूं|रहता हूँ|रहती हूँ))?)?[.!। ]*$/u],
  ];
  const place = statePatterns.find(([, ...forms]) => forms.some(form => form.test(text)))?.[0];
  const greeting = /^(?:hi|hey|hello|good morning|good evening|నమస్కారం|హలో|नमस्ते|हैलो)[!. ]*$/u.test(text);
  let key = 'unsupported';
  if (changed && !stage && !profile.mba && !profile.interest) key = 'switchStudent';
  else if (mba.test(text)) key = 'mba';
  else if (changed || stage || subject && profile.stage === 'class12' || interested && profile.interest) {
    key = profile.interest || (profile.stage === 'class12' && profile.subjects) || profile.stage || 'start';
  } else if (greeting) key = 'start';
  const routed = place && !changed
    ? (previous.interest === 'engineering' && previous.stage !== 'diploma' ? place + ' EAPCET'
       : previous.stage === 'diploma' ? place + ' ECET' : previous.mba && place === 'tg' ? 'TG ICET' : null)
    : null;
  return {profile, changed, key, routed, relevant: changed || Boolean(stage || subject && profile.stage === 'class12' || interested || mba.test(text))};
}

export const intakeReply = (key, locale) => lines[key]?.[['en','te','hi'].indexOf(locale)] || lines.start[0];
export const studentSpeech = () => Object.values(lines).flatMap(row => row.map((text,i) => ({locale:['en','te','hi'][i],text})));

// These are self-contained questions; an existing card must not answer for
// them. Short contextual replies ("documents?", "2027", "yes") are different.
export function freshQuestion(raw) {
  const text = normalize(raw);
  return /\b(?:new question|change the topic|unrelated|different topic|instead)\b|^(?:what is|tell me about|explain)\s+(?!it\b|that\b|the same\b|the (?:fee|deadline|eligibility|applicat|document|syllabus|cut.?off))/u.test(text)
    || /(?:ఇంకో ప్రశ్న|వేరే విషయం|नया सवाल|दूसरा विषय)/u.test(text);
}

// A missing consonant in Telugu “inter” can also mean “at home”. Ask;
// never silently convert near-matches into a student's academic record.
export function nearStudyStage(raw, locale) {
  const text = normalize(raw);
  return locale === 'te' && /(?:^|\s)ఇంట\s+చదువ/u.test(text) ? 'class12' : null;
}
export const confirmsStudyStage = raw => /^(?:yes|correct|right|అవును|సరే|అవునండి|అవునే|हाँ|हां|सही)(?:\s+(?:please|that's right|that’s right|जी|అవును))?[.!। ,]*$/u.test(normalize(raw).trim());
