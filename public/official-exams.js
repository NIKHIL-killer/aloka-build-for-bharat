// Issuing-authority rules, scoped to the cycle, programme, and stage shown.
// Archived notices must never be silently used to decide a newer cycle.
const link = (label, url) => ({label, url});
const ncbc = link('NCBC · Central List by state', 'https://ncbc.nic.in/user_panel/centralliststateview.aspx');
const josaa = link('JoSAA · official business rules', 'https://josaa.nic.in/information-bulletin/');
const ranks = link('JoSAA · opening and closing ranks', 'https://josaa.nic.in/opening-and-closing-ranks/');
const tg = link('TGCHE · 2026 MPC counselling notice', 'https://tgeapcetd.nic.in/files/TGEAPCET2026DETNOTIFICATION.PDF');
const tgExam = link('JNTUH / TGCHE · official 2026 Engineering booklet', 'https://eapcet.tgche.ac.in/TGEAPCET/Doc2026/05%20I%20Booklet%20-%20E%20-%202026.pdf');
const tgFaq = link('JNTUH / TGCHE · 2026 application FAQ, questions 6–10', 'https://eapcet.tgche.ac.in/TGEAPCET/Doc2026/FAQ%27s%20for%20Online%20Application%20TG%20EAPCET%20-%202026.pdf#page=3');
const tgBook = link('JNTUH / TGCHE · 2026 Engineering booklet, §§II, IX and XI (archived copy)', 'https://docs.aglasem.com/view/8152b1f6-1a08-11f1-9297-0a5e36bc6706');
const apEcet = link('APSCHE · AP ECET 2026 booklet, §§2–5', 'https://cets.apsche.ap.gov.in/ecet/PDF/APECET2026_InstructionBooklet_V2.pdf');
const ap = link('APSCHE · 2026 Engineering booklet, §§2–4, 9–10', 'https://cets.apsche.ap.gov.in/EAPCET/PDF/APEAPCET2026_Instruction_Booklet_Engineering_V4.pdf');
const upsc = link('UPSC · CSE Preliminary 2026 notice, §6', 'https://www.upsc.gov.in/uploads/2026/05/Civil-Services-Preliminary-Examination-2026-Notice-E.pdf');
const upscResults = link('UPSC · CSE 2025 official cut-off marks', 'https://www.upsc.gov.in/uploads/2026/07/civil-services-examination-2025-1.pdf');
const main = link('NTA · JEE Main 2027 information bulletin', 'https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf');
const mainResults = link('NTA · 2026 Paper 1 cut-offs for JEE Advanced', 'https://nta.ac.in/Download/Notice/Notice_20260420194021.pdf');
const adv = link('IIT · JEE Advanced 2027 criteria A1–A5', 'https://jeeadv.ac.in/eligibility.html');
const cuet = link('NTA · CUET UG 2026 bulletin', 'https://cuet.nta.nic.in/information-bulletin/');
const universities = link('NTA · participating universities and programme mappings', 'https://cuet.nta.nic.in/participating-universities/');
const wb = link('WBJEEB · 2026 bulletin, §§3, 11', 'https://cdnbbsr.s3waas.gov.in/s3d2a27e83d429f0dcae6b937cf440aeb1/uploads/2026/03/202603101506582412.pdf');
const mh = link('State CET Cell · MHT-CET 2026 brochure, §4 and Appendix 5', 'https://cetcell.mahacet.org/wp-content/uploads/2023/12/MHT-CET-2026-Information-Brochure-Updated-on-10.02.2026.pdf');
const neet = link('NTA · NEET UG 2026 bulletin', 'https://nta.gov.in/cms/uploads/neet_Information_Bulletin_2026_6aee60b758.pdf');
const gate = link('IIT Madras · GATE 2027 official site', 'https://gate2027.iitm.ac.in/');
export const examRules = Object.freeze({
  tg: {
    name: 'TG EAPCET · regular first-year engineering', year: 2026, stage: 'MPC counselling', sources: [tg,tgExam,tgFaq,tgBook],
    fields: ['score','tgStudy','national','stateCat','group','age16','local'],
    overview: 'The 2026 counselling notice requires a qualifying TG EAPCET result, at least 45% (OC) or 40% (other categories under the notice) in the relevant Intermediate group subjects, age 16 by 31 December 2026, and the applicable local/non-local route. A rank alone does not establish admission.',
    categories: 'OC is the Open Competition column. BC-A, BC-B, BC-C, BC-D and BC-E are state categories. Use the precise SC group where the official notice or table requires it. ST, EWS and special quotas have their own verification rules; do not apply the BC threshold to EWS without the applicable official instruction.',
    qualification: 'In 2026 the engineering booklet set the test floor at 25% of normalized marks (40 of 160), with no minimum for verified SC/ST under the stated reserved-seat condition. TG ranks used normalized test performance, not AP’s board-mark weighting. The board percentage required for regular counselling and the college closing rank are separate.',
    applicationOverview: 'For the standard 2026 Intermediate PCM engineering entry route, check the recognized Class XII subject group, the 45%/40% group marks rule, nationality or eligible PIO/OCI, age 16 by 31 December and the notified state local/unreserved route. Appearing students may have conditions to fulfil by admission.',
    applicationFields: ['apStudy','national','local','age16','stateCat','group'],
    documents: {
      application: ['Latest Intermediate second-year / Class XII hall-ticket number and SSC/equivalent hall-ticket details', 'Date of birth, active mobile number and email', 'Study and residence/local-status details asked for in the form', 'Applicable community details (SC/ST certificate application number when required), income bracket, EWS or special quota details', 'Photo and signature if requested or not prefilled', 'Save the application and payment/reference details; most proof is produced at counselling'],
      exam: ['TG EAPCET hall ticket', 'Government photo ID (Aadhaar preferred) and blue or black ballpoint pen', 'Printed filled application with a pasted photograph and left thumb impression; add a community certificate copy if claiming SC/ST'],
      counselling: ['TG EAPCET rank card and hall ticket', 'Aadhaar, SSC marks memo and Intermediate memo-cum-pass certificate', 'Transfer Certificate and study certificates from Class VI through Intermediate', 'Applicable community, residence/local-status, income, EWS and special-category certificates', 'Originals and two sets of photocopies; separately listed special-category proofs may require three sets'],
    },
  },
  ap: {
    name: 'AP EAPCET · regular first-year engineering', year: 2026, stage: 'exam appearance', sources: [ap],
    fields: ['apStudy','national','local','age16','stateCat','group'],
    overview: 'AP EAPCET 2026 regular engineering checks the eligible Intermediate subject combination or recognized engineering-diploma route, AP local/non-local status, Indian nationality or eligible PIO/OCI status, age 16 by 31 December 2026, and the applicable qualifying-examination requirements. Specialized degrees and lateral entry have separate rules.',
    categories: 'The reported category must be recognized for this state process. The qualifying-examination subjects rule is 45% generally and 40% for a recognized reserved category under §2. The SC/ST entrance-score exception is separate and does not automatically apply to BC categories.',
    qualification: 'The 2026 entrance qualifying threshold was 25% (40 out of 160) of normalized marks considered for ranking. No minimum was prescribed for verified SC/ST under the booklet; use the official rank card and reservation conditions. Ranking used 75% normalized entrance score and 25% qualifying-exam group marks, not a fixed marks-to-rank conversion.',
    documents: {application: ['Qualifying exam hall-ticket and study details', 'Recent photo/signature in the official formats when not prefilled', 'Applicable community, local-status and income or special-category proof as instructed'], exam: ['Official hall ticket', 'Printed application form with recent photo as instructed', 'Applicable category proof where required by the examination instructions']},
  },
  apecet: {
    name: 'AP ECET · lateral entry engineering', year: 2026, stage: 'exam / lateral entry guidance', sources: [apEcet,link('APSCHE · eligible diploma branches','https://cets.apsche.ap.gov.in/ecet/PDF/APECET2026_EligibilityBranches.pdf')],
    overview: 'For 2026, check Indian nationality and AP local/non-local conditions. The usual route is a recognized relevant diploma; recognized three-year B.Sc. with Mathematics is a separate engineering route. The diploma still has to be completed before college admission.',
    categories: 'The booklet specifies 45% in the qualifying diploma/degree, or 40% for applicable BC, SC and ST candidates. Paper and branch mappings are separate.',
    qualification: 'The 2026 examination rank floor was 50 out of 200, with no minimum for verified SC/ST as stated in the booklet. This is not a second-year engineering seat cutoff.',
    documents: {application:['Diploma or B.Sc. and SSC examination information', 'Study details from Class VI onward', 'Prescribed photo and signature', 'Official identification and applicable category or income documentation as instructed in the portal']},
  },
  main: {
    name: 'JEE Main', year: 2027, stage: 'exam appearance', sources: [link('NTA · official JEE Main documents','https://jeemain.nta.nic.in/documents/'),main],
    fields: ['pass'],
    overview: 'To sit JEE Main 2027 there is no NTA age limit: a recognized Class XII/equivalent pass in 2025 or 2026, or an appearance in 2027, is required. Institute/course conditions are separate; board marks are not a 75% registration gate.',
    categories: 'For central reservation use a valid Central List OBC-NCL claim, not just a state BC-A/B/C/D/E label. General/Open is not a caste; EWS and PwD/PwBD are distinct eligibility or documentation classifications.',
    documents: {application: ['Live photograph and a recent passport-style JPG/JPEG photo (10–200 kB)', 'Signature JPG/JPEG (10–100 kB) and Class X/equivalent marksheet or certificate PDF (50–300 kB)', 'Applicable UDID/disability or writing limitation documentation', 'Non-Indian passport for foreign nationals including OCI, if applicable', 'Check category and Aadhaar instructions in the current NTA advisory'], exam: ['Printed admit card and self-declaration', 'Two additional matching passport photos', 'An authorized original photo ID and applicable disability documents']},
    qualification: 'JEE Main has no one universal college cutoff. NTA separately publishes the Paper 1 category-wise percentile threshold for JEE Advanced; JoSAA publishes opening and closing ranks by institute, branch, quota, seat type, gender pool and round.',
    admissions: 'For NIT+ admission the separate Class XII aggregate/top-20-percentile route applies as specified in JoSAA rules. Use the exact five-subject calculation, required subjects, category and cycle; clearing an exam eligibility check does not establish a college seat.',
  },
  advanced: {
    name: 'JEE Advanced · Indian nationals and treated-as-Indian route', year: 2027, stage: 'exam appearance', sources: [adv],
    fields: ['shortlisted','advYear','advAge','advAttempts','priorIit'],
    overview: 'Five conditions apply together: JEE Main 2027 B.E./B.Tech. shortlist (roughly top 2.5 lakh with category allocation), date-of-birth criterion, at most two attempts in two consecutive years, first Class XII appearance with PCM in 2026 or 2027 with a narrow board-result exception, and the prior IIT admission rule. Separate rules apply to foreign applicants.',
    categories: 'The birth-date floor is 1 October 2002, or 1 October 1997 for eligible SC, ST or PwD candidates. The Main shortlist uses separate category pools; state BC labels alone do not establish Central OBC-NCL.',
    qualification: 'The shortlist from JEE Main, inclusion in an Advanced rank list, and an IIT closing rank are three different checks. Use that cycle’s published results, then the JoSAA rank table for a named seat type.',
  },
  cuet: {
    name: 'CUET UG', year: 2026, stage: 'exam appearance', sources: [cuet,universities],
    fields: ['twelve'],
    overview: 'Class XII/equivalent passed or appearing was the exam-level route. There was no general NTA age limit; each participating university may set its own age, subject papers, board marks and programme conditions.',
    categories: 'Reservation follows the admitting university’s rules. A state BC subgroup is not interchangeable with Central OBC-NCL. Read the programme’s exact category, certificate and seat rules.',
    qualification: 'There is no one CUET UG admission cutoff across universities. Choose the institution, programme, cycle and category, then use that university’s published merit or allotment list.',
    admissions: 'Tell me the university and degree. Check its official programme mapping before choosing CUET papers or claiming eligibility. The exam-only result does not establish programme admission.',
    documents: {application: ['Recent photo and scanned signature in the NTA format', 'Class XII details and the CUET subjects required for your programme', 'Applicable disability/UDID and category information or proof as instructed'], counselling: ['Check the university’s own counselling notice; registration and proof requirements are not universal']},
  },
  upsc: {
    name: 'UPSC Civil Services · IAS/IPS/IFS nationality route', year: 2026, stage: 'Preliminary exam appearance', sources: [upsc],
    fields: ['upDegree','indian','centralCat','upAge','upAttempts','priorService'],
    overview: 'UPSC CSE is a recruitment examination, not a college entrance exam. IAS, IPS and Indian Foreign Service require Indian citizenship. The standard age window starts at 21 on 1 August 2026; upper age and attempts depend on documented category and additional relaxations. A recognized degree or a permitted provisional route is required.',
    categories: 'Age on 1 August 2026: General/EWS at least 21 and below 32; eligible Central OBC below 35; SC/ST below 37. Standard attempts: General/EWS 6, OBC 9, SC/ST unlimited within applicable age and service restrictions. PwBD, defence and other relaxations need the separate clauses.',
    qualification: 'General Studies Paper II is qualifying at 33%. The prelims merit cutoff comes from General Studies Paper I for the applicable category; a prior-year cutoff is not a forecast.',
    documents: {application: ['One prescribed government photo ID for the Universal Registration profile', 'Date-of-birth and education proof as required in the Common Application Form', 'Uploaded photograph plus live photo, and signature image as instructed', 'Applicable category, disability or other supporting certificates in the notified format']},
  },
  mht: {
    name: 'MHT-CET · Maharashtra', year: 2026, stage: 'exam appearance', sources: [mh],
    fields: ['twelve','indian'],
    overview: 'Indian nationals with a recognized HSC/Class XII equivalent pass or appearance could sit MHT-CET 2026 without an exam age limit. For regular Maharashtra engineering admission Appendix 5 separately checks a qualifying subject combination, group aggregate and applicable CET score.',
    categories: 'The standard Maharashtra candidature PCM engineering route uses 45% in the specified group, or 40% for specified reserved, EWS and disability candidates belonging to Maharashtra. Do not apply this relaxation to a category certificate from a different state.',
    qualification: 'For the stated Maharashtra PCM admission route the brochure requires a non-zero PCM score. CAP merit, candidature and course-specific conditions determine actual allotment; JEE Main is preferred under the specified All India route.',
    documents: {application: ['Photograph and scanned signature according to the registration workflow', 'Identity and secondary/qualifying examination details as instructed', 'Applicable category, domicile/eligible candidature or PwD documentation for the appropriate stage']},
  },
  wb: {
    name: 'WBJEE · West Bengal', year: 2026, stage: 'exam appearance', sources: [wb,link('WBJEEB · official counselling and opening/closing ranks', 'https://wbjeeb.in/wbjee-exam/')],
    fields: ['twelve','wbNational','age17'],
    overview: 'WBJEE 2026 exam appearance required Indian citizenship or approved OCI, Class XII/equivalent passed or appearing in 2026, and age 17 by 31 December 2026. Marine Engineering has a separate upper age rule for admission.',
    categories: 'West Bengal domicile and prescribed proof matter for reserved seats; admission rules can vary by institution. Jadavpur University engineering, for example, applies separate aggregate, mathematics and English rules in §3.3. Do not reuse rules from Telangana or Maharashtra.',
    qualification: 'The WBJEEB rank and counselling closing rank are different. Use the precise institution, programme, quota, category, gender pool where applicable, and round of the official ORCR.',
    documents: {application: ['Photograph and signature in the prescribed formats', 'Class XII or equivalent information', 'Applicable category and domicile proof in the official proforma for verification where required']},
  },
  neet: {
    name: 'NEET UG', year: 2026, stage: 'exam / MBBS route guidance', sources: [neet,link('MCC · central counselling', 'https://mcc.nic.in/')],
    overview: 'Check the medical programme, age cutoff and recognized Class XII/equivalent subject combination including the required science subjects and English in the 2026 NTA bulletin. Nationality, state quota and the treatment of additional subjects can change the path.',
    categories: 'NEET’s category-wise qualifying percentiles and MBBS seat closing ranks are not the same. MCC and state counselling have separate seat, category and domicile rules.',
    qualification: 'Use the official NTA result for the actual qualifying score for that cycle, and the correct MCC or state allotment authority for college closing ranks.',
    documents: {application: ['Recent photo and scanned signature', 'Finger and thumb impressions as instructed, and Class X marksheet/certificate', 'Applicable category, disability or nationality proof as required']},
  },
  gate: {
    name: 'GATE', year: 2027, stage: 'exam guidance', sources: [gate,link('IIT Madras · 2027 application documents','https://gate2027.iitm.ac.in/required_documents')],
    overview: 'Check your degree type, current year of study, and permitted paper combination against the GATE 2027 bulletin. Taking GATE neither guarantees admission nor establishes eligibility for a specific institute or employer.',
    qualification: 'Qualifying marks differ by paper and published category. Admission and recruitment cutoffs are separate and may use score rather than raw marks.',
    documents: {application: ['DigiLocker registration and accepted photo ID as instructed', 'Photo and signature in the specified format', 'Qualifying degree and institution details', 'Applicable category or disability documentation']},
  },
});
export const officialCutoffTables = {
  main: {year:2026, label:'Paper 1 percentile thresholds for JEE Advanced 2026', source:mainResults,
    rows:{OC:'93.4123549', EWS:'82.4164528', 'OBC-NCL':'80.9232583', SC:'63.9172792', ST:'52.0174712', 'UR-PwBD':'0.0023186'},
    note:'These are NTA percentiles, not raw marks or college closing ranks. Other Advanced eligibility criteria also apply.'},
  upsc: {year:2025, label:'Preliminary GS Paper I cutoffs', source:upscResults,
    rows:{OC:'92.66', EWS:'89.34', 'OBC-NCL':'92.00', SC:'84.00', ST:'82.66', 'PwBD-1':'76.66', 'PwBD-2':'54.66', 'PwBD-3':'40.66', 'PwBD-5':'40.66'},
    note:'GS Paper I marks out of 200. GS Paper II separately required 33%. Prior-cycle values do not predict a future cutoff.'},
};
export const officialReferences = {ncbc,josaa,ranks};
