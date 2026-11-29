// Short, unambiguous spoken names for common demo institutions. They are
// rendered at build time, not assembled from a learner's raw transcript.
const names = {
  'josaa-228': ['NIT Warangal.', 'ఎన్ ఐ టీ వరంగల్.', 'एन आई टी वरंगल।'],
  'josaa-223': ['NIT Rourkela.', 'ఎన్ ఐ టీ రౌర్కెలా.', 'एन आई टी राउरकेला।'],
  'kakatiya': ['Kakatiya University.', 'కాకతీయ యూనివర్సిటీ.', 'काकतीय यूनिवर्सिटी।'],
  'josaa-226': ['NIT Trichy.', 'ఎన్ ఐ టీ తిరుచ్చి.', 'एन आई टी त्रिची।'],
  'josaa-107': ['IIT Hyderabad.', 'ఐ ఐ టీ హైదరాబాద్.', 'आई आई टी हैदराबाद।'],
  'josaa-102': ['IIT Bombay.', 'ఐ ఐ టీ బాంబే.', 'आई आई टी बॉम्बे।'],
  'josaa-110': ['IIT Madras.', 'ఐ ఐ టీ మద్రాస్.', 'आई आई टी मद्रास।'],
  'josaa-104': ['IIT Delhi.', 'ఐ ఐ టీ ఢిల్లీ.', 'आई आई टी दिल्ली।'],
  'ugee': ['IIIT Hyderabad.', 'ట్రిపుల్ ఐ టీ హైదరాబాద్.', 'ट्रिपल आई टी हैदराबाद।'],
  'ou-engineering': ['Osmania University.', 'ఉస్మానియా యూనివర్సిటీ.', 'उस्मानिया यूनिवर्सिटी।'],
  'jntuh': ['JNTU Hyderabad.', 'జేఎన్‌టీయూ హైదరాబాద్.', 'जे एन टी यू हैदराबाद।'],
  'cbit': ['CBIT Hyderabad.', 'సి బి ఐ టీ హైదరాబాద్.', 'सी बी आई टी हैदराबाद।'],
};

const locales = ['en','te','hi'];
export function collegeSpokenName(id, locale) {
  return names[id]?.[locales.indexOf(locale)] ?? null;
}
export const collegeNameSpeech = () => Object.values(names).flatMap(
  bundle => locales.map((locale, index) => ({locale, text:bundle[index]}))
);

export const unverifiedCollegeSpeech = {
  en: 'I can verify the college name, but not the rule for that course at this campus. Check with its admissions office.',
  te: 'కాలేజీ పేరు నిర్ధారించగలను. కానీ ఈ క్యాంపస్‌లో ఆ కోర్సు నియమాలు నాకు ఖచ్చితంగా తెలియవు. అడ్మిషన్ ఆఫీసులో అడగండి.',
  hi: 'कॉलेज का नाम मिल गया, लेकिन इस कैंपस में उस कोर्स का नियम पक्का नहीं है। कॉलेज के एडमिशन ऑफिस से पूछिए।',
};

const mba = {
  'josaa-223': {
    title:'NIT Rourkela · MBA',
    summary:'Its own 2026–28 notice used CAT, XAT, MAT, or CMAT for shortlisting and a separate institute application. That is an archived example, not a rule for a new intake.',
    nextStep:'Use the NIT Rourkela admissions portal to find your intake before acting on exam scores, deadlines, or document requirements.',
    links:[
      {label:'Official NIT Rourkela MBA notice (2026–28 archive)',url:'https://www.nitrkl.ac.in/docs/AdvtNotice/17022026184013849.pdf'},
      {label:'NIT Rourkela application portal',url:'https://eapplication.nitrkl.ac.in/'},
    ],
    reply:{
      en:'The card has this college’s own M B A notice. It is from an earlier intake, so check the current notice before applying.',
      hi:'इस कॉलेज का अपना एम बी ए नोटिस कार्ड पर है। यह पुराने बैच का है। आवेदन से पहले नया नोटिस देखिए।',
      te:'ఈ కాలేజీ సొంత ఎంబీఏ నోటీసు కార్డులో ఉంది. అది పాత బ్యాచ్‌ది. అప్లై చేసే ముందు తాజా నోటీసు చూడండి.',
    },
  },
  'kakatiya': {
    title:'Kakatiya University · MBA',
    summary:'Kakatiya’s own programme page lists MBA. Confirm your campus’s current intake, course and counselling notice with the university.',
    nextStep:'Open the Kakatiya University programme page and check the latest admissions notice for your specific campus and year.',
    links:[{label:'Kakatiya University programme page',url:'https://dev.kakatiya.ac.in/courses_offered/19/dept'}],
    reply:{
      en:'This is the university’s own M B A page. Check its current admissions notice for your campus and year.',
      hi:'कार्ड पर इसी यूनिवर्सिटी का एम बी ए पेज है। अपने कैंपस और साल का नया एडमिशन नोटिस देखिए।',
      te:'కార్డులో ఈ యూనివర్సిటీ ఎంబీఏ పేజీ ఉంది. మీ క్యాంపస్‌కి, మీ ఏడాదికి సంబంధించిన తాజా నోటీసు చూడండి.',
    },
  },
};
export const verifiedMbaCard = id => mba[id] ? {id,type:'college',...mba[id]} : null;
export const collegeProgramSpeech = () => Object.values(mba).flatMap(
  record => Object.entries(record.reply).map(([locale,text]) => ({locale,text}))
);
