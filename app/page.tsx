import Navigation from "@/components/navigation";
import Hero from "@/components/hero";
import CaseStudyGrid from "@/components/case-study-grid";
import About from "@/components/about";
import Experience from "@/components/experience";
import Credentials from "@/components/credentials";
import OtherProjects from "@/components/other-projects";
import Thesis from "@/components/thesis";
import ContactCta from "@/components/contact-cta";
import Footer from "@/components/footer";
import { badges, caseStudies, certificates, experiences, otherProjects, skills } from "@/content/site";
import { personAndSiteSchema } from "@/lib/structured-data";

// The status card in About probes the server each time this page is rebuilt.
export const revalidate = 60;

export default function Home() {
  const jsonLd = personAndSiteSchema(Object.values(skills).flat());

  return (
    <main className="min-h-screen bg-background text-foreground">
      <script
        type="application/ld+json"
        // Server-rendered, no user input in the payload.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navigation />
      <Hero />
      <Experience experiences={experiences} />
      <CaseStudyGrid caseStudies={caseStudies} />
      <Thesis />
      <Credentials
        certificates={certificates}
        badges={badges}
        skills={skills}
      />
      <About />
      <OtherProjects projects={otherProjects} />
      <ContactCta />
      <Footer />
    </main>
  );
}
