// Receive only legacy CSP reports from report-uri. Never log document URLs,
// referrers, query strings, script samples, cookies or the raw request body.
export async function POST(request: Request) {
  const type = request.headers.get('content-type')?.split(';')[0];
  if (type !== 'application/csp-report' && type !== 'application/json') {
    return new Response(null, {status:415});
  }
  const reader = request.body?.getReader();
  if (!reader) return new Response(null, {status:400});
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const {value, done} = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > 16384) {
      await reader.cancel();
      return new Response(null, {status:413});
    }
    chunks.push(value);
  }
  let report;
  try {
    const body = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) {body.set(chunk, offset); offset += chunk.byteLength;}
    report = JSON.parse(new TextDecoder().decode(body))?.['csp-report'];
  } catch {return new Response(null, {status:400});}
  const directive = report?.['effective-directive'];
  if (typeof directive !== 'string' || !/^[a-z-]{1,60}$/.test(directive)) {
    return new Response(null, {status:400});
  }
  // Origin alone is sufficient to discover missing service allowlists.
  let blockedOrigin = 'other';
  const blocked = report['blocked-uri'];
  if (typeof blocked === 'string') {
    if (['inline', 'eval', 'data', 'blob'].includes(blocked)) blockedOrigin = blocked;
    else {
      try {
        const url = new URL(blocked);
        if (url.protocol === 'https:' || url.protocol === 'http:') blockedOrigin = url.origin;
      } catch { /* Do not log arbitrary report text. */ }
    }
  }
  console.warn('[csp-report]', JSON.stringify({directive, blockedOrigin}));
  return new Response(null, {status:204});
}
