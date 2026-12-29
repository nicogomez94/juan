CREATE TABLE "BiginContactSubmission" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "contactId" TEXT,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BiginContactSubmission_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "BiginContactSubmission_nextAttemptAt_idx" ON "BiginContactSubmission"("nextAttemptAt");
