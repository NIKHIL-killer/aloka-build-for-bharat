// Versioned application guides. Exam eligibility, seat eligibility and actual
// allotment are separate. Never apply archived thresholds to another cycle.
import { lookupEducation } from './catalog.js';

const link = (label, url) => ({label, url});
const JEE = 'https://jeemain.nta.nic.in/';
const JEE27 = 'https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf';
const JEE26 = 'https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2025/10/202510311145384616.pdf';
const ADV = 'https://jeeadv.ac.in/eligibility.html';
const ADV26 = 'https://jeeadv.ac.in/documents/IBEnglish_2026.pdf';
const JOSAA = 'https://josaa.nic.in/';
const NIM = 'https://nimcet.admissions.nic.in/';
const NIM26 = 'https://cdnbbsr.s3waas.gov.in/s33e6260b81898beacda3d16db379ed329/uploads/2026/02/202602271304076377.pdf';
const TGI = 'https://tgicet.nic.in/';
const trim = raw => String(raw ?? '').normalize('NFKC').toLowerCase().replace(/[౦-౯०-९]/gu, n => String(n.codePointAt(0) - (n >= '౦' ? 3174 : 2406)))
  .replace(/[‌‍]/gu, '').replace(/[‐‑–—-]/g, ' ').replace(/\s+/g, ' ').trim();

const SPEECH = {
  mcaRoute: ['Which MCA route are you looking at: a participating NIT, a Telangana college, or another university?', 'మీరు ఎంసీఏ కోసం ఏది చూస్తున్నారు? ఎన్‌ఐటీనా, తెలంగాణ కాలేజీనా, ఇంకో యూనివర్సిటీనా?', 'एमसीए के लिए आप भाग लेने वाले किसी एनआईटी, तेलंगाना के कॉलेज, या किसी और यूनिवर्सिटी को देख रहे हैं?'],
  jeeRoute: ['Are you aiming for an IIT, an NIT or IIIT, or another engineering college?', 'ఇంజనీరింగ్ ఎక్కడ చదవాలని చూస్తున్నారు? ఐఐటీలోనా, ఎన్‌ఐటీ లేదా ట్రిపుల్ ఐటీలోనా, లేక ఇంకో కాలేజీలోనా?', 'आप आईआईटी, एनआईटी या ट्रिपल आईटी, या किसी और इंजीनियरिंग कॉलेज को देख रहे हैं?'],
  year: ['Which admission year are you applying for?', 'మీరు ఏ ఏడాది అడ్మిషన్ కోసం అప్లై చేస్తున్నారు?', 'आप किस साल दाख़िला लेना चाहते हैं?'],
  stage: ['Where are you in the process: checking eligibility, applying for the exam, or going to counselling?', 'మీరు ఇప్పుడు ఏ దశలో ఉన్నారు? అర్హత తెలుసుకుంటున్నారా, పరీక్షకు అప్లై చేస్తున్నారా, కౌన్సెలింగ్‌కి వెళ్తున్నారా?', 'आप किस चरण में हैं: पात्रता देख रहे हैं, परीक्षा का फ़ॉर्म भर रहे हैं, या काउंसलिंग में जा रहे हैं?'],
  college: ['Tell me the exact college or university and program. The admission rule can differ by campus and program.', 'కాలేజీ లేదా యూనివర్సిటీ పేరు, కోర్సు చెప్పండి. క్యాంపస్, కోర్సు బట్టి అడ్మిషన్ నియమాలు మారొచ్చు.', 'कॉलेज या यूनिवर्सिटी और कोर्स का नाम बताइए। दाख़िले के नियम कैंपस और कोर्स के हिसाब से बदल सकते हैं।'],
  unknown: ['I don’t have a verified notice for that admission year. Use the official site on the card; don’t rely on dates from an older notice.', 'ఆ ఏడాది అధికారిక నోటీసు నాకు దొరకలేదు. కార్డులో ఉన్న అధికారిక సైట్ చూడండి. పాత తేదీలను వాడొద్దు.', 'उस साल का सत्यापित नोटिस मेरे पास नहीं है। कार्ड पर आधिकारिक साइट देखिए; पुरानी तारीख़ों पर भरोसा मत कीजिए।'],
  mcaDegree: ['What’s your bachelor’s degree? For a degree other than B.E. or B.Tech., was maths or statistics a subject in the degree?', 'మీ బ్యాచిలర్ డిగ్రీ ఏది? బీఈ లేదా బీటెక్ కాకపోతే, డిగ్రీలో మ్యాథ్స్ లేదా స్టాటిస్టిక్స్ ఉందా?', 'आपकी बैचलर डिग्री कौन सी है? अगर बीई या बीटेक नहीं है, तो क्या डिग्री में गणित या सांख्यिकी थी?'],
  mcaMath: ['Was mathematics or statistics a subject in your degree? Class 12 maths alone does not establish that for NIMCET.', 'డిగ్రీలో మ్యాథ్స్ లేదా స్టాటిస్టిక్స్ ఉందా? ఇంటర్‌లో మ్యాథ్స్ ఒక్కటే ఉంటే నిమ్‌సెట్‌కి అది సరిపోదు.', 'क्या डिग्री में गणित या सांख्यिकी थी? सिर्फ़ बारहवीं में गणित होना निमसेट की उस शर्त के लिए काफ़ी नहीं है।'],
  mcaMarks: ['What is your aggregate across all years: a percentage or CGPA out of ten? You can choose not to share a category.', 'అన్ని సంవత్సరాలు కలిపి మీ శాతం ఎంత, లేదా పది పాయింట్లలో సీజీపీఏ ఎంత? కేటగిరీ చెప్పకపోయినా పర్లేదు.', 'सभी सालों का कुल प्रतिशत या दस में से सीजीपीए बताइए। आप चाहें तो श्रेणी न बताएँ।'],
  mcaCategory: ['The minimum depends on the category. If you prefer not to share it, I can show both thresholds.', 'కనీస మార్కులు కేటగిరీ బట్టి మారతాయి. చెప్పకూడదనుకుంటే రెండు పరిమితులూ చూపిస్తాను.', 'न्यूनतम अंक श्रेणी के हिसाब से बदलते हैं। अगर आप श्रेणी नहीं बताना चाहते, मैं दोनों शर्तें दिखा सकता हूँ।'],
  mcaMeets: ['Your details meet the archived academic checks I can assess. That is not a seat offer. Confirm the remaining rules and counselling steps on the card.', 'మీ వివరాలు ఆ ఏడాది చదువు సంబంధిత నియమాలకు సరిపోతున్నాయి. సీటు ఖాయం కాదు. మిగతా నియమాలు, కౌన్సెలింగ్ వివరాలు కార్డులో చూడండి.', 'आपकी जानकारी उस साल की शैक्षणिक शर्तों से मेल खाती है। इससे सीट पक्की नहीं है। बाकी नियम और काउंसलिंग के चरण कार्ड पर देखिए।'],
  mcaBelow: ['Based on what you shared, an academic requirement in that brochure isn’t met. I’ve put the specific reason and what to check next on your card.', 'మీరు చెప్పిన వివరాలతో ఆ నోటీసులోని చదువు సంబంధిత అర్హత ఒకటి సరిపోవడం లేదు. కారణం, తర్వాత ఏం చూడాలో కార్డులో పెట్టాను.', 'आपकी जानकारी के हिसाब से उस ब्रोशर की एक शैक्षणिक शर्त पूरी नहीं होती। वजह और आगे क्या देखना है, कार्ड पर है।'],
  mcaApply: ['For the NIMCET exam form, prepare your degree mark sheets, photo, signature and ID. If you’re still taking finals, check the institute certificate format.', 'నిమ్‌సెట్ ఫారమ్ కోసం డిగ్రీ మార్కుల పత్రాలు, ఫొటో, సంతకం, ఐడీ సిద్ధం పెట్టుకోండి. ఫైనల్ పరీక్షలు ఇంకా ఉంటే, కాలేజీ ఇచ్చే సర్టిఫికెట్ ఫార్మాట్ చూడండి.', 'निमसेट फ़ॉर्म के लिए डिग्री की मार्कशीट, फ़ोटो, हस्ताक्षर और पहचान पत्र तैयार रखें। अगर फ़ाइनल परीक्षा बाकी है, तो कॉलेज के प्रमाणपत्र का फ़ॉर्मेट देखिए।'],
  mcaCounsel: ['Counselling is separate from the NIMCET exam. Check choice locking, proof of eligibility and the reporting deadline before accepting a seat.', 'నిమ్‌సెట్ పరీక్ష, కౌన్సెలింగ్ వేరు. సీటు తీసుకునే ముందు ఆప్షన్లు లాక్ చేయడం, అర్హత పత్రాలు, రిపోర్టింగ్ తేదీ చూడండి.', 'निमसेट परीक्षा और काउंसलिंग अलग हैं। सीट स्वीकार करने से पहले चॉइस लॉकिंग, पात्रता के दस्तावेज़ और रिपोर्टिंग की तारीख़ देखिए।'],
  mcaFinal: ['The 2026 brochure let final-year students apply with their institution’s proof. That is not permission to miss the final eligibility-proof deadline.', 'రెండువేల ఇరవై ఆరు నోటీసు ప్రకారం ఫైనల్ ఇయర్ విద్యార్థులు కాలేజీ పత్రంతో అప్లై చేయొచ్చు. కానీ అర్హత పత్రాల చివరి తేదీకి అది మినహాయింపు కాదు.', 'दो हज़ार छब्बीस के ब्रोशर में अंतिम साल के छात्र कॉलेज का प्रमाण देकर आवेदन कर सकते थे। इससे अंतिम प्रमाण जमा करने की तारीख़ नहीं बदलती।'],
  mcaMissing: ['The final-year certificate and proof that you passed are different. I can’t confirm that a missing final certificate will be accepted. Check with the admissions office.', 'ఫైనల్ ఇయర్ సర్టిఫికెట్, మీరు పాస్ అయినట్టు చూపించే పత్రం వేరు. డిగ్రీ సర్టిఫికెట్ లేకపోతే ఏది తీసుకుంటారో కాలేజీ అడ్మిషన్స్ ఆఫీసులో అడగండి.', 'अंतिम साल का प्रमाणपत्र और पास होने का प्रमाण अलग हैं। फ़ाइनल प्रमाणपत्र नहीं है तो क्या स्वीकार होगा, दाख़िला कार्यालय से पूछिए।'],
  tg: ['Use Telangana’s exam notice for the MCA course requirements, and the separate counselling portal for your institute, local status and documents.', 'ఎంసీఏ అర్హత కోసం తెలంగాణ పరీక్ష నోటీసు చూడండి. కాలేజీ, లోకల్ స్టేటస్, పత్రాల కోసం కౌన్సెలింగ్ సైట్ వేరుగా చూడండి.', 'एमसीए की पात्रता तेलंगाना के परीक्षा नोटिस में और कॉलेज, स्थानीय श्रेणी, व दस्तावेज़ काउंसलिंग पोर्टल पर जाँचिए।'],
  jeeBoard: ['Which year did you pass Class 12, or which year are you appearing? Exam and seat rules are separate.', 'పన్నెండో తరగతి ఏ ఏడాది పాస్ అయ్యారు? ఇంకా పరీక్ష రాయాల్సి ఉంటే, ఏ ఏడాది రాస్తారు? పరీక్ష నియమాలు, సీటు నియమాలు వేరు.', 'आपने बारहवीं किस साल पास की, या किस साल परीक्षा देने वाले हैं? परीक्षा और सीट की शर्तें अलग हैं।'],
  jeeMain: ['Your board year fits the JEE Main exam window stated on the card. That does not by itself qualify you for a college seat.', 'మీ బోర్డు పరీక్ష సంవత్సరం కార్డులోని జేఈఈ మెయిన్ పరీక్ష నియమానికి సరిపోతుంది. దాంతో కాలేజీ సీటు అర్హత ఖాయం కాదు.', 'आपकी बारहवीं का साल कार्ड पर दिए जेईई मेन के परीक्षा नियम में आता है। इससे कॉलेज की सीट की पात्रता तय नहीं होती।'],
  jeeMainOutside: ['Your board year does not fit the standard exam window for that cycle. Check recognized equivalents and other admission routes before applying.', 'మీ బోర్డు పరీక్ష సంవత్సరం ఆ జేఈఈ మెయిన్ పరీక్షకు ఇచ్చిన సాధారణ పరిధిలో లేదు. అప్లై చేసే ముందు ఇతర అడ్మిషన్ మార్గాలు చూడండి.', 'आपकी बारहवीं का साल उस जेईई मेन परीक्षा की सामान्य समय-सीमा में नहीं आता। आवेदन से पहले समकक्ष योग्यता और दूसरे रास्ते देखिए।'],
  jeeAdvanced: ['An IIT route is different: Main shortlisting first, then Advanced eligibility and registration, then separate seat allocation. Check all conditions on the card.', 'ఐఐటీ మార్గం వేరు. మొదట మెయిన్ షార్ట్‌లిస్ట్, తర్వాత అడ్వాన్స్‌డ్ అర్హత, రిజిస్ట్రేషన్, తర్వాత విడిగా సీట్ల కేటాయింపు. కార్డులో అన్ని నియమాలు చూడండి.', 'आईआईटी का रास्ता अलग है: पहले मेन की शॉर्टलिस्ट, फिर एडवांस्ड की पात्रता और रजिस्ट्रेशन, फिर अलग सीट आवंटन। कार्ड के सभी नियम देखिए।'],
  jeeApply: ['For B.Tech., use Paper One. The card lists the documents and what to save after joining the correct application session.', 'బీటెక్ కోసం పేపర్ వన్ చూడండి. సరైన సెషన్‌లో ఫారమ్ నింపేటప్పుడు కావాల్సిన పత్రాలు, భద్రంగా పెట్టుకోవాల్సినవి కార్డులో ఉన్నాయి.', 'बीटेक के लिए पेपर वन देखिए। सही सत्र में आवेदन के लिए दस्तावेज़ और जो चीज़ें सहेजनी हैं, कार्ड पर हैं।'],
  jeeCounsel: ['Exam registration is not counselling. Verify your admission eligibility, course and quota before locking choices. I can’t predict a seat from a rank alone.', 'పరీక్ష రిజిస్ట్రేషన్, కౌన్సెలింగ్ వేరు. ఛాయిస్‌లు లాక్ చేసే ముందు అర్హత, కోర్సు, కోటా చూడండి. ర్యాంకు ఒక్కటితో సీటు చెప్పలేను.', 'परीक्षा का रजिस्ट्रेशन काउंसलिंग नहीं है। चॉइस लॉक करने से पहले पात्रता, कोर्स और कोटा देखिए। सिर्फ़ रैंक से सीट नहीं बता सकता।'],
};
const spoken = key => Object.fromEntries(['en','te','hi'].map((locale,i) => [locale, SPEECH[key][i]]));
const choice = (input, label = input) => ({input,label});
const mcaCue = /\bm\s*c\s*a\b|master of computer applications|ఎంసీఏ|ఎం సి ఏ|एमसीए|एम सी ए/u;
const mbaCue = /\bm\s*b\s*a\b|ఎంబీఏ|एमबीए/u;
const nimCue = /\bnim\s*cet\b|निम(?:सेट|सैट|सीईटी)|నిమ్\s*సెట్|నిమ్సెట్|నిమ్\s*సెట్/u;
const tgCue = /\b(?:tg|ts|telangana)\s*i\s*cet\b|టీజీ\s*ఐసెట్|టీఎస్\s*ఐసెట్|टीजी\s*आईसेट/u;
const iitCue = /\bi\s*i\s*t(?:s)?\b|jee\s*(?:adv|advanced|advance)|आई\s*आई\s*टी|ఐ\s*ఐ\s*టీ/u;
const nitCue = /\b(?:nit|iiit|cfti|nits|iiits|nit\+|jee\s*(?:main|mains))\b|జేఈఈ\s*మెయిన్|जेईई\s*(?:मेन|मेंस)|एनआईटी|ఎన్\s*ఐ\s*టీ|ట్రిపుల్\s*ఐటీ|ट्रिपल\s*आईटी/u;
const jeeCue = /\bj\s*\.?\s*e\s*\.?\s*e\b|జే\s*ఈ\s*ఈ|जे\s*ई\s*ई/u;
const otherCollege = /\b(other|another|different) (?:university|college|route)|दूसर[ाेी] (?:कॉलेज|यूनिवर्सिटी)|ఇంకో (?:కాలేజీ|యూనివర్సిటీ)/u;
const intentCue = /\b(apply|eligib\w*|admission\w*|enrol\w*|counsel\w*|document\w*|can i|may i|register|registration|checklist|certificate|appearing|eligible|seat|cutoff|deadline|form|qualified|\d{4})\b|దరఖాస్తు|అప్లై|అర్హత|అడ్మిషన్|కౌన్సెలింగ్|పత్రాలు|సర్టిఫికెట్|కావాలి|आवेदन|अप्लाई|एडमिशन|पात्रता|काउंसलिंग|दस्तावेज|रजिस्ट्रेशन|चाहिए/u;
const certificateCue = /\b(?:certificate|provisional|final year|final semester)\b|సర్టిఫికెట్|ఫైనల్ ఇయర్|प्रमाणपत्र|सर्टिफिकेट|फ़ाइनल ईयर|फाइनल ईयर/u;

function routeFor(domain, text) {
  if (otherCollege.test(text)) return 'other';
  if (domain === 'mca') {
    if (tgCue.test(text) || /\btelangana colleges?\b|తెలంగాణ కాలేజీ|तेलंगाना के कॉलेज/u.test(text)) return 'tg';
    if (nimCue.test(text) || /\b(?:nit|iiit|nitw|nit colleges?|warangal)\b|एनआईटी|ఎన్\s*ఐ\s*టీ|వరంగల్|वारंगल/u.test(text)) return 'nim';
    if (/\bosmania\b|ఉస్మానియా|उस्मानिया/u.test(text)) return 'tg';
    return null;
  }
  if (iitCue.test(text)) return 'iit';
  if (nitCue.test(text)) return 'nit';
  return null;
}

function purpose(text) {
  if (/\b(?:counsel\w*|choice filling|seat allotment|reporting|seat acceptance|or cr|opening rank|closing rank|cut\s*off|rank)\b|కౌన్సెలింగ్|సీటు|ర్యాంక్|काउंसलिंग|सीट|रैंक/u.test(text)) return 'counsel';
  if (/\b(?:eligib\w*|can i|may i|allowed|qualify|\d+(?:\.\d+)?\s*(?:%|percent|cgpa))\b|అర్హత|అప్లై చేయొచ్చా|पात्रता|योग्य|कर सकता|कर सकती/u.test(text)) return 'eligibility';
  if (/\b(?:form|register|registration|apply|application|documents|checklist|deadline)\b|అప్లై|దరఖాస్తు|డాక్యుమెంట్|పత్రాలు|फ़ॉर्म|फॉर्म|रजिस्ट्रेशन|आवेदन|अप्लाई|दस्तावेज/u.test(text)) return 'apply';
  return null;
}

function years(text) {
  return [...new Set([...text.matchAll(/\b20\d{2}\b/g)].map(m => Number(m[0])))];
}

function parseMarks(text) {
  // Never interpret a rank, course year, or bare decimal as marks.
  let all = [...text.matchAll(/(?<![\d.])(\d{1,3}(?:\.\d{1,2})?)\s*(?:%|percent(?:age)?|శాతం|प्रतिशत)/gu)]
    .map(m => ({value:Number(m[1]), scale:'percent'}));
  all.push(...[...text.matchAll(/(?<![\d.])(\d{1,2}(?:\.\d{1,2})?)\s*(?:\/\s*10\b|out of (?:10|ten)\b|(?:cgpa|సీజీపీఏ|सीजीपीए)\s*(?:on a 10 point scale|out of (?:10|ten)))/gu)]
    .map(m => ({value:Number(m[1]),scale:'cgpa'})));
  all.push(...[...text.matchAll(/(?:cgpa|సీజీపీఏ|सीजीपीए)\s*(?:is|of|:)?\s*(\d(?:\.\d{1,2})?)\s*(?:\/\s*10|out of (?:10|ten))/gu)]
    .map(m => ({value:Number(m[1]),scale:'cgpa'})));
  all = all.filter((m, i, xs) => xs.findIndex(x => x.value === m.value && x.scale === m.scale) === i);
  return all.length === 1 && all[0].value <= (all[0].scale === 'percent' ? 100 : 10) ? all[0] : null;
}

function setAcademics(state, text, asked) {
  const cg = /\b(?:sc|st|pwd|sc\/st|scheduled caste|scheduled tribe)\b|ఎస్సీ|ఎస్టీ|एससी|एसटी|दिव्यांग/u;
  if (/\b(?:prefer not|rather not|skip category)\b|చెప్పను|नहीं बताना/u.test(text)) state.category = 'withheld';
  else if (cg.test(text)) state.category = 'reduced';
  else if (/\b(?:general|open|obc|ews)\b|జనరల్|सामान्य|जनरल|ओबीसी/u.test(text)) state.category = 'standard';
  if (state.domain === 'mca') {
    if (/\bb\s*\.?\s*(?:tech|e)\b|బీటెక్|बीटेक|बीई/u.test(text)) state.degree = 'be';
    else if (/\bb\s*\.?\s*(?:ca|sc|com|a)\b|three year (?:ug|degree|bachelor)|3 year (?:ug|degree|bachelor)|బీఎస్సీ|బీసీఏ|బీకాం|बीएससी|बीसीए|बीकॉम/u.test(text)) state.degree = 'other';
    else if (/\b(?:two|2) year(?:s)? (?:degree|ug|bachelor)|only (?:a )?diploma|no bachelor/u.test(text)) state.degree = 'unsupported';
    if (/\b(?:no|without|didn.t (?:study|have)) (?:degree )?(?:maths?|mathematics|statistics)|(?:maths?|mathematics) only in (?:class )?12|గణితం లేదు|गणित नहीं/u.test(text)) state.math = false;
    else if (/\b(?:maths?|mathematics|statistics) (?:in|during|as part of) (?:my )?(?:bca|bsc|degree|bachelor|graduation|ug)|\bwith (?:degree )?(?:maths?|mathematics|statistics)\b|డిగ్రీలో మ్యాథ్స్|डिग्री में गणित/u.test(text)) state.math = true;
    if (asked === 'mcaMath' && /^(?:yes|అవును|हाँ|हां)(?:[ .!,]|$)/u.test(text)) state.math = true;
    if (asked === 'mcaMath' && /^(?:no|లేదు|नहीं)(?:[ .!,]|$)/u.test(text)) state.math = false;
    const result = parseMarks(text);
    if (result) state.marks = result;
    if (/\b(?:final year|final semester|still appearing|yet to graduate)\b|ఫైనల్ ఇయర్|फ़ाइनल ईयर|फाइनल ईयर/u.test(text)) state.certificate = 'appearing';
    else if (/\b(?:haven.t|have not|not yet|not received|missing|no final)\b.{0,36}\b(?:certificate|degree)\b|\b(?:certificate|degree)\b.{0,30}\b(?:not arrived|not received|missing|pending)\b|సర్టిఫికెట్.{0,14}(?:రాలేదు|లేదు)|सर्टिफिकेट.{0,20}नहीं/u.test(text)) state.certificate = 'missing';
  } else {
    const board = /(class\s*(?:xii|12(?:th)?)|(?:my )?boards?|12th|intermediate|పన్నెండో|ఇంటర్|बारहवीं|12वीं)|\b(?:passed|appearing|appeared)\b/u;
    const boardTimes = years(text);
    // On turns containing multiple years, associate the closest one with board cues,
    // rather than treating the admission cycle as the date of passing.
    if (board.test(text) || asked === 'jeeBoard') {
      const after = text.match(/(?:first (?:sat|appeared)|passed|appearing|appeared|intermediate|class\s*(?:xii|12(?:th)?)|12th|इंटर|बारहवीं|ఇంటర్)[^20]{0,45}\b(20\d{2})\b/u);
      const boardYear = after ? Number(after[1]) : boardTimes.length === 1 && (asked === 'jeeBoard' || !state.year) ? boardTimes[0] : null;
      if (boardYear) state.boardYear = boardYear;
      if (/\b(?:not passed|failed|reappear|still appearing|will appear|will take|appearing|yet to pass)\b|ఇంకా రాయాలి|परीक्षा दूँगा|परीक्षा दूंगी|देनी है/u.test(text)) state.boardStatus = 'appearing';
      else if (/\b(?:passed|completed|cleared)\b|పాస్ అయ్యాను|పాసయ్యాను|पास हुआ|पास की|पास किया/u.test(text)) state.boardStatus = 'passed';
    }
  }
}

export function admissionsTurn(previous, raw) {
  const text = trim(raw);
  if (!text || mbaCue.test(text)) return null;
  const hasMca = mcaCue.test(text) || nimCue.test(text);
  const hasJee = jeeCue.test(text) || iitCue.test(text) || /\b(?:b\s*\.?\s*tech|engineering)\b/u.test(text) && /\b(?:nit|iiit|cfti)\b/u.test(text);
  const context = previous || null;
  const domain = hasMca ? 'mca' : hasJee ? 'jee' : context?.domain;
  if (!domain) return null;
  const started = !context || context.domain !== domain;
  // Definition queries stay in the wider catalog. Do not trap unrelated queries
  // after a guide has been opened: only accept a clear focus or a pending answer.
  const plainJee = /^(?:what is (?:the )?)?(?:j\s*\.?\s*e\s*\.?\s*e|జే\s*ఈ\s*ఈ|जे\s*ई\s*ई)[.!?]?$/u.test(text);
  if (started && !plainJee && !intentCue.test(text) && !nimCue.test(text) && !mcaCue.test(text)) return null;
  if (started && !plainJee && !hasMca && /^(?:what is|define|meaning of)\b/u.test(text) && !/\b(?:eligibility|admission|deadline|documents|application)\b/u.test(text)) return null;
  const asked = started ? null : admissionsCard(context).asks;
  const candidate = routeFor(domain,text);
  const possible = lookupEducation(text);
  if (!started && possible && !hasMca && !hasJee && !candidate &&
      (possible.type === 'scheme' || (possible.type === 'directory' && !certificateCue.test(text) && !purpose(text) && !asked) ||
       (possible.type === 'exam' && !certificateCue.test(text) && !tgCue.test(text)))) return null;
  if (!started && !hasMca && !hasJee && !candidate && !asked && !purpose(text) && !certificateCue.test(text) &&
      !/\b20\d{2}\b|%|cgpa/u.test(text)) return null;
  const state = started ? {domain,route:null,year:null,purpose:null,degree:null,math:null,marks:null,category:null,certificate:null,boardYear:null,boardStatus:null,target:null} : {...context};
  if (candidate) state.route = candidate;
  const explicitYears = years(text);
  const boardOnly = domain === 'jee' && /\b(?:class\s*(?:xii|12(?:th)?)|12th|appearing|passed|boards?)\b|बारहवीं|ఇంటర్/u.test(text) &&
    !/\b(?:jee|admission|session|counselling)\s*(?:in|for|year)?\s*20\d{2}\b/u.test(text);
  if (explicitYears.length && (asked === 'year' || (!boardOnly && asked !== 'jeeBoard') || explicitYears.length > 1)) {
    const anchored = text.match(/(?:jee(?:\s+(?:main|advanced))?|nimcet|admission|apply|for)\s*(?:for|in|year)?\s*(20\d{2})/u);
    if (anchored) state.year = Number(anchored[1]);
    else if (explicitYears.length === 1) state.year = explicitYears[0];
  }
  const focus = purpose(text);
  if (focus) {
    if (focus !== state.purpose && !certificateCue.test(text)) state.certificate = null;
    state.purpose = focus;
  }
  setAcademics(state,text,asked);
  // Transliterate only supported named target; arbitrary college names are
  // never represented as matches from another course.
  if (domain === 'mca') {
    if (/warangal|వరంగల్|वारंगल/u.test(text)) state.target = 'NIT Warangal';
    else if (/osmania|ఉస్మానియా|उस्मानिया/u.test(text)) state.target = 'Osmania University';
    else if (/nit\s+(?:trichy|tiruchirappalli)|ఎన్\s*ఐ\s*టీ ట్రిచీ|एनआईटी त्रिची/u.test(text)) state.target = 'NIT Tiruchirappalli';
  } else if (possible?.id?.startsWith('josaa-')) state.target = possible.title;
  return state;
}

const nimLinks = [
  link('NIMCET 2026 brochure · sections 2 to 4',NIM26),
  link('NIMCET official update and applications',NIM),
  link('NIMCET 2026 certificate proformas','https://nimcet.admissions.nic.in/information-bulletin/'),
  link('NIMCET counselling and schedule','https://nimcet.admissions.nic.in/schedule/'),
];
const jeeCounselling = [
  link('JoSAA business rules by year','https://josaa.nic.in/information-bulletin/'),
  link('JoSAA official opening and closing ranks','https://josaa.nic.in/or-cr/'),
  link('CSAB special rounds for NIT+','https://csab.nic.in/'),
];
const nimAcademic = 'NIMCET 2026 required a recognized B.E./B.Tech. or an eligible undergraduate degree of at least three years with mathematics or statistics as a subject. The aggregate includes all subjects across all years. The exam eligibility also specifies Indian nationality.';
const nimApply = [
  'Register using a personal email and mobile number on the official portal.',
  'Prepare a passport photo, signature, self-attested scans of all mark sheets/grade cards and certificates, and valid identification.',
  'If still sitting final examinations, obtain the Head of Institution’s appearing-candidate certificate (Annexure V).',
  'If claiming a reserved category, use the matching official proforma.',
  'Pay only through the official portal. Save application and fee confirmation; keep the admit card through admission.',
];
const nimCounsel = [
  'Download and retain the NIMCET rank card and admit card.',
  'Register for e-counselling when the announced window opens; enter and lock your institute choices.',
  'Keep the degree/eligibility proof and required category certificate ready for verification. Final degree proof and final-year appearing proof are not interchangeable.',
  'Check the allotted institute’s reporting, verification, fee, and withdrawal instructions before accepting.',
];
const jeeApply = [
  'Use your own accessible email and mobile. Confirm your identity option in the current NTA instructions.',
  'Select Paper 1 for B.E./B.Tech. and the correct session. Check spelling and school details against official records.',
  'Keep a scanned photo, signature, and Class 10 certificate/marksheet ready; check any live photograph, disability/UDID or passport upload required in your cycle.',
  'Keep Class 12 details ready; for appearing candidates, check the board roll, registration or enrolment number instructions.',
  'After payment, save the application number and downloadable confirmation page. Do not send documents or IDs to Aloka.',
];
const jeeDocs = [
  'Check the current business rules and exact institute/program restrictions before locking your choices.',
  'Save your relevant JEE rank/scorecard, Class 10 and Class 12 records, photo identification, and current category/PwD proofs if applicable.',
  'Consult the round-specific document list and upload instructions; the proper exam and Class 12 admission rules are separate.',
  'After allotment, check fee payment, online reporting, document queries and institute reporting deadlines separately.',
];

function guide(state, key, data = {}) {
  const title = state.domain === 'mca'
    ? ({nim:'MCA · NIMCET',tg:'MCA · Telangana TG ICET',other:'MCA · University-specific admissions'}[state.route] || 'MCA admissions guide')
    : ({iit:'B.Tech. · IIT / JEE Advanced',nit:'B.Tech. · NIT / IIIT / JEE Main',other:'B.Tech. · College-specific admissions'}[state.route] || 'JEE / B.Tech. admissions guide');
  const rootLinks = state.domain === 'mca'
    ? state.route === 'tg' ? [link('TG ICET official counselling',TGI),link('Telangana TG ICET exam notices','https://icet.tgche.ac.in/')]
      : state.route === 'nim' && state.year === 2026 ? nimLinks : [link('NIMCET official site',NIM),link('TG ICET official counselling',TGI)]
    : state.route === 'iit' ? [link('JEE Advanced exam criteria',state.year === 2026 ? ADV26 : ADV),link('JoSAA counselling',JOSAA)]
      : [link('NTA JEE Main official portal',JEE),link('JoSAA counselling',JOSAA)];
  return {
    title: title + (state.year ? ' · ' + state.year : '') + (state.target ? ' · ' + state.target : ''),
    summary: data.summary || '',
    nextStep: data.nextStep || SPEECH[key][0],
    links: data.links || rootLinks,
    reply: spoken(key),
    checklist: data.checklist || [],
    choices: data.choices || [],
    asks: data.asks || null,
    kind: data.kind || (data.asks ? 'question' : 'guide'),
  };
}

export function admissionsCard(state) {
  if (!state) return null;
  const mca = state.domain === 'mca';
  const card = (key,data) => guide(state,key,data);
  if (!state.route) return card(mca ? 'mcaRoute' : 'jeeRoute', {
    summary: mca ? 'The MCA entrance route depends on the institute; NIMCET and TG ICET are not interchangeable.' :
      'JEE Main and Advanced have different purposes. The intended college determines the route.',
    asks:'route', choices: mca ? [choice('NIMCET','NIT / IIIT via NIMCET'),choice('Telangana colleges','Telangana colleges'),choice('Other university')]
      : [choice('IIT'),choice('NIT'),choice('Other college')],
  });
  if (!state.year) return card('year',{summary:'Dates, eligibility, certificates and seat rules are tied to a specific admission year.',
    asks:'year',choices:[choice('2027'),choice('2026','2026 (archive)')]});
  if (state.route === 'other') return card('college', {
    summary:'A nationwide exam score only applies if your intended program accepts it. Pick the exact campus, program and category before relying on an admission requirement.',
    asks:'college',
    links:[link('AISHE institution directory','https://dashboard.aishe.gov.in/'),link('NTA official exam directory','https://nta.ac.in/')],
  });
  if (!state.purpose && !state.certificate) return card('stage', {
    summary:'An exam application, exam eligibility check and seat counselling require different documents.',
    asks:'purpose',choices:[choice('Eligibility'),choice('Exam application'),choice('Counselling')],
  });
  if (state.route === 'tg') return card(state.year === 2026 ? 'tg' : 'unknown',{
    summary: state.year === 2026
      ? 'The Telangana 2026 counselling portal lists MCA seats by programme and campus; verify accepted qualifying subjects, marks/local status and proof in the MCA notice. I have not verified the full current-cycle certificate or eligibility rule for your target institution.'
      : 'I don’t have a verified Telangana MCA notice for that cycle. Don’t carry forward another year’s cutoffs or certificate rules.',
    nextStep:'Use the entrance site for the current MCA bulletin and the counselling site for the matching document verification notice. Ask the institution whether any substitute is accepted if your certificate is missing.',
    checklist:['Target university and MCA program','Your degree/subject record and all mark sheets','Exam or rank information if already available','Current college/course allotment instructions, as applicable'],
    links:[link('TG ICET official counselling and notification',TGI),link('TG ICET exam notices','https://icet.tgche.ac.in/'),link('Osmania admissions office','https://admissions.osmania.ac.in/Home.aspx')],
  });
  if (state.route === 'nim') {
    if (state.year !== 2026) return card('unknown',{
      summary:'I could verify the NIMCET 2026 archive, not a brochure for this year. Use it only for context, not eligibility, dates, document formats or a seat prediction.',
      nextStep:'Open the official NIMCET notice for your year before you pay an exam or counselling fee.',
      links:[link('NIMCET official notices',NIM),link('NIMCET archive', 'https://nimcet.admissions.nic.in/archive/')],
    });
    if (state.certificate === 'appearing') return card('mcaFinal',{
      summary:'NIMCET 2026 permitted appearing UG candidates to apply with a certificate from the head of their institution, but still required proof of eligibility at counselling/admission no later than 30 September 2026. This deadline is historical, not current.',
      nextStep:'Look up Annexure V for the appearing-candidate format and ask your target institute how final proof is verified.',
      checklist:nimApply,
    });
    if (state.certificate === 'missing') return card('mcaMissing',{
      summary:'A final-year appearing certificate does not substitute for documents proving that you already passed. I verified the 2026 final proof requirement, not whether your particular provisional document will be accepted.',
      nextStep:'Ask the target admissions office whether it accepts your exact provisional/pass certificate and when it needs final proof.',
      checklist:['All semester/year mark sheets', 'Exact certificate you do have: provisional pass, result memo, or neither', 'Current reporting notice and proof deadline'],
    });
    if (state.purpose === 'apply') return card('mcaApply',{summary:nimAcademic + ' The following is an archived checklist for the 2026 exam application.', checklist:nimApply,
      nextStep:'Open sections 2–4 of the 2026 brochure for application and file-format details. Use the appropriate year’s official schedule for any new application.',
      choices:[choice('Check eligibility'),choice('Final year documents'),choice('Counselling')]});
    if (state.purpose === 'counsel') return card('mcaCounsel',{
      summary:'A NIMCET rank was needed for 2026 MCA admissions at participating NITs and IIITs. Actual allocation depended on rank and choices. A previous closing rank is not a guarantee.',
      nextStep:'Use the e-counselling schedule and compare the round and category in the official opening/closing ranks.',
      checklist:nimCounsel,links:[...nimLinks,link('NIMCET opening and closing ranks','https://nimcet.admissions.nic.in/or-cr/')],
      choices:[choice('Check eligibility'),choice('Exam application')],
    });
    if (!state.degree) return card('mcaDegree',{
      summary:nimAcademic,asks:'mcaDegree',
      choices:[choice('B.Tech.'),choice('BCA with maths'),choice('B.Sc. with statistics'),choice('B.Com without maths')],
    });
    if (state.degree === 'other' && state.math === null) return card('mcaMath',{summary:nimAcademic,asks:'mcaMath',
      choices:[choice('Yes','Maths / statistics in degree'),choice('No','Not in degree')]});
    if (state.degree === 'unsupported' || (state.degree === 'other' && !state.math)) return card('mcaBelow',{
      summary:nimAcademic + ' The qualification you described does not meet this archived NIMCET degree/subject check.',
      nextStep:'Look at university-specific MCA or Telangana admissions rules rather than assuming they use the same degree-subject condition.',
      links:[...nimLinks,link('TG ICET official counselling',TGI)],
    });
    const rules = '2026 aggregate thresholds: 60% or 6.5 on a 10-point scale; 55% or 6.0 for SC/ST/PwD. Percent and CGPA are not converted into each other.';
    if (!state.marks) return card('mcaMarks',{summary:rules,asks:'mcaMarks',
      choices:[choice('60%'),choice('6.5 out of 10'),choice('56%')]});
    const threshold = state.marks.scale === 'percent' ? [60,55] : [6.5,6.0];
    const marksText = state.marks.value + (state.marks.scale === 'percent' ? '%' : ' out of 10');
    if (state.category === null && state.marks.value >= threshold[1] && state.marks.value < threshold[0]) {
      return card('mcaCategory',{summary:'You reported ' + marksText + '. ' + rules,asks:'mcaCategory',
        choices:[choice('General / OBC / EWS'),choice('SC / ST / PwD'),choice('Prefer not to say')]});
    }
    if (state.category === 'withheld' && state.marks.value >= threshold[1] && state.marks.value < threshold[0]) {
      return card('mcaCategory',{summary:'You reported ' + marksText + ', which reaches the reduced threshold but not the standard threshold. ' + rules,
        nextStep:'Verify the applicable category rule privately using the official brochure. No need to share category details with Aloka.',
        choices:[choice('Exam application'),choice('Counselling')]});
    }
    const reduced = state.category === 'reduced';
    const passes = state.marks.value >= (reduced ? threshold[1] : threshold[0]);
    return card(passes ? 'mcaMeets' : 'mcaBelow',{
      summary:'You reported ' + marksText + '. ' + rules + (passes ? ' You meet the archived marks and subject checks based on the information you provided; degree recognition, nationality and rank still need verification.' : ' This is below the applicable archived threshold based on the information you provided.'),
      nextStep:passes ? 'Keep your full academic record and confirm your exact eligibility and category proof in the official notice.' :
        'Recalculate the aggregate across all years. If correct, check another MCA route with its own published requirements.',
      checklist:passes ? ['All years’ mark sheets or grade cards','Degree recognition and applicable category proof','Relevant year’s rank and separate counselling registration'] : [],
      choices:[choice('Exam application'),choice('Counselling')],
    });
  }
  if (![2026,2027].includes(state.year)) return card('unknown',{
    summary:'I don’t have a verified JEE bulletin for that year. Do not assume a passing-year window, 75% rule, dates or document requirements from a different cycle.',
    links:[link('NTA JEE Main official portal',JEE),link('Official JEE Advanced portal','https://jeeadv.ac.in/'),link('JoSAA',JOSAA)],
  });
  const main = link('JEE Main ' + state.year + ' NTA information bulletin',state.year === 2027 ? JEE27 : JEE26);
  const adv = link('JEE Advanced ' + state.year + ' eligibility',state.year === 2027 ? ADV : ADV26);
  if (state.purpose === 'counsel') return card('jeeCounsel',{
    summary: state.route === 'iit'
      ? 'For IITs, the JEE Advanced rank and JoSAA academic admission rules both matter. JEE Main alone does not secure an IIT seat. ' + (state.year === 2027 ? 'The 2027 IIT admission-criteria page did not yet publish definitive criteria at verification.' : 'Use the archived 2026 business rules, not a later cycle’s criteria.')
      : 'For NIT+ B.E./B.Tech. seats, check JEE Main Paper 1 and the exact JoSAA academic/subject rules. NTA’s overview distinguishes taking JEE Main from admission and lists 75% or board top-20-percentile as the general benchmark; verify current exemptions, category, subject and institute rules separately.',
    nextStep:'Open the current JoSAA business rules, then use official opening/closing ranks by branch, seat pool, category and round. Past ranks do not predict admission.',
    links:[...(state.route === 'iit' ? [adv] : [main]),...jeeCounselling],checklist:jeeDocs,
    choices:[choice('Check eligibility'),choice('Exam application')],
  });
  if (state.purpose === 'apply') return card(state.route === 'iit' ? 'jeeAdvanced' : 'jeeApply',{
    summary:state.route === 'iit'
      ? 'Start with Main Paper 1 for Indian-route shortlisting. Eligible shortlisted candidates must then register separately for JEE Advanced; a rank does not automatically apply for a seat.'
      : 'Use the Main registration portal and latest session-specific notice. Paper 1 is for B.E./B.Tech. An application confirmed for one session does not mean both sessions were paid for.',
    nextStep:state.route === 'iit' ? 'Check the official Advanced registration and document notice once the shortlist is available. Use the linked NTA bulletin for Main registration.' :
      'Open the NTA documents page for the session-specific notice and latest form corrections; do not assume the original dates still apply.',
    checklist:state.route === 'iit' ? ['JEE Main application/score details','Class 10/12 or equivalent record', 'Current exam-specific certificate formats if claiming category/PwD','Track separate Main, Advanced and JoSAA registration steps'] : jeeApply,
    links:[main,...(state.route === 'iit' ? [adv] : []),link('NTA latest JEE Main notices and application','https://jeemain.nta.nic.in/documents/')],choices:[choice('Check eligibility'),choice('Counselling')],
  });
  if (state.route === 'iit') return card('jeeAdvanced',{
    summary:'For the published Indian/OCI-PIO(I) exam route, JEE Advanced ' + state.year + ' requires JEE Main B.E./B.Tech. shortlisting and checks age, a maximum of two attempts in consecutive years, first Class 12 appearance with PCM, and previous IIT/IISc admission. First appearance is generally ' + (state.year - 1) + ' or ' + state.year + '; read the board-result-date exception in the official rule. ' +
      (state.boardYear ? 'You reported Class 12 in ' + state.boardYear + '; that alone cannot establish all five criteria.' : ''),
    nextStep:'Review all five eligibility criteria and then use the separate admission/JoSAA rules for the intended IIT program.',
    checklist:['JEE Main Paper 1 shortlisting status','First Class 12 appearance year and Physics/Chemistry/Mathematics','Age, attempts and any previous IIT/IISc admission'],
    links:[adv,main,link('JoSAA business rules','https://josaa.nic.in/information-bulletin/')],
    choices:[choice('Exam application'),choice('Counselling')],
  });
  const proof = 'The NTA bulletin allows candidates who passed Class 12 or equivalent in ' + (state.year - 2) + ' or ' + (state.year - 1) + ', or are appearing in ' + state.year + ', subject to its qualifying-examination rules. NTA has no exam age limit, but institutes may have their own admission criteria.';
  if (!state.boardYear || !state.boardStatus) return card('jeeBoard',{summary:proof,
    asks:'jeeBoard',links:[main,link('JoSAA seat admission rules','https://josaa.nic.in/information-bulletin/')],
    choices:[choice('Passed Class 12 in ' + (state.year - 1)),choice('Appearing for Class 12 in ' + state.year)]});
  const fits = state.boardStatus === 'passed'
    ? state.boardYear >= state.year - 2 && state.boardYear <= state.year
    : state.boardYear === state.year;
  return card(fits ? 'jeeMain' : 'jeeMainOutside',{
    summary:'You reported ' + (state.boardStatus === 'passed' ? 'passing in ' : 'appearing in ') + state.boardYear + '. ' + proof +
      ' This checks only the board-year condition for sitting the exam; it does not validate the marks, subject or category criteria for an NIT+ seat.',
    nextStep:fits ? 'Open Chapter 3 of the official bulletin, then separately verify the JoSAA business rules for your course and year.' :
      'Check Chapter 3 before paying for this exam; if the standard year window does not fit, verify other state or university admission routes.',
    links:[main,link('JoSAA seat admission rules','https://josaa.nic.in/information-bulletin/')],
    choices:[choice('Exam application'),choice('Counselling')],
  });
}

export function admissionsSpeech() {
  return Object.values(SPEECH).flatMap(bundle => ['en','te','hi'].map((locale,index) => ({locale,text:bundle[index]})));
}
