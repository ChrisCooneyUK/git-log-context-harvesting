import { startSession } from "./startSession";

// minimal sanity tests — repo is in-memory via the json file
describe("startSession", () => {
  it("rejects non-numeric gameId", () => {
    const r = startSession({ gameId: "x" as any, playerIds: [1] });
    expect(r.ok).toBe(false);
  });

  it("rejects empty playerIds", () => {
    const r = startSession({ gameId: 1, playerIds: [] });
    expect(r.ok).toBe(false);
  });
});
