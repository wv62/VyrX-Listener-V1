import { describe, expect, it } from "vitest";
import {
  describeNetSimulation,
  parseNetSimulation,
  simulatedFailureFor,
  simulatedStatusLine,
} from "./simulation";

describe("parseNetSimulation", () => {
  it("is off without VYRX_SIMULATE", () => {
    expect(parseNetSimulation({})).toBeNull();
    expect(parseNetSimulation({ VYRX_SIMULATE: " , " })).toBeNull();
  });

  it("combines scenarios and reads the country override", () => {
    const sim = parseNetSimulation({
      VYRX_SIMULATE: "youtube-blocked, VyrX-Timeout",
      VYRX_SIMULATE_COUNTRY: "ru",
    });
    expect(sim).toEqual({
      youtube: "blocked",
      refuseStreams: false,
      vyrx: "timeout",
      country: "RU",
      vyrxOrigins: [],
    });
    expect(describeNetSimulation(sim!)).toBe(
      "youtube blocked, vyrx timeout, country RU",
    );
  });

  it("rejects typos instead of silently simulating nothing", () => {
    expect(() => parseNetSimulation({ VYRX_SIMULATE: "yt-down" })).toThrow(
      /unknown VYRX_SIMULATE scenario: yt-down/,
    );
  });

  it("ignores a malformed country", () => {
    expect(
      parseNetSimulation({
        VYRX_SIMULATE: "youtube-blocked",
        VYRX_SIMULATE_COUNTRY: "Russia",
      })?.country,
    ).toBeNull();
  });
});

describe("simulatedFailureFor", () => {
  const youtubeDown = parseNetSimulation({
    VYRX_SIMULATE: "youtube-timeout",
  })!;
  const vyrxDown = parseNetSimulation({
    VYRX_SIMULATE: "vyrx-down",
    VITE_API_URL: "http://localhost:1337/",
  })!;

  it("fails every youtube host and nothing else", () => {
    for (const url of [
      "https://www.youtube.com/generate_204",
      "https://music.youtube.com/youtubei/v1/player",
      "https://rr3---sn-abc.googlevideo.com/videoplayback?id=1",
      "https://i.ytimg.com/vi/abc/hqdefault.jpg",
      "https://yt3.ggpht.com/avatar",
    ])
      expect(simulatedFailureFor(url, youtubeDown)).toBe("timeout");
    for (const url of [
      "https://www.google.com/generate_204",
      "https://cloudflare.com/cdn-cgi/trace",
      "https://api.tryvyrx.fun/health",
      "https://notyoutube.com/",
      "vyrx-local://track/1",
    ])
      expect(simulatedFailureFor(url, youtubeDown)).toBeNull();
  });

  it("fails vyrx hosts and the configured dev api, but not the dev server", () => {
    expect(
      simulatedFailureFor("https://api.tryvyrx.fun/v1/me", vyrxDown),
    ).toBe("blocked");
    expect(
      simulatedFailureFor("https://covers.tryvyrx.fun/x.jpg", vyrxDown),
    ).toBe("blocked");
    expect(
      simulatedFailureFor("http://localhost:1337/v1/search", vyrxDown),
    ).toBe("blocked");
    expect(
      simulatedFailureFor("http://localhost:5173/src/main.tsx", vyrxDown),
    ).toBeNull();
    expect(
      simulatedFailureFor("https://www.youtube.com/generate_204", vyrxDown),
    ).toBeNull();
  });
});

describe("simulatedStatusLine", () => {
  const refused = parseNetSimulation({ VYRX_SIMULATE: "youtube-refused" })!;

  it("answers 403 to googlevideo streams only", () => {
    expect(
      simulatedStatusLine(
        "https://rr1---sn-x.googlevideo.com/videoplayback?range=0-1",
        "GET",
        refused,
      ),
    ).toBe("HTTP/1.1 403 Forbidden");
    expect(
      simulatedStatusLine(
        "https://music.youtube.com/youtubei/v1/player",
        "POST",
        refused,
      ),
    ).toBeNull();
    expect(
      simulatedStatusLine(
        "https://rr1---sn-x.googlevideo.com/videoplayback",
        "OPTIONS",
        refused,
      ),
    ).toBeNull();
  });

  it("leaves youtube reachable so only playback is refused", () => {
    expect(
      simulatedFailureFor("https://www.youtube.com/generate_204", refused),
    ).toBeNull();
  });
});
