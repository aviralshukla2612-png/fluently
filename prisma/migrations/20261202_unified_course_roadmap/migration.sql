-- AlterTable
ALTER TABLE "user_preferences"
ADD COLUMN IF NOT EXISTS "coursePersona" TEXT NOT NULL DEFAULT 'job_seeker',
ADD COLUMN IF NOT EXISTS "courseGoal" TEXT NOT NULL DEFAULT 'fluency',
ADD COLUMN IF NOT EXISTS "courseFocus" TEXT NOT NULL DEFAULT 'both',
ADD COLUMN IF NOT EXISTS "courseStartLevel" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN IF NOT EXISTS "courseOnboardingDone" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE IF NOT EXISTS "course_progress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "levelNumber" INTEGER NOT NULL,
    "tier" TEXT NOT NULL DEFAULT 'easy',
    "unlocked" BOOLEAN NOT NULL DEFAULT false,
    "mastered" BOOLEAN NOT NULL DEFAULT false,
    "testedOut" BOOLEAN NOT NULL DEFAULT false,
    "bestScore" INTEGER NOT NULL DEFAULT 0,
    "stars" INTEGER NOT NULL DEFAULT 0,
    "attemptsCount" INTEGER NOT NULL DEFAULT 0,
    "xpEarned" INTEGER NOT NULL DEFAULT 0,
    "stepCompleted" INTEGER NOT NULL DEFAULT 1,
    "practiceModeUsed" TEXT,
    "seenQuestionIds" JSONB,
    "lastAttemptIds" JSONB,
    "masteredAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "course_progress_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "course_progress_userId_levelNumber_key" ON "course_progress"("userId", "levelNumber");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "course_progress_userId_unlocked_idx" ON "course_progress"("userId", "unlocked");

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'course_progress_userId_fkey'
    ) THEN
        ALTER TABLE "course_progress"
        ADD CONSTRAINT "course_progress_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
