// Reads postgresql://user:password@host:5432/database into form fields.
export function parseConnectionUri(text) {
  const url = new URL(text.trim())
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || !url.hostname) {
    throw new Error('Not a PostgreSQL address')
  }
  return {
    host: url.hostname,
    port: url.port || '5432',
    database: decodeURIComponent(url.pathname.slice(1)),
    username: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
  }
}
