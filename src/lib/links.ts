import { Link } from "@prisma/client";
import { prisma } from "./prisma";
import { codeParamSchema, createLinkSchema } from "./validators";

export type LinkDTO = {
  id: string;
  code: string;
  targetUrl: string;
  totalClicks: number;
  lastClickedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

function toDTO(link: Link): LinkDTO {
  return {
    ...link,
    lastClickedAt: link.lastClickedAt?.toISOString() ?? null,
    createdAt: link.createdAt.toISOString(),
    updatedAt: link.updatedAt.toISOString(),
  };
}

export class DuplicateCodeError extends Error {
  constructor(code: string) {
    super(`Code ${code} already exists.`);
    this.name = "DuplicateCodeError";
  }
}

export function generateCode(length = 7) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i += 1) {
    result += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return result;
}

export async function listLinks(): Promise<LinkDTO[]> {
  const links = await prisma.link.findMany({
    orderBy: { createdAt: "desc" },
  });
  return links.map(toDTO);
}

export async function createLink(payload: {
  url: string;
  code?: string;
}): Promise<LinkDTO> {
  const parsed = createLinkSchema.parse(payload);
  let code = parsed.code ?? generateCode();

  if (parsed.code) {
    const existing = await prisma.link.findUnique({
      where: { code: parsed.code },
    });
    if (existing) {
      throw new DuplicateCodeError(parsed.code);
    }
  } else {
    let candidate = code;
    let existing: Link | null;
    do {
      existing = await prisma.link.findUnique({ where: { code: candidate } });
      if (existing) {
        candidate = generateCode();
      }
    } while (existing);
    code = candidate;
  }

  const created = await prisma.link.create({
    data: {
      code,
      targetUrl: parsed.url,
    },
  });
  return toDTO(created);
}

export async function deleteLink(code: string) {
  const parsed = codeParamSchema.parse({ code });
  await prisma.link.delete({ where: { code: parsed.code } });
}

export async function getLink(code: string): Promise<LinkDTO | null> {
  const parsed = codeParamSchema.safeParse({ code });
  if (!parsed.success) {
    return null;
  }
  const link = await prisma.link.findUnique({
    where: { code: parsed.data.code },
  });
  return link ? toDTO(link) : null;
}

export async function incrementAndFetchLink(code: string): Promise<LinkDTO | null> {
  const parsed = codeParamSchema.safeParse({ code });
  if (!parsed.success) {
    return null;
  }
  try {
    const updated = await prisma.link.update({
      where: { code: parsed.data.code },
      data: {
        totalClicks: { increment: 1 },
        lastClickedAt: new Date(),
      },
    });
    return toDTO(updated);
  } catch {
    return null;
  }
}

