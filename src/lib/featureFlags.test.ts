import { isEnabled } from "./featureFlags";

describe("isEnabled", () => {
  beforeEach(() => {
    delete process.env.FF_THING;
  });

  it("returns false when unset", () => {
    expect(isEnabled("thing")).toBe(false);
  });

  it.each(["1", "true", "TRUE", "yes", "ON"])("returns true for %s", v => {
    process.env.FF_THING = v;
    expect(isEnabled("thing")).toBe(true);
  });

  it.each(["0", "false", "no", "off", "maybe"])("returns false for %s", v => {
    process.env.FF_THING = v;
    expect(isEnabled("thing")).toBe(false);
  });
});
