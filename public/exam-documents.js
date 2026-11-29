// Registration, counselling and exam-day documents are not interchangeable.
// These entries reflect the issuing authority's named cycle only.
const documents = {
  cuetug: {
    year: 2026, stage: 'application',
    items: ['Recent passport-size photo and signature in the prescribed formats',
      'Applicable disability/UDID documentation and category information as instructed',
      'Class 12 details and the CUET paper choices your target university requires'],
    url: 'https://cuet.nta.nic.in/documents/page/3/', label: 'NTA CUET UG 2026 bulletin',
  },
  neet: {
    year: 2026, stage: 'application',
    items: ['Recent passport-size photo and signature',
      'Finger and thumb impressions from both hands',
      'Class 10 marksheet and passing certificate',
      'Category, disability, or citizenship documentation only where applicable'],
    url: 'https://nta.gov.in/cms/uploads/neet_Information_Bulletin_2026_6aee60b758.pdf', label: 'NTA NEET UG 2026 bulletin',
  },
  gate: {
    year: 2027, stage: 'application',
    items: ['DigiLocker registration and identity details as instructed',
      'Photo and signature, and photo ID proof where requested',
      'Qualifying degree and institution details',
      'Applicable SC/ST, PwD/UDID, or accommodation documents'],
    url: 'https://gate2027.iitm.ac.in/required_documents', label: 'IIT Madras GATE 2027 requirements',
  },
  'tg-eapcet': {
    year: 2026, stage: 'counselling',
    items: ['Original rank card and hall ticket',
      'SSC marks memo, Intermediate memo and Transfer Certificate',
      'Study certificates from Class VI through Intermediate',
      'Reservation, income, residence or special-category proof as applicable',
      'Two sets of photocopies for the published verification process'],
    url: 'https://tgeapcetd.nic.in/files/TGEAPCET2026DETNOTIFICATION.PDF', label: '2026 Telangana verification notice',
  },
};

const readCard = {
  en: 'The official checklist is on your card. Check the year and whether it is for registration or counselling before you use it.',
  te: 'అధికారిక పత్రాల జాబితా కార్డులో ఉంది. అది మీ ఏడాదికేనా, రిజిస్ట్రేషన్ కోసమా లేక కౌన్సెలింగ్ కోసమా చూసుకోండి.',
  hi: 'आधिकारिक दस्तावेज़ सूची कार्ड पर है। पहले साल देखें और जाँचें कि यह रजिस्ट्रेशन की है या काउंसलिंग की।',
};

export function extractDocuments(record, question) {
  const entry = documents[record?.id];
  if (!entry || !/document|checklist|upload|certificate|register|application|counsel|verification|పత్ర|సర్టిఫికెట్|కౌన్సెలింగ్|దరఖాస్తు|दस्तावेज|प्रमाणपत्र|काउंसलिंग|आवेदन|रजिस्ट्रेशन/iu.test(question)) return record;
  const years = [...question.matchAll(/\b20\d{2}\b/g)].map(match => Number(match[0]));
  const counsel = /counsel|verification|reporting|కౌన్సెలింగ్|సర్టిఫికెట్ వెరిఫికేషన్|काउंसलिंग|सत्यापन/iu.test(question);
  const explicitExam = /\b(?:exam(?:ination)? (?:form|registration|application)|register for (?:the )?exam|entrance application|exam day|admit card)\b|పరీక్షకి అప్లై|परीक्षा का फ़ॉर्म/iu.test(question);
  if (years.some(year => year !== entry.year) || entry.stage === 'application' && counsel ||
      entry.stage === 'counselling' && (explicitExam || !counsel)) return record;
  return {
    ...record, documentBase: record, checklist: entry.items, reply: readCard,
    checklistTitle: entry.year + ' · ' + entry.stage + ' documents',
    links: [...record.links.filter(link => link.url !== entry.url), {label:entry.label,url:entry.url}],
  };
}

export const examDocumentSpeech = () => Object.entries(readCard).map(([locale,text]) => ({locale,text}));
