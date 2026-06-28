export default async function handler(req, res) {
  const segments = req.query.path;
  const subpath = Array.isArray(segments) ? segments.join('/') : (segments || '');

  const upstream = await fetch(`https://places.googleapis.com/${subpath}`, {
    method: req.method,
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': req.headers['x-goog-api-key'] || '',
      'X-Goog-FieldMask': req.headers['x-goog-fieldmask'] || '',
    },
    body: ['POST', 'PUT', 'PATCH'].includes(req.method)
      ? JSON.stringify(req.body)
      : undefined,
  });

  const data = await upstream.json();
  res.status(upstream.status).json(data);
}
