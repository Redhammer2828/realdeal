export default async function handler(req, res) {
  const segments = req.query.path;
  const subpath = Array.isArray(segments) ? segments.join('/') : (segments || '');

  const upstream = await fetch(`https://integrate.api.nvidia.com/v1/${subpath}`, {
    method: req.method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': req.headers['authorization'] || '',
    },
    body: ['POST', 'PUT', 'PATCH'].includes(req.method)
      ? JSON.stringify(req.body)
      : undefined,
  });

  const data = await upstream.json();
  res.status(upstream.status).json(data);
}
