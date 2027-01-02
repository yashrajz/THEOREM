import { getProblems } from "@/lib/dsa-db";
import { LandingSections } from "@/components/home/landing-sections";

export default async function HomePage() {
  const problems = await getProblems();
  return <LandingSections stats={{ totalProblems: problems.length }} />;
}
