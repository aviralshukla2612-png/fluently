import CourseLevelPlayerPage from "@/components/course/CourseLevelPlayerPage";

export async function generateMetadata({ params }) {
  const { levelNumber } = await params;
  return {
    title: `Level ${levelNumber} · My Course`,
    description:
      "Master the grammar rule, practice with personalized real-life examples and voice recording, and score 5/5 to unlock the next level.",
  };
}

export default async function CourseLevelRoute({ params }) {
  const { levelNumber } = await params;
  return <CourseLevelPlayerPage levelNumber={Number(levelNumber) || 1} />;
}
