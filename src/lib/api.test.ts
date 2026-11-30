import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, ApiError } from "./api";
import { fakeToken } from "@/test/token";

describe("api", () => {
  const fetchMock = vi.fn();
  const assign = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("location", { ...window.location, assign });
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it("sends the stored token as a Bearer header", async () => {
    const token = fakeToken();
    localStorage.setItem("jwt", token);
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    await expect(api("/api/sessions")).resolves.toEqual({ ok: true });

    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers.Authorization).toBe(`Bearer ${token}`);
  });

  it("drops an expired token instead of sending it", async () => {
    localStorage.setItem("jwt", fakeToken(-60));
    fetchMock.mockResolvedValue(new Response("[]", { status: 200 }));

    await api("/api/sessions");

    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers.Authorization).toBe("Bearer null");
    expect(localStorage.getItem("jwt")).toBeNull();
  });

  it("clears the token and goes to login on 401", async () => {
    localStorage.setItem("jwt", fakeToken());
    fetchMock.mockResolvedValue(new Response(null, { status: 401 }));

    await expect(api("/api/sessions")).rejects.toBeInstanceOf(ApiError);

    expect(localStorage.getItem("jwt")).toBeNull();
    expect(assign).toHaveBeenCalledWith(`${import.meta.env.BASE_URL}login`);
  });

  it("throws ApiError with the status on other errors", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 409 }));

    await expect(api("/api/sessions", { method: "POST" })).rejects.toMatchObject({ status: 409 });
    expect(assign).not.toHaveBeenCalled();
  });
});
