import { describe, expect, it } from "vitest";

import { MESSAGES } from "@/lib/i18n";
import { suggestedPrompts } from "@/config/assistant";
import {
  ASSISTANT_TOPICS,
  STEPS_PER_TOPIC,
  initialsOf,
  matchTopic,
  parseItems,
} from "@/lib/assistant/answers";
import { translateLoose } from "@/lib/i18n";

describe("assistant topics", () => {
  it("matches typed text in English, Spanish and Portuguese", () => {
    expect(matchTopic("Help me memorize the planets")).toBe("planets");
    expect(matchTopic("Ayúdame a construir un Palacio de la memoria")).toBe("palace");
    expect(matchTopic("Ajude-me a construir um Palácio da Memória")).toBe("palace");
    expect(matchTopic("crie um mnemônico para isto")).toBe("mnemonic");
    expect(matchTopic("Convierte este texto en asociaciones")).toBe("associations");
    expect(matchTopic("como estudar para a prova de amanhã")).toBe("study");
    expect(matchTopic("quiero recordar un número de teléfono")).toBe("numbers");
    expect(matchTopic("how do I keep my streak going")).toBe("habit");
    expect(matchTopic("does sleep help me learn")).toBe("sleep");
    expect(matchTopic("quiero concentrarme más")).toBe("focus");
    expect(matchTopic("como lembrar datas da história")).toBe("dates");
    expect(matchTopic("por que eu esqueço tudo")).toBe("forget");
    expect(matchTopic("what is the weather")).toBeNull();
  });

  it.each(["en", "es", "pt"] as const)("%s suggested prompts open their own topic", (code) => {
    suggestedPrompts.forEach((prompt, i) => {
      const text = translateLoose(code, `asst.prompt.${i}`, prompt.text);
      expect(matchTopic(text), `${code} prompt ${i}`).toBe(ASSISTANT_TOPICS[i]);
    });
  });

  it("has every answer text in every language", () => {
    for (const code of ["en", "es", "pt"] as const) {
      const dict = MESSAGES[code] as Record<string, string>;
      for (const topic of ASSISTANT_TOPICS) {
        expect(dict[`asst.a.${topic}.title`], `${code} ${topic}`).toBeTruthy();
        expect(dict[`asst.a.${topic}.cta`]).toBeTruthy();
        for (let i = 0; i < STEPS_PER_TOPIC; i++)
          expect(dict[`asst.a.${topic}.s${i}`]).toBeTruthy();
      }
    }
  });
});

describe("listed items", () => {
  it("reads items after a colon, split by commas or lines", () => {
    expect(parseItems("Mnemonic for: red, orange; yellow\ngreen")).toEqual([
      "red",
      "orange",
      "yellow",
      "green",
    ]);
  });

  it("takes the first letter of each item and skips non-letters", () => {
    expect(initialsOf(["Mercury", "Venus", "Éarth", "3 moons"])).toEqual(["M", "V", "E"]);
  });
});
