import fc from "fast-check";

describe("test environment", () => {
  it("runs in jsdom with jest-dom matchers loaded", () => {
    const el = document.createElement("div");
    el.textContent = "hello";
    document.body.appendChild(el);
    expect(el).toBeInTheDocument();
    expect(el).toHaveTextContent("hello");
  });

  it("has fast-check available", () => {
    fc.assert(fc.property(fc.integer(), (n) => n + 0 === n));
  });
});
