import './study-items.js';
const answerKeys = new Map([
  [2, new Map([['lower-shadow','added'],['golden-girl','surviving'],['balustrade','added'],['drum','surviving'],['helmet-edge','added']])],
  [3, new Map([['lower-shadow','mixed'],['balustrade','added'],['helmet-edge','mixed']])],
  [4, new Map(globalThis.nightWatchItems.map(({id,answer})=>[id,answer]))]
]);

export function normalize(value) {
  const answers = answerKeys.get(value?.questionnaireVersion);
  if (!answers || !/^(?:[a-f0-9]{32}|[a-f0-9-]{36})$/i.test(value.id ?? '') ||
      !['toggle','slider'].includes(value.mode) || typeof value.description!=='string' ||
      !value.description.trim() || value.description.length>8000 ||
      !Array.isArray(value.responses) || value.responses.length!==answers.size) return null;
  const seen=new Set();
  const responses=[];
  for (const item of value.responses) {
    if (!item || !answers.has(item.detail) || seen.has(item.detail) ||
        !['surviving','added','unsure'].includes(item.origin) && !(value.questionnaireVersion>=3 && item.origin==='mixed') ||
        !Number.isInteger(item.confidence) || item.confidence<1 || item.confidence>5) return null;
    seen.add(item.detail);
    responses.push({detail:item.detail,origin:item.origin,confidence:item.confidence,correct:answers.get(item.detail)===item.origin});
  }
  return {id:value.id,mode:value.mode,artwork:'The Night Watch',questionnaireVersion:value.questionnaireVersion,description:value.description,responses};
}



export function reviewAnswers(value) {
  const answers = answerKeys.get(value.questionnaireVersion);
  return value.responses.map(({detail, origin}) => ({detail, origin, answer:answers.get(detail)}));
}
