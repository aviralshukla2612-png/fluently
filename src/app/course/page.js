import CourseWorkspace from "@/components/course/CourseWorkspace";

export const metadata = {
  title: "My Course",
  description:
    "Your personalized 55-level English mastery roadmap from Easy to Difficult: tailored real-life examples, voice & writing practice, and non-repeating 5/5 tests.",
};

export default function CoursePage() {
  return (
    <section className="space-y-6">
      <CourseWorkspace />
    </section>
  );
}
