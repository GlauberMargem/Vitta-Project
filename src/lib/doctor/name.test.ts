import { describe, expect, it } from "vitest";
import { doctorLabel } from "./name";

describe("doctorLabel", () => {
  it("acrescenta o título quando o nome não tem", () => {
    expect(doctorLabel("Ana Souza")).toBe("Dr(a). Ana Souza");
  });
  it("não repete o título", () => {
    expect(doctorLabel("Dra. Teste")).toBe("Dra. Teste");
    expect(doctorLabel("Dr. João")).toBe("Dr. João");
    expect(doctorLabel("Dr(a). Maria")).toBe("Dr(a). Maria");
  });
  it("não confunde nomes que começam com Dr", () => {
    expect(doctorLabel("Drummond Silva")).toBe("Dr(a). Drummond Silva");
  });
});
