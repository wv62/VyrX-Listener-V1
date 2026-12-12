import { describe, expect, it } from "vitest";
import { findDeeplinkArg, parseDeeplink } from "./deeplink";

describe("parseDeeplink", () => {
  it("accepts real share targets", () => {
    expect(parseDeeplink("vyrx://artist?id=UCGtGpOIGHfRu1KYL9pi-mNQ")).toEqual(
      {
        type: "artist",
        id: "UCGtGpOIGHfRu1KYL9pi-mNQ",
      },
    );
    expect(parseDeeplink("vyrx://album?id=MPREb_xCxkOKReFZv")).toEqual({
      type: "album",
      id: "MPREb_xCxkOKReFZv",
    });
    expect(
      parseDeeplink("vyrx://playlist?id=VLPLD8jNKEyHYB2DHh5vXSI4USLFo29vzUYl"),
    ).toEqual({ type: "playlist", id: "VLPLD8jNKEyHYB2DHh5vXSI4USLFo29vzUYl" });
    expect(parseDeeplink("vyrx://track?id=RGdkabupfPI")).toEqual({
      type: "track",
      id: "RGdkabupfPI",
    });
  });

  it("accepts a profile by username and nothing else", () => {
    expect(parseDeeplink("vyrx://profile?id=vlad_01")).toEqual({
      type: "profile",
      id: "vlad_01",
    });
    expect(parseDeeplink("vyrx://profile?id=Vlad")).toBeNull();
    expect(parseDeeplink("vyrx://profile?id=ab")).toBeNull();
    expect(parseDeeplink("vyrx://profile?id=a%20b")).toBeNull();
    expect(parseDeeplink("vyrx://profile?id=../etc")).toBeNull();
    expect(parseDeeplink("vyrx://profile?id=vlad&id=nik")).toBeNull();
  });

  it("accepts soundcloud track ids", () => {
    expect(parseDeeplink("vyrx://track?id=sc%3A123456")).toEqual({
      type: "track",
      id: "sc:123456",
    });
    expect(parseDeeplink("vyrx://track?id=sc:0123")).toBeNull();
    expect(parseDeeplink("vyrx://track?id=sc:")).toBeNull();
    expect(parseDeeplink("vyrx://track?id=yt:RGdkabupfPI")).toBeNull();
  });

  it("accepts artist names used when a track has no channel id", () => {
    expect(parseDeeplink("vyrx://artist?id=LATIN%20MAFIA")).toEqual({
      type: "artist",
      id: "LATIN MAFIA",
    });
  });

  it("rejects smuggled urls", () => {
    expect(parseDeeplink("https://evil.com")).toBeNull();
    expect(parseDeeplink("javascript:alert(1)")).toBeNull();
    expect(parseDeeplink("vyrx://artist?id=LATIN%20MAFIA%0A")).toBeNull();
    expect(
      parseDeeplink("vyrx://artist?id=UCaaaaaaaaaaaaaaaaaaaaaa&x=1&y=2"),
    ).toEqual({
      type: "artist",
      id: "UCaaaaaaaaaaaaaaaaaaaaaa",
    });
    expect(
      parseDeeplink(
        "vyrx://artist?id=UCaaaaaaaaaaaaaaaaaaaaaa&id=UCbbbbbbbbbbbbbbbbbbbbbb",
      ),
    ).toBeNull();
    expect(parseDeeplink("vyrx://artist")).toBeNull();
    expect(parseDeeplink("vyrx://evil?id=RGdkabupfPI")).toBeNull();
    expect(parseDeeplink("vyrx://track?id=RGdkabupfPIextra")).toBeNull();
    expect(
      parseDeeplink("vyrx://artist?id=ABaaaaaaaaaaaaaaaaaaaaaa"),
    ).toBeNull();
    expect(parseDeeplink("vyrx://artist?id=UCaaa/../../../../etc")).toBeNull();
    expect(parseDeeplink("not a url")).toBeNull();
  });

  it("finds the deeplink arg anywhere in argv", () => {
    expect(
      findDeeplinkArg(["/usr/bin/vyrx", "vyrx://track?id=RGdkabupfPI"]),
    ).toBe("vyrx://track?id=RGdkabupfPI");
    expect(findDeeplinkArg(["/usr/bin/vyrx", "--no-sandbox"])).toBeUndefined();
  });
});
