function base64url(value: object) {
  return btoa(JSON.stringify(value)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}

export function fakeToken(expiresInSeconds = 3600) {
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  return `${base64url({ alg: "HS256" })}.${base64url({ sub: "lifter", roles: ["ROLE_USER"], exp })}.sig`;
}
