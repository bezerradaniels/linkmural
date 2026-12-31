import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { buildAdminCsv } from "./csv";

it("gives every metric its own numeric column", () => {
  const lines = buildAdminCsv({
    kpis: [
      {
        id: "mrr",
        label: 'MRR "ativo"',
        value: "R$ 4,99",
        amount: 4.99,
        delta: null,
        compareLabel: "",
        color: "",
      },
    ],
    funnel: {
      steps: [
        {
          key: "signup",
          label: "Cadastro",
          shortLabel: "",
          count: 3,
          pctOfTop: 100,
        },
      ],
      overallConversionPct: 0,
      totalDropOffs: 0,
      biggestDropLabel: "",
      biggestDropCount: 0,
      opportunityStep: "",
      opportunityHref: "",
    },
    base: [{ label: "Plano Pro", count: 1, pct: 50 }],
    dailySeries: [
      {
        date: "2026-12-31",
        label: "31 dez",
        views: 7,
        clicks: 2,
        signups: 1,
        published: 0,
      },
    ],
  }).split("\n");

  expect(lines[1]).toBe('"Indicadores","MRR ""ativo""",4.99,,,,,,');
  expect(lines[2]).toBe('"Funil","Cadastro",3,100,,,,,');
  expect(lines[3]).toBe('"Base","Plano Pro",1,50,,,,,');
  expect(lines[4]).toBe('"Diário",,,,"2026-12-31",7,2,1,0');
  const columns = lines[0].split(",").length;
  for (const line of lines) expect(line.split(",")).toHaveLength(columns);
});
