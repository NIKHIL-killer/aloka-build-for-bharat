// Exact historical EAPCET counselling cells, not college marks or seat predictions.
import tgFirst from './cutoff-tg-first.js';
import tgSecond from './cutoff-tg-second.js';
import tgFinal from './cutoff-tg-final.js';
import apArchive from './cutoff-ap-archive.js';

const links = {
  tg:{label:'Official Telangana MPC counselling',url:'https://tgeapcet.nic.in/'},
  ap:{label:'Official Andhra Pradesh counselling',url:'https://eapcet-sche.aptonline.in/EAPCET/'},
  apArchive:{label:'Official AP EAPCET 2024 last-rank workbook',url:'https://apsche.ap.gov.in/Pdf/APEAMCET2024LASTRANKDETAILSNONSW.XLS'},
  apExam:{label:'AP EAPCET 2026 engineering booklet (ranking)',url:'https://cets.apsche.ap.gov.in/EAPCET/PDF/APEAPCET2026_Instruction_Booklet_Engineering_V4.pdf'},
};
const sourceLink = (label,file) => ({label,url:'https://tgeapcet.nic.in/files/' + file});
const register = {
  tg:{
    first:{label:'First phase', year:2025, data:tgFirst, link:sourceLink('Official TG 2025 first-phase last ranks','TGEAPCET_2025_LASTRANKS_FirstPhase.pdf')},
    second:{label:'Second phase', year:2025, data:tgSecond, link:sourceLink('Official TG 2025 second-phase last ranks','TGEAPCET_2025_LASTRANKS_SecondPhase.pdf')},
    final:{label:'Final phase', year:2025, data:tgFinal, link:sourceLink('Official TG 2025 final-phase last ranks','TGEAPCET_2025_FINALPHASE_LASTRANKS.pdf')},
  },
  ap:{archive:{label:'Published end-of-web-counselling archive (no named phase)',year:2024,data:apArchive,link:links.apArchive}},
};

const academic = {
  CSE:'Computer Science and Engineering (core CSE)', CSM:'Computer Science and Engineering (AI and Machine Learning)',
  CSD:'Computer Science and Engineering (Data Science)', CSC:'Computer Science and Engineering (Cyber Security)',
  CSI:'Computer Science and Engineering (Internet of Things)', AIM:'Artificial Intelligence and Machine Learning',
  AID:'Artificial Intelligence and Data Science', ECE:'Electronics and Communication Engineering',
  EEE:'Electrical and Electronics Engineering', CIV:'Civil Engineering', MEC:'Mechanical Engineering',
  INF:'Information Technology', IT:'Information Technology', CHE:'Chemical Engineering',
  BIO:'Biotechnology', EIE:'Electronics and Instrumentation Engineering', MET:'Metallurgical Engineering', DS:'Data Science',
};
const branchHints = {
  CSE:['computer science engineering','computer science and engineering','core cse','computer science','c s e','సీఎస్ఈ','सिएसई','सीएसई'],
  CSM:['cse aiml','cse ai ml','cse artificial intelligence and machine learning','cse artificial intelligence machine learning','ai and ml specialization','సీఎస్ఈ ఏఐ ఎంఎల్','सीएसई एआई एमएल'],
  CSD:['cse data science','cse ds','సీఎస్ఈ డేటా సైన్స్','सीएसई डेटा साइंस'],
  CSC:['cse cyber security','cse cybersecurity','సీఎస్ఈ సైబర్ సెక్యూరిటీ','सीएसई साइबर सिक्योरिटी'],
  CSI:['cse iot','cse internet of things'], AIM:['ai and ml','aiml','ai ml','artificial intelligence and machine learning'],
  AID:['ai and data science','artificial intelligence and data science'], ECE:['electronics and communication','e c e','ఈసీఈ','ईसीई'],
  EEE:['electrical and electronics','e e e','ఈఈఈ','ईईई'], CIV:['civil engineering','civil','సివిల్','सिविल'],
  MEC:['mechanical engineering','mechanical','మెకానికల్','मैकेनिकल'],INF:['information technology','i t','ఐటీ','आईटी'],
  CHE:['chemical engineering','chemical'], BIO:['biotechnology'],EIE:['electronics and instrumentation'],
};
const columns = {
  tg:['OC','BC-A','BC-B','BC-C','BC-D','BC-E','SC-I','SC-II','SC-III','ST','EWS'],
  ap:['OC','SC','ST','BC-A','BC-B','BC-C','BC-D','BC-E','EWS'],
};
const examName = {tg:'TG EAPCET',ap:'AP EAPCET'};
const yearFor = {tg:2025,ap:2024};
const hint = (input,label=input) => ({input,label});

const spoken = {
  exam:['Was that Telangana EAPCET or Andhra Pradesh EAPCET?', 'అది తెలంగాణ ఈఏపీసెట్‌నా, ఆంధ్రప్రదేశ్ ఈఏపీసెట్‌నా?', 'यह तेलंगाना ईएपीसीईटी था या आंध्र प्रदेश ईएपीसीईटी?'],
  marks:['The college archive publishes counselling ranks, not marks. I can’t convert your marks into an exact rank or predict a seat.', 'కాలేజీల జాబితాలో కౌన్సెలింగ్ ర్యాంకులు ఉంటాయి, మార్కులు కాదు. మార్కులను ఖచ్చితమైన ర్యాంకుగా మార్చలేను, సీటు వస్తుందనీ చెప్పలేను.', 'कॉलेज के पुराने रिकॉर्ड में काउंसलिंग रैंक हैं, अंक नहीं। मैं अंकों से सटीक रैंक या सीट नहीं बता सकता।'],
  year:['Which admission year do you want? The year shown on the card is the archive I can check.', 'మీకు ఏ అడ్మిషన్ సంవత్సరం కావాలి? కార్డులో చూపించిన ఏడాది అధికారిక పాత జాబితాను చూడగలను.', 'आप किस साल का दाख़िला देख रहे हैं? कार्ड पर दिए साल का आधिकारिक पुराना रिकॉर्ड मैं देख सकता हूँ।'],
  archive:['I don’t have the exact official archive for that year and phase. I won’t substitute data from another round or year.', 'ఆ ఏడాది, ఆ రౌండ్‌కు సంబంధించిన అధికారిక జాబితా నా దగ్గర లేదు. వేరే రౌండ్ లేదా ఏడాది వివరాలు దీనికి వాడను.', 'उस साल और दौर का सटीक आधिकारिक रिकॉर्ड मेरे पास नहीं है। मैं किसी दूसरे दौर या साल का आँकड़ा उसकी जगह नहीं दूँगा।'],
  phase:['Which counselling phase should I use: first, second, or final?', 'ఏ కౌన్సెలింగ్ రౌండ్ కావాలి? మొదటిదా, రెండోదా, చివరిదా?', 'काउंसलिंग का कौन-सा दौर देखें: पहला, दूसरा या अंतिम?'],
  college:['Tell me the full college name with its city, or the college code from the official options list.', 'కాలేజీ పూర్తి పేరు, ఊరు చెప్పండి. లేదా అధికారిక ఆప్షన్ లిస్ట్‌లో ఉన్న కాలేజీ కోడ్ చెప్పండి.', 'कॉलेज का पूरा नाम और शहर, या आधिकारिक विकल्प सूची का कॉलेज कोड बताइए।'],
  branch:['Which exact branch? Core computer science and its specializations are separate rows.', 'ఏ బ్రాంచ్ కావాలి? కోర్ కంప్యూటర్ సైన్స్, దాని స్పెషలైజేషన్లకు వేర్వేరు ర్యాంకులు ఉంటాయి.', 'कौन-सी सटीक ब्रांच? कोर कंप्यूटर साइंस और उसकी स्पेशलाइज़ेशन की अलग पंक्तियाँ हैं।'],
  category:['Which category column should I check? You only need to tell me the column label.', 'ఏ కేటగిరీ కాలమ్ చూడాలి? కాలమ్ పేరు మాత్రమే చెప్పండి.', 'किस श्रेणी का कॉलम देखें? आपको सिर्फ़ कॉलम का नाम बताना है।'],
  gender:['Should I use the published Boys column, Girls column, or show both?', 'లిస్ట్‌లో ఉన్న బాయ్స్ కాలమ్, గర్ల్స్ కాలమ్ లేదా రెండూ చూపించాలా?', 'प्रकाशित बॉयज़ कॉलम, गर्ल्स कॉलम, या दोनों दिखाऊँ?'],
  region:['The archive lists more than one allotment region for this campus. Which exact region column do you need?', 'ఈ క్యాంపస్‌కి ఒకటి కంటే ఎక్కువ అలాట్‌మెంట్ ప్రాంతాలు ఉన్నాయి. ఏ ప్రాంతం కావాలి?', 'इस कैंपस के लिए एक से ज़्यादा आवंटन क्षेत्र हैं। आपको कौन-सा क्षेत्र चाहिए?'],
  shortlist:['I found historical ranks for your selected branch and category. The shortlist is on the card. These are past results, not seat offers.', 'మీరు ఎంచుకున్న బ్రాంచ్, కేటగిరీకి పాత ర్యాంకులు దొరికాయి. కొన్ని కాలేజీలు కార్డులో ఉన్నాయి. ఇవి పాత వివరాలు, సీటు హామీ కాదు.', 'आपकी चुनी हुई ब्रांच और श्रेणी की पिछली रैंक मिलीं। सूची कार्ड पर है। ये पुराने नतीजे हैं, सीट की गारंटी नहीं।'],
  row:['I found the exact historical last rank. It’s on the card with the source. This is not a prediction or a seat offer.', 'మీరు అడిగిన పాత చివరి ర్యాంక్ దొరికింది. అధికారిక లింక్‌తో కార్డులో ఉంది. ఇది సీటు అంచనా కాదు.', 'सटीक पिछली अंतिम रैंक मिल गई। स्रोत के साथ कार्ड पर है। इससे सीट की भविष्यवाणी या पुष्टि नहीं होती।'],
  missing:['I couldn’t verify an exact rank for that combination. The official source is on the card. I haven’t filled in the gap with a different row.', 'ఆ వివరాలకు సరిపోయే ర్యాంక్ దొరకలేదు. అధికారిక లింక్ కార్డులో ఉంది. వేరే వరుసలోని ర్యాంకును దీనికి వాడలేదు.', 'इन सभी विकल्पों के लिए सटीक रैंक नहीं मिली। आधिकारिक स्रोत कार्ड पर है। मैंने उसकी जगह दूसरी पंक्ति नहीं लगाई।'],
};
const reply = name => Object.fromEntries(['en','te','hi'].map((loc,i)=>[loc,spoken[name][i]]));
const fold = raw => String(raw ?? '').normalize('NFKC').toLowerCase().replace(/[౦-౯०-९]/gu,n=>String(n.codePointAt(0)-(n >= '౦'?3174:2406)))
  .replace(/[\u200c\u200d]/gu,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
const contains = (text,word) => (' '+text+' ').includes(' '+fold(word)+' ');
const examine = /\b(?:eapcet|eamcet|eap set|eam set|e a p c e t)\b|ఈఏపీసెట్|ఎంసెట్|ईएपीसीईटी|ईएएमसीईटी|ईएएमसेट/u;
const cutoffIntent = /\b(?:cut ?offs?|last ranks?|closing ranks?|ranks?|marks?|score|seat|cut off marks|admission chance)\b|కటాఫ్|కట్ ఆఫ్|చివరి ర్యాంకు|ర్యాంక్|మార్కులు|సీటు|कटऑफ|कट ऑफ|अंतिम रैंक|सीट|अंक|रैंक/u;
const marksCue = /\b(?:marks?|score|out of 160)\b|మార్కులు|మార్క్|अंक|मार्क्स|स्कोर/u;
const ranksCue = /\b(?:ranks?|closing rank|last rank)\b|ర్యాంకు|ర్యాంక్|रैंक/u;
const specificExam = {
  tg:/\b(?:tg|ts|telangana)(?:\s+(?:eapcet|eamcet|eap set))?\b|తెలంగాణ|టీజీ|టీఎస్|तेलंगाना|टीजी/u,
  ap:/\b(?:ap|andhra pradesh|andhra)(?:\s+(?:eapcet|eamcet|eap set))?\b|ఆంధ్రప్రదేశ్|ఆంధ్ర ప్రదేశ్|ఏపీ|आंध्र प्रदेश|एपी/u,
};

const establishedAliases = {
  tg:{CBIT:['cbit','chaitanya bharathi','chaitanya bharati','సీబీఐటీ','చైతన్య భారతి','सीबीआईटी'],
    JNTH:['jntuh','jntuh college of engineering hyderabad','jntu hyderabad','jntuh kukatpally','జేఎన్టీయూ హైదరాబాద్','जेएनटीयू हैदराबाद'],
    VJEC:['vnr','vnr vjiet','vnrvjiet','vignana jyothi','vnr vignana jyothi','వీఎన్ఆర్','విజ్ఞాన జ్యోతి','वीएनआर'],
    OUCE:['osmania university','osmania','ouce','osmania engineering','ఉస్మానియా యూనివర్సిటీ','ఉస్మానియా','उस्मानिया'],
    VASV:['vasavi','vasavi engineering','వాసవి','वासवी'], CVRH:['cvr college','cvr','సీవీఆర్','सीवीआर'],
    MGIT:['mgit','mahatma gandhi institute of technology'],VJIT:['vjit','vidya jyothi institute of technology'],
    GRRR:['griet','gokaraju rangaraju','goka raju ranga raju'], MVSR:['mvsr','maturi venkata subba rao'],
  },
  ap:{JNTK:['jntuk','jntu kakinada','jntuk college of engineering kakinada','జేఎన్టీయూ కాకినాడ','जेएनटीयू काकीनाडा'],
    JNTA:['jntua','jntu anantapur','jntu ananthapuram','జేఎన్టీయూ అనంతపురం'],
    AUCE:['andhra university','andhra university college of engineering','auce','ఆంధ్ర యూనివర్సిటీ','आंध्र यूनिवर्सिटी'],
    VSVT:['vasireddy venkatadri','vvit'],SRKR:['srkr','sagi rama krishnam raju'],
    GVP:['gayatri vidya parishad','gvp college of engineering'], SVUC:['sv university','sri venkateswara university','svuce','శ్రీ వెంకటేశ్వర యూనివర్సిటీ'],
  },
};
const knownCollegeId = {cbit:'CBIT',jntuh:'JNTH',vnr:'VJEC','ou-engineering':'OUCE',vasavi:'VASV'};
const byPhase = (exam,phase) => register[exam]?.[phase];
const allBranches = new Set(Object.values(register).flatMap(bundle=>Object.values(bundle).flatMap(table=>table.data.rows.map(row=>row[1]))));
const allNames = {
  tg:Object.assign({},tgFirst.names,tgSecond.names,tgFinal.names),
  ap:apArchive.names,
};
function nameEntries(exam) {
  const names = allNames[exam] || {};
  return Object.entries(names).map(([code,[name,city]])=>{
    const lower = fold(name).replace(/ (?:autonomous|university autonomous|autonomy)$/u,'');
    const variants = [code, name, lower, ...(establishedAliases[exam]?.[code] || [])];
    if (city && lower.split(' ').length <= 8) variants.push(lower+' '+city);
    return {code,name,city,aliases:[...new Set(variants.map(fold))].filter(a=>a.length>=3)};
  });
}
const choicesByExam = {tg:nameEntries('tg'),ap:nameEntries('ap')};

function campus(exam,text,col) {
  if (!exam) return null;
  const matches = [];
  for (const entry of choicesByExam[exam]) for(const alias of entry.aliases) {
    if (contains(text,alias) || /[\u0c00-\u0c7f]$/u.test(alias) && ['లో','కి','గురించి'].some(suffix=>contains(text,alias+suffix))) {
      const cityBoost = contains(text,entry.city) && fold(entry.city) !== alias ? 20 : 0;
      matches.push([entry.code,alias.length+cityBoost,alias]);
    }
  }
  matches.sort((a,b)=>b[1]-a[1]);
  if (matches.length) {
    const tied = [...new Set(matches.filter(i=>i[1]===matches[0][1]).map(i=>i[0]))];
    return tied.length===1?{code:tied[0]}:{candidates:tied};
  }
  const code = typeof col==='string' ? (knownCollegeId[col] ?? col.toUpperCase()) :
    knownCollegeId[col?.id] ?? knownCollegeId[col?.catalogId] ?? col?.code;
  return code && allNames[exam][code] ? {code} : null;
}
function detectBranch(text, scopeNames) {
  const variants = {};
  for (const branch of allBranches) {
    variants[branch] = [...(branch === 'IT' && text !== 'it' ? [] : [branch]), ...(branchHints[branch]||[]), ...(scopeNames?.[branch]?[scopeNames[branch]]:[])];
  }
  let best=null, len=0;
  for (const [code,options] of Object.entries(variants)) for (const alias of options) {
    const normalized=fold(alias);
    if (normalized.length>len && contains(text,normalized)) { best=code; len=normalized.length; }
  }
  return best;
}
function detectCategory(exam,text) {
  if(/\b(?:pwd|ph|cap|ncc|sports quota|minority)\b|దివ్యాంగ|दिव्यांग/u.test(text)) return 'SPECIAL';
  if(/\b(?:ews|oc ews)\b|ఈడబ్ల్యూఎస్|ईडब्ल्यूएस/u.test(text)) return 'EWS';
  if(/\b(?:open|general|oc)\b|ఓసీ|జనరల్|ओसी|जनरल/u.test(text)) return 'OC';
  const bc = text.match(/\b(?:bc\s*([a-e])|backward class\s+([a-e]))\b/u) ||
    text.match(/బీసీ\s*(ఏ|బీ|సీ|డీ|ఈ)|बीसी\s*(ए|बी|सी|डी|ई)/u);
  if (bc) return 'BC-'+({ఏ:'A',బీ:'B',సీ:'C',డీ:'D',ఈ:'E',ए:'A',बी:'B',सी:'C',डी:'D',ई:'E'}[bc[1]||bc[2]]??(bc[1]||bc[2]).toUpperCase());
  if (/\b(?:st|scheduled tribe)\b|ఎస్టీ|एसटी/u.test(text)) return 'ST';
  if (/\b(?:sc|scheduled caste)(?: i{1,3}| [123])?\b|ఎస్సీ|एससी/u.test(text)) {
    const group = text.match(/\bsc\s*(iii|ii|i|3|2|1)\b/u)?.[1];
    return exam==='tg' ? (group ? 'SC-'+({1:'I',2:'II',3:'III'}[group] || group.toUpperCase()) : 'SC') :
      group ? 'UNPUBLISHED' : 'SC';
  }
  return null;
}
function detectPhase(text) {
  if(/\b(?:first|1st|phase 1|round 1|one|r1)\b|మొదటి|पहला|पहले/u.test(text)) return 'first';
  if(/\b(?:second|2nd|phase 2|round 2|two|r2)\b|రెండో|दूसरा|दूसरे/u.test(text)) return 'second';
  if(/\b(?:spot|special phase|phase 3|round 3|third|3rd)\b|మూడో|स्पॉट|तीसरा/u.test(text)) return 'not-listed';
  if(/\b(?:final|last phase|last round)\b|చివరి రౌండ్|ఫైనల్|अंतिम दौर|फाइनल/u.test(text)) return 'final';
  if(/\b(?:published archive|end of web counselling|archived ranks)\b/u.test(text)) return 'archive';
  return null;
}
function detectColumn(text) {
  if(/\b(?:both|either|all columns)\b|రెండూ|दोनों/u.test(text)) return 'both';
  if(/\b(?:girls?|female|women|woman)\b|అమ్మాయి|గర్ల్స్|लड़की|गर्ल्स/u.test(text)) return 'girls';
  if(/\b(?:boys?|male|men|man)\b|అబ్బాయి|బాయ్స్|लड़का|बॉयज़/u.test(text)) return 'boys';
  return null;
}
function detectYear(text) {
  const found=[...new Set(text.match(/\b20\d{2}\b/g)||[])];return found.length===1?Number(found[0]):null;
}
function detectRegion(text) {
  return text.match(/\b(?:allotment region|region|quota)\s+(au|svu|sw|ou|ur)\b/u)?.[1]?.toUpperCase() ||
    (/^(?:au|svu|sw|ou|ur)$/u.test(text)?text.toUpperCase():null);
}
function parseUserRank(raw) {
  const clean=String(raw).normalize('NFKC').replace(/[౦-౯०-९]/gu,n=>String(n.codePointAt(0)-(n >= '౦'?3174:2406)))
    .replace(/(?<=\d),(?=\d)/g,'');
  const prefixed=clean.match(/(?:^(?:my )?rank\s*(?:is|of|:)?\s*|\b(?:my (?:eapcet |eamcet )?rank|i (?:got|scored|have) (?:a )?rank)(?:\s*(?:is|of|:))?\s*|నా (?:ర్యాంకు|ర్యాంక్)\s*|मेरी रैंक\s*)(\d{1,7})(?:\s*(k|thousand)\b)?/iu);
  const suffixed=clean.match(/(?:^(?:i got |i have )?|\bi (?:got|have|scored)\s+)(\d{1,7})(?:\s*(k|thousand)\b)?\s+(?:rank|ర్యాంక్|ర్యాంకు|रैंक)(?:\s|[.,?]|$)/iu);
  const match=prefixed||suffixed;
  const value=match?Number(match[1])*(match[2]?1000:1):null;
  return value>0 && value<=5000000?{value, phrase:fold(match[0])}:null;
}
const rankFormatting = new Intl.NumberFormat('en-IN');
const rankText = n=>rankFormatting.format(n);
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function unpack(s,i) {
  const n=i*3;
  return (alphabet.indexOf(s[n]) * 4096 + alphabet.indexOf(s[n+1]) * 64 + alphabet.indexOf(s[n+2])) || null;
}
function getRows(table,exam,code,branch) {
  return table?.data.rows.filter(r=>r[0]===code&&(!branch||r[1]===branch)) || [];
}
function labels(state) {
  return [examName[state.exam],state.year,state.phase && byPhase(state.exam,state.phase)?.label,
    state.code,state.branch,state.category,state.column,state.region].filter(Boolean).join(' · ');
}

/** Initiates only an explicit EAPCET cutoff question or a named local college cutoff
 * question; existing conversational state is a separate opt-in at the integration. */
export function collegeCutoffTurn(raw,previous=null,{college=null}={}) {
  const text = fold(raw);
  if (!text) return null;
  const mentionsExam = examine.test(text);
  const tg = specificExam.tg.test(text), ap = specificExam.ap.test(text);
  const explicitExam = tg === ap ? null : tg ? 'tg' : 'ap';
  const hasCutoff = cutoffIntent.test(text);
  const ranked = parseUserRank(raw);
  const shortlistRequest=/\b(?:what|which|any|list|suggest|shortlist|show|find|recommend)\b.{0,40}\bcolleges?\b|\b(?:what|which|where)\b.{0,20}\bseat\b|ఏ (?:ఏ )?కాలేజీలు?|కళాశాలలు|कौन से कॉलेज|कौन सा कॉलेज|कॉलेजों की सूची/u.test(text);
  const qualifying = /\b(?:qualifying (?:marks?|score|percent(?:age)?)|(?:minimum|passing) marks (?:to qualify|for the exam)|exam pass marks)\b|ఉత్తీర్ణత మార్కులు|అర్హత మార్కులు|क्वालिफाइंग मार्क्स|पास होने के अंक/u;
  if(qualifying.test(text) && !/\b(?:college|branch|seat|last rank|closing rank)\b|కాలేజీ|సీటు|सीट|कॉलेज/u.test(text)) return null;
  const matchesTg = hasCutoff && campus('tg',text,college);
  const matchesAp = hasCutoff && campus('ap',text,college);
  if (!previous && (!(mentionsExam || matchesTg || matchesAp || (ranked && shortlistRequest)) || !hasCutoff)) return null;
  // Explicit unrelated requests exit the archive rather than reusing stale facts.
  if (previous && !mentionsExam && !hasCutoff &&
      /\b(?:mba|mca|jee|cuet|gate|neet|scholarships?|vidyalaxmi|resume|jobs?)\b|ఎంబీఏ|ఎంసీఏ|स्कॉलरशिप/u.test(text)) return null;
  const state={exam:null, year:null, phase:null, code:null, branch:null, category:null,column:null,region:null,marks:false,userRank:null,campuses:null,shortlist:false,...previous};
  const exam=explicitExam ?? state.exam ?? (matchesTg && !matchesAp ? 'tg' : matchesAp && !matchesTg ? 'ap' : null);
  if (state.exam && exam && exam!==state.exam) {
    Object.assign(state,{year:null,phase:null,code:null,campuses:null,branch:null,category:null,column:null,region:null,userRank:null});
  }
  state.exam=exam;
  if(ranksCue.test(text) || /^(?:historical ranks|show ranks)$/u.test(text)) state.marks=false;
  else if(marksCue.test(text)) state.marks=true;
  if(ranked) {
    state.userRank=ranked.value;
    state.marks=false;
  }
  if(state.userRank && shortlistRequest) {
    Object.assign(state,{shortlist:true,code:null,campuses:null});
  }
  // A literal such as "my rank is 2024" is not the year unless it was
  // supplied independently in the same question.
  const matchedYear=detectYear(ranked?text.replace(ranked.phrase,' '):text);
  if(matchedYear) state.year=matchedYear;
  const phase=hasCutoff || /\b(?:phase|round|archive)\b|రౌండ్|दौर/u.test(text) ||
    /^(?:first|second|final|third|one|two|r1|r2|మొదటి|రెండో|ఫైనల్|पहला|दूसरा|फाइनल)$/u.test(text)
    ?detectPhase(text.replace(/\b(?:first|second|final) year\b/gu,'')):null;
  if(phase) Object.assign(state,{phase,region:phase!==state.phase?null:state.region});
  const replacement=/\b(?:instead|different college|another college|switch college|which campus|new college)\b|వేరే కాలేజీ|दूसरा कॉलेज/u.test(text) ||
    /\b(?:at|in|for) (?!the same\b|this\b|that\b|a\b|an\b|any\b|which\b|every\b)(?:\S+ ){1,4}(?:college|university|institute)\b/u.test(text) ||
    /(?:^| )(?:[\p{L}\p{M}]+ ){1,2}(?:college|university|institute) (?:cutoff|cut off|last rank)(?: |$)/u.test(text) &&
    !/\b(?:that|this|same|previous|my) (?:college|university|institute)\b/u.test(text);
  const named=campus(state.exam,text,null);
  const found=named ?? (replacement || state.shortlist ? null : campus(state.exam,text,college));
  if (found?.code) {
    if(state.code && found.code!==state.code) {state.branch=null;state.region=null;}
    state.code=found.code; state.campuses=null;
    if(named?.code) state.shortlist=false;
  } else if(found?.candidates) {
    state.code=null; state.branch=null; state.region=null; state.campuses=found.candidates;
  } else if(state.exam && replacement) {
    state.code=null;state.branch=null;state.region=null;state.campuses=null;
  }
  const data=byPhase(state.exam,state.phase)?.data ?? (state.exam==='tg'?tgFinal:null);
  const branch=detectBranch(text,data?.branches);
  if(branch) { if (branch!==state.branch) state.region=null;state.branch=branch; }
  const cat=detectCategory(state.exam,text);
  if(cat) state.category=cat;
  const column=detectColumn(text);
  if(column) state.column=column;
  const reg=detectRegion(text);
  if(reg) state.region=reg;
  if(previous && !hasCutoff && !mentionsExam && !explicitExam && !ranked && !matchedYear && !phase &&
      !named && !replacement && !branch && !cat && !column && !reg) return null;
  return state;
}

export function collegeCutoffCard(state) {
  if(!state) return null;
  const {exam,year,code,branch,category,column,region,marks}=state;
  const activePhase = state.phase || (exam==='ap'?'archive':null);
  const table=byPhase(exam,activePhase);
  const institute = (table?.data.names ?? {})[code] ?? allNames[exam]?.[code];
  const sources = [links[exam] || links.tg,...(!exam?[links.ap]:[])];
  if (table) sources.unshift(table.link);
  const availableLink = exam==='tg'? register.tg.final.link : exam==='ap'?links.apArchive : null;
  const card=(key,summary,options={})=>({
    id:'eapcet-cutoff',type:'cutoff',kind:options.asks?'question':'guide',
    title:options.title || (institute ? (institute[0]+' · '+(examName[exam]??'EAPCET')) : ((examName[exam]??'EAPCET')+' · Historical last ranks')),
    summary,nextStep:options.nextStep || spoken[key][0],links:options.links || sources,
    reply:reply(key),checklist:options.checklist||[],choices:options.choices||[],
    asks:options.asks || null,coordinates:options.coordinates || null,historicalRank:options.historicalRank ?? null,
    shortlist:options.shortlist ?? null,status:key,
  });
  if(marks) {
    const reason = 'There is no official college-level “marks cutoff” in these counselling tables. They publish historical last allotted ranks; qualifying marks, test marks, percentile, and admission rank are not interchangeable.';
    return card('marks',reason+(exam==='ap'?' The AP EAPCET 2026 exam booklet also weights normalized test marks and qualifying-exam marks in preparing the rank.':''),
      {links:[...sources,...(exam==='ap'?[links.apExam]:[])],choices:[hint('Historical ranks','Check historical ranks')],
      nextStep:'Use your official rank card for your actual rank. If you only have marks, don’t substitute an estimated rank or assume a seat.'});
  }
  if(!exam) return card('exam','Telangana and Andhra Pradesh have different exams and archives.',
    {asks:'exam',choices:[hint('TG EAPCET','Telangana'),hint('AP EAPCET','Andhra Pradesh')]});
  const archiveHint=exam==='tg'?'Telangana 2025 first, second and final phases are available here.':'Andhra Pradesh 2024 end-of-web counselling is available here; its workbook does not name an individual phase.';
  if(!year) return card('year',archiveHint,{asks:'year',choices:[hint(String(yearFor[exam]),String(yearFor[exam])+' (archive)')]});
  if(year!==yearFor[exam] || (exam==='ap'&&activePhase!=='archive') || activePhase==='not-listed' || activePhase && !table) {
    return card('archive','No source for the exact year and phase requested is bundled. '+archiveHint,
      {links:[links[exam],...(availableLink?[availableLink]:[])],choices:[hint(String(yearFor[exam])+(exam==='ap'?' published archive':''),'Use '+yearFor[exam]+' archive')],
      nextStep:'Check the latest official counselling notice for the requested year and phase. An older last rank cannot predict this intake.'});
  }
  if(!activePhase) return card('phase',archiveHint,{asks:'phase',
    choices:[hint('First phase'),hint('Second phase'),hint('Final phase')]});
  if(state.shortlist && state.userRank) {
    const branchList=[...new Set(table.data.rows.map(row=>row[1]))];
    if(!branch) return card('branch','To compare your rank of '+rankText(state.userRank)+', choose the exact engineering branch (not an entire degree).',
      {asks:'branch',choices:['CSE','CSM','CSD','ECE','EEE','CIV','MEC','INF'].filter(b=>branchList.includes(b)).map(b=>hint(b,academic[b]))});
    if(!category || exam==='tg'&&category==='SC') return card('category','Choose the exact category column for your historical comparison.',
      {asks:'category',choices:(exam==='tg'&&category==='SC'?['SC-I','SC-II','SC-III']:columns[exam]).map(c=>hint(c))});
    const cat=columns[exam].indexOf(category);
    if(cat<0) return card('missing','The archive does not report that special quota or category. A rank against another category would be misleading.');
    if(!column) return card('gender','Choose which published Boys/Girls column to compare; both can be displayed.',
      {asks:'column',choices:[hint('Boys column'),hint('Girls column'),hint('Both columns')]});
    let candidateRows=table.data.rows.filter(row=>row[1]===branch);
    if(exam==='ap'&&!region) return card('region','Choose the actual allotment region (A_REG) from the official archive. This is not necessarily the location of the campus.',
      {asks:'region',choices:[...new Set(candidateRows.map(row=>row[2]))].map(c=>hint('Allotment region '+c,c))});
    if(exam==='ap') candidateRows=candidateRows.filter(row=>row[2]===region);
    const offsets=column==='both'?[0,1]:column==='girls'?[1]:[0];
    const identified=candidateRows.map(row=>{
      const ranks=Object.fromEntries(offsets.map(i=>[i===1?'girls':'boys',unpack(row[exam==='tg'?3:5],2*cat+i)]));
      const applicable=Object.values(ranks).filter(n=>n>=state.userRank);
      const [title,city]=table.data.names[row[0]];
      return {code:row[0],title,city,branch,category,column,region:exam==='ap'?row[2]:null,ranks,
        closest:applicable.length?Math.min(...applicable):null,evidence:exam==='tg'?'PDF page '+row[2]:'spreadsheet row '+row[4]};
    }).filter(item=>item.closest!==null).sort((a,b)=>a.closest-b.closest || a.code.localeCompare(b.code));
    const shortlist=identified.slice(0,6);
    const qualifiers=examName[exam]+' '+year+' · '+table.label+' · '+(table.data.branches?.[branch]||academic[branch]||branch)+' · '+category+
      (exam==='ap'?' · Allotment region '+region:'');
    const list=shortlist.map(item=>item.code+' · '+item.title+' · '+item.city+': '+
      Object.entries(item.ranks).map(([c,n])=>(c==='girls'?'Girls':'Boys')+' '+(n?rankText(n):'not available')+
        (n>=state.userRank?' (within historical last rank)':'')).join('; ')+' · '+item.evidence);
    if(!shortlist.length) return card('missing',qualifiers+'. No archived rows in the requested columns had a reported last rank of '+rankText(state.userRank)+' or higher. This is not a statement about current seats.');
    return card('shortlist',qualifiers+'. Your reported rank '+rankText(state.userRank)+' was numerically within at least one selected column’s last rank for '+identified.length+
      ' archived campus row'+(identified.length===1?'':'s')+'. Showing up to six closest historical thresholds, not a ranking of colleges or a prediction.',
      {title:examName[exam]+' · Historical shortlist',checklist:list,shortlist,
        nextStep:'Check the source and current seat matrix, eligibility and quota before choosing. Past ranks cannot guarantee a seat.'});
  }
  if(state.campuses?.length) return card('college','More than one campus fits that name. Choose or say the exact code.',
    {asks:'college',choices:state.campuses.map(i=>hint(i,allNames[exam][i]?.[0]+' · '+i))});
  if(!code) return card('college','The college code must be from the same exam, year and counselling phase.',
    {asks:'college',choices:(exam==='tg'?['CBIT','JNTH','VJEC','OUCE']:['JNTK','AUCE','ACET']).filter(c=>table.data.names[c]).map(c=>hint(c,table.data.names[c][0]+' · '+c))});
  if(!branch) {
    const options=[...new Set(getRows(table,exam,code).map(r=>r[1]))];
    if(!options.length) return card('missing','That institute does not have a verified row in the selected statement. Check the exact college code, year and phase.');
    return card('branch','Branch codes in this archive are not interchangeable. Select the exact program.',
      {asks:'branch',choices:options.slice(0,12).map(c=>hint(c,(table.data.branches?.[c]||academic[c]||c)+' · '+c))});
  }
  let rows=getRows(table,exam,code,branch);
  if(!rows.length) return card('missing','No row in this official statement matches both '+code+' and '+branch+'. '+archiveHint,
    {choices:[...new Set(getRows(table,exam,code).map(r=>r[1]))].slice(0,10).map(c=>hint(c))});
  if(!category || exam==='tg'&&category==='SC') return card('category',
    exam==='tg' && category==='SC' ? 'This Telangana 2025 statement reports separate SC-I, SC-II and SC-III columns, not one combined SC cutoff.' :
    'The historical last rank depends on the exact category reported in the published statement.',
    {asks:'category',choices:(exam==='tg'&&category==='SC'?['SC-I','SC-II','SC-III']:columns[exam]).map(c=>hint(c))});
  const colIndex=columns[exam].indexOf(category);
  if(colIndex<0) return card('missing','The selected statement does not publish a verified rank column for that category or special quota.',
    {nextStep:'Check the issuing authority’s separate notice for disability, CAP, NCC, sports, minority or other special categories.'});
  if(!column) return card('gender','The official statement publishes separate Boys and Girls columns. The source also notes girls are eligible for Boys seats; verify the official rules for your situation.',
    {asks:'column',choices:[hint('Boys column'),hint('Girls column'),hint('Both columns')]});
  if(exam==='ap'&&rows.length>1&&!region) return card('region','The AP worksheet contains multiple allocation rows for this exact campus and branch.',
    {asks:'region',choices:[...new Set(rows.map(r=>r[2]))].map(c=>hint('Allotment region '+c,c))});
  if(exam==='ap'&&region) rows=rows.filter(row=>row[2]===region);
  if(rows.length!==1) return card('missing','The official statement does not have exactly one row for the requested campus, branch and allotment region.');
  const row=rows[0];
  const dataIndex=exam==='tg'?3:5;
  const ranks=column==='both'?{boys:unpack(row[dataIndex],2*colIndex),girls:unpack(row[dataIndex],2*colIndex+1)}:
    {[column]:unpack(row[dataIndex],2*colIndex+(column==='girls'?1:0))};
  const place=institute?.[1] ? ' · '+institute[1] : '';
  const branchName=table.data.branches?.[branch]||academic[branch]||branch;
  const sourceLocation=exam==='tg'?'PDF page '+row[2]:'spreadsheet row '+row[4];
  const details=examName[exam]+' '+year+' · '+table.label+' · '+code+place+' · '+branchName+' ('+branch+') · '+category+
    (exam==='ap'?' · Allotment region '+row[2]+'; institute region '+row[3]:'');
  const evidence=exam==='tg'?{...table.link,url:table.link.url+'#page='+row[2],label:table.link.label+' · page '+row[2]}:table.link;
  const coordinates={exam,year,phase:activePhase,code,branch,category,column,region:exam==='ap'?row[2]:null,sourceLocation};
  const displayed=Object.entries(ranks).map(([name,n])=>(name==='boys'?'Boys':'Girls')+' '+(n?'last rank '+rankText(n):'column not published/applicable')).join('; ');
  const compare=state.userRank ? ' Your reported rank is '+rankText(state.userRank)+'. This is a historical comparison only, not eligibility or admission guidance.':'';
  const any=Object.values(ranks).some(Number.isInteger);
  return card(any?'row':'missing',details+'. '+displayed+'.'+compare,
    {nextStep:'Check the source at '+sourceLocation+'. These historical ranks exclude some special quotas and do not establish a later cutoff or guarantee a seat.',
    checklist:[labels(state), sourceLocation, 'MPC web counselling archive; not exam marks.'],
    links:[evidence,links[exam]],coordinates,historicalRank:column==='both'?ranks:ranks[column]});
}

export function collegeCutoffSpeech() {
  return Object.values(spoken).flatMap(bundle=>['en','te','hi'].map((locale,index)=>({locale,text:bundle[index]})));
}
export const cutoffCoverage = Object.freeze(Object.fromEntries(Object.entries(register).flatMap(([exam,s])=>Object.entries(s).map(([phase,p])=>[exam+'-'+phase,{year:p.year,rows:p.data.rows.length,institutes:Object.keys(p.data.names).length}]))));
