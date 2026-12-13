import { describe, expect, it } from "vitest";

import { nicknameProblem, normalizeNickname } from "@/lib/data/nicknameFilter";

describe("nickname filter", () => {
  it("sees through digits, accents and separators", () => {
    expect(normalizeNickname("Ad.m1n_01")).toBe("adminoi");
    expect(normalizeNickname("Pêra-5")).toBe("peras");
  });

  it("blocks names that pretend to be the app or its staff", () => {
    expect(nicknameProblem("Mentalist")).toBe("reserved");
    expect(nicknameProblem("m3ntal1st_support")).toBe("reserved");
    expect(nicknameProblem("Ad_min")).toBe("reserved");
  });

  it("blocks common insults in the three languages", () => {
    expect(nicknameProblem("f.u.c.k")).toBe("offensive");
    expect(nicknameProblem("p0rra")).toBe("offensive");
    expect(nicknameProblem("mi3rda")).toBe("offensive");
  });

  it("lets ordinary nicknames through", () => {
    for (const ok of [
      "Ana",
      "memory_fox",
      "Luan-92",
      "Cassandra",
      "Scunthorpe",
      "Therapist",
      "Computador",
      "Enviado",
    ])
      expect(nicknameProblem(ok), ok).toBeNull();
  });
});
