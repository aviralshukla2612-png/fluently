import ProgressAccessGate from "@/components/progress/ProgressAccessGate";

export const metadata = {
  title: "Progress",
  description:
    "Sign in to view your English learning milestones, daily streak, practice metrics, and module completion rates.",
};

export default function ProgressPage() {
  return <ProgressAccessGate />;
}
