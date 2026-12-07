import {codeDescription} from '../../lib/description-coding.mjs';
import {normalize, reviewAnswers} from '../../lib/normalize.mjs';

const maxBytes = 48000;
const encoder = new TextEncoder();

async function readBody(request) {
  const reader = request.body?.getReader();
  if (!reader) return '';
  const decoder = new TextDecoder();
  let size = 0;
  let body = '';
  for (;;) {
    const {done, value} = await reader.read();
    if (done) return body + decoder.decode();
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    body += decoder.decode(value, {stream:true});
  }
}

async function authorized(request, key) {
  const digest = value => crypto.subtle.digest('SHA-256', encoder.encode(value));
  const [provided, expected] = await Promise.all([
    digest(request.headers.get('Authorization') ?? ''),
    digest('Bearer ' + key)
  ]);
  return crypto.subtle.timingSafeEqual(provided, expected);
}

export async function onRequest({request, env}) {
  const json = (status, payload) => Response.json(payload, {
    status, headers:{'Cache-Control':'no-store'}
  });
  if (!env.STUDY_DB || !env.RESEARCH_KEY) return json(503,{error:'Study storage is not configured'});
  try {
    if (request.method === 'GET') {
      if (!await authorized(request, env.RESEARCH_KEY)) return json(401,{error:'Unauthorized'});
      const {results} = await env.STUDY_DB.prepare(
        'SELECT payload, received_at FROM responses ORDER BY received_at DESC'
      ).all();
      return json(200,results.map(row=>{
        const response = JSON.parse(row.payload);
        const answers = new Map(reviewAnswers(response).map(({detail,answer}) => [detail,answer]));
        const responses = response.responses.map(item => ({...item, answer:answers.get(item.detail)}));
        return {...response,responses,descriptionCoding:codeDescription(response.description),receivedAt:row.received_at};
      }));
    }
    if (request.method !== 'POST') return json(405,{error:'Method not allowed'});
    if (!request.headers.get('Content-Type')?.startsWith('application/json')) return json(415,{error:'Use JSON'});
    const body = await readBody(request);
    if (body === null) return json(413,{error:'Response too large'});
    let parsed;
    try { parsed = JSON.parse(body); } catch { return json(400,{error:'Invalid JSON'}); }
    const value = normalize(parsed);
    if (!value) return json(400,{error:'Invalid or incomplete response'});
    await env.STUDY_DB.prepare('INSERT OR IGNORE INTO responses VALUES (?, ?, ?)')
      .bind(value.id,JSON.stringify(value),new Date().toISOString()).run();
    return json(200,{saved:true, answers:reviewAnswers(value)});
  } catch {
    return json(500,{error:'Could not process responses'});
  }
}

