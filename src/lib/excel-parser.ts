import * as XLSX from "xlsx";
import type { DifficultyLevel, ImportReviewRecord } from "@/lib/types";
import { detectPlatform, isSafeExternalUrl } from "@/lib/utils";

export interface ParsedWorkbookResult {
  fileName: string;
  sheetNames: string[];
  mainSheetName: string;
  records: ImportReviewRecord[];
  summary: {
    totalDetected: number;
    validCount: number;
    missingLinks: number;
    invalidRecords: number;
    duplicateRecords: number;
    missingTopics: number;
    missingDifficulty: number;
  };
}

export async function parseDsaExcelFile(file: File): Promise<ParsedWorkbookResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array", cellHTML: false, cellStyles: false });

  const sheetNames = workbook.SheetNames;
  const mainSheetName =
    sheetNames.find((n) => n.toLowerCase().includes("dsa")) || sheetNames[0];
  const sheet = workbook.Sheets[mainSheetName];

  if (!sheet || !sheet["!ref"]) {
    throw new Error("Selected Excel worksheet appears to be empty.");
  }

  const range = XLSX.utils.decode_range(sheet["!ref"]);

  // Map merged cells for Topic (C) and Subtopic (D)
  const mergeMap = new Map<string, string>();
  const merges = sheet["!merges"] || [];
  for (const m of merges) {
    const topRef = XLSX.utils.encode_cell({ r: m.s.r, c: m.s.c });
    const topVal = sheet[topRef]?.v;
    if (topVal === undefined || topVal === null) continue;
    const text = String(topVal).trim();
    for (let r = m.s.r; r <= m.e.r; r++) {
      for (let c = m.s.c; c <= m.e.c; c++) {
        mergeMap.set(`${r}:${c}`, text);
      }
    }
  }

  let currentPhase = "PHASE 1 : FUNDAMENTALS & LINEAR DATA STRUCTURES";
  let currentTopic = "";
  let currentSubtopic = "";
  const rawRecords: ImportReviewRecord[] = [];
  const nameCounts = new Map<string, number>();

  for (let r = 2; r <= range.e.r; r++) {
    const cellA = sheet[XLSX.utils.encode_cell({ r, c: 0 })];
    const cellC = sheet[XLSX.utils.encode_cell({ r, c: 2 })];
    const cellD = sheet[XLSX.utils.encode_cell({ r, c: 3 })];
    const cellE = sheet[XLSX.utils.encode_cell({ r, c: 4 })];
    const cellF = sheet[XLSX.utils.encode_cell({ r, c: 5 })];
    const cellG = sheet[XLSX.utils.encode_cell({ r, c: 6 })];
    const cellH = sheet[XLSX.utils.encode_cell({ r, c: 7 })];
    const cellI = sheet[XLSX.utils.encode_cell({ r, c: 8 })];
    const cellJ = sheet[XLSX.utils.encode_cell({ r, c: 9 })];

    const aText = cellA?.v !== undefined ? String(cellA.v).trim() : "";
    if (aText.toUpperCase().startsWith("PHASE ")) {
      currentPhase = aText.replace(/\s+/g, " ");
      continue;
    }

    const name = cellE?.v !== undefined ? String(cellE.v).trim() : "";
    if (!name) continue;

    const topicVal =
      (cellC?.v !== undefined ? String(cellC.v).trim() : "") ||
      mergeMap.get(`${r}:2`) ||
      "";
    const subtopicVal =
      (cellD?.v !== undefined ? String(cellD.v).trim() : "") ||
      mergeMap.get(`${r}:3`) ||
      "";

    if (topicVal) currentTopic = topicVal;
    if (subtopicVal) currentSubtopic = subtopicVal;

    // Extract actual hyperlink target (never just displayed text "Link")
    let url: string | null = null;
    if (cellF?.l?.Target) {
      url = String(cellF.l.Target).trim();
    } else if (cellF?.v && String(cellF.v).trim().startsWith("http")) {
      url = String(cellF.v).trim();
    }

    const diffNum = Number(cellG?.v);
    const difficulty: DifficultyLevel | null =
      Number.isInteger(diffNum) && diffNum >= 1 && diffNum <= 5
        ? (diffNum as DifficultyLevel)
        : null;

    const srNo = Number(aText) || rawRecords.length + 1;
    const issues: string[] = [];
    if (!url) issues.push("Missing hyperlink target");
    else if (!isSafeExternalUrl(url)) issues.push("Invalid URL scheme");
    if (!currentTopic) issues.push("Missing topic");
    if (!difficulty) issues.push("Missing or invalid difficulty (1–5)");

    const lowerName = name.toLowerCase();
    nameCounts.set(lowerName, (nameCounts.get(lowerName) || 0) + 1);

    rawRecords.push({
      id: `row-${r + 1}-${srNo}`,
      sr_no: srNo,
      phase: currentPhase,
      topic: currentTopic,
      subtopic: currentSubtopic || "General",
      name,
      url,
      platform: detectPlatform(url),
      difficulty,
      source_status: cellH?.v ? String(cellH.v).trim() : null,
      source_notes: cellI?.v ? String(cellI.v).trim() : null,
      source_revisit: cellJ?.v ? String(cellJ.v).trim() : null,
      issues,
      isDuplicate: false,
      isValid: issues.length === 0,
      selected: true,
    });
  }

  let duplicateRecords = 0;
  for (const rec of rawRecords) {
    if ((nameCounts.get(rec.name.toLowerCase()) || 0) > 1) {
      rec.isDuplicate = true;
      rec.issues.push("Duplicate problem name");
      duplicateRecords++;
    }
  }

  const missingLinks = rawRecords.filter((r) => !r.url).length;
  const missingTopics = rawRecords.filter((r) => !r.topic).length;
  const missingDifficulty = rawRecords.filter((r) => !r.difficulty).length;
  const validCount = rawRecords.filter((r) => r.isValid && !r.isDuplicate).length;
  const invalidRecords = rawRecords.filter((r) => !r.isValid).length;

  return {
    fileName: file.name,
    sheetNames,
    mainSheetName,
    records: rawRecords,
    summary: {
      totalDetected: rawRecords.length,
      validCount,
      missingLinks,
      invalidRecords,
      duplicateRecords,
      missingTopics,
      missingDifficulty,
    },
  };
}
