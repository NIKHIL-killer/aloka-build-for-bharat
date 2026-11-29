import { josaaInstitutes } from './josaa-2026.js';

const JOSAA = 'https://josaa.nic.in/';
const NSP = 'https://scholarships.gov.in/';
const AICTE = 'https://www.aicte-india.org/';
const AISHE = 'https://dashboard.aishe.gov.in/';
const NIRF = 'https://www.nirfindia.org/Rankings/2025/EngineeringRankingALL.html';
const TGCOUNSEL = 'https://tgeapcet.nic.in/';
const sources = (label, url, more = []) => [{label, url}, ...more];
const standard = {
  exam: 'Open the official bulletin for your admission year and check the required subjects, dates and registration steps.',
  counselling: 'Open the current schedule and seat matrix. Check the institute, branch, category and round before placing choices.',
  scheme: 'Open the current-year guidelines and check eligibility, fresh or renewal status, required documents and the institute verification deadline.',
  college: 'Check the official admissions notice for your program and year, then confirm branches, fees and admission rules.',
  directory: 'Open the official directory and search for the exact campus and program. A listing alone does not establish current approval or eligibility.',
};
const speech = {
  exam: {
    en: 'I found the official entrance exam page. Open the link on the card and check the notice for your admission year.',
    te: 'పరీక్షకు సంబంధించిన అధికారిక లింక్ దొరికింది. ఈ కార్డులో ఉన్న లింక్ తెరిచి, మీరు చేరాలనుకునే ఏడాది నోటీసు చూడండి.',
    hi: 'परीक्षा का आधिकारिक लिंक मिल गया। कार्ड में दिया लिंक खोलकर अपने दाख़िले के साल का नोटिस देखिए।',
  },
  counselling: {
    en: 'I found the official counselling page. Check the current schedule and seat list before choosing a branch or college.',
    te: 'కౌన్సెలింగ్ కోసం అధికారిక లింక్ దొరికింది. కాలేజీ లేదా బ్రాంచ్ ఎంచుకునే ముందు తాజా షెడ్యూల్, సీట్ల జాబితా చూడండి.',
    hi: 'काउंसलिंग का आधिकारिक लिंक मिल गया। कॉलेज या ब्रांच चुनने से पहले नया शेड्यूल और सीटों की सूची देखिए।',
  },
  scheme: {
    en: 'I found the official education funding page. Check this year’s eligibility and deadline before you apply.',
    te: 'చదువుకు ఆర్థిక సాయం గురించి అధికారిక లింక్ దొరికింది. దరఖాస్తు చేసే ముందు ఈ ఏడాది అర్హతలు, చివరి తేదీ చూడండి.',
    hi: 'पढ़ाई की आर्थिक मदद का आधिकारिक लिंक मिल गया। आवेदन से पहले इस साल की पात्रता और आख़िरी तारीख देखिए।',
  },
  college: {
    en: 'I found a source for that institute. Open the card to check the admissions route, then confirm the branch and rules for your year.',
    te: 'ఆ కాలేజీకి సంబంధించిన లింక్ దొరికింది. ఎలా అప్లై చేయాలో కార్డులో చూడండి. మీ ఏడాదికి బ్రాంచ్, నియమాలు కూడా చూసుకోండి.',
    hi: 'उस कॉलेज की जानकारी मिल गई। आवेदन का रास्ता कार्ड में देखिए, फिर अपने साल की ब्रांच और नियम जाँचिए।',
  },
  directory: {
    en: 'The card has official places to look. Tell me the exact college, exam or scheme name, and which year you mean.',
    te: 'వెతకడానికి అధికారిక లింకులు కార్డులో ఉన్నాయి. కాలేజీ, పరీక్ష లేదా స్కాలర్‌షిప్ పేరు, ఏ ఏడాదో చెప్పండి.',
    hi: 'कार्ड में खोजने के लिए आधिकारिक लिंक हैं। कॉलेज, परीक्षा या स्कॉलरशिप का सही नाम और साल बताइए।',
  },
};
const specificSpeech = {
  'jee-main': {
    en: 'For engineering at participating NITs and IIITs, start with JEE Main Paper One. Counselling registration is separate.',
    te: 'ఎన్ఐటీలు, ట్రిపుల్ ఐటీల్లో ఇంజనీరింగ్ కోసం జేఈఈ మెయిన్ పేపర్ వన్ చూడండి. కౌన్సెలింగ్‌కు విడిగా రిజిస్టర్ చేసుకోవాలి.',
    hi: 'भाग लेने वाले एनआईटी और ट्रिपल आईटी में इंजीनियरिंग के लिए जेईई मेन का पेपर वन देखिए। काउंसलिंग का रजिस्ट्रेशन अलग है।',
  },
  'jee-advanced': {
    en: 'For undergraduate engineering at the IITs, check JEE Advanced. The official JoSAA link explains how seats are allocated.',
    te: 'ఐఐటీల్లో ఇంజనీరింగ్ చదవాలంటే జేఈఈ అడ్వాన్స్‌డ్ చూడండి. సీట్ల కేటాయింపు ఎలా ఉంటుందో జోసా లింక్‌లో ఉంది.',
    hi: 'आईआईटी में इंजीनियरिंग के लिए जेईई एडवांस्ड देखिए। सीट कैसे मिलती है, यह जोसा के लिंक पर समझाया है।',
  },
  'tg-eapcet': {
    en: 'For Telangana engineering, check the TG EAPCET notice. The application and counselling links are separate; both are on your card.',
    te: 'తెలంగాణలో ఇంజనీరింగ్ కోసం టీజీ ఈఏపీసెట్ నోటీసు చూడండి. పరీక్ష, కౌన్సెలింగ్‌కి వేర్వేరు లింకులు కార్డులో ఉన్నాయి.',
    hi: 'तेलंगाना में इंजीनियरिंग के लिए टीजी ईएपीसीईटी का नोटिस देखिए। परीक्षा और काउंसलिंग के अलग लिंक कार्ड में हैं।',
  },
  'ap-eapcet': {
    en: 'For Andhra Pradesh engineering, start at the AP EAPCET portal. Check the official notice for your year before applying.',
    te: 'ఆంధ్రప్రదేశ్‌లో ఇంజనీరింగ్ కోసం ఏపీ ఈఏపీసెట్ సైట్ చూడండి. అప్లై చేసే ముందు మీ ఏడాది అధికారిక నోటీసు చదవండి.',
    hi: 'आंध्र प्रदेश में इंजीनियरिंग के लिए एपी ईएपीसीईटी पोर्टल देखिए। आवेदन से पहले अपने साल का आधिकारिक नोटिस पढ़िए।',
  },
  pragati: {
    en: 'Pragati supports eligible women in technical education. On the scholarship portal, check the rules for your degree or diploma.',
    te: 'టెక్నికల్ కోర్సులు చదివే అర్హులైన అమ్మాయిలకు ప్రగతి స్కాలర్‌షిప్ ఉంది. మీ డిగ్రీ లేదా డిప్లొమాకి వర్తించే నియమాలు పోర్టల్‌లో చూడండి.',
    hi: 'प्रगति छात्रवृत्ति तकनीकी पढ़ाई कर रही पात्र छात्राओं के लिए है। पोर्टल पर अपने डिग्री या डिप्लोमा के नियम देखिए।',
  },
  epass: {
    en: 'Telangana ePASS lists post-matric scholarships and fee reimbursement. Check the current rules for your course, college and admission route.',
    te: 'తెలంగాణ ఈపాస్‌లో పోస్ట్ మెట్రిక్ స్కాలర్‌షిప్‌లు, ఫీజు రీయింబర్స్‌మెంట్ వివరాలు ఉన్నాయి. మీ కోర్సు, కాలేజీకి వర్తించే నియమాలు చూడండి.',
    hi: 'तेलंगाना ईपास पर पोस्ट मैट्रिक स्कॉलरशिप और फ़ीस की मदद की जानकारी है। अपने कोर्स और कॉलेज के नियम देखिए।',
  },
  nsp: {
    en: 'Start with the National Scholarship Portal. Choose the current academic year, then check whether your course and college are covered.',
    te: 'నేషనల్ స్కాలర్‌షిప్ పోర్టల్ తెరవండి. ఈ విద్యా సంవత్సరం ఎంచుకుని, మీ కోర్సు, కాలేజీకి ఏ పథకం వర్తిస్తుందో చూడండి.',
    hi: 'नेशनल स्कॉलरशिप पोर्टल खोलिए। इस शैक्षणिक साल को चुनकर देखिए कि आपके कोर्स और कॉलेज के लिए कौन-सी योजना है।',
  },
};
function row(id, type, title, aliases, summary, url, nextStep = standard[type], more) {
  return {id, type, title, aliases: aliases.split('|'), summary, nextStep, links: sources('Official source', url, more), reply: specificSpeech[id] ?? speech[type]};
}

const entries = [
  row('jee-main','exam','JEE Main · NTA','jee main|jee mains|j e e main|j e e mains|jee mein|jeemain|जेईई मेन|जेईई मेंस|जे ई ई मेन|जे ई ई मेंस|జేఈఈ మెయిన్|జేఈఈ మెయిన్స్|జే ఈ ఈ మెయిన్','JEE Main Paper 1 is a route to B.E./B.Tech. in participating NITs, IIITs and other institutions. It is also the qualifying stage for eligible Indian candidates seeking to sit JEE Advanced. Exam registration and seat counselling are separate.', 'https://jeemain.nta.nic.in/', undefined, sources('JoSAA counselling', JOSAA)),
  row('jee-advanced','exam','JEE Advanced','jee advanced|jee advance|जेईई एडवांस|जेईई एडवांस्ड|జేఈఈ అడ్వాన్స్‌డ్|జేఈఈ అడ్వాన్స్డ్','JEE Advanced is the exam used for IIT undergraduate admission through JoSAA. A JEE Main rank alone does not secure an IIT seat.', 'https://jeeadv.ac.in/', undefined, sources('JoSAA counselling', JOSAA)),
  row('josaa','counselling','JoSAA · IIT and NIT+ seat allocation','josaa|jo saa|जोसा|जोस्सा|జోసా','JoSAA coordinates seat allocation for participating institutions. The qualifying exam and academic requirements depend on the institute and program.', JOSAA,undefined,sources('Opening and closing ranks', 'https://josaa.nic.in/or-cr/')),
  row('csab','counselling','CSAB · NIT+ special rounds','csab|csab special|सीसैब|సీఎస్ఏబీ','Check CSAB for notified NIT+ admission rounds, including special rounds for advertised vacancies. This is not an IIT vacancy round. Registration and refunds have their own rules.', 'https://csab.nic.in/'),
  row('tg-eapcet','exam','Telangana TG EAPCET · Engineering','tg eapcet|ts eapcet|telangana eapcet|tg eamcet|ts eamcet|telangana eamcet|टीजी ईएपीसीईटी|తెలంగాణ ఎంసెట్|టీజీ ఎంసెట్|టీఎస్ ఎంసెట్|టీజీ ఈఏపీసెట్|టీ జీ ఈఏపీసెట్','TG EAPCET is Telangana’s entrance route for notified undergraduate engineering and other professional programs. Engineering exam registration and Telangana MPC counselling use different sites. Use the current eligibility brochure for local status and board criteria.', 'https://eapcet.tgche.ac.in/',undefined,sources('Telangana MPC counselling',TGCOUNSEL)),
  row('ap-eapcet','exam','Andhra Pradesh AP EAPCET','ap eapcet|ap eamcet|andhra eapcet|andhra pradesh eapcet|एपी ईएपीसीईटी|ఏపీ ఎంసెట్|ఆంధ్రప్రదేశ్ ఎంసెట్|ఏపీ ఈఏపీసెట్','AP EAPCET is the Andhra Pradesh entrance route to notified engineering and other professional programs. Check the APSCHE bulletin and then the current counselling instructions separately.', 'https://cets.apsche.ap.gov.in/EAPCET/'),
  row('tg-ecet','exam','Telangana TG ECET · Lateral entry','tg ecet|ts ecet|telangana ecet|diploma to btech in telangana|తెలంగాణ ఈసెట్|టీజీ ఈసెట్','Check Telangana ECET for notified lateral-entry seats after an eligible diploma or qualifying B.Sc. route. Branch mapping, local rules and counselling must be checked in the current notice.', 'https://tgecet.nic.in/'),
  row('ap-ecet','exam','Andhra Pradesh AP ECET · Lateral entry','ap ecet|andhra ecet|ఏపీ ఈసెట్','Check AP ECET for notified lateral-entry routes, qualifying diploma or degree branches, and separate counselling instructions.', 'https://cets.apsche.ap.gov.in/ECET/'),
  row('tg-polycet','exam','Telangana TG POLYCET · Diploma','tg polycet|ts polycet|polycet|పాలిసెట్|పాలీసెట్|पॉलीसेट','Telangana POLYCET is a route to notified diploma courses. Check the current brochure for course and institution choices after Class 10.', 'https://polycet.sbtet.telangana.gov.in/',undefined,sources('Telangana POLYCET counselling', 'https://tgpolycet.nic.in/')),
  row('tg-icet','exam','Telangana TG ICET · MBA and MCA','tg icet|ts icet|telangana icet|టీజీ ఐసెట్|టీఎస్ ఐసెట్|తెలంగాణ ఐసెట్','TG ICET is the entrance and counselling route for notified Telangana MBA and MCA seats. Check the course and institute-specific rules in the current cycle.', 'https://tgicet.nic.in/'),
  row('bitsat','exam','BITSAT · BITS Pilani','bitsat|bits pilani|bits goa|bits hyderabad|bits ka exam|बिटसैट|बिट्सैट|బిట్సాట్|బిట్స్ పిలాని|బిట్స్ హైదరాబాద్','BITSAT is BITS Pilani’s entrance test for its notified integrated first-degree programs. Check the campus, course and current board-subject requirements in the admissions bulletin.', 'https://www.bitsadmission.com/'),
  row('viteee','exam','VITEEE · VIT','viteee|vit vellore|vit chennai|vit ap|vit bhopal|वीआईटीईईई|వీఐటీఈఈఈ|విట్ వెల్లూర్','VITEEE is the VIT engineering admission route for campuses and B.Tech. programs listed in the current bulletin. Check program availability and the applicable counselling fee category.', 'https://viteee.vit.ac.in/'),
  row('comedk','exam','COMEDK UGET · Karnataka','comedk|comed k|कॉमेडके|कोमेडके|కామెడ్కే|కోమెడ్కే','COMEDK UGET is a separate route for participating Karnataka engineering colleges. Verify the current participating college list; it is distinct from KEA’s UGCET process.', 'https://www.comedk.org/'),
  row('kcet','exam','Karnataka UGCET / KCET · KEA','kcet|kea ugcet|karnataka cet|केसीईटी|के सी ई टी|కేసీఈటీ|కర్ణాటక సెట్','KEA handles Karnataka UGCET and seat allocation under its published rules. Read the eligibility clauses for Karnataka study or domicile and the branch-specific requirements.', 'https://cetonline.karnataka.gov.in/kea/'),
  row('mhtcet','exam','Maharashtra MHT-CET · PCM','mht cet|mhtcet|maharashtra cet|एमएचटी सीईटी|మహారాష్ట్ర సెట్','The Maharashtra CET Cell publishes MHT-CET PCM information and separate Centralised Admission Process notices. Quota and eligibility rules can differ by candidature type.', 'https://cetcell.mahacet.org/'),
  row('wbjee','exam','West Bengal WBJEE','wbjee|west bengal jee|डब्ल्यूबीजेईई|డబ్ల్యూబీజేఈఈ','WBJEEB runs WBJEE for notified undergraduate programs. Check its current academic and domicile rules and then check the seat matrix.', 'https://wbjeeb.nic.in/wbjee/'),
  row('tnea','counselling','Tamil Nadu TNEA · Engineering','tnea|tamil nadu engineering|anna university counselling|टीएनईए|టీఎన్ఈఏ','TNEA publishes Tamil Nadu engineering admission rules and counselling. Do not assume there is a separate engineering entrance test for the common TNEA route; check the current merit and normalization rules.', 'https://www.tneaonline.org/'),
  row('keam','exam','Kerala KEAM · CEE Kerala','keam|kerala engineering|केईएएम|కేఈఏఎం','CEE Kerala conducts the KEAM process. Check the current prospectus for engineering entrance, school marks and the admission process.', 'https://cee.kerala.gov.in/'),
  row('gujcet','exam','Gujarat GUJCET and ACPC','gujcet|gujarat cet|gujarat acpc|गुजसेट|గుజ్‌సెట్','Use the Gujarat board for GUJCET exam information and ACPC for the current engineering admissions process. The eligibility route depends on the seat category.', 'https://www.gseb.org/',undefined,sources('Engineering admissions (ACPC)', 'https://gujacpc.admissions.nic.in/')),
  row('ojee','counselling','Odisha OJEE · Admissions','ojee|odisha jee|odisha engineering|ओजेईई|ఓజేఈఈ','The OJEE authority publishes Odisha technical admission and counselling information. Check the year’s B.Tech. notice to distinguish the JEE Main and any special OJEE routes.', 'https://ojee.nic.in/'),
  row('uptac','counselling','UPTAC · Uttar Pradesh Technical Admission','uptac|up technical counselling|aktu counselling|यूपीटैक|యూపీటాక్','UPTAC publishes Uttar Pradesh technical admission notices. Check the year’s course-wise qualifying exam, counselling dates and seat matrix.', 'https://uptac.admissions.nic.in/'),
  row('jacdelhi','counselling','JAC Delhi','jac delhi|dtu admissions|nsut admissions|iiit delhi|जैक दिल्ली|జాక్ ఢిల్లీ','JAC Delhi coordinates notified undergraduate engineering seats in participating Delhi institutions. Verify the program, qualifying exam, reservation rules and Delhi region criteria.', 'https://jacdelhi.admissions.nic.in/'),
  row('ipu','counselling','GGSIPU · IP University','ggsipu|ipu|ip university|indraprastha university|आईपी यूनिवर्सिटी|ఐపీ యూనివర్సిటీ','Use the official IP University admissions brochure for course-specific tests, admission criteria and separate counselling notifications.', 'https://ipu.admissions.nic.in/'),
  row('hstes','counselling','Haryana HSTES · Technical admission','hstes|haryana engineering|हरियाणा इंजीनियरिंग|హర్యానా ఇంజనీరింగ్','Check the HSTES prospectus for first-year and lateral-entry engineering routes and whether a course uses an entrance rank or another merit basis.', 'https://hstes.org.in/'),
  row('srmjeee','exam','SRMJEEE · SRMIST','srmjeee|srm ktr|srm university|एसआरएमजेईईई|ఎస్‌ఆర్‌ఎంజేఈఈఈ','SRMIST publishes its SRMJEEE B.Tech. admission procedure, campus choices and eligibility. Check this year’s admissions bulletin.', 'https://www.srmist.edu.in/admission-india/'),
  row('aeee','exam','AEEE · Amrita B.Tech.','aeee|amrita engineering|एईईई|ఏఈఈఈ','Amrita publishes engineering admission through its notified AEEE and other accepted routes. Check its current program and score criteria.', 'https://www.amrita.edu/admissions/btech/'),
  row('met','exam','MET · Manipal','manipal entrance test|manipal met|met manipal|manipal engineering|मणिपाल एंट्रेंस|మణిపాల్ ఎంట్రన్స్','Manipal publishes the entrance and seat-allocation procedure for notified programs. Confirm whether your intended campus and branch use MET.', 'https://www.manipal.edu/mu/admission.html'),
  row('ugee','exam','IIIT Hyderabad · UGEE and UG admissions','iiit hyderabad|iiith|ugee|यूजीईई|आईआईआईटी हैदराबाद|ట్రిపుల్ ఐటీ హైదరాబాద్|యూజీఈఈ','IIIT Hyderabad publishes several undergraduate routes. UGEE is for notified dual-degree programs; its JEE Main route is separate. Do not assume this institution uses JoSAA for its undergraduate allocation.', 'https://ugadmissions.iiit.ac.in/'),
  row('cbit','college','Chaitanya Bharathi Institute of Technology (CBIT)','cbit|chaitanya bharathi|सीबीआईटी|సీబీఐటీ|చైతన్య భారతి','CBIT is in Gandipet, Hyderabad. For an engineering seat, verify the admissions category, branch and intake in CBIT and Telangana’s notices.', 'https://www.cbit.ac.in/',undefined,sources('Telangana MPC counselling',TGCOUNSEL)),
  row('vnr','college','VNR Vignana Jyothi Institute of Engineering and Technology','vnr|vnrvjiet|vignana jyothi|वीएनआर|వీఎన్ఆర్|విజ్ఞాన జ్యోతి','This Hyderabad engineering institute publishes its own admissions notices. Compare them with the Telangana counselling list for the category and program you are seeking.', 'https://vnrvjiet.ac.in/',undefined,sources('Telangana MPC counselling',TGCOUNSEL)),
  row('jntuh','college','JNTU Hyderabad · College of Engineering','jntuh|jntu hyderabad|जेएनटीयू हैदराबाद|జేఎన్‌టీయూ హైదరాబాద్|జేఎన్టీయూహెచ్','JNTUH lists university and constituent colleges separately. Verify which campus, specific branch and seat category appear in the current Telangana counselling matrix.', 'https://jntuh.ac.in/',undefined,sources('Telangana MPC counselling',TGCOUNSEL)),
  row('ou-engineering','college','Osmania University · College of Engineering','ou engineering|osmania engineering|osmania btech|ouce|उस्मानिया इंजीनियरिंग|ఉస్మానియా ఇంజనీరింగ్','Check the College of Engineering and Telangana counselling listings for undergraduate courses. This is separate from Osmania’s MBA admissions process.', 'https://www.uceou.edu/',undefined,sources('Telangana MPC counselling',TGCOUNSEL)),
  row('kakatiya','college','Kakatiya University · Warangal','kakatiya university|kakatiya warangal|kakatiya|కాకతీయ యూనివర్సిటీ|కాకతీయ విశ్వవిద్యాలయం|काकतीय यूनिवर्सिटी|काकतीय विश्वविद्यालय','Kakatiya University and NIT Warangal are separate institutions. Check Kakatiya’s programme page and admissions office for the exact campus and intake.', 'https://dev.kakatiya.ac.in/courses_offered/19/dept'),
  row('vasavi','college','Vasavi College of Engineering','vasavi|वासवी|వాసవి','Vasavi is a Hyderabad engineering college. Confirm this year’s availability by branch and admission category on the college and Telangana sites.', 'https://vce.ac.in/',undefined,sources('Telangana MPC counselling',TGCOUNSEL)),
  row('gate','exam','GATE · Postgraduate technical programs','gate exam|gate 2027|graduate aptitude test in engineering|गेट परीक्षा|గేట్ పరీక్ష|గేట్ ఎగ్జామ్','GATE is used by participating postgraduate programs and other organizations. Applications to institutes are separate; consult the institute’s eligibility, chosen paper and score rules.', 'https://gate2027.iitm.ac.in/'),
  row('jam','exam','JAM · Postgraduate science','iit jam|joint admission test for masters|आईआईटी जैम|ఐఐటీ జామ్','JAM is used for notified postgraduate science programs. Check the programme-specific educational qualifications and the current year on the IIT Council’s exam links.', 'https://iitsystem.ac.in/'),
  row('iat','exam','IISER Aptitude Test (IAT)','iiser|iat exam|आईआईएसईआर|आईएटी|ఐఐఎస్‌ఈఆర్|ఐఏటీ','Use IISER Admissions for the IAT bulletin and current program list. Check each degree’s subject-specific requirements rather than assuming every IISER offers the same programs.', 'https://www.iiseradmission.in/'),
  row('nest','exam','NEST · Integrated science','nest exam|niser|um dae cebs|नेस्ट परीक्षा|నెస్ట్ ఎగ్జామ్','NEST is used for the notified integrated science programs at NISER and UM-DAE CEBS. Read the year’s bulletin for eligible subjects and the selection process.', 'https://nestexam.in/'),
  row('cuetug','exam','CUET UG · University admissions','cuet ug|cuet|common university entrance test|सीयूईटी यूजी|सीयूईटी|సీయూఈటీ యూజీ|సీయూఈటీ','Participating universities set their own subject and program requirements. Match your Class 12 subjects with the university’s required CUET papers and check its separate admission portal.', 'https://cuet.nta.nic.in/'),
  row('cuetpg','exam','CUET PG · University admissions','cuet pg|सीयूईटी पीजी|సీయూఈటీ పీజీ','Check the CUET PG bulletin and the target university’s accepted paper code and bachelor’s degree requirements. Register with the university separately if required.', 'https://exams.nta.nic.in/cuet-pg/'),
  row('neet','exam','NEET UG · Medical admissions','neet|neet ug|neetu|नीट|नीट यूजी|నీట్|నీట్ యూజీ','NTA runs NEET UG. Central and state counselling are separate processes; check which authority handles the seat and quota you want.', 'https://neet.nta.nic.in/',undefined,sources('Medical Counselling Committee', 'https://mcc.nic.in/')),
  row('clat','exam','CLAT · National Law Universities','clat|क्लैट|క్లాట్','The Consortium of National Law Universities administers CLAT for participating universities. Check the current course and participating institutions; not every NLU uses CLAT.', 'https://consortiumofnlus.ac.in/'),
  row('cat','exam','CAT · MBA admissions','cat exam|cat for mba|common admission test|कैट परीक्षा|कैट एग्जाम|క్యాట్ ఎగ్జామ్|క్యాట్ పరీక్ష','CAT is used by IIMs and participating management schools. Institutes apply additional shortlisting criteria and may require a separate application.', 'https://iimcat.ac.in/'),
  row('nata','exam','NATA · Architecture','nata|नाटा|నాటా|national aptitude test in architecture','The Council of Architecture publishes NATA information. Check the target B.Arch. institution’s accepted entrance route and counselling; do not assume it is the same as B.Tech. admission.', 'https://www.nata.in/'),
  row('uceed','exam','UCEED · Undergraduate design','uceed|यूसीड|యూసీడ్','UCEED is the undergraduate design exam for notified institutions. Verify which participating institutes offer joint seat allocation and their subject requirements.', 'https://www.uceed.iitb.ac.in/'),
  row('nsp','scheme','National Scholarship Portal · NSP','nsp|national scholarship portal|scholarship portal|scholarships|scholarship|छात्रवृत्ति|स्कॉलरशिप|స్కాలర్షిప్|స్కాలర్‌షిప్|స్కాలర్షిప్స్|ఉపకార వేతనం','NSP lists participating central and state scholarship schemes. Use One Time Registration where required and check the scheme’s academic year, institute ID, documents and verification status.', NSP,undefined,sources('Find an institute on NSP','https://scholarships.gov.in/Public')),
  row('pragati','scheme','AICTE Pragati Scholarship','pragati|प्रगति|ప్రగతి','Pragati is for eligible girl students in technical education. Check whether the degree or diploma scheme matches your course, institution and admission cohort. An NSP institute listing is not by itself approval for a course.', NSP,undefined,sources('AICTE scheme authority',AICTE)),
  row('saksham','scheme','AICTE Saksham Scholarship','saksham|सक्षम|సక్షం|సాక్షం','Saksham supports eligible students with disabilities pursuing technical education. Confirm the disability certificate, course, institution and current scheme criteria rather than relying on a prior-year notice.', NSP,undefined,sources('AICTE scheme authority',AICTE)),
  row('swanath','scheme','AICTE Swanath Scholarship','swanath|स्वनाथ|స్వనాథ్','Swanath supports notified groups of students affected by specified bereavement or family circumstances. Read the current degree/diploma scheme and check the qualifying category and documentation.', NSP,undefined,sources('AICTE scheme authority',AICTE)),
  row('csss','scheme','PM-USP CSSS · College and university scholarship','pm usp csss|csss|central sector scheme|central sector scholarship|सीएसएसएस|సీఎస్ఎస్ఎస్','PM-USP CSSS is a merit-cum-means scholarship for eligible regular college students. The board percentile, course, family income and restrictions on combining benefits are important; a raw board percentage is not the same as the scheme percentile.', 'https://www.education.gov.in/sites/upload_files/mhrd/files/upload_document/FAQs_PM_USP_CSSS_scheme.pdf',undefined,sources('Current application on NSP',NSP)),
  row('vidyalaxmi','scheme','PM-Vidyalaxmi · Education loan support','pm vidyalaxmi|vidyalaxmi|vidya lakshmi|विद्यालक्ष्मी|విద్యాలక్ష్మి','PM-Vidyalaxmi is an education-loan scheme, not an automatic scholarship. Confirm that the institution is on the official list and check the current loan and interest support rules.', 'https://pmvidyalaxmi.co.in/'),
  row('csis','scheme','PM-USP CSIS · Education-loan interest subsidy','csis|central sector interest subsidy|सीएसआईएस|సీఎస్ఐఎస్','CSIS concerns eligible education-loan interest during the notified moratorium, not a direct payment of tuition. Check the course, institution, income and bank requirements in the current guidance.', 'https://www.education.gov.in/'),
  row('epass','scheme','Telangana ePASS · Post-matric scholarships','epass|e pass|telangana fee reimbursement|telangana scholarship|ईपास|ई पास|ఈపాస్|తెలంగాణ ఫీజు రీయింబర్స్‌మెంట్|ఫీజు రీయింబర్స్మెంట్','Telangana ePASS publishes post-matric scholarship and fee reimbursement instructions. Check your category, income, college and allotment route, and whether fresh or renewal applies. Never share Aadhaar or bank details with Aloka.', 'https://telanganaepass.cgg.gov.in/',undefined,sources('Post-matric scheme instructions','https://telanganaepass.cgg.gov.in/Scholarships.do')),
  row('jnb','scheme','Andhra Pradesh Jnanabhumi','jnanabhumi|jagananna vidya deevena|ap fee reimbursement|జ్ఞానభూమి|జగనన్న విద్యా దీవెన|ఆంధ్రప్రదేశ్ ఫీజు రీయింబర్స్‌మెంట్','Jnanabhumi is Andhra Pradesh’s official student welfare portal. Check which fee reimbursement or post-matric provisions are active and verify the current college procedure.', 'https://jnanabhumi.ap.gov.in/'),
  row('mahadbt','scheme','Maharashtra MahaDBT · Student schemes','mahadbt|maha dbt|maharashtra scholarship|महाडीबीटी|महाडिबीटी','MahaDBT lists Maharashtra department schemes. Compare the course, category, income and institution requirements against the current notice.', 'https://mahadbt.maharashtra.gov.in/'),
  row('ssp','scheme','Karnataka State Scholarship Portal (SSP)','ssp scholarship|karnataka scholarship|karnataka ssp|एसएसपी स्कॉलरशिप','Use the Karnataka SSP and department notices for eligible state scholarships. Check the correct department and whether the application is new or renewal.', 'https://ssp.postmatric.karnataka.gov.in/'),
  row('up-scheme','scheme','Uttar Pradesh Scholarship and Fee Reimbursement','up scholarship|uttar pradesh scholarship|यूपी स्कॉलरशिप|उत्तर प्रदेश छात्रवृत्ति','Use the official Uttar Pradesh scholarship site for course category, renewal, document verification and deadlines.', 'https://scholarship.up.gov.in/'),
  row('svmcm','scheme','West Bengal SVMCM Scholarship','svmcm|swami vivekananda scholarship|स्वामी विवेकानंद स्कॉलरशिप','The West Bengal Swami Vivekananda merit-cum-means portal publishes course- and year-specific guidance. Check the relevant education level and fresh or renewal rules.', 'https://svmcm.wb.gov.in/'),
  row('odisha-scheme','scheme','Odisha State Scholarship Portal','odisha scholarship|odisha state scholarship|ओडिशा छात्रवृत्ति','Use Odisha’s official scholarship portal to identify the responsible department, current scheme conditions and institute verification.', 'https://scholarship.odisha.gov.in/'),
  row('myscheme','directory','Find a government education scheme','myscheme|my scheme|education schemes|government education schemes|सरकारी योजना|सरकारी स्कीम|విద్యా పథకం|ప్రభుత్వ పథకాలు','Search the Government of India’s myScheme directory by education, state and eligibility. Open the issuing department’s notice before you rely on a deadline or benefit.', 'https://www.myscheme.gov.in/'),
  row('institute-list','directory','Find a college or verify recognition','recognized college|college approval|engineering colleges|college list|aicte|ugc|aishe|nirf|इंजीनियरिंग कॉलेज|इंजीनियरिंग कॉलेजों|కాలేజీలు|ఇంజనీరింగ్ కాలేజీలు|ఏఐసీటీఈ','Search AISHE for the institute’s exact legal name and campus. For technical programs, check the applicable approval authority and current year. NIRF participation is not proof of approval.', AISHE,undefined,[{label:'AICTE',url:AICTE},{label:'NIRF 2025 engineering participants',url:NIRF}]),
];

const instituteOverrides = {
  102: ['iit mumbai','आईआईटी बॉम्बे','आईआईटी मुंबई','ఐఐటీ బాంబే','ఐఐటీ ముంబై'],
  104: ['आईआईटी दिल्ली','ఐఐటీ ఢిల్లీ'],
  107: ['iit hyd','आईआईटी हैदराबाद','ఐఐటీ హైదరాబాద్','ఐఐటీ హైదరాబాదు'],
  110: ['iit chennai','आईआईटी मद्रास','आईआईटी चेन्नई','ఐఐటీ మద్రాస్','ఐఐటీ చెన్నై'],
  114: ['iit dhanbad','iit ism','iit ism dhanbad','आईआईटी धनबाद'],
  116: ['iit bhu','iit varanasi','आईआईटी बीएचयू'],
  124: ['iisc','iisc bangalore','iisc bengaluru','आईआईएससी','ఐఐఎస్సీ'],
  204: ['mnnit allahabad','mnnit prayagraj','nit prayagraj'],
  224: ['nit silchar','एनआईटी सिलचर'],
  226: ['nit trichy','nit tiruchirappalli','एनआईटी त्रिची','ఎన్‌ఐటీ ట్రిచీ'],
  228: ['nitw','एनआईटी वारंगल','एन आई टी वारंगल','ఎన్‌ఐటీ వరంగల్','వరంగల్ ఎన్ ఐ టీ','ఎన్ ఐ టీ వరంగల్'],
  230: ['vnit','vnit nagpur'],
  232: ['iiest','iiest shibpur'],
  307: ['iiit sri city'],
  309: ['iiit prayagraj'],
  421: ['uoh','hcu','university of hyderabad','hyderabad central university'],
  422: ['pec chandigarh'],
  423: ['jnu delhi','jnu'],
};

const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase()
  .replace(/[\u200c\u200d]/gu, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();

const knownState = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Delhi', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala',
  'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal',
];
const stateAliases = {
  Telangana: ['telangana', 'తెలంగాణ', 'తెలంగాణలో', 'तेलंगाना'], 'Andhra Pradesh': ['andhra pradesh', 'ఆంధ్రప్రదేశ్', 'ఆంధ్రప్రదేశ్‌లో', 'आंध्र प्रदेश'],
  Maharashtra: ['maharashtra', 'महाराष्ट्र', 'మహారాష్ట్ర'], Karnataka: ['karnataka', 'कर्नाटक', 'కర్ణాటక'],
  'Tamil Nadu': ['tamil nadu', 'तमिलनाडु', 'తమిళనాడు'], 'Uttar Pradesh': ['uttar pradesh', 'उत्तर प्रदेश'],
  'West Bengal': ['west bengal', 'पश्चिम बंगाल', 'పశ్చిమ బెంగాల్'],
};
const regionalPortal = {
  Telangana: ['Telangana MPC counselling', TGCOUNSEL],
  'Andhra Pradesh': ['AP EAPCET', 'https://cets.apsche.ap.gov.in/EAPCET/'],
  Maharashtra: ['State CET Cell', 'https://cetcell.mahacet.org/'],
  Karnataka: ['Karnataka Examinations Authority', 'https://cetonline.karnataka.gov.in/kea/'],
  'Tamil Nadu': ['Tamil Nadu Engineering Admissions', 'https://www.tneaonline.org/'],
  Kerala: ['CEE Kerala', 'https://cee.kerala.gov.in/'],
  'West Bengal': ['West Bengal JEE Board', 'https://wbjeeb.nic.in/'],
  Gujarat: ['Gujarat ACPC', 'https://gujacpc.admissions.nic.in/'],
  Odisha: ['OJEE counselling', 'https://ojee.nic.in/'],
  'Uttar Pradesh': ['UPTAC counselling', 'https://uptac.admissions.nic.in/'],
  Delhi: ['JAC Delhi', 'https://jacdelhi.admissions.nic.in/'],
  Haryana: ['HSTES technical admission', 'https://hstes.org.in/'],
};
const collegeQuery = /\b(colleges?|institutes?|universit(?:y|ies)|b ?tech|engineering)\b|कॉलेज|इंजीनियरिंग|बीटेक|కాలేజీ|కాలేజీలు|ఇంజనీరింగ్|బీటెక్/u;
const educationQuery = /\b(exams?|educat\w*|admission\w*|enrol\w*|degree\w*|scholarship\w*|counsel\w*|board|fee|reimburse\w*|lateral entry|diploma)\b|एडमिशन|काउंसलिंग|परीक्षा|दाख़िला|दाखिला|यूनिवर्सिटी|छात्रवृत्ति|పరీక్ష|కౌన్సెలింగ్|అడ్మిషన్|యూనివర్సిటీ|స్కాలర్షిప్|దరఖాస్తు/u;
const followupQuery = /\b(fees?|deadline|dates?|apply|syllabus|rank|cut ?off|eligib\w*|branch\w*|subjects?|documents?|register|selection|counselling)\b|फीस|फॉर्म|तारीख|पात्रता|दस्तावेज|ఫీజు|చివరి తేదీ|ఎలా అప్లై|అర్హత|డాక్యుమెంట్/u;
const genericExam = /\b(entrance exam|engineering exam|which exam|engineering entrance|exams? exist for engineering)\b|ఎంట్రన్స్ ఎగ్జామ్|ప్రవేశ పరీక్ష|प्रवेश परीक्षा|एंट्रेंस एग्जाम/u;
const genericEapcet = /\b(eamcet|eapcet)\b|ఎంసెట్|ఈఏపీసెట్|ईएपीसीईटी/u;
const mbaQuestion = /\bm\s*b\s*a\b|ఎంబీఏ|ఎంబీఎ|एमबीए|एम बी ए/u;

function instituteCard([code, name, region]) {
  const fullName = normalize(name);
  const type = code[0];
  // Do not group IISc with IITs or infer that every advertised program uses JEE.
  const acronymAliases = name
    .replace(/Indian Institute\s+of\s+Technology[, ]*/i, 'IIT ')
    .replace(/National Institute\s+of\s+Technology[, ]*/i, 'NIT ')
    .replace(/(?:Indian|International) Institute\s+of\s+Information\s+Technology\s*\(?IIIT\)?[, ]*/i, 'IIIT ')
    .replace(/(?:Indian|International) Institute\s+of\s+Information\s+Technology[, ]*/i, 'IIIT ');
  const alias = normalize(acronymAliases);
  // Avoid matching bare acronym, a city alone, or a generic suffix.
  const compact = alias !== fullName ? [alias] : [];
  const startsAsGroup = alias.match(/^(iit|nit|iiit) (.+)$/);
  if (startsAsGroup && startsAsGroup[2].split(' ')[0].length > 2 &&
      !['and','design','technology','management','vadodara'].includes(startsAsGroup[2].split(' ')[0])) {
    compact.push(startsAsGroup[1] + ' ' + startsAsGroup[2].split(' ')[0]);
  }
  const words = type === '1' && code !== '124'
    ? 'For IIT undergraduate seats through JoSAA, start with JEE Advanced and the current business rules.'
    : type === '2' || type === '3'
      ? 'For B.E./B.Tech. seats this institute offers through the NIT+ process, check JEE Main Paper 1 and the current JoSAA rules.'
      : 'The qualifying exam depends on the program. Confirm the current program and entrance route directly with JoSAA or the institute.';
  return {
    id: 'josaa-' + code, type: 'college', title: name,
    aliases: [fullName, ...compact, ...(instituteOverrides[code] ?? []), 'institute code ' + code],
    summary: `Listed in the JoSAA 2026–27 archive as institute ${code}. ${words} This does not confirm a branch, fee, cutoff or seat for a later year.`,
    nextStep: standard.college,
    links: [
      {label: 'JoSAA institute profile (2026)', url: 'https://josaa.admissions.nic.in/applicant/seatmatrix/InstProfile.aspx?instcd=' + code},
      {label: 'JoSAA counselling', url: JOSAA},
    ],
    reply: speech.college, region,
  };
}

const institutes = josaaInstitutes.map(instituteCard);
const catalog = [...entries, ...institutes];

const generic = {
  education: row('education-fallback','directory','Search official Indian education sources','',
    'I don’t have a verified answer for that exact question. These official sources can help identify the course, exam, or funding scheme.',
    AISHE, 'Tell me the exact name of the exam, institute or scheme and your intended year. Don’t share personal IDs.',
    [{label:'Find scholarship schemes',url:NSP},{label:'JEE and NIT+ counselling',url:JOSAA},{label:'Find a government scheme',url:'https://www.myscheme.gov.in/'}]),
  eapcet: row('eapcet-clarify','directory','Which state’s EAPCET?','',
    'Telangana and Andhra Pradesh run separate EAPCET processes. Exam registration and counselling may also use different portals.',
    'https://eapcet.tgche.ac.in/', 'Tell me Telangana or Andhra Pradesh and the admission year.',
    [{label:'Andhra Pradesh EAPCET',url:'https://cets.apsche.ap.gov.in/EAPCET/'}]),
  exams: row('exams-overview','directory','Engineering entrance routes','',
    'Start with JEE Main for notified NIT+ routes, then JEE Advanced for eligible IIT applicants. You can also explore state-level admissions or institution routes such as BITSAT and VITEEE. Each has its own bulletin.',
    'https://jeemain.nta.nic.in/', 'Tell me your state, target branch and year to narrow down the routes.',
    [{label:'JoSAA',url:JOSAA},{label:'CBSE’s entrance routes handbook',url:'https://www.cbse.gov.in/cbsenew/documents/Parents_Handbook_Careers_2025.pdf'}]),
};

const matchable = catalog.map(record => [
  record, [...new Set(record.aliases.map(normalize))].filter(Boolean),
]);

function bestMatch(text) {
  const padded = ' ' + text + ' ';
  let winner = null;
  let score = 0;
  for (const [record, aliases] of matchable) {
    for (const alias of aliases) {
      const isGeneric = record.id === 'institute-list' ||
        (record.id === 'nsp' && !/portal|nsp/u.test(alias)) ||
        (record.id === 'myscheme' && alias !== 'myscheme');
      const weight = alias.length + (isGeneric ? 0 : 1000);
      if (weight <= score || !padded.includes(' ' + alias + ' ')) continue;
      score = weight;
      winner = record;
    }
  }
  return winner;
}

const localeOf = {
  date: {
    en: 'I don’t have a verified current deadline. Use the official schedule linked on the card for your year.',
    te: 'తాజా చివరి తేదీని నేను నిర్ధారించలేకపోయాను. కార్డులో ఉన్న అధికారిక లింక్‌లో మీ ఏడాది షెడ్యూల్ చూడండి.',
    hi: 'मैं अभी की आख़िरी तारीख़ की पुष्टि नहीं कर सकता। कार्ड के आधिकारिक लिंक पर अपने साल का शेड्यूल देखिए।',
  },
  cutoffs: {
    en: 'I can’t confirm a seat from a rank alone. Check the official round, branch, category and quota on the card.',
    te: 'ర్యాంకు ఒక్కదానితో సీటు వస్తుందో చెప్పలేను. కార్డులో ఉన్న లింక్‌లో రౌండ్, బ్రాంచ్, కేటగిరీ, కోటా చూడండి.',
    hi: 'सिर्फ़ रैंक से सीट पक्की नहीं बता सकता। कार्ड के लिंक पर राउंड, ब्रांच, श्रेणी और कोटा देखिए।',
  },
};

function qualifyQuestion(record, text) {
  const contextual = /\b(date|dates|deadline|deadlines|last day|last date)\b|तारीख|आख़िरी तारीख़|చివరి తేదీ/u.test(text)
    ? ['I don’t have a verified date for your cycle. Check the current official schedule; a previous cycle’s date does not carry over.', localeOf.date]
    : /\b(cut ?off|closing rank|my rank|seat with)\b|कटऑफ|కటాఫ్/u.test(text)
      ? ['A previous closing rank does not predict a seat. Compare the same admission year, institution, branch, category, quota and round using the official counselling portal.', localeOf.cutoffs]
      : null;
  if (!contextual) return record;
  const links = record.id.startsWith('josaa-') && contextual[1] === localeOf.cutoffs
    ? [...record.links, {label:'JoSAA opening and closing ranks', url:'https://josaa.nic.in/or-cr/'}]
    : record.links;
  return {...record, nextStep: contextual[0], reply: contextual[1], links};
}

function regionCard(region) {
  const local = institutes.filter(record => record.region === region).slice(0, 5);
  const state = regionalPortal[region];
  const links = state ? [state].map(([label,url]) => ({label,url})) : [];
  const examples = local.length ? ' Examples in the JoSAA 2026–27 archive: ' + local.map(r => r.title).join('; ') + '.' : '';
  return {
    ...entries.find(record => record.id === 'institute-list'),
    id: 'region-' + normalize(region).replace(/ /g,'-'),
    title: region + ' · Find engineering colleges',
    summary: 'Use the official source to check institutes by campus and program.' + examples + ' This is not a complete state list or a recommendation by rank.',
    links: [...links, {label:'Higher Education Institutions (AISHE)',url:AISHE},
      {label:'JoSAA 2026 participating institutes',url:'https://josaa.nic.in/participating-institutes/'}, ...local.slice(0,2).map(r=>({label:r.title, url:r.links[0].url}))],
  };
}

/**
 * Return a source card for a known entity or a safe official-directory route.
 * null keeps greeting/out-of-domain questions and the guided MBA flow separate.
 */
export function lookupEducation(raw, previous = null) {
  const text = normalize(raw);
  if (!text) return null;
  const padded = ' ' + text + ' ';
  const region = knownState.find(name => (stateAliases[name] ?? [name]).some(alias => padded.includes(' ' + normalize(alias) + ' ')));
  let record = bestMatch(text);
  // A small exact-match recovery for known microphone mishearings; do not
  // fuzzy-match arbitrary places, exams, rankings or other unfamiliar speech.
  if (!record &&
      (/^ge meme$|(?:^| )ge meme (?:exam|exam ke|engineering|admission)(?: |$)/u.test(text) ||
       /(?:^| )j e k mankili(?: |$)/u.test(text))) {
    record = entries.find(item => item.id === 'jee-main');
  }
  // The two guided MBA paths have finer year-specific information than the catalog.
  if (mbaQuestion.test(text) && /warangal|n i t w|nitw|వరంగల్|वारंगल|osmania|ఉస్మానియా|ఓస్మానియా|उस्मानिया/u.test(text)) return null;
  if (!record && /\b(?:colourships|colorships|scholar ships) can i apply\b/u.test(text)) {
    record = entries.find(item => item.id === 'nsp');
  }
  if (!record && /\bjee ki men kili (?:how to apply|apply)\b/u.test(text)) {
    record = entries.find(item => item.id === 'jee-main');
  }
  if (region && record?.id === 'institute-list') record = regionCard(region);
  if (record && record.id !== 'institute-list') return qualifyQuestion(record, text);
  if (previous && followupQuery.test(text) && !record &&
      (text.split(' ').length <= 9 || !collegeQuery.test(text))) return qualifyQuestion(previous, text);
  if (genericEapcet.test(text)) return qualifyQuestion(generic.eapcet, text);
  if (genericExam.test(text)) return qualifyQuestion(generic.exams, text);
  if (region && collegeQuery.test(text)) return regionCard(region);
  if (record) return qualifyQuestion(record, text);
  if (mbaQuestion.test(text)) return null;
  if (collegeQuery.test(text) && text.split(' ').length >= 3 || educationQuery.test(text)) return generic.education;
  return null;
}

export function catalogSpeech() {
  return [...Object.values(speech), ...Object.values(localeOf), ...Object.values(specificSpeech)]
    .flatMap(bundle => Object.entries(bundle).map(([locale,text]) => ({locale,text})));
}
export const catalogCounts = Object.freeze({institutes: institutes.length, curated: entries.length, total: catalog.length});
