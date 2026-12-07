import { describe, expect, it } from "vitest";
import { handleApiRequest } from "@/server/api-router";
import { createInitialDb } from "@/server/db";

describe("Node.js Backend REST API Router & JWT Auth", () => {
  it("enforces JWT auth, role-based access, and full CRUD lifecycle", async () => {
    const db = createInitialDb();

    const healthRes = await handleApiRequest(new Request("http://localhost/api/health"), db);
    expect(healthRes?.status).toBe(200);
    const health = (await healthRes?.json()) as { ok: boolean; articles: number };
    expect(health.ok).toBe(true);
    expect(health.articles).toBeGreaterThan(0);

    // Protected route without token -> 401
    const unauthRes = await handleApiRequest(
      new Request("http://localhost/api/categories", {
        method: "POST",
        body: JSON.stringify({ id: "x", name: "x", slug: "x", order: 1, showOnHome: true, color: "#000" }),
      }),
      db,
    );
    expect(unauthRes?.status).toBe(401);

    // Login as reporter -> 403 on admin/editor-only category create
    const repLogin = await handleApiRequest(
      new Request("http://localhost/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "rahul@jabalpurbreaking.com", role: "reporter" }),
      }),
      db,
    );
    const repData = (await repLogin?.json()) as { token: string };
    const forbiddenRes = await handleApiRequest(
      new Request("http://localhost/api/categories", {
        method: "POST",
        headers: { authorization: `Bearer ${repData.token}` },
        body: JSON.stringify({ id: "x", name: "x", slug: "x", order: 1, showOnHome: true, color: "#000" }),
      }),
      db,
    );
    expect(forbiddenRes?.status).toBe(403);

    // Login as admin -> 200 JWT token with 3 parts
    const loginRes = await handleApiRequest(
      new Request("http://localhost/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "aman@jabalpurbreaking.com", role: "admin" }),
      }),
      db,
    );
    expect(loginRes?.status).toBe(200);
    const loginData = (await loginRes?.json()) as { user: { role: string }; token: string };
    expect(loginData.user.role).toBe("admin");
    expect(loginData.token.split(".").length).toBe(3);

    // Verify /api/auth/me
    const meRes = await handleApiRequest(
      new Request("http://localhost/api/auth/me", {
        headers: { authorization: `Bearer ${loginData.token}` },
      }),
      db,
    );
    expect(meRes?.status).toBe(200);

    // Create & delete category with Admin JWT
    const createRes = await handleApiRequest(
      new Request("http://localhost/api/categories", {
        method: "POST",
        headers: { authorization: `Bearer ${loginData.token}` },
        body: JSON.stringify({
          id: "cat-test-backend",
          name: "टेस्ट श्रेणी",
          slug: "test-backend-cat",
          order: 99,
          showOnHome: true,
          color: "#dc2626",
        }),
      }),
      db,
    );
    expect(createRes?.status).toBe(200);

    await handleApiRequest(
      new Request("http://localhost/api/categories/cat-test-backend", {
        method: "DELETE",
        headers: { authorization: `Bearer ${loginData.token}` },
      }),
      db,
    );
    const listAfterRes = await handleApiRequest(new Request("http://localhost/api/categories"), db);
    const catsAfter = (await listAfterRes?.json()) as Array<{ id: string }>;
    expect(catsAfter.some((c) => c.id === "cat-test-backend")).toBe(false);
  });
});
