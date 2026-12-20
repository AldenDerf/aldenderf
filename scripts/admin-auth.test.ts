import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { initialPortfolioData, type PortfolioData } from "../data/portfolio";
import {
  authorizeAdminSession,
  evaluateGoogleSignIn,
  getConfiguredOwnerSub,
} from "../lib/admin-auth-policy";
import { handlePortfolioPost } from "../lib/portfolio-api";
import { getPortfolioData, savePortfolioData } from "../lib/portfolio-service";
import { validatePortfolioPayload } from "../lib/portfolio-validation";

const OWNER_SUB = "109876543210987654321";
const NON_OWNER_SUB = "209876543210987654321";

function createFixtureStore(): {
  dir: string;
  filePath: string;
  cleanup: () => void;
} {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "aldenderf-auth-test-"));
  const filePath = path.join(dir, "portfolio-fixture.json");
  fs.writeFileSync(
    filePath,
    JSON.stringify(initialPortfolioData, null, 2),
    "utf-8"
  );
  return {
    dir,
    filePath,
    cleanup: () => fs.rmSync(dir, { recursive: true, force: true }),
  };
}

function makePostRequest(body: unknown): Request {
  return new Request("http://localhost:3000/api/portfolio", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

test("getConfiguredOwnerSub returns null when missing or blank", () => {
  assert.equal(getConfiguredOwnerSub({}), null);
  assert.equal(getConfiguredOwnerSub({ ADMIN_GOOGLE_SUB: "   " }), null);
  assert.equal(
    getConfiguredOwnerSub({ ADMIN_GOOGLE_SUB: ` ${OWNER_SUB} ` }),
    OWNER_SUB
  );
});

test("evaluateGoogleSignIn denies access when ADMIN_GOOGLE_SUB is missing", () => {
  const decision = evaluateGoogleSignIn(
    { provider: "google", emailVerified: true, sub: OWNER_SUB },
    {}
  );
  assert.deepEqual(decision, {
    allowed: false,
    reason: "missing_owner_config",
  });
});

test("evaluateGoogleSignIn rejects non-owners, non-google providers, and unverified emails", () => {
  const env = { ADMIN_GOOGLE_SUB: OWNER_SUB };

  assert.deepEqual(
    evaluateGoogleSignIn(
      { provider: "google", emailVerified: true, sub: NON_OWNER_SUB },
      env
    ),
    { allowed: false, reason: "non_owner" }
  );

  assert.deepEqual(
    evaluateGoogleSignIn(
      { provider: "github", emailVerified: true, sub: OWNER_SUB },
      env
    ),
    { allowed: false, reason: "invalid_provider" }
  );

  assert.deepEqual(
    evaluateGoogleSignIn(
      { provider: "google", emailVerified: false, sub: OWNER_SUB },
      env
    ),
    { allowed: false, reason: "unverified_email" }
  );
});

test("evaluateGoogleSignIn allows only the verified owner Google sub", () => {
  const env = { ADMIN_GOOGLE_SUB: OWNER_SUB };
  assert.deepEqual(
    evaluateGoogleSignIn(
      { provider: "google", emailVerified: true, sub: OWNER_SUB },
      env
    ),
    { allowed: true }
  );
});

test("authorizeAdminSession fails closed when ADMIN_GOOGLE_SUB is missing", () => {
  const result = authorizeAdminSession(
    { user: { googleSub: OWNER_SUB, email: "owner@example.com" } },
    {}
  );
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.status, 403);
    assert.equal(result.code, "missing_owner_config");
  }
});

test("authorizeAdminSession distinguishes signed-out (401), non-owner (403), and owner", () => {
  const env = { ADMIN_GOOGLE_SUB: OWNER_SUB };

  const signedOut = authorizeAdminSession(null, env);
  assert.equal(signedOut.ok, false);
  if (!signedOut.ok) {
    assert.equal(signedOut.status, 401);
    assert.equal(signedOut.code, "unauthenticated");
  }

  const nonOwner = authorizeAdminSession(
    { user: { googleSub: NON_OWNER_SUB, email: "other@example.com" } },
    env
  );
  assert.equal(nonOwner.ok, false);
  if (!nonOwner.ok) {
    assert.equal(nonOwner.status, 403);
    assert.equal(nonOwner.code, "forbidden");
  }

  const owner = authorizeAdminSession(
    { user: { googleSub: OWNER_SUB, email: "owner@example.com" } },
    env
  );
  assert.equal(owner.ok, true);
  if (owner.ok) {
    assert.equal(owner.ownerSub, OWNER_SUB);
    assert.equal(owner.user.email, "owner@example.com");
  }
});

test("POST /api/portfolio rejects signed-out, non-owner, and missing-owner-config saves without mutating fixture", async () => {
  const fixture = createFixtureStore();
  try {
    const before = fs.readFileSync(fixture.filePath, "utf-8");
    const updated: PortfolioData = {
      ...initialPortfolioData,
      profile: {
        ...initialPortfolioData.profile,
        headline: "Should Not Be Saved",
      },
    };

    const env = { ADMIN_GOOGLE_SUB: OWNER_SUB };

    const signedOutRes = await handlePortfolioPost(makePostRequest(updated), {
      requireOwner: async () => authorizeAdminSession(null, env),
      saveData: (data) => savePortfolioData(data, fixture.filePath),
    });
    assert.equal(signedOutRes.status, 401);

    const nonOwnerRes = await handlePortfolioPost(makePostRequest(updated), {
      requireOwner: async () =>
        authorizeAdminSession({ user: { googleSub: NON_OWNER_SUB } }, env),
      saveData: (data) => savePortfolioData(data, fixture.filePath),
    });
    assert.equal(nonOwnerRes.status, 403);

    const missingConfigRes = await handlePortfolioPost(
      makePostRequest(updated),
      {
        requireOwner: async () =>
          authorizeAdminSession({ user: { googleSub: OWNER_SUB } }, {}),
        saveData: (data) => savePortfolioData(data, fixture.filePath),
      }
    );
    assert.equal(missingConfigRes.status, 403);

    assert.equal(fs.readFileSync(fixture.filePath, "utf-8"), before);
  } finally {
    fixture.cleanup();
  }
});

test("POST /api/portfolio validates payloads and allows verified owner to save to test fixture", async () => {
  const fixture = createFixtureStore();
  try {
    const env = { ADMIN_GOOGLE_SUB: OWNER_SUB };
    const ownerGuard = async () =>
      authorizeAdminSession(
        { user: { googleSub: OWNER_SUB, email: "owner@example.com" } },
        env
      );

    // Invalid payload (unsafe URL + unexpected root key)
    const invalidRes = await handlePortfolioPost(
      makePostRequest({
        ...initialPortfolioData,
        extraField: true,
        profile: {
          ...initialPortfolioData.profile,
          github: "javascript:alert(1)",
        },
      }),
      {
        requireOwner: ownerGuard,
        saveData: (data) => savePortfolioData(data, fixture.filePath),
      }
    );
    assert.equal(invalidRes.status, 400);

    // Malformed JSON
    const badJsonReq = new Request("http://localhost:3000/api/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json",
    });
    const badJsonRes = await handlePortfolioPost(badJsonReq, {
      requireOwner: ownerGuard,
      saveData: (data) => savePortfolioData(data, fixture.filePath),
    });
    assert.equal(badJsonRes.status, 400);

    // Valid owner save to fixture
    const updated: PortfolioData = {
      ...initialPortfolioData,
      profile: {
        ...initialPortfolioData.profile,
        headline: "Verified Owner Fixture Update",
      },
    };
    const okRes = await handlePortfolioPost(makePostRequest(updated), {
      requireOwner: ownerGuard,
      saveData: (data) => savePortfolioData(data, fixture.filePath),
    });
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.success, true);

    const persisted = getPortfolioData(fixture.filePath);
    assert.equal(persisted.profile.headline, "Verified Owner Fixture Update");
  } finally {
    fixture.cleanup();
  }
});

test("validatePortfolioPayload accepts current initialPortfolioData and rejects NUL characters", () => {
  const valid = validatePortfolioPayload(initialPortfolioData);
  assert.equal(valid.ok, true);

  const invalid = validatePortfolioPayload({
    ...initialPortfolioData,
    profile: {
      ...initialPortfolioData.profile,
      name: "Alden\u0000Derf",
    },
  });
  assert.equal(invalid.ok, false);
});

test("auth.ts requests only basic Google sign-in scopes (no Gmail or Drive)", () => {
  const authSource = fs.readFileSync(
    path.join(process.cwd(), "auth.ts"),
    "utf-8"
  );
  assert.match(authSource, /openid email profile/);
  assert.doesNotMatch(authSource, /gmail|drive|calendar|offline/i);
});

test("getPortfolioData reads fresh disk changes without stale in-memory cache", () => {
  const fixture = createFixtureStore();
  try {
    const firstRead = getPortfolioData(fixture.filePath);
    assert.equal(firstRead.profile.headline, initialPortfolioData.profile.headline);

    // Simulate another route bundle writing updated JSON directly to disk
    const updated: PortfolioData = {
      ...firstRead,
      profile: {
        ...firstRead.profile,
        headline: "Fresh Disk Headline",
      },
    };
    fs.writeFileSync(fixture.filePath, JSON.stringify(updated, null, 2), "utf-8");

    const secondRead = getPortfolioData(fixture.filePath);
    assert.equal(secondRead.profile.headline, "Fresh Disk Headline");
  } finally {
    fixture.cleanup();
  }
});

test("portfolio POST waits for storage and reports asynchronous failure", async () => {
  for (const saved of [false, true]) {
    const result = await handlePortfolioPost(makePostRequest(initialPortfolioData), {
      requireOwner: async () => authorizeAdminSession(
        { user: { googleSub: OWNER_SUB } },
        { ADMIN_GOOGLE_SUB: OWNER_SUB }
      ),
      saveData: async () => saved,
    });
    assert.equal(result.status, saved ? 200 : 500);
  }
});
