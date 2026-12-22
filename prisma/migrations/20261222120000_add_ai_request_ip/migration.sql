-- AlterTable
ALTER TABLE "AiRequest" ADD COLUMN     "ip" TEXT;

-- CreateIndex
CREATE INDEX "AiRequest_ip_createdAt_idx" ON "AiRequest"("ip", "createdAt");
