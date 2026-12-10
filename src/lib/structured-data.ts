import { caseStudies, EMAIL, GITHUB } from "@/lib/portfolio";
import { SITE_URL } from "@/lib/site";

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const PROFILE_PAGE_ID = `${SITE_URL}/#profile-page`;
export const STACK_PAGE_ID = `${SITE_URL}/stack#web-page`;

const PERSON_NAME = "Jhon Alessandro";
const JOB_TITLE = "Architect & Systems Engineer";
const HOME_DESCRIPTION =
  "Resilient backends, multi-tenant SaaS and emergency response infrastructure. Case studies from Sistemas SCAEM and Dataemergencia.";
const STACK_DESCRIPTION = "Core competencies across backend, frontend, data and infrastructure.";
const GITHUB_URL = `https://github.com/${GITHUB}`;

function personNode() {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: PERSON_NAME,
    jobTitle: JOB_TITLE,
    email: EMAIL,
    homeLocation: { "@type": "Place", name: "Venezuela" },
    sameAs: [GITHUB_URL],
  };
}

function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: `${PERSON_NAME} — ${JOB_TITLE}`,
    description: HOME_DESCRIPTION,
    inLanguage: "en",
    author: { "@id": PERSON_ID },
  };
}

function profilePageNode() {
  return {
    "@type": "ProfilePage",
    "@id": PROFILE_PAGE_ID,
    url: SITE_URL,
    name: `${PERSON_NAME} — ${JOB_TITLE}`,
    description: HOME_DESCRIPTION,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: { "@id": PERSON_ID },
  };
}

function caseStudyItemList() {
  return {
    "@type": "ItemList",
    name: "Selected systems and architecture case studies",
    itemListElement: caseStudies.map((study, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "CreativeWork",
        name: study.title,
        description: study.summary,
        about: {
          "@type": "Thing",
          name: study.domain ?? study.stack.join(", "),
        },
        keywords: study.stack.join(", "),
      },
    })),
  };
}

function stackPageNode() {
  return {
    "@type": "WebPage",
    "@id": STACK_PAGE_ID,
    url: `${SITE_URL}/stack`,
    name: `Stack — ${PERSON_NAME}`,
    description: STACK_DESCRIPTION,
    isPartOf: { "@id": WEBSITE_ID },
    author: { "@id": PERSON_ID },
    about: { "@id": PERSON_ID },
  };
}

/** Structured data for `/`: one Person + WebSite + ProfilePage + case-study ItemList. */
export function homeGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [personNode(), websiteNode(), profilePageNode(), caseStudyItemList()],
  };
}

/** Structured data for `/stack`, reusing the same Person and WebSite identities. */
export function stackGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [personNode(), websiteNode(), stackPageNode()],
  };
}

/**
 * Serialise a JSON-LD graph for a `<script>` tag. Escaping `<` prevents a value
 * such as `</script>` from closing the element early.
 */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replaceAll("<", "\\u003c")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}
