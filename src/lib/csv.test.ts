import { parseCsv } from "./csv";

describe("parseCsv", () => {
  it("parses a basic table", () => {
    expect(parseCsv("a,b\n1,2\n3,4\n")).toEqual([["a", "b"], ["1", "2"], ["3", "4"]]);
  });
  it("handles quoted commas", () => {
    expect(parseCsv('a,b\n"x,y",z\n')).toEqual([["a", "b"], ["x,y", "z"]]);
  });
  it("handles escaped quotes", () => {
    expect(parseCsv('a\n"he said ""hi"""\n')).toEqual([["a"], ['he said "hi"']]);
  });
});
