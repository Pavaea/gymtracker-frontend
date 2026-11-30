import { jwtDecode } from "jwt-decode";

const TOKEN_KEY = "jwt";

type Claims = {
  sub: string;
  roles: string[];
  exp: number;
};

function isExpired(token: string) {
  try {
    return jwtDecode<Claims>(token).exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export function saveToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function getToken(): string | null {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token || isExpired(token)) {
    clearToken();
    return null;
  }
  return token;
}

export function getUsername(): string | null {
  const token = getToken();
  return token ? jwtDecode<Claims>(token).sub : null;
}
