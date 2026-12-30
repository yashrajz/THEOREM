import rawSeed from "@/data/dsa-seed.json";
import type { DSAProblem, DSASeedDataset, TopicSummaryRow } from "@/lib/types";
import { slugify } from "@/lib/utils";

const dataset = rawSeed as unknown as DSASeedDataset;

export function getAllProblems(): DSAProblem[] {
  return dataset.problems;
}

export function getPhases(problems = dataset.problems): {
  order: number;
  name: string;
  shortName: string;
  slug: string;
  count: number;
  topics: string[];
}[] {
  return dataset.phases.map((name, idx) => {
    const order = idx + 1;
    const phaseProblems = problems.filter((p) => p.phase_order === order);
    const topics: string[] = [];
    for (const p of phaseProblems) {
      if (p.topic && !topics.includes(p.topic)) {
        topics.push(p.topic);
      }
    }
    const shortName = name
      .replace(/^PHASE\s+\d+\s*[:\-]\s*/i, "")
      .trim();
    return {
      order,
      name,
      shortName,
      slug: `phase-${order}-${slugify(shortName)}`,
      count: phaseProblems.length,
      topics,
    };
  });
}

export function getTopicSummary(): TopicSummaryRow[] {
  return dataset.topic_summary;
}

export function getTopicsWithStats(problems = dataset.problems): {
  name: string;
  slug: string;
  phaseOrder: number;
  phaseName: string;
  count: number;
  missingLinks: number;
  d1: number;
  d2: number;
  d3: number;
  d4: number;
  d5: number;
  subtopics: string[];
}[] {
  const map = new Map<
    string,
    {
      name: string;
      slug: string;
      phaseOrder: number;
      phaseName: string;
      count: number;
      missingLinks: number;
      d1: number;
      d2: number;
      d3: number;
      d4: number;
      d5: number;
      subtopics: Set<string>;
    }
  >();

  for (const p of problems) {
    if (!map.has(p.topic)) {
      map.set(p.topic, {
        name: p.topic,
        slug: slugify(p.topic),
        phaseOrder: p.phase_order,
        phaseName: p.phase,
        count: 0,
        missingLinks: 0,
        d1: 0,
        d2: 0,
        d3: 0,
        d4: 0,
        d5: 0,
        subtopics: new Set(),
      });
    }
    const entry = map.get(p.topic)!;
    entry.count++;
    if (!p.url) entry.missingLinks++;
    if (p.difficulty === 1) entry.d1++;
    if (p.difficulty === 2) entry.d2++;
    if (p.difficulty === 3) entry.d3++;
    if (p.difficulty === 4) entry.d4++;
    if (p.difficulty === 5) entry.d5++;
    if (p.subtopic) entry.subtopics.add(p.subtopic);
  }

  return Array.from(map.values()).map((e) => ({
    ...e,
    subtopics: Array.from(e.subtopics),
  }));
}

export function getPlatforms(problems = dataset.problems): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of problems) {
    const plat = p.platform || "Unlinked";
    counts.set(plat, (counts.get(plat) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function getProblemBySlug(slug: string): DSAProblem | undefined {
  return dataset.problems.find((p) => p.slug === slug);
}

export function getDifficultyBreakdown(): {
  level: 1 | 2 | 3 | 4 | 5;
  label: string;
  count: number;
}[] {
  const labels: Record<number, string> = {
    1: "Very Easy",
    2: "Easy",
    3: "Medium",
    4: "Hard",
    5: "Very Hard",
  };
  return ([1, 2, 3, 4, 5] as const).map((level) => ({
    level,
    label: labels[level],
    count: dataset.problems.filter((p) => p.difficulty === level).length,
  }));
}

export function getDataAuditStats() {
  const problems = dataset.problems;
  const missingLinks = problems.filter((p) => !p.url);
  const nameCounts = new Map<string, number[]>();
  const urlCounts = new Map<string, number[]>();

  for (const p of problems) {
    const nk = p.name.toLowerCase().trim();
    nameCounts.set(nk, [...(nameCounts.get(nk) || []), p.sr_no]);
    if (p.url) {
      const uk = p.url.toLowerCase().trim();
      urlCounts.set(uk, [...(urlCounts.get(uk) || []), p.sr_no]);
    }
  }

  const duplicateNames = Array.from(nameCounts.entries())
    .filter(([, arr]) => arr.length > 1)
    .map(([name, srNos]) => ({ name, srNos }));

  const duplicateUrls = Array.from(urlCounts.entries())
    .filter(([, arr]) => arr.length > 1)
    .map(([url, srNos]) => ({ url, srNos }));

  return {
    totalProblems: problems.length,
    totalPhases: dataset.phases.length,
    totalMainSheetTopics: getTopicsWithStats().length,
    totalSummaryTopics: dataset.topic_summary.length,
    withLinks: problems.length - missingLinks.length,
    missingLinksCount: missingLinks.length,
    missingLinks,
    duplicateNames,
    duplicateUrls,
    taxonomyNotes: [
      {
        summaryName: "Binary Search Trees (23)",
        mainSheetName: "Binary Search Trees (16) + Tries (7)",
        note: "Topic Summary groups Tries under Binary Search Trees; THEOREM preserves both distinct topics from the main sheet.",
      },
      {
        summaryName: "Basic Math",
        mainSheetName: "Basic Maths",
        note: "Minor naming difference between worksheets; preserved for administrator review.",
      },
      {
        summaryName: "Linked List",
        mainSheetName: "Linkedlist",
        note: "Minor spacing difference between worksheets.",
      },
      {
        summaryName: "Heaps",
        mainSheetName: "Heaps / Priority Queues",
        note: "Main sheet uses the descriptive combined name.",
      },
      {
        summaryName: "Sliding Window",
        mainSheetName: "Two Pointers & Sliding Window",
        note: "Main sheet explicitly includes Two Pointers.",
      },
    ],
  };
}
