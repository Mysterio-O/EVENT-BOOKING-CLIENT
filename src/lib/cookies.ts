export const AUTH_TOKEN_COOKIE = "eh_token";
export const AUTH_ROLE_COOKIE = "eh_role";

const DEFAULT_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export function setCookie(
  name: string,
  value: string,
  maxAgeSeconds: number = DEFAULT_MAX_AGE_SECONDS
): void {
  if (typeof document === "undefined") return;
  const isSecure =
    typeof window !== "undefined" && window.location.protocol === "https:";
  const secureFlag = isSecure ? "; Secure" : "";
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(
    value
  )}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax${secureFlag}`;
}

export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const encodedName = `${encodeURIComponent(name)}=`;
  const parts = document.cookie.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(encodedName)) {
      return decodeURIComponent(trimmed.slice(encodedName.length));
    }
  }
  return null;
}

export function removeCookie(name: string): void {
  if (typeof document === "undefined") return;
  const isSecure =
    typeof window !== "undefined" && window.location.protocol === "https:";
  const secureFlag = isSecure ? "; Secure" : "";
  document.cookie = `${encodeURIComponent(name)}=; path=/; max-age=0; SameSite=Lax${secureFlag}`;
}

export function setAuthCookies(token: string, role: string): void {
  setCookie(AUTH_TOKEN_COOKIE, token);
  setCookie(AUTH_ROLE_COOKIE, role);
}

export function clearAuthCookies(): void {
  removeCookie(AUTH_TOKEN_COOKIE);
  removeCookie(AUTH_ROLE_COOKIE);
}

export function getAuthToken(): string | null {
  return getCookie(AUTH_TOKEN_COOKIE);
}
