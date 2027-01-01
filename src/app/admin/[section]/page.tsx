import { notFound } from "next/navigation";
import { Crud, type Section } from "@/components/admin/crud";

const published = { name: "is_published", label: "Published", type: "checkbox" } as const;
const subject = { name: "subject_id", label: "Subject", type: "select", from: ["subjects", "title"], required: true } as const;
const difficulty = { name: "difficulty", label: "Difficulty (1 to 5)", type: "number", min: 1, max: 5 } as const;

const SECTIONS: Record<string, Section> = {
  problems: {
    title: "DSA problems", table: "problems", label: "title", order: "sr_no", slug: true,
    fields: [
      { name: "sr_no", label: "Serial number", type: "number", min: 1, required: true },
      { name: "title", label: "Title", required: true },
      { name: "phase_id", label: "Phase", type: "select", from: ["phases", "name"], required: true },
      { name: "category_id", label: "Topic", type: "select", from: ["categories", "name"], required: true },
      { name: "external_url", label: "Practice link", type: "url" },
      { name: "platform", label: "Platform" },
      difficulty,
      published,
    ],
  },
  topics: {
    title: "Core CS topics", table: "topics", label: "title", order: "title", slug: true,
    fields: [subject, { name: "title", label: "Title", required: true }, { name: "summary", label: "Summary", type: "textarea" }],
  },
  questions: {
    title: "Interview questions", table: "interview_questions", label: "question", order: "created_at",
    fields: [
      subject,
      { name: "question", label: "Question", required: true },
      { name: "short_answer", label: "Short answer", type: "textarea", required: true },
      { name: "detailed_explanation", label: "Explanation", type: "textarea" },
      difficulty,
      published,
    ],
  },
  resources: {
    title: "Study materials", table: "resources", label: "title", order: "created_at", fixed: { resource_type: "link" },
    fields: [
      subject,
      { name: "title", label: "Title", required: true },
      { name: "storage_path", label: "Link (PDF, video or article)", type: "url", required: true },
      { name: "description", label: "Description", type: "textarea" },
      published,
    ],
  },
  roadmaps: {
    title: "Roadmaps", table: "roadmaps", label: "title", order: "display_order", slug: true,
    fields: [
      { name: "title", label: "Title", required: true },
      { name: "subtitle", label: "Subtitle" },
      { name: "level", label: "Level" },
      { name: "duration", label: "Duration" },
      { name: "display_order", label: "Order", type: "number", min: 0, required: true },
      published,
    ],
  },
  steps: {
    title: "Roadmap stages", table: "roadmap_steps", label: "title", order: "step_order",
    fields: [
      { name: "roadmap_id", label: "Roadmap", type: "select", from: ["roadmaps", "title"], required: true },
      { name: "title", label: "Title", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "topics", label: "Topics (one per line)", type: "lines" },
      { name: "project_suggestion", label: "Project suggestion" },
      { name: "step_order", label: "Order", type: "number", min: 0, required: true },
    ],
  },
};

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!Object.hasOwn(SECTIONS, section)) notFound();
  return <Crud key={section} {...SECTIONS[section]} />;
}
