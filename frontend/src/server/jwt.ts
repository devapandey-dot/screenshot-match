const JWT_SECRET = "jb-jabalpur-breaking-dev-secret";

function toBase64Url(bytes: Uint8Array): string {
  let str = "";
  for (const b of bytes) str += String.fromCharCode(b);
  return btoa(str).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function fromBase64Url(str: string): string {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (str.length % 4)) % 4);
  return atob(padded);
}

async function getKey(): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(JWT_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export interface JwtClaims {
  sub: string;
  email: string;
  name: string;
  role: "admin" | "editor" | "reporter";
  iat: number;
  exp: number;
}

export async function signJwtToken(
  payload: Omit<JwtClaims, "iat" | "exp">,
  expiresInSeconds = 60 * 60 * 24,
): Promise<string> {
  const enc = new TextEncoder();
  const header = toBase64Url(enc.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const now = Math.floor(Date.now() / 1000);
  const body = toBase64Url(
    enc.encode(JSON.stringify({ ...payload, iat: now, exp: now + expiresInSeconds })),
  );
  const data = `${header}.${body}`;
  const key = await getKey();
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  const sig = toBase64Url(new Uint8Array(sigBuf));
  return `${data}.${sig}`;
}

export async function verifyJwtToken(token: string): Promise<JwtClaims | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  if (!header || !body || !sig) return null;

  try {
    const enc = new TextEncoder();
    const key = await getKey();
    const sigStr = fromBase64Url(sig);
    const sigBytes = new Uint8Array(sigStr.length);
    for (let i = 0; i < sigStr.length; i++) sigBytes[i] = sigStr.charCodeAt(i);

    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes,
      enc.encode(`${header}.${body}`),
    );
    if (!valid) return null;

    const claims = JSON.parse(fromBase64Url(body)) as JwtClaims;
    if (claims.exp && Math.floor(Date.now() / 1000) > claims.exp) return null;
    return claims;
  } catch {
    return null;
  }
}
