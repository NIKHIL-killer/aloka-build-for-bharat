import {directReply, directAnswerSpeech} from './exam-answers.js?v=answers1';
import {examRules, officialCutoffTables, officialReferences as refs} from './official-exams.js?v=answers1';

const spoken = (en,hi,te) => ({en,hi,te});
const phrases = {
  confirmExam: spoken('Did you mean J E E Main? Please confirm, or say the exam name again.',
    'क्या आपका मतलब जे ई ई मेन है? हाँ कहिए या परीक्षा का नाम फिर से बताइए।',
    'జే ఈ ఈ మెయిన్ అని అన్నారా? అవును అనండి, లేదా పరీక్ష పేరు మళ్లీ చెప్పండి.'),
  exam: spoken('Which exam should I check? For EAMCET, say Telangana or Andhra Pradesh.',
    'कौन सी परीक्षा देखूँ? एमसेट के लिए तेलंगाना या आंध्र प्रदेश बताइए।',
    'ఏ పరీక్ష గురించి చూడాలి? ఎంసెట్ అయితే తెలంగాణా, ఆంధ్ర ప్రదేశా చెప్పండి.'),
  year: spoken('Which exam year are you checking? The latest cycle I can verify is on your screen.',
    'आप किस साल की परीक्षा देख रहे हैं? जिस साल के नियम पक्के हैं, वह स्क्रीन पर है।',
    'మీరు ఏ ఏడాది పరీక్ష గురించి అడుగుతున్నారు? నాకు అందుబాటులో ఉన్న ఏడాది స్క్రీన్ మీద ఉంది.'),
  unavailable: spoken('I don’t have verified rules for that year. Open the official notice before you decide.',
    'उस साल के नियम अभी मेरे पास नहीं हैं। फ़ैसला करने से पहले आधिकारिक नोटिस देखिए।',
    'ఆ ఏడాది నిబంధనలు నా దగ్గర లేవు. నిర్ణయం తీసుకునే ముందు అధికారిక ప్రకటన చూడండి.'),
  info: spoken('I’ve put the official rules on your screen. Tell me if you want me to check your eligibility.',
    'आधिकारिक नियम स्क्रीन पर हैं। अपनी पात्रता जाँचनी है तो बताइए।',
    'అధికారిక నిబంధనలు స్క్రీన్ మీద ఉన్నాయి. మీ అర్హత చూడాలంటే చెప్పండి.'),
  docs: spoken('Here’s the document list for that step. Check the official notice before uploading anything.',
    'इस चरण के दस्तावेज़ स्क्रीन पर हैं। कुछ भी अपलोड करने से पहले आधिकारिक नोटिस देखिए।',
    'ఆ దశకు కావాల్సిన పత్రాలు స్క్రీన్ మీద పెట్టాను. ఏదైనా అప్‌లోడ్ చేసే ముందు అధికారిక ప్రకటన చూడండి.'),
  docStage: spoken('Do you mean documents for the application, the exam day, or counselling?',
    'आपको फ़ॉर्म, परीक्षा के दिन, या काउंसलिंग के दस्तावेज़ चाहिए?',
    'పరీక్షకు దరఖాస్తు చేయడానికా, పరీక్ష రోజుకా, లేక కౌన్సెలింగ్‌కా పత్రాలు కావాలి?'),
  cutoff: spoken('The cutoff on screen is from a published cycle. It is not a prediction for next year.',
    'स्क्रीन पर पिछली परीक्षा का प्रकाशित कटऑफ़ है। इससे अगले साल का कटऑफ़ तय नहीं होता।',
    'స్క్రీన్ మీద ఉన్నది ప్రకటించిన కటాఫ్. వచ్చే ఏడాది కటాఫ్ అని అనుకోవద్దు.'),
  split: spoken('Exam eligibility, qualifying scores, and college ranks are different. Which one do you need?',
    'परीक्षा की पात्रता, क्वालिफ़ाइंग स्कोर और कॉलेज की क्लोज़िंग रैंक अलग हैं। आपको कौन सा चाहिए?',
    'పరీక్ష అర్హత, క్వాలిఫై అయ్యే మార్కులు, కాలేజీ చివరి ర్యాంకు వేర్వేరు. మీకు ఏది కావాలి?'),
  central: spoken('A state category certificate is not enough to claim central O B C. Check the central list and certificate rules.',
    'सिर्फ़ राज्य का बी सी प्रमाणपत्र केंद्रीय ओ बी सी के लिए काफ़ी नहीं है। केंद्रीय सूची और प्रमाणपत्र के नियम देखिए।',
    'రాష్ట్ర బీసీ సర్టిఫికెట్ ఒక్కటే సరిపోదు. కేంద్ర ఓబీసీ జాబితా, సర్టిఫికెట్ నిబంధనలు చూడండి.'),
  confirm: spoken('Please check what I heard on the screen. Is that right?',
    'स्क्रीन पर देखिए, मैंने सही सुना?',
    'స్క్రీన్ మీద నేను విన్నది చూడండి. సరిగ్గా ఉందా?'),
  no: spoken('One of the published requirements isn’t met. I’ve shown the reason on the screen.',
    'एक ज़रूरी शर्त पूरी नहीं होती। वजह स्क्रीन पर है।',
    'ఒక తప్పనిసరి నిబంధనకు మీ వివరాలు సరిపోలలేదు. కారణం స్క్రీన్ మీద ఉంది.'),
  yes: spoken('What you told me matches the requirements I checked. This isn’t a seat offer or final approval.',
    'आपके बताए जवाब नियमों से मेल खाते हैं। यह सीट या अंतिम मंज़ूरी की गारंटी नहीं है।',
    'మీరు చెప్పిన వివరాలు నేను చూసిన నిబంధనలకు సరిపోతున్నాయి. ఇది సీటు లేదా తుది ఆమోదం కాదు.'),
  review: spoken('This needs an official check. I won’t assume you’re eligible or ineligible.',
    'इसकी पुष्टि आधिकारिक नियमों से करनी होगी। मैं अंदाज़ा लगाकर हाँ या ना नहीं कहूँगी।',
    'దీన్ని అధికారికంగా నిర్ధారించాలి. అర్హత ఉందో లేదో నేను ఊహించను.'),
  pass: spoken('What year did you pass Class twelve, or what year will you take it?',
    'आपने बारहवीं किस साल पास की, या किस साल देने वाले हैं?',
    'పన్నెండో తరగతి ఏ ఏడాది పాస్ అయ్యారు? ఇంకా రాయకపోతే ఏ ఏడాది రాస్తారు?'),
  twelve: spoken('Have you passed Class twelve or are you appearing in this exam cycle?',
    'बारहवीं पास कर चुके हैं, या इस परीक्षा चक्र में बारहवीं देने वाले हैं?',
    'పన్నెండో తరగతి పాస్ అయ్యారా, లేక ఈ పరీక్ష ఏడాదిలో పన్నెండో తరగతి రాస్తున్నారా?'),
  apStudy: spoken('Did you study the required maths and physics group, or are you on a diploma route?',
    'क्या आपके विषयों में गणित और भौतिकी वाला ज़रूरी ग्रुप था, या आप डिप्लोमा के रास्ते जा रहे हैं?',
    'మీరు ఇంటర్‌లో మ్యాథ్స్, ఫిజిక్స్ ఉన్న గ్రూప్ చదివారా? లేక డిప్లొమా మార్గంలో వెళ్తున్నారా?'),
  national: spoken('Do you meet the nationality or cardholder rule in the booklet?',
    'क्या आप नोटिस में दी गई नागरिकता या कार्ड की शर्त पूरी करते हैं?',
    'నోటీసులో ఉన్న పౌరసత్వం లేదా కార్డు నిబంధన మీకు వర్తిస్తుందా?'),
  indian: spoken('Are you an Indian citizen? Please don’t share ID numbers.',
    'क्या आप भारत के नागरिक हैं? कोई पहचान नंबर न बताइए।',
    'మీరు భారత పౌరులా? గుర్తింపు కార్డు నంబర్లు చెప్పవద్దు.'),
  local: spoken('Do you meet the local or non-local route in the state notice?',
    'क्या आप राज्य के नोटिस में दी गई लोकल या नॉन-लोकल शर्त पूरी करते हैं?',
    'రాష్ట్ర నోటీసులో ఇచ్చిన లోకల్ లేదా నాన్ లోకల్ నిబంధనకు మీరు సరిపోతారా?'),
  age16: spoken('How old were you on the date shown? Just say your age, not your date of birth.',
    'स्क्रीन पर दी गई तारीख़ को आपकी उम्र कितनी थी? बस उम्र बताइए, जन्मतिथि नहीं।',
    'స్క్రీన్ మీద చూపిన తేదీకి మీ వయసు ఎంత? వయసు మాత్రమే చెప్పండి, పుట్టిన తేదీ వద్దు.'),
  stateCat: spoken('Which category applies under this state notice? Use the label on your valid certificate.',
    'इस राज्य के नोटिस में आपकी कौन सी कैटेगरी है? मान्य प्रमाणपत्र वाला नाम बताइए।',
    'ఈ రాష్ట్ర నోటీసు ప్రకారం మీ కేటగిరీ ఏది? చెల్లుబాటయ్యే సర్టిఫికెట్‌లో ఉన్నదే చెప్పండి.'),
  centralCat: spoken('Which category applies under the central rules? You can choose “not sure.”',
    'केंद्रीय नियमों के हिसाब से आपकी कैटेगरी क्या है? पता नहीं है तो वह भी बता सकते हैं।',
    'కేంద్ర నిబంధనల ప్రకారం మీ కేటగిరీ ఏది? ఖచ్చితంగా తెలియకపోతే అలాగే చెప్పండి.'),
  group: spoken('What was your percentage in just the required subjects? Don’t use your overall board percentage.',
    'सिर्फ़ ज़रूरी विषयों में आपका प्रतिशत कितना था? बोर्ड का कुल प्रतिशत मत बताइए।',
    'కావాల్సిన గ్రూప్ సబ్జెక్టుల్లో మాత్రమే మీ శాతం ఎంత? మొత్తం బోర్డు శాతం చెప్పొద్దు.'),
  score: spoken('Does your official rank card show that you qualified?',
    'क्या आपके आधिकारिक रैंक कार्ड में क्वालिफ़ाइड लिखा है?',
    'మీ అధికారిక ర్యాంక్ కార్డులో క్వాలిఫై అయ్యారని ఉందా?'),
  upDegree: spoken('Do you have a recognized bachelor’s degree, or are you waiting for the result?',
    'क्या आपकी मान्य बैचलर डिग्री पूरी हो चुकी है या नतीजा आना बाक़ी है?',
    'మీ గుర్తింపు పొందిన డిగ్రీ పూర్తయిందా, లేక ఫలితం కోసం ఎదురుచూస్తున్నారా?'),
  upAttempts: spoken('How many times have you already sat at least one prelims paper?',
    'आप कितनी बार प्रीलिम्स का कम से कम एक पेपर दे चुके हैं?',
    'ఇంతకు ముందు ప్రిలిమ్స్‌లో కనీసం ఒక పేపర్ ఎన్ని సార్లు రాశారు?'),
  priorService: spoken('Have you checked the existing service and prior appointment rules in the notice?',
    'क्या आपने नोटिस में पिछली नियुक्ति और मौजूदा सेवा वाली शर्तें देख ली हैं?',
    'మునుపటి నియామకం, ప్రస్తుతం చేస్తున్న సర్వీసుకు సంబంధించిన నిబంధనలు చూసారా?'),
  shortlisted: spoken('Were you shortlisted through J E E Main Paper One?',
    'क्या जे ई ई मेन के पेपर वन से आप शॉर्टलिस्ट हुए थे?',
    'జే ఈ ఈ మెయిన్ పేపర్ వన్ ద్వారా మీరు షార్ట్‌లిస్ట్ అయ్యారా?'),
  advYear: spoken('What year did you first take Class twelve with physics, chemistry and maths?',
    'फ़िज़िक्स, केमिस्ट्री और मैथ्स के साथ आपने पहली बार बारहवीं किस साल दी थी?',
    'ఫిజిక్స్, కెమిస్ట్రీ, మ్యాథ్స్‌తో పన్నెండో తరగతి మొదటిసారి ఏ ఏడాది రాశారు?'),
  advAge: spoken('Do you meet the birth date rule shown on the screen?',
    'क्या स्क्रीन पर दी गई जन्मतिथि वाली शर्त आप पर लागू होती है और आप उसे पूरा करते हैं?',
    'స్క్రీన్ మీద ఉన్న పుట్టిన తేదీ నిబంధనకు మీ వయసు సరిపోతుందా?'),
  advAttempts: spoken('Do your past attempts fit the two attempts in consecutive years rule?',
    'क्या आपके पिछले प्रयास लगातार दो साल में दो प्रयास वाली शर्त पूरी करते हैं?',
    'వరుసగా రెండు సంవత్సరాల్లో రెండు ప్రయత్నాలు అనే నిబంధనకు మీ ప్రయత్నాలు సరిపోతాయా?'),
  priorIit: spoken('Do you meet the prior I I T admission rule in the official notice?',
    'क्या आप नोटिस में पहले आई आई टी में एडमिशन वाली शर्त पूरी करते हैं?',
    'ఇంతకుముందు ఐఐటీలో చేరడం గురించి నోటీసులో ఉన్న నిబంధనకు మీరు సరిపోతారా?'),
  apThreshold: spoken('For Andhra Pradesh in twenty twenty-six, it was forty out of one sixty. The booklet gives verified S C and S T candidates a separate exemption.',
    'आंध्र प्रदेश में उस साल सामान्य क्वालिफ़ाइंग अंक एक सौ साठ में से चालीस थे। मान्य एस सी और एस टी के लिए अलग छूट थी।',
    'ఆ ఏడాది ఆంధ్ర ప్రదేశ్‌లో సాధారణ క్వాలిఫైయింగ్ మార్కులు నూట అరవైకి నలభై. చెల్లుబాటయ్యే ఎస్సీ, ఎస్టీ కేటగిరీలకు ప్రత్యేక మినహాయింపు ఉంది.'),
  tgScore: spoken('For Telangana in twenty twenty-six, the usual test floor was forty out of one sixty, with a separate exception for verified S C and S T candidates.',
    'तेलंगाना में उस साल सामान्य क्वालिफ़ाइंग अंक एक सौ साठ में से चालीस थे। मान्य एस सी और एस टी के लिए अलग छूट थी।',
    'ఆ ఏడాది తెలంగాణలో సాధారణ క్వాలిఫైయింగ్ మార్కులు నూట అరవైకి నలభై. చెల్లుబాటయ్యే ఎస్సీ, ఎస్టీ కేటగిరీలకు ప్రత్యేక మినహాయింపు ఉంది.'),
  tgThreshold: spoken('For Telangana counselling, it was forty-five percent in the board group for open competition and forty percent for the other groups indicated. Check your official qualifying result separately.',
    'तेलंगाना काउंसलिंग में ओपन कैटेगरी के लिए बोर्ड के ज़रूरी विषयों में पैंतालीस प्रतिशत, और नोटिस में बताई दूसरी कैटेगरी के लिए चालीस प्रतिशत चाहिए थे। परीक्षा का नतीजा अलग से देखिए।',
    'తెలంగాణ కౌన్సెలింగ్‌లో ఓపెన్ కేటగిరీకి గ్రూప్ సబ్జెక్టుల్లో నలభై ఐదు శాతం, నోటీసులో చెప్పిన మిగతా కేటగిరీలకు నలభై శాతం కావాలి. పరీక్షలో క్వాలిఫై అయ్యారో విడిగా చూడండి.'),
  mainRule: spoken('You don’t need seventy-five percent to sit J E E Main. College admission has separate board rules.',
    'जे ई ई मेन देने के लिए पचहत्तर प्रतिशत ज़रूरी नहीं है। कॉलेज में एडमिशन के बोर्ड वाले नियम अलग हैं।',
    'జే ఈ ఈ మెయిన్ రాయడానికి డెబ్బై ఐదు శాతం అవసరం లేదు. కాలేజీ అడ్మిషన్‌కు వేరే బోర్డు నిబంధనలు ఉంటాయి.'),
  cuetRule: spoken('You can check exam eligibility now. For admission, tell me which degree and university you’re looking at.',
    'परीक्षा की पात्रता अलग है। एडमिशन के लिए डिग्री और यूनिवर्सिटी का नाम बताइए।',
    'పరీక్ష అర్హత వేరు. అడ్మిషన్ కోసం డిగ్రీ, యూనివర్సిటీ పేరు చెప్పండి.'),
};
export const eligibilityConfirmSpeech = phrases.confirm;
export const examConfirmSpeech = phrases.confirmExam;
export const eligibilitySpeech = () => [...Object.values(phrases).flatMap(p => Object.entries(p).map(([locale,text])=>({locale,text}))), ...directAnswerSpeech()];

const definitions = {
  pass: 'First Class XII/equivalent pass year, or appearing year. Enter “passed 2026” or “appearing 2027”.',
  twelve: 'Recognized Class XII/equivalent passed, or appearing during the named cycle?',
  apStudy: 'Recognized Class XII/equivalent required subject group passed/appearing (select PCM if applicable). For another group or diploma use official review.',
  tgStudy: 'Did you pass the recognized Class XII/equivalent engineering subject group? Select Yes only for the usual PCM route; choose review for alternatives.',
  national: 'Indian citizen or eligible PIO/OCI under §2(a)?',
  wbNational: 'Indian citizen or approved OCI under §3.1? OCI is limited to unreserved All India seats.',
  indian: 'Indian citizenship? Other UPSC services may have separate nationality provisions.',
  local: 'Do you meet the state’s local or non-local eligibility route according to the official notice? State of residence by itself is not proof.',
  age16: 'Age in whole years on 31 December 2026. No birth date or ID needed.',
  age17: 'Age in whole years on 31 December 2026. No birth date or ID needed.',
  stateCat: 'State category as documented for this specific process. Don’t enter your caste/community name or certificate number.',
  centralCat: 'Central category as documented for this specific process, including Central List/non-creamy-layer proof where applicable. No certificate number.',
  group: 'Combined percentage in the required group subjects, not overall percentage, entrance marks, percentile or rank.',
  score: 'Qualified according to your official TG EAPCET 2026 result, not a marks estimate?',
  upDegree: 'Select recognized degree completed, results pending/permitted final-year route, or not eligible educational stage.',
  upAge: 'Age in whole years on 1 August 2026. If claiming an additional relaxation, select “Official review” rather than applying the standard window.',
  upAttempts: 'Number of times already sat at least one CSE prelims paper, not number of application forms.',
  priorService: 'Confirm that you have no restriction under §6(V) on prior/upcoming appointments or service. Select “Not sure” for any applicable exception.',
  shortlisted: 'Shortlisted through JEE Main 2027 B.E./B.Tech. Paper 1 under A1?',
  advYear: 'First Class XII/equivalent appearance with Physics, Chemistry and Mathematics. Enter the first exam year, not an improvement year.',
  advAge: 'Confirm A2 for your category: born on/after 1 October 2002, or 1 October 1997 for eligible SC/ST/PwD.',
  advAttempts: 'Confirm A3. The current attempt must fit the two-consecutive-year and maximum two-attempt rule.',
  priorIit: 'Review A5 exceptions as well as the general rule. Confirm you meet the prior IIT admission rule.',
};

const aliases = {
  tg: /\b(?:tg|ts|telangana)\s*(?:e[ -]?a[ -]?p[ -]?c[ -]?e[ -]?t|e?am?cet|mset|emset)\b|తెలంగాణ(?:ా|లో)?\s*(?:ఎంసెట్|ఎం\s*సెట్|ఈ\s*ఏ\s*పీ\s*(?:సెట్|సీఈటీ)|ఎబ్\s*సెట్|ఎబ్సెట్|ఎజ్\s*సెట్|ఎజ్జెట్)|(?:ట[ీి]\s*జ[ీి]|టీ\s*ఎస్)\s*(?:ఎంసెట్|ఈ\s*ఏ\s*పీ\s*సెట్)|(?:टी\s*जी|टी\s*एस|तेलंगाना)\s*(?:एम\s*सेट|ई\s*ए\s*पी\s*सी\s*ई\s*टी)/iu,
  apecet: /\b(?:ap|andhra(?: pradesh)?)\s+(?:ecet|e cet|e c e t)\b|ఏ\s*పీ\s*ఈసెట్|ए\s*पी\s*ई\s*सी\s*ई\s*टी/iu,
  ap: /\b(?:ap|andhra(?: pradesh)?)\s*(?:e[ -]?a[ -]?p[ -]?c[ -]?e[ -]?t|e?am?cet|mset|emset)\b|(?:ఏ\s*పీ|ఆంధ్రప్రదేశ్|ఆంధ్ర ప్రదేశ్)\s*(?:ఎంసెట్|ఈ\s*ఏ\s*పీ\s*సెట్)|(?:ए\s*पी|आंध्र प्रदेश)\s*(?:एम\s*सेट|ई\s*ए\s*पी\s*सी\s*ई\s*टी)/iu,
  advanced: /\b(?:jee|j\s+e\s+e)\s*adv(?:anced)?\b|जे\s*ई\s*ई\s*(?:एडवांस|अडवांस)|జే\s*ఈ\s*ఈ\s*(?:అడ్వాన్స్|అడ్వాన్స్డ్)/iu,
  main: /\b(?:jee|j\s+e\s+e)(?:\s*mains?)?\b|जे\s*ई\s*ई|జే\s*ఈ\s*ఈ|జ[ిీ]\s*ఇ\s*మెయిన్/iu,
  cuet: /\b(?:cuet|c\s+u\s+e\s+t)(?![ -]*pg)\b|सी\s*यू\s*ई\s*टी(?!\s*पीजी)|సీ\s*యూ\s*ఈ\s*టీ(?!\s*పీజీ)/iu,
  upsc: /\b(?:upsc|u\s+p\s+s\s+c|civil services)(?!\s+(?:nda|cds|capf|ees|ifs exam|geoscientist))\b|यू\s*पी\s*एस\s*सी|యూ\s*పీ\s*ఎస్\s*సీ/iu,
  mht: /\b(?:mht|maha(?:rashtra)?)\s*[- ]?\s*cet\b|एम\s*एच\s*टी\s*सी\s*ई\s*टी|ఎం\s*హెచ్\s*టీ\s*సెట్/iu,
  wb: /\b(?:wbjee|wb\s+jee|west bengal jee)\b|डब्ल्यू\s*बी\s*जे\s*ई\s*ई|డబ్ల్యూ\s*బీ\s*జే\s*ఈ\s*ఈ/iu,
  neet: /\bneet(?:\s*ug)?(?![ -]*pg)\b|नीट(?!\s*पीजी)|నీట్(?!\s*పీజీ)/iu,
  gate: /\bgate(?=\s+(?:exam|20\d{2}|eligibility|cutoff|documents)|[.!?]*$)|गेट परीक्षा|గేట్ పరీక్ష/iu,
};
const genericEapcet = /\b(?:eapcet|eamcet|emcet|eamset|mset|emset)\b|ఎంసెట్|ఈఏపీసెట్|एम\s*सेट|ईएपीसीईटी/iu;
export const qualifyingIntent = /qualify with|normalized (?:exam )?(?:marks?|score)|qualif(?:ying|y)\s+(?:mark|score|percent)|passing marks|minimum qualifying|క్వాలిఫైయింగ్|क्वालिफ़?ाइंग/iu;
const thresholds = /qualif(?:y|ied) with|\bnormalized (?:mark|score)|cut.?off|qualif(?:ying|y)\s+(?:mark|score|percent)|passing marks|minimum (?:mark|score|percent)|threshold|కటాఫ్|క్వాలిఫైయింగ్|కనీస మార్కు|कट[ -]?ऑ[फफ़]|क्वालिफ़?ाइंग|न्यूनतम अंक/iu;
const personal = /am i eligible|my eligibility|eligibility for me|check (?:my|if i)|can i (?:apply|appear|sit|write|take|register|give)|do i qualify|eligible (?:for|to)|నా అర్హత|నేను.*(?:రాయగల|రాయొచ్చ|అర్హ|అప్లై)|क्या\s+मैं.*(?:योग्य|पात्र|दे|अर्जी|अप्लाई)|मेरी पात्रता/iu;
const docs = /document|upload|checklist|proof|काग[ज़ज]|दस्तावेज|प्रमाणपत्र|పత్రా|సర్టిఫికెట్|డాక్యు\s*మెంట్|డాకుమెంట్|హాల్\s*టికెట్|అప్‌లోడ్|తీసుకెళ్ల/iu;
const catIntent = /categor(?:y|ies)|reservation|caste|bc[ -]?[a-e]\b|o\s*b\s*c(?:[- ]ncl)?|आरक्षण|कैटेगरी|रिज़?र्वेशन|రిజర్వేషన్|కేటగిరీ|కులం/iu;
const admission = /college|counsell?ing|university|univ\b|admission|josaa|closing rank|కౌన్సెలింగ్|కాలేజీ|అడ్మిషన్|कॉलेज|काउंसलिंग|दाख़?िला|एडमिशन/iu;
const collegeRank = /(?:colleges?|branches?|seats?|కాలేజీ|సీటు|कॉलेज|सीट).*?(?:rank|marks|score|cut.?off|ర్యాంకు|మార్కు|रैंक|अंक|कट.?ऑफ)|(?:rank|marks|score|cut.?off|ర్యాంకు|మార్కు|रैंक|अंक|कट.?ऑफ).*?(?:colleges?|branches?|seats?|కాలేజీ|సీటు|कॉलेज|सीट)/iu;
const confirmYes = /^(?:yes|correct|right|confirm|yes correct|हाँ|हां|सही|అవును|సరే|కరెక్ట్)[.! ]*$/iu;
const confirmNo = /^(?:no|wrong|nope|not correct|नहीं|नही|गलत|కాదు|తప్పు)[.! ]*$/iu;
const centralTags = ['OC','EWS','OBC-NCL','SC','ST'];
const stateTags = ['OC','BC-A','BC-B','BC-C','BC-D','BC-E','SC','ST','EWS'];
const labelFor = v => v === 'OC' ? 'General / OC' : v === 'yes' ? 'Yes' : v === 'no' ? 'No' : v === 'review' ? 'Not sure / official review' : v;
const digitText = raw => String(raw).normalize('NFKC').toLowerCase().replace(/[०-९౦-౯]/gu, c=>String(c.codePointAt(0)-(/^[०-९]$/u.test(c)?0x966:0xC66)));
const asciiYears = s => [...new Set([...s.matchAll(/\b20\d{2}\b/gu)].map(m=>Number(m[0])))];
const normalized = raw => digitText(raw).replace(/[–—]/gu,'-').trim();
function category(t) {
  const bc = t.match(/\b(?:b\s*\.?\s*c)\s*[-. ]?\s*([a-e])\b|बी\s*सी\s*[- ]?\s*(ए|बी|सी|डी|ई)|బీ\s*సీ\s*[- ]?\s*(ఏ|బీ|సీ|డీ|ఈ)/iu);
  const codes = {'ए':'A','बी':'B','सी':'C','डी':'D','ई':'E','ఏ':'A','బీ':'B','సీ':'C','డీ':'D','ఈ':'E'};
  const codesFound = [
    ...(bc ? ['BC-'+(bc[1]?.toUpperCase() || codes[bc[2] || bc[3]])] : []),
    ...(/\bo\s*b\s*c\b|ओ\s*बी\s*सी|ఓ\s*బీ\s*సీ/iu.test(t) ? [/n\s*c\s*l|non[ -]?creamy|एन\s*सी\s*एल|ఎన్\s*సీ\s*ఎల్/iu.test(t) ? 'OBC-NCL' : 'OBC'] : []),
    ...(/\bs\s*c\b|scheduled caste|एस\s*सी|ఎ\s*స్\s*సీ|ఎస్సీ/iu.test(t) ? ['SC'] : []),
    ...(/\bs\s*t\b|scheduled tribe|एस\s*टी|ఎ\s*స్\s*టీ|ఎస్టీ/iu.test(t) ? ['ST'] : []),
    ...(/\b(?:oc|open competition|general|unreserved|ur)\b|जनरल|सामान्य|ఓసీ|జనరల్/iu.test(t) ? ['OC'] : []),
    ...(/\be\s*w\s*s\b|ई\s*डब्ल्यू\s*एस|ఈ\s*డబ్ల్యూ\s*ఎస్/iu.test(t) ? ['EWS'] : []),
  ];
  return codesFound.length === 1 ? codesFound[0] : null;
}
const unknown = /not sure|uncertain|don.t know|prefer not|official review|special relaxation|pwbd|pwd|डराफ़्ट|पता नहीं|नहीं पता|తెలియదు|ఖచ్చితంగా తెలియదు/iu;
function expectedValue(field,t) {
  if (unknown.test(t)) return 'review';
  if (field === 'stateCat' || field === 'centralCat') return /\b(?:not|isn.t|aren.t)\b|नहीं|कాదు/iu.test(t) ? 'review' : category(t);
  if (field === 'pass') {
    if (/didn.t pass|did not pass|not passed|failed|पास नहीं|పాస్ కాలేదు/iu.test(t)) return 'review';
    const years=asciiYears(t);
    const status=/appear|will take|will sit|देने|दूँगा|रहा|రాస్త|చదువుత/iu.test(t) ? 'appearing'
      : /pass|passed|cleared|पास|पारित|పాస్|పూర్తి/iu.test(t) ? 'passed' : '';
    if (years.length === 1 && status) return {status,year:years[0]};
    return null;
  }
  if (field === 'advYear') return asciiYears(t).length === 1 ? asciiYears(t)[0] : null;
  if (field === 'upDegree') {
    if (/not graduat|not yet|class (?:11|12)|school|no degree|नहीं.*डिग्री|ఇంటర్/iu.test(t)) return 'no';
    if (/pending|final year|await|इंतज़ार|आखिरी साल|చివరి సంవత్సరం|ఫలితం రాలేదు/iu.test(t)) return 'review';
    if (/degree|graduat|डिग्री|स्नातक|డిగ్రీ|బీటెక్/iu.test(t) || confirmYes.test(t)) return 'yes';
  }
  if (field === 'apStudy') {
    if (/failed|required subjects not|no pcm|no mpc/iu.test(t)) return 'review';
    if (/diploma|await|alternative|डिप्लोमा|డిప్లొమా|డిప్లొమో/iu.test(t)) return 'review';
    if (/\bpcm\b|\bmpc\b|mathematics.*physics.*chemistry|पी\s*सी\s*एम|एम\s*पी\s*सी|ఎంపీసీ|ఎం\s*పీ\s*సీ/iu.test(t) || confirmYes.test(t)) return 'yes';
  }
  if (['age16','age17','upAge','upAttempts','group'].includes(field)) {
    if ((field==='group' && /overall|rank|percentile|out of|entrance|कुल|ర్యాంకు|రాంకు|మొత్తం/iu.test(t)) ||
        (field!=='group' && /%|percent|rank|cut.?off|marks|अंक|प्रतिशत|మార్కు|శాతం/iu.test(t))) return null;
    const match = /^(?:(?:i am|i was|i have|age|aged|group percentage|group marks|percentage|attempts?)\s+)?(\d{1,3}(?:\.\d{1,2})?)\s*(?:%|percent(?:age)?|years?(?: old)?|attempts?(?: used)?|साल|वर्ष|प्रतिशत|శాతం|ఏళ్లు|సంవత్సరాలు)?[.! ]*$/iu.exec(t);
    if (!match) return null;
    const n=Number(match[1]);
    return n<=100 && (field==='group' || Number.isInteger(n)) ? n : null;
  }
  if (confirmYes.test(t) || /^(?:qualified|passed or appearing|appearing|qualif(?:ied|y) yes|क्वालिफ़?ाइड|క్వాలిఫై అయ్యాను)$/iu.test(t)) return 'yes';
  if (confirmNo.test(t) || /^(?:not qualified|did not qualify|not applicable)$/iu.test(t)) return 'no';
  return null;
}
const choice = (label,input=label) => ({label,input});
function choicesFor(field) {
  if (field==='stateCat') return [...stateTags,'review'].map(v=>choice(labelFor(v),v==='review'?'not sure':v));
  if (field==='centralCat') return [...centralTags,'review'].map(v=>choice(labelFor(v),v==='review'?'not sure':v));
  if (field==='pass') return [choice('Passed in 2025','Passed 2025'),choice('Passed in 2026','Passed 2026'),choice('Appearing in 2027','Appearing 2027'),choice('Other year','Not sure')];
  if (field==='apStudy') return [choice('Eligible subject group: PCM','PCM'),choice('Diploma / different group','official review'),choice('Not sure')];
  if (field==='upDegree') return [choice('Recognized degree completed','yes'),choice('Final year / waiting for results','pending'),choice('No degree path','no'),choice('Not sure')];
  if (['age16','age17','upAge','upAttempts','group','advYear'].includes(field)) return [choice('Not sure')];
  return [choice('Yes'),choice('No'),choice('Not sure')];
}

const checkStage=(id,route)=>id==='tg'&&route==='sit'?'exam appearance':examRules[id].stage;
const checkFields=(id,route)=>id==='tg'&&route==='sit'?examRules[id].applicationFields:examRules[id].fields;
function judge(id,f,route) {
  const no = x=>({mode:'no',detail:x}); const review=x=>({mode:'review',detail:x});
  if (id==='main') {
    if(!(f.pass.status==='passed' && [2025,2026].includes(f.pass.year)) && !(f.pass.year===2027 && f.pass.status==='appearing'))
      return f.pass.year===2027 && f.pass.status==='passed' ? review('Check the exact qualifying appearance and eligibility with NTA.') : no('That Class XII pass or appearing year is outside NTA’s 2027 window.');
  } else if(id==='tg' || id==='ap') {
    if (f.age16<16) return no('Age is below 16 on 31 December 2026 for this regular engineering route.');
    if (!stateTags.includes(f.stateCat) || f.stateCat==='EWS') return review('Confirm that this category or special route is covered by the specified group-marks relaxation.');
    const threshold=f.stateCat==='OC'?45:40;
    if(f.group < threshold) return no('The stated group percentage is below '+threshold+'% for the documented '+f.stateCat+' route.');
    if(f.tgStudy==='no') return review('Check the exact qualifying subject or equivalent route before using the board percentage.');
    if(f.score==='no') return no('The regular TG MPC counselling route requires a qualifying result. See the official notice for any separately notified exception.');
    if(f.national==='no') return review('The required nationality or cardholder route is not confirmed.');
    if(f.local==='no') return review('The applicable state local/non-local route is not confirmed. Read the official eligibility clauses before ruling out every route.');
  } else if(id==='upsc'){
    if(f.upDegree==='no') return no('This route requires a recognized degree or applicable provisional qualification.');
    if(f.indian==='no') return no('The IAS, IPS and Indian Foreign Service route requires Indian citizenship. Other services can have separate nationality criteria.');
    if(f.priorService==='no') return review('Assess §6(V) and the specific service or appointment before deciding whether this person may appear.');
    if(!centralTags.includes(f.centralCat)) return review('Central category documentation has not been established. A state BC subgroup alone is not Central OBC-NCL.');
    const max={OC:32,EWS:32,'OBC-NCL':35,SC:37,ST:37}[f.centralCat];
    const tries={OC:6,EWS:6,'OBC-NCL':9,SC:Infinity,ST:Infinity}[f.centralCat];
    if(f.upAge<21) return no('You must have reached 21 on 1 August 2026.');
    if(f.upAge>=max || f.upAttempts>=tries) return no('Outside the standard limits for '+f.centralCat+': age below '+max+' on 1 August 2026 and '+(Number.isFinite(tries)?tries+' total attempts.':'no numeric attempt ceiling within the age limit.')+' Additional relaxations require official review.');
  } else if(id==='advanced') {
    if(f.shortlisted==='no') return no('The Indian-route Advanced exam requires a JEE Main 2027 Paper 1 shortlist under A1.');
    if(f.advYear===2025) return review('Check the narrow A4 board result date exception and any other conditions.');
    if(![2026,2027].includes(f.advYear)) return no('That first PCM Class XII appearance is outside the published 2027 A4 window.');
    if([f.advAge,f.advAttempts,f.priorIit].includes('no')) return review('At least one of A2, A3 or A5 was not confirmed. Check the exact clause and any exceptions.');
  } else if(id==='cuet'||id==='mht'||id==='wb') {
    if(f.twelve==='no') return no('Class XII/equivalent passed or appearing during the named cycle is required to sit this exam.');
    if(id==='mht' && f.indian==='no') return review('The standard examination route needs Indian citizenship. Consult the separate admission routes for exempt candidates.');
    if(id==='wb' && (f.wbNational==='no' || f.age17<17)) return no('The standard appearance rule requires Indian citizenship or approved OCI and age 17 by 31 December 2026.');
  }
  return {mode:'yes', detail:'Your confirmed answers match the checked '+checkStage(id,route)+' requirements for '+examRules[id].year+'. This is not admission or a certification of your documents.'};
}

function parseExam(t) {
  const matches=Object.entries(aliases).filter(([,re])=>re.test(t)).map(([id])=>id);
  if((matches.includes('advanced') || matches.includes('wb')) && matches.includes('main')) matches.splice(matches.indexOf('main'),1);
  return matches.length===1?matches[0]:null;
}

export function eligibilityTurn(prior, raw, {fromVoice=false, college=false}={}) {
  const t=normalized(raw);
  if(!t || /^(?:next student|new student|clear session|reset|नया छात्र|కొత్త విద్యార్థి)[.! ]*$/iu.test(t)) return null;
  const exam=parseExam(t);
  const requested=asciiYears(t);
  const years=requested.length===1?requested[0]:null;
  const isPersonal=personal.test(t);
  const document=docs.test(t) || /how (?:do|can) i (?:apply|register)|application process|आवेदन कैसे|ఎలా దరఖాస్తు/iu.test(t);
  const wantsCutoff=thresholds.test(t);
  const docStage = /counsell|verification|reporting|కౌన్సెల|కౌన్సల|కౌన్సిల|వెరిఫికేషన్|काउंसल|सत्यापन/iu.test(t)?'counselling':
    /exam day|admit card|bring|carry|hall ticket|పరీక్ష రోజ|ఎగ్జామ్ రోజ|తీసుకెళ్ల|परीक्षा के दिन|ले जा/iu.test(t)?'exam':
    /application|apply|upload|register|exam registration|want to (?:write|sit|take)|planning to (?:write|sit|take)|ఆప్లై|అప్లై|అప్లికేషన్|దరఖాస్తు|రాయాల|రాద్దాం|పద్దం|రాయడం|आवेदन|फ़ॉर्म/iu.test(t)?'application':null;
  const wantsPattern=/exam pattern|paper pattern|negative mark|how many questions|పరీక్ష విధానం|పేపర్ ప్యాటర్న్|పేపర్ విధానం|ఎన్ని ప్రశ్నలు|మైనస్ మార్కులు|నెగెటివ్ మార్కింగ్|परीक्षा पैटर्न|पेपर पैटर्न|कितने सवाल|नेगेटिव मार्किंग/iu.test(t);
  const isCategory=catIntent.test(t);
  const admits=admission.test(t);
  const appears = /exam appearance|(?:can i|eligible to) (?:sit|write|take|appear|register)|exam application|పరీక్ష.*రాయ|परीक्षा.*दे/iu.test(t);
  const wantsCheck=/^check eligibility[.! ]*$/iu.test(t) || isPersonal;
  // Exact named-campus flows belong to the existing admissions/cutoff modules.
  if (college || collegeRank.test(t) && (exam==='tg'||exam==='ap'||genericEapcet.test(t)||['tg','ap'].includes(prior?.exam))) return null;
  const unsupportedStream = /pharm|agricultur|dairy|biotech|marine|architecture|b\.arch|lateral|పాలిటెక్నిక్|ఫార్మసీ|फार्मेसी/iu.test(t);
  const otherIntent = /\b(scholarships?|epass|mba|mca|nimcet|i\s*cet|ecet|poly cet|cat exam|cmat|clat|nda|cds|capf)\b|స్కాలర్|एमबीए|छात्रवृत्ति/iu.test(t) && !exam;
  if (otherIntent || !exam && !genericEapcet.test(t) && /what is|how to|where is|tell me about|when is|why|what about/iu.test(t) && !document && !wantsCutoff && !isCategory && !isPersonal) return null;

  if(prior?.pending && (!exam || exam===prior.exam)) {
    if(confirmYes.test(t)) {
      const {field,value}=prior.pending;
      return advance({...prior,pending:null,facts:{...prior.facts,[field]:value}});
    }
    if(confirmNo.test(t)) return {...prior,pending:null};
  }
  function confirmEapcet(chosen) {
    const savedYear=years || prior.requestedYear;
    const result=start(chosen, prior.intent, savedYear);
    if(result.mode==='docs') result.docStage=docStage || prior.docStage || null;
    return result;
  }
  if(prior?.mode==='chooseExam' && exam && ['tg','ap'].includes(exam)) return confirmEapcet(exam);
  if(prior?.mode==='chooseExam' && !exam) {
    const fallback=/telangana|तेलंगाना|తెలంగాణ/iu.test(t)?'tg':/andhra|आंध्र|ఆంధ్ర/iu.test(t)?'ap':null;
    if(fallback) return confirmEapcet(fallback);
  }
  if(prior?.mode==='year' && (!exam || exam===prior.exam) && years) return start(prior.exam,'check',years,prior.route);
  if(prior?.mode==='check' && (!exam || exam===prior.exam) && !document && !wantsCutoff && !isPersonal && (!isCategory || prior.field.endsWith('Cat'))) {
    const value=expectedValue(prior.field,t);
    if(value!==null) {
      if(fromVoice) return {...prior,pending:{field:prior.field,value}};
      return advance({...prior,pending:null,facts:{...prior.facts,[prior.field]:value}});
    }
    if(!exam && !admits) return {...prior,pending:null};
  }
  const codes = category(t);
  if(!exam && !prior?.exam && isCategory && !genericEapcet.test(t)) {
    return {mode:'taxonomy',cat:codes};
  }
  const id=exam || prior?.exam;
  if (!exam && genericEapcet.test(t) && !['tg','ap'].includes(prior?.exam)) return {mode:'chooseExam',intent: document?'docs':wantsPattern?'pattern':wantsCheck?'check':wantsCutoff?'cutoff':isCategory?'category':'overview',docStage,requestedYear:years};
  if (!id || !exam && !wantsCheck && !document && !wantsPattern && !wantsCutoff && !isCategory && !admits &&
      !/^(?:application|exam day|counselling|qualification|college ranks|category rules|exam appearance)$/iu.test(t)) return null;
  const source=examRules[id];
  const stateToCentral=['main','advanced','cuet','upsc'].includes(id) &&
    /\bb\s*c\s*[- ]?[a-e]\b|बी\s*सी\s*(?:ए|बी|सी|डी|ई)|బీ\s*సీ\s*(?:ఏ|బీ|సీ|డీ|ఈ)/iu.test(t) &&
    /o\s*b\s*c|central|reservation|ओ\s*बी\s*सी|ఓ\s*బీ\s*సీ|కేంద్ర/iu.test(t);
  if(stateToCentral) return {...start(id,'category',years),central:true};
  if ((['tg','ap','mht','wb','advanced'].includes(id) && unsupportedStream) ||
      ((id==='upsc'||id==='advanced') && /foreign|nri|oci|non.?indian|nepal|bhutan|refugee|ex.servic|pwd|pwbd|physical disab/iu.test(t))) {
    return {...start(id,'overview',years),mode:'review',detail:'This route has a separate set of rules. Use the exact programme or exception in the issuing authority’s notice; the standard test is not applied.'};
  }
  if (/^category rules$/iu.test(t) || isCategory && !wantsCheck && !document && !wantsCutoff && !admits)
    return start(id,'category',years);
  if(document || docStage&&prior?.mode==='docs') {
    return {...start(id,'docs',years),docStage};
  }
  if(wantsPattern && directReply(id,'pattern')) return start(id,'pattern',years);
  if(wantsCutoff || /^(?:qualification|college ranks)$/iu.test(t)) {
    const historic=officialCutoffTables[id];
    const cc=category(t);
    if(admits && id==='main' || t==='college ranks') return start(id,'admissions',years);
    if(historic && (years===historic.year || !years)) {
      if(cc?.startsWith('BC-')||cc==='OBC') return {...start(id,'category',null),central:true};
      return {exam:id,year:historic.year,mode:'history',cat:cc};
    }
    const set=start(id,'cutoff',years);
    if(['ap','tg'].includes(id) && set.mode==='cutoff') {
      const measured=t.match(/(?:\bnormalized (?:exam )?(?:marks?|score)\s*(?:is|of|:)?\s*|\b(?:qualify with|scored|got)\s+)(\d{1,3}(?:\.\d+)?)\s*(?:out of 160|\/160)?/iu);
      if(measured && Number(measured[1])<=160) set.scoreEvidence={marks:Number(measured[1]),cat:cc,normalized:/\bnormalized\b/iu.test(t)};
    }
    if(id==='tg' && /board|group subjects|intermediate|pcm|mpc|బోర్డ్|इंटर/iu.test(t)) set.board=true;
    return set;
  }
  if (admits && ['main','cuet','mht','wb'].includes(id)) return start(id,'admissions',years);
  if(/^(?:exam appearance|counselling eligibility)$/iu.test(t) && prior?.exam) return start(id,'check',prior.mode==='stage'&&prior.explicitYear?prior.year:null, t==='exam appearance'?'sit':null);
  if(wantsCheck) {
    if(id==='tg' && !admits && !appears && !prior?.route) {const base=start(id,'overview',years);return base.mode==='unavailable'?base:{...base,mode:'stage',explicitYear:Boolean(years)};}
    return start(id,'check',years,id==='tg'&&(appears||prior?.route==='sit')&&!admits?'sit':null);
  }
  if(exam) return start(id,'overview',years);
  return null;
}

function start(id,mode,year,route=null) {
  const source = examRules[id];
  if (year && year!==source.year) return {exam:id,year,mode:'unavailable'};
  if(mode==='check') {
    if(!source.fields) return {exam:id,year:source.year,mode:'review',detail:'This source is indexed for guidance and documents, but no personal eligibility verdict is supported for this route.'};
    if(!year && source.year<2027) return {exam:id,year:source.year,mode:'year',route};
    return advance({exam:id,year:source.year,facts:{},mode,route});
  }
  return {exam:id,year:source.year,mode};
}

function advance(s) {
  const field=checkFields(s.exam,s.route).find(f=>!Object.hasOwn(s.facts,f));
  const reviewField=Object.entries(s.facts).find(([,v])=>v==='review');
  if(reviewField) return {...s,mode:'review',detail:'A required answer is uncertain or uses an alternate route. Confirm it on the official portal: '+definitions[reviewField[0]]};
  if(s.facts.centralCat && !centralTags.includes(s.facts.centralCat))
    return {...s,mode:'review',central:true,detail:'A state BC subgroup or an OBC label alone does not establish Central OBC-NCL. Confirm the Central List and certificate before using relaxed thresholds.'};
  if(field) return {...s,field};
  return {...s,field:null,...judge(s.exam,s.facts,s.route)};
}

export function eligibilityCard(s) {
  const source=examRules[s.exam];
  const title=source ? source.name+' · '+s.year+(s.exam==='tg'&&s.route==='sit'?' · Exam appearance':'') : 'Choose an exam';
  const card={id:'official-'+(s.exam||'pick'),type:'official',title,summary:'',nextStep:'',checklist:[],links:[...(source?.sources||[])],choices:[]};
  let speech='info', direct=null;
  const action=(label,input)=>card.choices.push(choice(label,input));
  if(s.mode==='taxonomy') {
    card.title='Reservation categories · state and central';
    card.summary='OC/General means Open Competition, not a caste. BC-A through BC-E are state groups. SC and ST are notified categories; the relevant state, community list, subgroup and certificate rules depend on the scheme or exam. EWS is economic eligibility; PwD/PwBD relates to disability, not caste. Central OBC-NCL has its own list and certificate rules. Aloka does not infer anyone’s community from a name.';
    card.nextStep='Say the exam and year to see its actual category rules.';
    card.links=[refs.ncbc];
    speech='central';
  } else if(s.mode==='chooseExam') {
    speech='exam'; card.summary='TG EAPCET and AP EAPCET use different authorities and rules.';
    card.nextStep='Select the state connected to your exam.';
    action('TG EAPCET','TG EAPCET'); action('AP EAPCET','AP EAPCET');
  } else if(s.mode==='stage') {
    speech='split'; card.summary='Writing the exam and applying after you qualify are different checks. '+source.applicationOverview;
    card.nextStep='Choose the stage you want.';
    action('Exam appearance'); action('Counselling eligibility');
  } else if(s.mode==='year') {
    speech='year'; card.summary='The verified '+s.year+' notice is historical, not a new-cycle eligibility decision.';
    card.nextStep='Say the exam year or choose the archived cycle below.'; action('Check archived '+s.year,String(s.year));
  } else if(s.mode==='unavailable') {
    speech='unavailable'; card.summary='No verified '+s.year+' rule is stored here. The '+source.year+' source is not a decision for that year.';
    card.nextStep='Open the issuing authority’s site for the matching notice.';
  } else if(s.mode==='check') {
    speech=s.pending ? 'confirm' : {wbNational:'national',age17:'age16',upAge:'age16',tgStudy:'apStudy'}[s.field] || s.field;
    card.summary=s.pending?'I heard: '+(typeof s.pending.value==='object'?s.pending.value.status+' '+s.pending.value.year:labelFor(s.pending.value)) : definitions[s.field];
    card.nextStep=s.pending?'Confirm or correct this before the check continues.':'Answer by voice, type, or use an option below.';
    card.choices=s.pending ? [choice('Confirm','yes'),choice('Correct it','no')] : choicesFor(s.field);
  } else if(['yes','no','review'].includes(s.mode)) {
    speech=s.central?'central':s.mode;
    card.title += ' · '+{yes:'Meets checked criteria',no:'Does not meet checked criteria',review:'Official review needed'}[s.mode];
    card.summary=s.detail; card.nextStep='Verify the matching cycle and exact route before applying.';
    if(s.central) card.links.push(refs.ncbc);
    const facts=Object.entries(s.facts||{});
    if(facts.length) {card.checklistTitle='Answers used in this check'; card.checklist=facts.map(([field,v])=>({pass:'Class XII year/status',twelve:'Class XII route',apStudy:'Required subject group',tgStudy:'Required subject group',national:'Nationality/cardholder rule',wbNational:'Nationality/cardholder rule',indian:'Indian citizenship',local:'Local/non-local route',age16:'Age on 31 Dec 2026',age17:'Age on 31 Dec 2026',group:'Group-subject percentage',stateCat:'State category',centralCat:'Central category',score:'Qualification on rank card',upDegree:'Degree requirement',upAge:'Age on 1 Aug 2026',upAttempts:'Prior prelims attempts',priorService:'Service restrictions checked',shortlisted:'Paper 1 shortlist',advYear:'First Class XII appearance',advAge:'Age rule',advAttempts:'Attempt rule',priorIit:'Prior IIT rule'}[field] || field)+': '+(typeof v==='object'?v.status+' '+v.year:labelFor(v)));}
  } else if(s.mode==='history') {
    speech='cutoff'; const h=officialCutoffTables[s.exam];
    card.title=source.name+' · '+h.year+' · '+h.label;
    card.summary=h.note; card.nextStep='Use the official result or allotment table for the exact cycle and stage.';
    card.links=[h.source,...(s.exam==='main'?[refs.ranks]:[])]; card.checklistTitle='Published values';
    card.checklist=Object.entries(h.rows).filter(([key])=>!s.cat || s.cat===key).map(([key,v])=>labelFor(key)+': '+v);
    if(!card.checklist.length) card.summary+=' No matching row for that category.';
  } else if(s.mode==='pattern') {
    direct=directReply(s.exam,'pattern'); card.summary=direct.en;
    card.nextStep='This pattern applies to the paper and year shown.';
  } else if(s.mode==='docs') {
    const available=Object.keys(source.documents||{});
    const stage=s.docStage || (available.includes('application')?'application':available.length===1?available[0]:null);
    if(stage&&source.documents?.[stage]) {
      speech='docs'; direct=directReply(s.exam,stage);
      card.checklistTitle=s.year+' '+stage+' documents';
      card.checklist=source.documents[stage]; card.summary=direct?.en || 'For '+stage+', prepare '+card.checklist.join('; ')+'.';
      card.nextStep='Keep applicable documents ready. Do not enter personal numbers here.';
      for(const a of available) if(a!==stage) action({application:'Application documents',exam:'Exam-day documents',counselling:'Counselling documents'}[a],a==='exam'?'exam day':a);
    } else if(!stage&&available.length>1) {
      speech='docStage'; card.summary='Application, exam day and counselling use different lists.';
      card.nextStep='Choose the stage you are asking about.';
      for(const a of available) action({application:'Application',exam:'Exam day',counselling:'Counselling'}[a], a==='exam'?'exam day':a);
    } else {
      speech='review'; card.summary='No verified checklist is indexed for this stage and cycle.';
      card.nextStep='Read the relevant instructions in the official notice.';
    }
  } else if(s.mode==='category') {
    speech=s.central || ['main','cuet','advanced'].includes(s.exam)?'central':'info';
    card.summary=source.categories||'Category requirements are route-specific. Read the official notice.';
    card.nextStep='Use a valid certificate for the applicable issuing authority. Do not share certificate numbers with Aloka.';
    if(['main','advanced','cuet','upsc'].includes(s.exam)) card.links.push(refs.ncbc);
  } else if(s.mode==='cutoff') {
    speech=s.exam==='ap'?'apThreshold':s.exam==='tg'?(s.board?'tgThreshold':'tgScore'):'info';
    card.summary=s.board?source.overview:source.qualification; card.nextStep='Check your exact exam year, category and the type of cutoff.';
    if(s.scoreEvidence) {
      const {marks,cat,normalized}=s.scoreEvidence;
      const markType=normalized?'With the stated official normalized score':'If that is the official normalized score (not raw marks)';
      if(['SC','ST'].includes(cat)) card.summary += ' The booklet does not set a minimum for a verified '+cat+' claim under its reserved-seat condition. Check the actual rank card and category requirements.';
      else if(stateTags.includes(cat) && cat!=='EWS') card.summary += ' '+markType+' of '+marks+'/160, the standard 40-mark floor '+(marks>=40?'would be met.':'would not be met.')+' This is only the entrance-score check.';
      else card.summary += ' Confirm the official normalized result and applicable category before comparing an individual score.';
    }
    if(s.exam==='upsc') direct=directReply(s.exam,'cutoff');
    if(s.exam==='main') card.links.push(refs.ranks);
  } else if(s.mode==='admissions') {
    direct=directReply(s.exam,'admissions');
    speech=s.exam==='cuet'?'cuetRule':'split'; card.summary=source.admissions||source.qualification;
    card.nextStep='Use the official course/seat rules, not the exam appearance result.';
    if(s.exam==='main') card.links.push(refs.josaa,refs.ranks);
  } else {
    direct=directReply(s.exam,'overview');
    speech=s.exam==='main'?'mainRule':s.exam==='cuet'?'cuetRule':'info'; card.summary=source.overview;
    card.nextStep='Choose the check you need.';
    if(source.fields) action('Check eligibility');
    if(source.documents) action('Documents','documents');
    action('Category rules');
    action('Qualifying cutoff','cutoff');
  }
  card.reply=direct || phrases[speech] || phrases.info;
  return card;
}
