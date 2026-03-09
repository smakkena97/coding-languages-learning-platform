import { z } from 'zod';

const branchRegex = /^[a-zA-Z0-9._/-]+$/;

export const commitRequestSchema = z.object({
  message: z.string().min(3).max(200),
  branch: z.string().regex(branchRegex).optional(),
  changedFiles: z.array(
    z.object({
      path: z.string().min(1).max(255),
      content: z.string().max(1_000_000)
    })
  ).min(1).max(100)
});

export const validateCommitRequest = (input: unknown) => commitRequestSchema.parse(input);
