const explicit = /\b(?:ai(?:[- ]assisted)?|artificial intelligence|reconstruct\w*|restor\w*|recreat\w*|painted back in|filled in|added back|missing (?:strip|piece|section|part)s?|cropped (?:off|out)|cut (?:off|away))\b|�˹�����|�ؽ�|�޸�|��ԭ|��ԭ|�a�L|����|�aȫ|��ȫ|����|����/iu;
const change = /\b(?:(?:added|new|extra) (?:figures?|people|faces?|parts?|sections?|areas?|details?)|(?:is|are|was|were|has been|have been|had been|seems? to have been) (?:added|removed|extended)|(?:something|more (?:people|figures|faces)|(?:the )?(?:ai|reconstruction|restored version|second image|full version))\s+(?:adds?|added|includes? more))\b|新增|增添|多了|加了|加上了|被加上|被移除/iu;
const details = [
  /\b(?:golden girl|girl in (?:gold|yellow|a (?:golden|yellow) dress)|(?:two )?(?:heads?|faces?).{0,35}(?:far left|left edge)|(?:far left|left edge).{0,35}(?:heads?|faces?))\b|金衣女孩|黃色衣服的小女孩|黄色衣服的小女孩/iu,
  /(?:left|bridge).{0,65}(?:child|children|two (?:men|figures)|three (?:people|figures)|railing|balustrade)|(?:railing|balustrade).{0,65}(?:left|powder boy|boy)|(?:���|���|����|���|��߅).{0,18}(?:����|�ڸ�|����|����|С��|������|������)|(?:�к�|С��).{0,14}(?:����|�ڸ�)/iu,
  /(?:rightmost|far right|right edge).{0,45}helmet|helmet.{0,45}(?:rightmost|far right|right edge)|(?:����|�ұ�Ե|��߅��).{0,16}(?:ͷ��|�^��)/iu,
  /(?:bottom edge|lower edge|bottom strip).{0,45}shadow|shadow.{0,45}(?:bottom edge|lower edge|bottom strip)|(?:���·�|�ױ�|��߅|�ײ�).{0,15}(?:��Ӱ|�Ӱ)/iu
];
export function codeDescription(text) {
  const term = text.match(explicit)?.[0] ?? text.match(change)?.[0];
  const detail = details.map(pattern => text.match(pattern)?.[0]).find(Boolean);
  if (term) return {category:'explicit', evidence:term};
  if (detail) return {category:'detail-only', evidence:detail};
  return {category:'no-match', evidence:''};
}

