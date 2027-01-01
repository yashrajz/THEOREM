import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { parseDsaExcelFile } from "@/lib/excel-parser";

test("parses the master sheet", async () => {
  const file = new File([readFileSync("DSA_Master_Sheet.xlsx")], "DSA_Master_Sheet.xlsx");
  const { summary } = await parseDsaExcelFile(file);
  expect(summary.totalDetected).toBe(502);
  expect(summary.missingLinks).toBe(10);
});
