import type { Project, Publication } from "@/generated/prisma/client";

/** A labelled URL: one entry of Project.links or Publication.materials. Client-safe. */
export type LabelledLink = { label: string; url: string };

/** Admin forms edit link lists as text, one "Label | URL" line per entry. */
export function formatLinkLines(links: LabelledLink[]): string {
  return links.map(({ label, url }) => `${label} | ${url}`).join("\n");
}

/** Inverse of formatLinkLines. Validation happens afterwards, in the Zod schema. */
export function parseLinkLines(text: string): LabelledLink[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split("|");
      return { label: label?.trim() ?? "", url: rest.join("|").trim() };
    });
}

export type ProjectLink = LabelledLink;
export type PublicationMaterial = LabelledLink;

/** Typed view of the Project.links JSON column. Client-safe (no Prisma runtime import). */
export function projectLinks(project: Pick<Project, "links">): ProjectLink[] {
  return (project.links ?? []) as ProjectLink[];
}

/** Typed view of the Publication.materials JSON column. Client-safe as well. */
export function publicationMaterials(pub: Pick<Publication, "materials">): PublicationMaterial[] {
  return (pub.materials ?? []) as PublicationMaterial[];
}

/** First guess at a label for an uploaded file: "fig_dv-bill.pdf" becomes "Fig dv bill". */
export function labelFromFileName(fileName: string): string {
  const words = fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[_\s-]+/g, " ")
    .trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : "Material";
}
