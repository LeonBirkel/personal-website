import { getSiteConfig } from "@/config/site-config";
import { publicationMaterials } from "@/lib/content-links";
import { absoluteUrl, wikidataUrl } from "@/lib/site";
import { mediaTypeOf } from "@/lib/uploads";
import { listPublications } from "@/services/publications";

export const revalidate = 300;

export async function GET() {
  const publications = await listPublications();
  return Response.json({
    author: getSiteConfig().person.name,
    source: absoluteUrl("/publications"),
    publications: publications.map((pub) => ({
      title: pub.title,
      authors: pub.authors,
      venue: pub.venue,
      year: pub.year,
      conferenceTitle: pub.conferenceTitle,
      publisher: pub.publisher,
      firstPage: pub.firstPage,
      lastPage: pub.lastPage,
      doi: pub.doi,
      wikidata: pub.wikidataId ? wikidataUrl(pub.wikidataId) : null,
      url: absoluteUrl(`/publications/${pub.slug}`),
      pdf: pub.pdfUrl ? absoluteUrl(pub.pdfUrl) : null,
      materials: publicationMaterials(pub).map(({ label, url }) => ({
        label,
        url: absoluteUrl(url),
        mediaType: mediaTypeOf(url) ?? null,
      })),
      bibtex: absoluteUrl(`/publications/${pub.slug}.bib`),
    })),
  });
}
