import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequest } from "./lead.js";

/* The whole point of this endpoint is that it REFUSES. A bot check that can be
   bypassed is worse than none, because it is believed. These tests exist to
   fail if the refusal is ever weakened -- including by accident, which is the
   likely way: someone debugging a rejected submission comments out the verify
   call, and nothing visible on the site changes. */

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const ENV = { TURNSTILE_SECRET_KEY: "test-secret", SALESFORCE_OID: "00Dtest" };

const post = (body) =>
  new Request("https://onealgorithm.com/api/lead", {
    method: "POST",
    headers: { "content-type": "application/json", "CF-Connecting-IP": "203.0.113.7" },
    body: JSON.stringify(body),
  });

const GOOD = {
  firstName: "Dana",
  lastName: "Okonkwo",
  email: "dana@example.com",
  company: "Example Co",
  whatYouNeed: "Salesforce",
  message: "Our CRM and helpdesk disagree about who the customer is.",
  turnstileToken: "a-token",
};

/** Stubs fetch: siteverify answers `verified`, Salesforce answers `sfStatus`. */
const stubFetch = ({ verified = true, sfStatus = 200 } = {}) => {
  const calls = [];
  vi.stubGlobal("fetch", async (url, init) => {
    calls.push({ url: String(url), init });
    if (String(url) === SITEVERIFY)
      return new Response(JSON.stringify({ success: verified }), { status: 200 });
    return new Response("", { status: sfStatus });
  });
  return calls;
};

afterEach(() => vi.unstubAllGlobals());

describe("POST /api/lead", () => {
  it("records the landing page and referring site, and ignores a non-path landing", async () => {
    let calls = stubFetch();
    await onRequest({
      request: post({ ...GOOD, firstTouch: { landing: "/services/salesforce-consultant-dallas", ref: "www.google.com", campaign: "" } }),
      env: ENV,
    });
    const sent = new URLSearchParams(calls[1].init.body).get("description");
    expect(sent).toContain("Landing page: /services/salesforce-consultant-dallas");
    expect(sent).toContain("Came from: www.google.com");
    expect(sent).not.toContain("Campaign:");

    vi.restoreAllMocks();
    calls = stubFetch();
    await onRequest({ request: post({ ...GOOD, firstTouch: { landing: "https://evil.example/x", ref: "x" } }), env: ENV });
    expect(new URLSearchParams(calls[1].init.body).get("description")).not.toContain("Landing page");
  });

  it("writes the Google Ads click as one 'Ad click:' line, known keys only", async () => {
    const calls = stubFetch();
    await onRequest({
      request: post({ ...GOOD, adClick: { gclid: "TEST123", utm_campaign: "sf-dev\nX", evil: "nope", utm_term: 5 } }),
      env: ENV,
    });
    const sent = new URLSearchParams(calls[1].init.body).get("description");
    expect(sent).toContain("Ad click: gclid=TEST123 | utm_campaign=sf-devX");
    expect(sent).not.toContain("evil");
    expect(sent).not.toContain("utm_term");
  });

  it("also sends the ad click as Salesforce custom fields, known keys only", async () => {
    const calls = stubFetch();
    await onRequest({
      request: post({ ...GOOD, adClick: { gclid: "TEST123", gbraid: "GB1", utm_source: "google", utm_medium: "cpc", utm_campaign: "sf-dev\nX", evil: "nope", utm_term: 5 } }),
      env: ENV,
    });
    const sent = new URLSearchParams(calls[1].init.body);
    expect(sent.get("00NPn00000JUTmQ")).toBe("TEST123");
    expect(sent.get("00NPn00000JUTmR")).toBe("GB1");
    expect(sent.get("00NPn00000JUTmX")).toBe("google");
    expect(sent.get("00NPn00000JUTmW")).toBe("cpc");
    expect(sent.get("00NPn00000JUTmU")).toBe("sf-devX");
    expect(sent.has("00NPn00000JUTmY")).toBe(false);
    expect([...sent.keys()].filter((k) => k.startsWith("00N"))).toHaveLength(5);
  });

  it("writes a Bing msclkid into the 'Ad click:' line but sends it as no custom field", async () => {
    const calls = stubFetch();
    await onRequest({
      request: post({ ...GOOD, adClick: { msclkid: "BING123", utm_source: "bing", utm_medium: "cpc", utm_campaign: "oa-salesforce" } }),
      env: ENV,
    });
    const sent = new URLSearchParams(calls[1].init.body);
    expect(sent.get("description")).toContain("Ad click: msclkid=BING123 | utm_source=bing | utm_medium=cpc | utm_campaign=oa-salesforce");
    expect([...sent.values()]).not.toContain("BING123");
    expect([...sent.keys()].filter((k) => k.startsWith("00N"))).toHaveLength(3);
  });

  it("writes a LinkedIn li_fat_id into the 'Ad click:' line but sends it as no custom field", async () => {
    const calls = stubFetch();
    await onRequest({
      request: post({ ...GOOD, adClick: { li_fat_id: "LI-FAT-123", utm_source: "linkedin", utm_medium: "paid", utm_campaign: "oa-salesforce" } }),
      env: ENV,
    });
    const sent = new URLSearchParams(calls[1].init.body);
    expect(sent.get("description")).toContain("Ad click: li_fat_id=LI-FAT-123 | utm_source=linkedin | utm_medium=paid | utm_campaign=oa-salesforce");
    expect([...sent.values()]).not.toContain("LI-FAT-123");
    expect([...sent.keys()].filter((k) => k.startsWith("00N"))).toHaveLength(3);
  });

  it("sends no custom ad fields when there is no ad click", async () => {
    const calls = stubFetch();
    await onRequest({ request: post(GOOD), env: ENV });
    const sent = new URLSearchParams(calls[1].init.body);
    expect([...sent.keys()].filter((k) => k.startsWith("00N"))).toHaveLength(0);
  });

  it("forwards the optional phone, and prepends the topic and page lines", async () => {
    const calls = stubFetch();
    await onRequest({
      request: post({ ...GOOD, phone: " (610) 555-0100 ", topic: "hc", page: "/services/salesforce-health-check" }),
      env: ENV,
    });
    const sent = new URLSearchParams(calls[1].init.body);
    expect(sent.get("phone")).toBe("(610) 555-0100");
    const description = sent.get("description");
    expect(description).toContain("Topic: hc");
    expect(description).toContain("Submitted on: /services/salesforce-health-check");
    // Order: service, topic, page, then the visitor's message.
    expect(description.indexOf("Topic: hc")).toBeLessThan(description.indexOf("Submitted on:"));
    expect(description.indexOf("Submitted on:")).toBeLessThan(description.indexOf(GOOD.message));
  });

  it("writes the start window as a 'Start:' line right after the service", async () => {
    const calls = stubFetch();
    await onRequest({ request: post({ ...GOOD, whatYouNeed: "Free call", startWhen: "1 to 3 months" }), env: ENV });
    const description = new URLSearchParams(calls[1].init.body).get("description");
    expect(description.startsWith("Service: Free call\n\nStart: 1 to 3 months")).toBe(true);
  });

  it("writes how they found us and what they asked the AI as description lines", async () => {
    const calls = stubFetch();
    await onRequest({ request: post({ ...GOOD, foundVia: "ChatGPT", aiAsked: "best Salesforce partner for a small business" }), env: ENV });
    const description = new URLSearchParams(calls[1].init.body).get("description");
    expect(description).toContain("Found us: ChatGPT");
    expect(description).toContain("Asked the AI: best Salesforce partner for a small business");
  });

  it("sends no phone, topic or page lines when they are not given", async () => {
    const calls = stubFetch();
    await onRequest({ request: post(GOOD), env: ENV });
    const sent = new URLSearchParams(calls[1].init.body);
    expect(sent.has("phone")).toBe(false);
    expect(sent.get("description")).not.toContain("Topic:");
    expect(sent.get("description")).not.toContain("Submitted on:");
    expect(sent.get("description")).not.toContain("Start:");
  });

  it("forwards to Salesforce only after the token verifies", async () => {
    const calls = stubFetch();
    const res = await onRequest({ request: post(GOOD), env: ENV });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    // Order matters: verify first, forward second.
    expect(calls[0].url).toBe(SITEVERIFY);
    expect(calls[1].url).toContain("webto.salesforce.com");
    expect(calls[1].init.body).toContain("oid=00Dtest");
    expect(calls[1].init.body).toContain("dana%40example.com");
  });

  it("sends the visitor IP so a scraped token cannot be replayed elsewhere", async () => {
    const calls = stubFetch();
    await onRequest({ request: post(GOOD), env: ENV });
    expect(JSON.parse(calls[0].init.body).remoteip).toBe("203.0.113.7");
  });

  it("REFUSES and forwards nothing when the token fails verification", async () => {
    const calls = stubFetch({ verified: false });
    const res = await onRequest({ request: post(GOOD), env: ENV });

    expect(res.status).toBe(403);
    expect(calls.some((c) => c.url.includes("salesforce"))).toBe(false);
  });

  it("REFUSES when no token is supplied at all", async () => {
    const calls = stubFetch();
    const res = await onRequest({
      request: post({ ...GOOD, turnstileToken: "" }),
      env: ENV,
    });

    expect(res.status).toBe(400);
    // Not even a siteverify call: nothing left the edge.
    expect(calls).toHaveLength(0);
  });

  it("FAILS CLOSED when the secret is missing from the environment", async () => {
    const calls = stubFetch();
    const res = await onRequest({
      request: post(GOOD),
      env: { SALESFORCE_OID: "00Dtest" },
    });

    expect(res.status).toBe(503);
    expect(calls).toHaveLength(0);
  });

  it("rejects a non-POST rather than falling through to the SPA", async () => {
    const res = await onRequest({
      request: new Request("https://onealgorithm.com/api/lead"),
      env: ENV,
    });
    expect(res.status).toBe(405);
    expect(res.headers.get("allow")).toBe("POST");
  });

  it("reports a Salesforce failure instead of thanking the visitor", async () => {
    stubFetch({ sfStatus: 500 });
    const res = await onRequest({ request: post(GOOD), env: ENV });

    expect(res.status).toBe(502);
    const { error } = await res.json();
    expect(error).toContain("service@onealgorithm.com");
    expect(error).toContain("(610) 890-9711");
  });

  it("keeps a single-box name instead of dropping it", async () => {
    const calls = stubFetch();
    await onRequest({
      request: post({ ...GOOD, firstName: "Cher", lastName: "" }),
      env: ENV,
    });
    const body = calls[1].init.body;
    // last_name is what Web-to-Lead requires, so the one value given goes there.
    expect(body).toContain("last_name=Cher");
    expect(body).not.toContain("first_name=");
  });

  it("validates before spending a siteverify call", async () => {
    const calls = stubFetch();
    const res = await onRequest({
      request: post({ ...GOOD, email: "not-an-email" }),
      env: ENV,
    });
    expect(res.status).toBe(400);
    expect(calls).toHaveLength(0);
  });
});
