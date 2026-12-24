import { redirect } from "next/navigation";
import CaseStudyPage from "@/components/case-study-page";
import { caseStudies } from "@/content/site";
import { caseStudySchema } from "@/lib/structured-data";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }> };

const findCaseStudy = async ({ params }: Props) => {
  const { slug } = await params;
  return caseStudies.find((cs) => cs.slug === slug);
};

export function generateStaticParams() {
  return caseStudies.map(({ slug }) => ({ slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const cs = await findCaseStudy(props);
  if (!cs) return {};

  const url = `/work/${cs.slug}`;
  // Fall back to the site-wide OG card when a case study has no architecture
  // image — most don't, and an imageless card is a wasted share.
  const images = cs.architecture ? [cs.architecture] : undefined;

  return {
    // layout.tsx's title.template appends the brand suffix.
    title: cs.title,
    description: cs.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: cs.title,
      description: cs.summary,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: cs.title,
      description: cs.summary,
      ...(images ? { images } : {}),
    },
  };
}

export default async function WorkSlugPage(props: Props) {
  const cs = await findCaseStudy(props);
  // Unknown project: home, same as any other dead URL.
  if (!cs) redirect("/");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(caseStudySchema(cs)) }}
      />
      <CaseStudyPage {...cs} />
    </>
  );
}
