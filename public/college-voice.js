// The college registry is grounded in the public catalog and JoSAA archives.
// Phonetic similarity produces a clarification, never a definitive admission claim.
import {josaaInstitutes} from './josaa-2026.js';
import {lookupEducation} from './catalog.js';

const norm = value => String(value ?? '').normalize('NFKC').toLowerCase()
  .replace(/[\u200c\u200d]/gu,'')
  .replace(/[^\p{L}\p{M}\p{N}]+/gu,' ')
  .replace(/\b(?:i\s+i\s+i\s+t)\b/gu,'iiit').replace(/\b(?:i\s+i\s+t)\b/gu,'iit')
  .replace(/\b(?:n\s+i\s+t)\b/gu,'nit').replace(/\b(?:i\s+i\s+s\s+c)\b/gu,'iisc')
  .replace(/ఎన్\s*ఐ\s*(?:టి|టీ)|एन\s*आई\s*टी/gu,'nit')
  .replace(/ట్రిపుల్\s*ఐ\s*టీ|ట్రిపుల్\s*ఐటీ|ट्रिपल\s*आई\s*टी|आई\s*आई\s*आई\s*टी/gu,'iiit')
  .replace(/ఐ\s*ఐ\s*టీ|आई\s*आई\s*टी/gu,'iit')
  .replace(/\s+/gu,' ').trim();

const aliasesByCode = {
  101:['IIT Bhubaneswar', 'IIT Bhubaneshwar','ఐఐటీ భువనేశ్వర్','आईआईटी भुवनेश्वर'],
  102:['IIT Bombay','IIT Mumbai','ఐఐటీ ముంబై','ఐఐటీ బాంబే','आईआईटी बॉम्बे','आईआईटी मुंबई'],
  103:['IIT Mandi','ఐఐటీ మండి','आईआईटी मंडी'],
  104:['IIT Delhi','ఐఐటీ ఢిల్లీ','आईआईटी दिल्ली'],
  105:['IIT Indore','ఐఐటీ ఇండోర్','आईआईटी इंदौर'],
  106:['IIT Kharagpur','ఐఐటీ ఖరగ్‌పూర్','आईआईटी खड़गपुर'],
  107:['IIT Hyderabad','IIT Hyd','IITH','ఐఐటీ హైదరాబాద్','ఐఐటీ హైదరాబాదు','आईआईटी हैदराबाद'],
  108:['IIT Jodhpur','आईआईटी जोधपुर'],109:['IIT Kanpur','ఐఐటీ కాన్పూర్','आईआईटी कानपुर'],
  110:['IIT Madras','IIT Chennai','ఐఐటీ మద్రాస్','ఐఐటీ చెన్నై','आईआईटी मद्रास','आईआईटी चेन्नई'],
  111:['IIT Gandhinagar','आईआईटी गांधीनगर'],112:['IIT Patna','आईआईटी पटना'],
  113:['IIT Roorkee','आईआईटी रुड़की'],114:['IIT Dhanbad','IIT ISM','IIT ISM Dhanbad','आईआईटी धनबाद'],
  115:['IIT Ropar','आईआईटी रोपड़'],116:['IIT BHU','IIT Varanasi','आईआईटी बीएचयू','आईआईटी वाराणसी'],
  117:['IIT Guwahati','आईआईटी गुवाहाटी'],118:['IIT Bhilai','आईआईटी भिलाई'],
  119:['IIT Goa','ఐఐటీ గోవా','आईआईटी गोवा'],120:['IIT Palakkad','आईआईटी पालक्काड'],
  121:['IIT Tirupati','ఐఐటీ తిరుపతి','आईआईटी तिरुपति'],122:['IIT Jammu','आईआईटी जम्मू'],
  123:['IIT Dharwad','आईआईटी धारवाड़'],
  124:['IISc Bengaluru','IISc','IISc Bangalore','Indian Institute of Science Bengaluru','ఐఐఎస్సీ','आईआईएससी'],
  201:['NIT Jalandhar','एनआईटी जालंधर'],202:['MNIT Jaipur','NIT Jaipur','एनआईटी जयपुर'],
  203:['MANIT Bhopal','NIT Bhopal','Maulana Azad NIT','एनआईटी भोपाल'],
  204:['MNNIT Allahabad','NIT Allahabad','MNNIT Prayagraj','NIT Prayagraj','एनआईटी इलाहाबाद','एनआईटी प्रयागराज'],
  205:['NIT Agartala','एनआईटी अगरतला'],206:['NIT Calicut','NIT Kozhikode','एनआईटी कालीकट'],
  207:['NIT Delhi','ఎన్‌ఐటీ ఢిల్లీ','एनआईटी दिल्ली'],208:['NIT Durgapur','एनआईटी दुर्गापुर'],
  209:['NIT Goa','एनआईटी गोवा'],210:['NIT Hamirpur','एनआईटी हमीरपुर'],
  211:['NIT Karnataka','NIT Surathkal','NITK','NITK Surathkal','ఎన్‌ఐటీ సూరత్కల్','एनआईटी सुरथकल'],
  212:['NIT Meghalaya','एनआईटी मेघालय'],213:['NIT Nagaland','एनआईटी नागालैंड'],
  214:['NIT Patna','एनआईटी पटना'],215:['NIT Puducherry','NIT Pondicherry','एनआईटी पुदुचेरी'],
  216:['NIT Raipur','एनआईटी रायपुर'],217:['NIT Sikkim','एनआईटी सिक्किम'],
  218:['NIT Arunachal Pradesh','एनआईटी अरुणाचल प्रदेश'],219:['NIT Jamshedpur','एनआईटी जमशेदपुर'],
  220:['NIT Kurukshetra','एनआईटी कुरुक्षेत्र'],221:['NIT Manipur','एनआईटी मणिपुर'],
  222:['NIT Mizoram','एनआईटी मिजोरम'],223:['NIT Rourkela','NIT Raurkela','ఎన్‌ఐటీ రూర్కెలా','ఎన్ ఐ టీ రౌర్కెలా','एनआईटी राउरकेला','एनआईटी राउरकेल़ा'],
  224:['NIT Silchar','एनआईटी सिलचर'],225:['NIT Srinagar','एनआईटी श्रीनगर'],
  226:['NIT Tiruchirappalli','NIT Trichy','NITT','NIT Tiruchi','ఎన్‌ఐటీ ట్రిచీ','ఎన్‌ఐటీ తిరుచ్చి','एनआईटी त्रिची','एनआईटी तिरुचिरापल्ली'],
  227:['NIT Uttarakhand','एनआईटी उत्तराखंड'],
  228:['NIT Warangal','NITW','NIT W','ఎన్‌ఐటీ వరంగల్','ఎన్ ఐ టి వరంగల్','వరంగల్ ఎన్ ఐ టీ','వరంగల్ ఎన్ ఐ టి','एनआईटी वारंगल','वारंगल एनआईटी','एनआईटी वरंगल'],
  229:['SVNIT Surat','NIT Surat','SVNIT','एनआईटी सूरत'],230:['VNIT Nagpur','NIT Nagpur','VNIT','एनआईटी नागपुर'],
  231:['NIT Andhra Pradesh','NIT AP','NIT Tadepalligudem','ఎన్‌ఐటీ ఆంధ్రప్రదేశ్','ఎన్ ఐ టీ ఏపీ','एनआईटी आंध्र प्रदेश'],
  232:['IIEST Shibpur','IIEST','आईआईईएसटी शिबपुर'],301:['IIIT Gwalior','ABV IIITM','ABV IIITM Gwalior'],
  302:['IIIT Kota','ट्रिपल आईटी कोटा'],303:['IIIT Guwahati','ट्रिपल आईटी गुवाहाटी'],
  304:['IIIT Kalyani'],305:['IIIT Sonipat','IIIT Sonepat','IIIT Kilohrad'],306:['IIIT Una'],
  307:['IIIT Sri City','IIIT Sricity','ట్రిపుల్ ఐటీ శ్రీ సిటీ'],308:['IIIT Vadodara','IIIT Vadodara Gandhinagar','IIITV'],
  309:['IIIT Allahabad','IIIT Prayagraj'],310:['IIITDM Kancheepuram','IIITDM Chennai'],
  311:['IIITDM Jabalpur','IIIT Jabalpur'],313:['IIIT Manipur','IIIT Senapati'],314:['IIIT Tiruchirappalli','IIIT Trichy'],
  315:['IIIT Lucknow'],316:['IIIT Dharwad'],317:['IIITDM Kurnool','IIIT Kurnool','ట్రిపుల్ ఐటీ కర్నూలు'],
  318:['IIIT Kottayam'],319:['IIIT Ranchi'],320:['IIIT Nagpur'],321:['IIIT Pune'],322:['IIIT Bhagalpur'],
  323:['IIIT Bhopal'],324:['IIIT Surat'],325:['IIIT Agartala'],326:['IIIT Raichur'],
  327:['IIIT Vadodara International Campus Diu','IIIT Vadodara Diu','IIITVICD','IIIT Diu'],
  402:['BIT Mesra','BIT Ranchi','बिट मेसरा'],405:['IITRAM Ahmedabad','IITRAM'],410:['SLIET Longowal','SLIET'],
  413:['SPA Bhopal'],414:['SPA Delhi','SPA New Delhi'],415:['SPA Vijayawada'],
  420:['IIIT Naya Raipur','IIIT Raipur'],421:['University of Hyderabad','Hyderabad Central University','HCU','యూనివర్సిటీ ఆఫ్ హైదరాబాద్','हैदराबाद विश्वविद्यालय'],
  422:['PEC Chandigarh','Punjab Engineering College'],423:['JNU Delhi','JNU','जेएनयू दिल्ली'],
  424:['IIIT Bhubaneswar','IIIT Bhubaneshwar'],425:['CIT Kokrajhar'],427:['GKCIET Malda'],
  430:['NIFTEM Kundli'],431:['NIFTEM Thanjavur'],432:['NERIST Itanagar'],433:['IIHT Varanasi'],
  434:['CSVTU Bhilai'],435:['ICT IOC Bhubaneswar','ICT Mumbai Odisha campus'],436:['NEHU Shillong'],
  440:['BIT Deoghar'],441:['BIT Patna'],442:['IIHT Salem'],443:['GSV Vadodara'],451:['SGSITS Indore'],
};

function institution(id,title,mention,aliases) {
  return {id,title,mention,aliases:[...new Set([title,mention,...aliases].map(norm))]};
}
const entries = josaaInstitutes.map(([code,title]) => {
  const aliases = aliasesByCode[code] || [];
  const pretty = aliases[0] || title;
  // Preserve the exact institute name in the official source and use the
  // familiar name only where it is explicitly listed as an alias.
  return institution('josaa-'+code,pretty,pretty,[title,'institute code '+code,...aliases]);
});
entries.push(
  institution('ou-engineering','Osmania University','Osmania University',
    ['osmania','ousmania','osmania engineering','osmania btech','ouce','ఓయూ','ఉస్మానియా','ఓస్మానియా','ఉస్మానియా యూనివర్సిటీ','उस्मानिया','ओस्मानिया','उस्मानिया यूनिवर्सिटी']),
  institution('kakatiya','Kakatiya University','Kakatiya University',[
    'Kakatiya Warangal','Kakatiya','కాకతీయ యూనివర్సిటీ','కాకతీయ విశ్వవిద్యాలయం',
    'काकतीय यूनिवर्सिटी','काकतीय विश्वविद्यालय','काकतिया यूनिवर्सिटी']),
  institution('ugee','IIIT Hyderabad','IIIT Hyderabad',['IIITH','IIIT Hyd','International Institute of Information Technology Hyderabad','Triple IT Hyderabad','ట్రిపుల్ ఐటీ హైదరాబాద్','ट्रिपल आईटी हैदराबाद']),
  institution('jntuh','JNTU Hyderabad','JNTU Hyderabad',['JNTUH','JNTU in Hyderabad','Jawaharlal Nehru Technological University Hyderabad','జేఎన్టీయూ హైదరాబాద్','జేఎన్టీయూహెచ్','जेएनटीयू हैदराबाद']),
  institution('cbit','Chaitanya Bharathi Institute of Technology (CBIT)','CBIT',['Chaitanya Bharathi','Chaitanya Bharati','సీబీఐటీ','చైతన్య భారతి','सीबीआईटी']),
  institution('vnr','VNR Vignana Jyothi Institute (VNR VJIET)','VNR VJIET',['VNR','VNRVJIET','Vignana Jyothi','వీఎన్ఆర్','విజ్ఞాన జ్యోతి','वीएनआर']),
  institution('vasavi','Vasavi College of Engineering','Vasavi College of Engineering',['Vasavi','వాసవి','वासवी']),
  institution('bitsat-pilani','BITS Pilani · Pilani campus','BITS Pilani Pilani campus',['BITS Pilani Rajasthan','BITS Pilani Pilani campus','బిట్స్ పిలాని','बिट्स पिलानी']),
  institution('bitsat-goa','BITS Pilani · Goa campus','BITS Goa',['BITS Pilani Goa campus','BITS Goa campus','బిట్స్ గోవా','बिट्स गोवा']),
  institution('bitsat-hyd','BITS Pilani · Hyderabad campus','BITS Hyderabad',['BITS Pilani Hyderabad campus','BITS Hyderabad campus','బిట్స్ హైదరాబాద్','बिट्स हैदराबाद']),
  institution('viteee-vellore','VIT · Vellore campus','VIT Vellore',['Vellore Institute of Technology Vellore','వీఐటీ వెల్లూర్','वीआईटी वेल्लोर']),
  institution('viteee-chennai','VIT · Chennai campus','VIT Chennai',['వీఐటీ చెన్నై','वीआईटी चेन्नई']),
  institution('viteee-ap','VIT-AP University','VIT AP',['VIT Andhra Pradesh','VIT Amaravati','వీఐటీ ఏపీ','वीआईटी एपी']),
  institution('viteee-bhopal','VIT Bhopal University','VIT Bhopal',['వీఐటీ భోపాల్','वीआईटी भोपाल']),
  institution('srmjeee','SRM Institute of Science and Technology','SRM University',['SRMIST','SRM KTR','SRM University','ఎస్ ఆర్ ఎం యూనివర్సిటీ','एसआरएम यूनिवर्सिटी']),
);
const byID = new Map(entries.map(entry=>[entry.id,entry]));
// Institution-owned links. Central entrance forms remain on the source card.
const campusSites = {
  'bitsat-pilani':'https://www.bits-pilani.ac.in/pilani/',
  'bitsat-goa':'https://www.bits-pilani.ac.in/goa/',
  'bitsat-hyd':'https://www.bits-pilani.ac.in/hyderabad/',
  'viteee-vellore':'https://vit.ac.in/',
  'viteee-chennai':'https://chennai.vit.ac.in/',
  'viteee-ap':'https://www.vitap.ac.in/ug-pg-admissions',
  'viteee-bhopal':'https://vitbhopal.ac.in/',
};
const publicCandidates = new Map();
for (const {id,title,mention:guideMention} of entries) {
  const catalogId = id.startsWith('bitsat-') ? 'bitsat' : id.startsWith('viteee-') ? 'viteee' : id;
  const candidateMentions = [guideMention,
    ...(id.startsWith('josaa-') ? ['institute code ' + id.slice(6)] : []),
    ...(id === 'ou-engineering' ? ['Osmania engineering'] : []),
    ...(id === 'vnr' ? ['VNR'] : []),
  ];
  // Prefer a natural canonical alias where it lands on the right existing
  // card; the participant code is the reliable option for rarer institutes.
  const mention = candidateMentions.find(term=>lookupEducation(term)?.id===catalogId) || guideMention;
  const scope = campusSites[id] ? {
    title, label:'Official campus site', url:campusSites[id],
    summary: 'This card is for ' + title + '. Branch availability, fees and admission requirements must be checked for this campus and your intake. A central entrance-exam form does not confirm a seat.',
    nextStep: 'Verify the program on the campus site and follow the central admissions notice for your year. Do not rely on the rules for a different campus.',
  } : null;
  publicCandidates.set(id,{id,title,mention,guideMention,catalogId,scope});
}
const publicCandidate = entry => publicCandidates.get(entry.id);
const table = new Map();
for (const entry of entries) for (const a of entry.aliases) {
  if (!a || a.length < 3) continue;
  if (!table.has(a)) table.set(a,[]);
  table.get(a).push(entry);
}

const scriptsBalance = {
  // Common place names used after an acoustic institute-family substitution.
  warangal: ['warangal','warangel','warangol','warrangal','వారంగల్','వరంగల్','वारंगल','वरंगल'],
  hyderabad:['hyderabad','hyd','హైదరాబాద్','हैदराबाद'],
  delhi:['delhi','dilli','ఢిల్లీ','दिल्ली','दिल्ली'],
  trichy:['trichy','tiruchirappalli','ట్రిచీ','తిరుచ్చి','त्रिची','तिरुचिरापल्ली'],
  goa:['goa','గోవా','गोवा'],
  patna:['patna','పాట్నా','पटना'],
  pune:['pune','పుణే','पुणे'],
};
const normalizeSlug = text => {
  let s = ' ' + norm(text) + ' ';
  for (const [slug,aliases] of Object.entries(scriptsBalance)) {
    for (const alias of aliases) {
      s = s.replaceAll(' '+ norm(alias)+' ', ' '+slug+' ');
    }
  }
  return s.trim();
};
const countryWords = /\b(?:what|which|colleges|list|show|find|top|best|compare)\b|కాలేజీలు|कॉलेजों/u;
const context = /\b(?:college|university|institute|campus|admission|eligibility|application|apply|degree|b\s*tech|mca|mba|counsell?ing|fees?)\b|కాలేజీ|యూనివర్సిటీ|క్యాంపస్|అడ్మిషన్|ఎంబీఏ|ఎంసీఏ|కౌన్సెలింగ్|कॉलेज|यूनिवर्सिटी|कैंपस|दाख़िला|एडमिशन|एमसीए|एमबीए/u;
const replacement = /\b(?:not that (?:college|one)|different (?:college|institute|university)|another (?:college|institute|university)|change (?:the )?college|switch (?:college|to)|i meant|actually (?:the )?(?:college|university)|instead of|i said)\b|వేరే కాలేజీ|నేను చెప్పింది|दूसरा कॉलेज|मेरा मतलब/u;

function hitResult(kind, candidates, reason, text) {
  return {kind,candidates:[...new Map(candidates.map(c=>[c.id,publicCandidate(c)])).values()],asked:text,reason};
}

function exactHits(raw) {
  const text = ' ' + norm(raw) + ' ';
  const found = [];
  for (const [name,matches] of table) {
    let where = text.indexOf(' '+name+' ');
    if (where < 0 && /[\u0c00-\u0c7f]$/u.test(name)) {
      const suffixes = ['లో','లోని','కి','కు','ని','ను','తో','నుంచి','నుండి','గురించి'];
      for (const suffix of suffixes) {
        where = text.indexOf(' '+name+suffix+' ');
        if (where >= 0) break;
      }
    }
    if (where < 0) continue;
    // Ignore a name explicitly negated at the start of a clause. A genuine
    // multi-college / comparison question reaches the ambiguous route.
    if (/(?:^| )(?:not|instead of|except) $/u.test(text.slice(0,where+1))) continue;
    found.push({from:where,to:where+name.length+1,matches});
  }
  const exact = new Map();
  for (const hit of found) if (!found.some(longer =>
    longer.from <= hit.from && longer.to >= hit.to &&
    (longer.from < hit.from || longer.to > hit.to))) {
    for (const entry of hit.matches) exact.set(entry.id,entry);
  }
  return [...exact.values()];
}

function distance(left,right) {
  const a = Array.from(left), b = Array.from(right);
  let prev = Array.from({length:b.length+1},(_,i)=>i);
  for (let i=0;i<a.length;i++) {
    const row = [i+1];
    for (let j=0;j<b.length;j++) {
      row[j+1] = Math.min(prev[j+1]+1,row[j]+1,prev[j]+(a[i]===b[j] ? 0 : 1));
    }
    prev = row;
  }
  return prev.at(-1);
}
const genericNames = new Set(['iit','nit','iiit','iiitdm','college','institute','university','technology','engineering','science','india','campus','central','state','national','indian','delhi','goa','patna','pune']);
const familyRE = /\b(iit|nit|iiit|iiitdm)\b/u;

function structuredFuzzy(raw, strict) {
  const normalized = normalizeSlug(raw);
  const text = normalized.slice(0,320).split(' ');
  const found = new Map();
  const add = (entry,score) => {
    if (score < (found.get(entry.id)?.score ?? Infinity)) found.set(entry.id,{entry,score});
  };
  for (const entry of entries) {
    for (const originalName of entry.aliases) {
      const name = normalizeSlug(originalName);
      const parts = name.split(' ');
      if (parts.length < 2 || parts.length > 5 || name.length < 8 || /^institute code/u.test(name)) continue;
      if (entry.id === 'josaa-228' && /\bwarangal\b/u.test(normalized) && /\b(?:id|nd|nid|n t|i d)\b/u.test(normalized)) {
        add(entry,1);
        continue;
      }
      const family = name.match(familyRE)?.[1];
      if (!family && (!strict || parts.every(word=>genericNames.has(word)))) continue;
      if (family && !text.includes(family)) continue;
      for (let start=0;start+parts.length<=text.length;start++) {
        const subset = text.slice(start,start+parts.length);
        const query = subset.join(' ');
        if (family && !subset.includes(family)) continue;
        if (subset.some(word=>word.length>26)) continue;
        // For mixed-language clips, require an actually similar distinctive
        // location, not just the shared acronym or identical generic tokens.
        const distinctive = parts.some((word,position) => word.length > 4 &&
          !genericNames.has(word) && subset[position]?.length > 4 && distance(word,subset[position]) <= 2);
        if (!distinctive) continue;
        const score = distance(name,query);
        if (score > 0 && score <= Math.min(3,Math.floor(name.length * 0.23))) add(entry,score);
      }
    }
  }
  return [...found.values()].sort((a,b)=>a.score-b.score || a.entry.id.localeCompare(b.entry.id));
}

/**
 * Never substitute previous: it is accepted for call-site convenience, not
 * used as evidence of the new name. Resolve a positive mention, or if a
 * specific college was requested, produce a safe clarification.
 */
export function resolveCollegeVoice(raw,{previous=null,strict=false,fromVoice=false}={}) {
  const text = norm(raw).slice(0,320);
  if (!text) return null;
  let exact = exactHits(raw);
  const bareAmbiguous = /^(?:vit|bits pilani|bits|jntu|jnt university|ou|o u|iiit vadodara|niftem)(?:\b|$)/u;
  const multiRequest = /\b(?:compare|both|vs|versus|difference between)\b|రెండూ|పోల్చి|दोनों|में अंतर/u.test(text);
  // A short base-name match cannot pick a VIT/BITS campus or distinguish the
  // similarly named JoSAA entries without a campus identifier.
  const hasBits = /\bbits(?: pilani)?\b/u.test(text), hasVit = /\bvit\b/u.test(text);
  if ((hasBits || hasVit) && exact.length === 0) {
    const campuses = entries.filter(entry=>entry.id.startsWith(hasBits ? 'bitsat-' : 'viteee-'));
    return hitResult('ambiguous',campuses,'campus',text);
  }
  if (/\biiit vadodara\b/u.test(text) && !/\b(?:diu|gandhinagar|international campus)\b/u.test(text) &&
      exact.length===1 && exact[0].id==='josaa-308') {
    return hitResult('ambiguous',[byID.get('josaa-308'),byID.get('josaa-327')],'campus',text);
  }
  if (exact.length === 1 && replacement.test(text)) {
    const previousID = typeof previous === 'string' ? previous : previous?.id;
    if (previousID && exact[0].id === previousID &&
        /\b(?:not|instead of|except)\b/u.test(text)) exact = [];
  }
  if (exact.length > 1) return hitResult('ambiguous',exact,multiRequest ? 'comparison' : 'multiple',text);
  if (exact.length === 1) return hitResult('exact',exact,'explicit',text);

  // Observed speech output. Do not equate 'IIT Warangal' with 'NIT Warangal'
  // as an exact name; require the user to confirm the alternative.
  const slugs = normalizeSlug(raw);
  if (fromVoice && /\bnit\s+(?:warrenville|warrenwell)\b/u.test(slugs) &&
      !/\b(?:not|except|instead of)\s+nit\s+(?:warrenville|warrenwell)\b/u.test(slugs)) {
    return hitResult('confirm',[byID.get('josaa-228')],'heard-nearby',text);
  }
  const idWarrant = /(?:^| )(?:id|i d|nd|n d|nt|n t|iit|nid) (?:warrant|warant|warangal|warrangal|warangol)(?: |$)/u;
  const indicNear =
    /(?:नट|निट|नित|नीत|एनटी|एनट|एन ट|आईडी|आई डी|एन आइ टी)\s*(?:वारंगल|वरंगल|वारंगळ|वारनगल)/u.test(text) ||
    /(?:ఎన్టి|ఎన్టీ|ఐడి|ఐడీ|ఎన్ టీ)\s*(?:వరంగల్|వారంగల్)/u.test(text);
  if ((fromVoice || strict || context.test(text) ||
      /^(?:नट|निट|नित|नीत|एनटी|एनट) (?:वारंगल|वरंगल)$/u.test(text)) && indicNear)
    return hitResult('confirm',[byID.get('josaa-228')],'heard-nearby',text);
  if ((fromVoice || strict || context.test(text) || /^(?:id|i d|nd|n d|nt|n t|iit|nid) (?:warrant|warant|warangal|warrangal|warangol)$/u.test(slugs)) &&
      idWarrant.test(slugs) && !/(?:^| )(?:not|except|instead of) (?:id|i d|nd|n d|nt|n t|iit|nid) /u.test(slugs)) return hitResult('confirm',[byID.get('josaa-228')],'heard-nearby',text);

  if (fromVoice || strict || context.test(text) || familyRE.test(text)) {
    const nearby = structuredFuzzy(raw,strict);
    if (nearby.length) {
      const shortlist = nearby.filter(hit=>hit.score <= nearby[0].score+1).slice(0,3).map(hit=>hit.entry);
      return hitResult(shortlist.length===1?'confirm':'ambiguous',shortlist,'heard-nearby',text);
    }
  }
  const baseOnly = /^(?:iit|nit|iiit|iiitdm)(?: (?:exam|entrance|admission|colleges?|counselling|fees?|cutoff|mca|mba|b tech|registrations?))*$/u.test(text);
  const unrecognizedFamily = !baseOnly && /^(?:iit|nit|iiit|iiitdm) (?!exam\b|admission\b|colleges?\b|counselling\b|entrance\b|fees?\b|cutoff\b|mca\b|mba\b|b tech\b)(?:[\p{L}\p{M}]+)(?: [\p{L}\p{M}]+)?$/u.test(text);
  const ordinaryModifier = new Set('a an the this that same previous other another next which what where find top best known application apply from in at to for my our your any many all every is here local private govt government affiliated recognised recognized technical engineering education undergraduate chosen nearby campus public degree diploma college university institute colleges universities institutes మా నా ఏ ఈ ఆ గత అదే మంచి ప్రభుత్వ ప్రైవేట్ ఏదైనా मेरा हमारी अपना उसी यह वह नया दूसरा कौनसा किसी सरकारी प्राइवेट अच्छा प्रसिद्ध'.split(' '));
  const parts = text.split(' ');
  const unknownNamed = parts.some((word,i) => /^(?:college|institute|university|కాలేజీ|యూనివర్సిటీ|कॉलेज|यूनिवर्सिटी)$/u.test(word) &&
    parts[i-1] && !ordinaryModifier.has(parts[i-1]) && !/^\d+$/u.test(parts[i-1]));
  const explicitUnknown = strict || unrecognizedFamily || unknownNamed || replacement.test(text) ||
    /\b(?:at|for|in|about|from|to) (?:\S+ ){0,3}(?:university|college|institute)\b/u.test(text) &&
      !/\b(?:this|that|the same|which|what|other|a|any) (?:\S+ ){0,3}(?:university|college|institute)\b/u.test(text) ||
    familyRE.test(text) && !baseOnly && context.test(text) && !countryWords.test(text) ||
    bareAmbiguous.test(text) ||
    /(?:కాలేజీ|యూనివర్సిటీ|कॉलेज|यूनिवर्सिटी)/u.test(text) && context.test(text) &&
      /(?:మరో|వేరే|दूसर[ाेी]|अलग)/u.test(text);
  if (explicitUnknown) return hitResult('unsupported',[],'not-in-current-catalog',text);
  return null;
}

const replies = {
  confirm: {
    en:'I may have misheard the college name. Please confirm the suggestion on the card or say the exact name again.',
    te:'కాలేజీ పేరు నాకు సరిగ్గా వినిపించకపోయి ఉండొచ్చు. కార్డులో ఉన్న పేరు సరైనదో చెప్పండి, లేదా అసలు పేరు మళ్లీ చెప్పండి.',
    hi:'हो सकता है मैंने कॉलेज का नाम ठीक से नहीं सुना। कार्ड पर दिया नाम सही है तो पुष्टि कीजिए, या सही नाम फिर से बोलिए।',
  },
  warangal: {
    en:'Did you mean NIT Warangal? Say yes to confirm, or tell me the exact college name.',
    te:'మీరు ఎన్‌ఐటీ వరంగల్ అన్నారా? అదే అయితే అవును అని చెప్పండి. లేకపోతే కాలేజీ పేరు మళ్లీ చెప్పండి.',
    hi:'क्या आपका मतलब एनआईटी वारंगल है? अगर हाँ, तो पुष्टि कीजिए। नहीं तो सही कॉलेज का नाम बताइए।',
  },
  ambiguous:{
    en:'Which exact college or campus did you mean? Say one of the names on the card or tell me a different one.',
    te:'మీరు ఏ కాలేజీ లేదా క్యాంపస్ గురించి అడిగారు? కార్డులో ఉన్న పేర్లలో ఒకటి చెప్పండి, లేదా వేరే పేరు చెప్పండి.',
    hi:'आपका मतलब कौन सा कॉलेज या कैंपस था? कार्ड पर दिए नामों में से एक बोलिए या कोई दूसरा सही नाम बताइए।',
  },
  unsupported:{
    en:'I couldn’t verify that college name. Please say the full name and city, or type them. I won’t reuse the previous college.',
    te:'ఆ కాలేజీ పేరు నాకు ఖచ్చితంగా తెలియలేదు. పూర్తి పేరు, ఊరు చెప్పండి లేదా టైప్ చేయండి. ముందు కాలేజీ వివరాలు వాడను.',
    hi:'मैं उस कॉलेज का नाम पक्का नहीं कर पाया। पूरा नाम और शहर बोलिए या टाइप कीजिए। मैं पिछले कॉलेज की जानकारी नहीं लगाऊँगा।',
  },
};
const portals = [
  {label:'Official AISHE institution directory',url:'https://dashboard.aishe.gov.in/'},
  {label:'JoSAA participating institutes',url:'https://josaa.nic.in/participating-institutes/'},
];
export function collegeClarification(result) {
  if (!result || result.kind === 'exact') return null;
  const names = result.candidates.map(c=>c.title);
  const specific = result.kind==='confirm' && result.candidates[0]?.id==='josaa-228';
  return {
    title:result.kind==='confirm'?'Confirm the college':result.kind==='ambiguous'?'Which college or campus?':'Tell me the full college name',
    summary: names.length ? 'Possible match'+(names.length>1?'es':'')+': '+names.join('; ')+'. I won’t use a name until you confirm it.'
      : 'The new college was not recognized in the current catalog. I have not reused an earlier college or its admission rules.',
    nextStep:names.length?'Select a college below, or say or type the exact name with its city.':'Say or type the exact institute name and city, then tell me which program and year you mean.',
    links:portals,checklist:[],
    choices:result.candidates.map(c=>({input:c.guideMention,label:c.title})),
    asks:'college',kind:'clarification',
    reply:replies[specific?'warangal':result.kind],
  };
}

export function collegeVoiceChoice(raw,pending) {
  if (!pending || pending.kind==='exact') return null;
  const text = norm(raw);
  if (/^(?:no|nope|not that one|no that is wrong|లేదు|కాదు|नहीं|नही|नहीं वो नहीं)$/u.test(text)) return {action:'reject'};
  if (pending.kind==='confirm' && pending.candidates.length===1 &&
      /^(?:yes|that is correct|correct|yes correct|yes that is right|అవును|సరే|కరెక్ట్|అదే|हाँ|हां|जी हाँ|सही|ठीक है)$/u.test(text)) {
    return {action:'accept',candidate:pending.candidates[0]};
  }
  if (/^(?:yes|correct|అవును|हाँ|हां)$/u.test(text)) return null;
  const pendingIDs = new Set(pending.candidates.map(c=>c.id));
  const matches = exactHits(raw).filter(entry=>pendingIDs.has(entry.id));
  return matches.length===1 ? {action:'accept',candidate:publicCandidate(matches[0])} : null;
}

// Keep decoder hints short and grounded; long lists harm unconstrained
// recognition. Call only for a prompt explicitly asking for a college name.
export function collegeVoiceHints() {
  return {
    en:'NIT Warangal, NIT Trichy, IIT Hyderabad, IIT Bombay, IIT Madras, IIT Delhi, IIIT Hyderabad, Osmania University, JNTU Hyderabad, CBIT, VNR VJIET',
    te:'ఎన్ ఐ టీ వరంగల్, ఎన్ ఐ టీ ట్రిచీ, ఐఐటీ హైదరాబాద్, ట్రిపుల్ ఐటీ హైదరాబాద్, ఉస్మానియా యూనివర్సిటీ, జేఎన్‌టీయూ హైదరాబాద్, సీబీఐటీ, వీఎన్ఆర్',
    hi:'एनआईटी वारंगल, एनआईटी त्रिची, आईआईटी हैदराबाद, आईआईटी बॉम्बे, आईआईटी मद्रास, आईआईटी दिल्ली, ट्रिपल आईटी हैदराबाद, उस्मानिया यूनिवर्सिटी',
  };
}
export function collegeVoiceSpeech() {
  return Object.values(replies).flatMap(bundle=>Object.entries(bundle).map(([locale,text])=>({locale,text})));
}
