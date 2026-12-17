import assert from "node:assert/strict";
import test from "node:test";
import {
  getGoogleOAuthConfig,
  getVerifiedGoogleIdentity,
} from "./google-auth-policy";

test("Google OAuth requires all Plesk environment values", () => {
  assert.equal(getGoogleOAuthConfig({
    NODE_ENV: "production",
    GOOGLE_CLIENT_ID: "client-id",
    GOOGLE_CLIENT_SECRET: "",
    GOOGLE_REDIRECT_URI: "https://example.com/api/auth/google/callback",
  }), undefined);
});

test("Google OAuth accepts an HTTPS callback URL from environment", () => {
  assert.deepEqual(getGoogleOAuthConfig({
    NODE_ENV: "production",
    GOOGLE_CLIENT_ID: " client-id ",
    GOOGLE_CLIENT_SECRET: " client-secret ",
    GOOGLE_REDIRECT_URI: "https://example.com/api/auth/google/callback",
  }), {
    clientId: "client-id",
    clientSecret: "client-secret",
    redirectUri: "https://example.com/api/auth/google/callback",
  });
});

test("Google OAuth rejects insecure production callback URLs", () => {
  assert.equal(getGoogleOAuthConfig({
    NODE_ENV: "production",
    GOOGLE_CLIENT_ID: "client-id",
    GOOGLE_CLIENT_SECRET: "client-secret",
    GOOGLE_REDIRECT_URI: "http://example.com/api/auth/google/callback",
  }), undefined);
});

test("Google OAuth allows a localhost callback only in development", () => {
  const values = {
    GOOGLE_CLIENT_ID: "client-id",
    GOOGLE_CLIENT_SECRET: "client-secret",
    GOOGLE_REDIRECT_URI: "http://localhost:5000/api/auth/google/callback",
  };
  assert.ok(getGoogleOAuthConfig({ ...values, NODE_ENV: "development" }));
  assert.equal(getGoogleOAuthConfig({ ...values, NODE_ENV: "production" }), undefined);
});

test("Google identity requires a verified email and canonical subject", () => {
  assert.deepEqual(getVerifiedGoogleIdentity({
    sub: "google-subject",
    email: " User@Example.com ",
    email_verified: true,
    name: "  User Name  ",
  }), {
    providerUserId: "google-subject",
    email: "user@example.com",
    fullName: "User Name",
  });
  assert.equal(getVerifiedGoogleIdentity({
    sub: "google-subject",
    email: "user@example.com",
    email_verified: false,
  }), undefined);
});
