import { pgTable, uuid, varchar, timestamp, text } from "drizzle-orm/pg-core";
import { users } from "./users";
import { jobs } from "./jobs";

export const applications = pgTable("applications", {
  id: uuid("id").defaultRandom().primaryKey(),
  jobId: uuid("job_id").notNull().references(() => jobs.id),
  applicantId: uuid("applicant_id").notNull().references(() => users.id),
  status: varchar("status", { length: 20 }).notNull().default("applied"), // 'applied' | 'reviewed' | 'accepted' | 'rejected'
  coverLetter: text("cover_letter"),
  cvUrl: varchar("cv_url", { length: 500 }), // Nanti bisa diganti S3
  appliedAt: timestamp("applied_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});