import { paginate, readPageOpts } from "./paginate";

describe("paginate", () => {
  it("slices the right window", () => {
    const r = paginate([1, 2, 3, 4, 5], { page: 2, pageSize: 2 });
    expect(r).toEqual({ items: [3, 4], total: 5, page: 2, pageSize: 2 });
  });
});

describe("readPageOpts", () => {
  it("clamps page to >= 1", () => {
    expect(readPageOpts({ page: "0" }).page).toBe(1);
  });
  it("clamps pageSize to <= 200", () => {
    expect(readPageOpts({ pageSize: "9999" }).pageSize).toBe(200);
  });
});
