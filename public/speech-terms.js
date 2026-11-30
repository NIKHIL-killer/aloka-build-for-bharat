// Normalize a small, tested set of spoken spellings, not guesses about
// a student's grades, category, state, college, or eligibility. The caller
// keeps the recognizer's raw text in the editable transcript.
export function normalizeSpeechTerms(raw, language) {
  let text = String(raw ?? '').normalize('NFKC').replace(/[\u200c\u200d]/gu, ' ');
  if (language === 'en') {
    return text
      .replace(/\bj[.\s]+e[.\s]+e[.]*(?:\s+(main|men))?(?=\W|$)/gi,
        (_all, main) => main ? 'JEE Main' : 'JEE')
      .replace(/\b(?:e\s*amc\s*et|e\s*ap\s*cet)\b/gi, 'EAPCET')
      .replace(/\bc[.\s]+u[.\s]+e[.\s]+t\b[.]*/gi, 'CUET')
      .replace(/\bu[.\s]+p[.\s]+s[.\s]+c\b[.]*/gi, 'UPSC')
      .replace(/\bn[.\s]+e[.\s]+e[.\s]+t\b[.]*/gi, 'NEET')
      .trim();
  }
  if (language === 'hi') {
    return text
      .replace(/यू[.\s]*पी[.\s]*एस[.\s]*सी/gu, 'UPSC')
      .replace(/(?<![\p{L}\p{M}])उपस्क(?=\s+(?:परीक्षा|एग्ज़ाम|एग्जाम))/gu,'UPSC')
      .replace(/जे[.\s]*ई[.\s]*ई[.\s]*मेन/gu, 'JEE Main')
      .replace(/जे[.\s]*ई[.\s]*ई/gu, 'JEE')
      .replace(/सी[.\s]*यू[.\s]*ई[.\s]*टी/gu, 'CUET')
      .replace(/आंध्र\s+प्रदेश\s+(?:येपीसेट|ई[एऐ]?पी[\s]*सेट|ईएपीसीईटी)/gu, 'AP EAPCET')
      .replace(/तेलंगाना\s+(?:ई[एऐ]?पी[\s]*सेट|ईएपीसीईटी|एम[\s]*सेट)/gu, 'TG EAPCET')
      .replace(/(?<![\p{L}\p{M}])बी\s*सी\s*(ए|बी|सी|डी|ई)(?![\p{L}\p{M}])/gu,
        (_all, value) => 'BC-' + ({ए:'A', बी:'B', सी:'C', डी:'D', ई:'E'})[value]);
  }
  if (language === 'te') {
    // The smaller multilingual decoder may return common admissions terms
    // in Roman Telugu. A distorted acronym stays generic until the state is
    // explicit or selected; no year, threshold or student data is inferred.
    if (/\b(?:qualif\w*|coun[sc]el\w*|council(?:\s+in|ing)|certificat\w*|marklu)\b/iu.test(text)) {
      text=text.replace(/\b(?:tg\s*m[sz](?:et)?|tgm\s+set)\b/giu, 'EAPCET')
        .replace(/\bm[sz](?:et)?(?=\s+(?:coun[sc]el\w*|council(?:\s+in|ing)))/giu,'EAPCET')
        .replace(/\b(?:qualify|qualifying)\s+(?:mark(?:s|lu|le)|margulu)\b/giu,'qualifying marks')
        .replace(/\bmark(?:lu|le)\b/giu,'marks')
        .replace(/\bcouncil(?:\s+in|ing)(?=\s+ki\b)/giu,'counselling')
        .replace(/\btelengana(?=\s+EAPCET\b)/giu,'Telangana')
        .replace(/\b(?:e-)?certificat(?:lu|elu|es?)\b/giu,'documents');
    }
    return text
      .replace(/ట[ీి][.\s]*జ[ీి][.\s]*(?=ఎంసెట్|ఈఏపీసెట్)/gu,'టీజీ ')
      .replace(/జే?[ీి]?[ఈఇ]\s*ఈ\s*మెయిన్/gu, 'JEE Main')
      .replace(/య[ూు]?\s*ప[ీి]\s*ఎ[స్]*\s*స[ీి]/gu, 'UPSC')
      .replace(/స[ీి]\s*య[ూు]\s*ఈ\s*ట[ీి]/gu, 'CUET')
      .replace(/ఎం\s*ప[ీి]\s*స[ీి]/gu, 'MPC')
      .replace(/ఎం\s*బ[ిీ]\s*ఏ/gu, 'ఎంబీఏ')
      .replace(/ఎం\s*స[ిీ]\s*ఏ/gu, 'ఎంసీఏ')
      .replace(/(?<![\p{L}\p{M}])బ[ీి]\s*స[ీి]\s*(ఏ|బ[ీి]|స[ీి]|డ[ీి]|ఈ)(?![\p{L}\p{M}])/gu,
        (_all, value) => 'BC-' + ({ఏ:'A', బీ:'B', బి:'B', సీ:'C', సి:'C', డీ:'D', డి:'D', ఈ:'E'})[value]);
  }
  return text;
}

// A weak acronym plus explicit exam wording warrants a question, not an
// automatic correction. In particular, ordinary uses of a person's name
// or an unsupported test must not become a JEE eligibility decision.
export function nearExamTranscript(raw,language) {
  const text=String(raw||'').normalize('NFKC');
  if (language==='en' && /\b(?:take|sit|write|eligib\w*|exam|apply|cut.?off)\b/iu.test(text)) {
    const pattern=/\bj[.\s]+e[.\s]+(?:e[.\s]+)?(?:ming|maine|mean|min)\b/iu;
    if (pattern.test(text)) return {name:'JEE Main',corrected:text.replace(pattern,'JEE Main')};
  }
  return null;
}
