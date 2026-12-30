// Small helpers so route handlers stay readable.

export function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Cache-Control': 'no-store',
  });
  res.end(payload);
}

export class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Enforce the byte ceiling even without Content-Length. */
export async function readJson(req) {
  const maxBytes = 16 * 1024;
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json')
    throw new RequestError(415, 'Send the form as JSON.');
  const tooLarge = new RequestError(413, 'The form is too large. Shorten your entries.');
  if (Number(req.headers['content-length']) > maxBytes) throw tooLarge;
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > maxBytes) throw tooLarge;
    chunks.push(chunk);
  }
  try {
    const input = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)));
    if (input && typeof input === 'object' && !Array.isArray(input)) return input;
  } catch {
    // Don't expose the submitted text or a JSON parser exception.
  }
  throw new RequestError(400, 'Send a valid JSON object.');
}
