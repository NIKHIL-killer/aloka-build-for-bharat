// Short neural audio fragments preserve exact values without sending voice or
// eligibility answers to an external provider. The full number stays visible.
const digits = {
  en:['zero','one','two','three','four','five','six','seven','eight','nine'],
  hi:['शून्य','एक','दो','तीन','चार','पाँच','छह','सात','आठ','नौ'],
  te:['సున్నా','ఒకటి','రెండు','మూడు','నాలుగు','ఐదు','ఆరు','ఏడు','ఎనిమిది','తొమ్మిది'],
};
const labels = {
  en:{rank:'The last rank, digit by digit:',boys:'Boys column:',girls:'Girls column:',heard:'I heard:',confirm:'Is that correct?',decimal:'point'},
  hi:{rank:'अंतिम रैंक के अंक:',boys:'बॉयज़ कॉलम:',girls:'गर्ल्स कॉलम:',heard:'मैंने सुना:',confirm:'क्या यह सही है?',decimal:'दशमलव'},
  te:{rank:'చివరి ర్యాంకు అంకెలు:',boys:'బాయ్స్ కాలమ్:',girls:'గర్ల్స్ కాలమ్:',heard:'నాకు వినిపించింది:',confirm:'సరిగ్గా ఉందా?',decimal:'పాయింట్'},
};
const numberParts = (lang,n) => String(n).split('').map(c => c==='.'?labels[lang].decimal:digits[lang][Number(c)]);
export function examReadback({lang,rank,pending}) {
  const l=labels[lang];
  if(!l) return null;
  if (Number.isSafeInteger(rank) && rank>0) return {text:l.rank+' '+new Intl.NumberFormat('en-IN').format(rank),parts:[l.rank,...numberParts(lang,rank)]};
  if (rank && typeof rank==='object') {
    const pairs=Object.entries(rank).filter(([k,n])=>['boys','girls'].includes(k)&&Number.isSafeInteger(n)&&n>0);
    if(pairs.length) return {text:pairs.map(([k,n])=>l[k]+' '+new Intl.NumberFormat('en-IN').format(n)).join('. '),
      parts:[l.rank,...pairs.flatMap(([k,n])=>[l[k],...numberParts(lang,n)])]};
  }
  if (pending && typeof pending.value==='number' && Number.isFinite(pending.value) && pending.value>=0)
    return {text:l.heard+' '+pending.value+'. '+l.confirm,parts:[l.heard,...numberParts(lang,pending.value),l.confirm]};
  return null;
}
export const examReadbackSpeech=()=>Object.keys(digits).flatMap(locale=>[...digits[locale],...Object.values(labels[locale])].map(text=>({locale,text})));
