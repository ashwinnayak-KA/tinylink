import { z } from "zod";

const CODE_REGEX = /^[A-Za-z0-9]{6,8}$/;

export const createLinkSchema = z.object({
  url: z
    .string()
    .url("Please enter a valid URL.")
    .refine(
      (value) => {
        try {
          const parsed = new URL(value);
          return ["http:", "https:"].includes(parsed.protocol);
        } catch {
          return false;
        }
      },
      { message: "Only http and https URLs are supported." },
    ),
  code: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined))
    .refine(
      (value) => (value ? CODE_REGEX.test(value) : true),
      "Custom codes must be 6-8 letters or numbers.",
    ),
});

export const codeParamSchema = z.object({
  code: z
    .string()
    .trim()
    .min(6, "Codes are at least 6 characters.")
    .max(8, "Codes are at most 8 characters.")
    .regex(CODE_REGEX, "Codes may contain only letters or numbers."),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;

