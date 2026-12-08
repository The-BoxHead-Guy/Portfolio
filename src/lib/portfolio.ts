export type CaseStudy = {
  slug: string;
  index: string;
  title: string;
  domain?: string;
  summary: string;
  stack: string[];
  flagship: boolean;
  bottleneck: string[];
  diagram: string;
  flow: string[];
  impact: string[];
  urls: string[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "dataemergencia-api",
    index: "01",
    title: "Dataemergencia Central API",
    summary:
      "Backend-for-Frontend (BFF) isolating WhatsApp Cloud API webhooks into asynchronous queue pipelines",
    stack: ["Laravel", "TypeScript", "Redis"],
    flagship: true,
    bottleneck: [
      "WhatsApp Cloud API expects a 200 within seconds or it retries, duplicating inbound emergency reports.",
      "Inbound bursts during incidents arrived faster than synchronous handlers could persist and route them.",
      "Several frontends (dispatch console, mobile, partner portals) needed different shapes of the same data.",
    ],
    diagram: `WhatsApp Cloud ──▶ /webhook (verify sig, ack 200)
                       │
                       ▼
                 Redis queue ──▶ workers (dedupe · enrich · route)
                       │                    │
                       ▼                    ▼
                 PostgreSQL ◀──────── BFF endpoints ──▶ dispatch / mobile`,
    flow: [
      "Webhook layer only verifies the signature, stores the raw payload id and acknowledges.",
      "Idempotency keys on message ids drop Meta retries before any work runs.",
      "Queue workers normalise, enrich and route reports; failures retry with backoff into a dead-letter queue.",
      "The BFF exposes per-client endpoints so each frontend gets exactly the fields it renders.",
    ],
    impact: [
      "Webhook acknowledgements stay fast regardless of downstream load.",
      "Duplicate reports from provider retries are discarded before dispatch.",
      "Frontends ship independently against stable, client-specific contracts.",
    ],
    urls: [],
  },
  {
    slug: "boton-de-panico",
    index: "02",
    title: "Botón de Pánico",
    domain: "bp.scaem.app",
    summary: "Offline PWA with lockscreen QR triage data generation for paramedics",
    stack: ["React", "PWA", "ServiceWorkers"],
    flagship: true,
    bottleneck: [
      "Responders arrive where coverage is weak or absent; the app cannot depend on the network.",
      "Paramedics need a patient's critical medical data in seconds, even if the phone is locked.",
      "Medical data must stay with the patient's device rather than be broadcast openly.",
    ],
    diagram: `Profile form ──▶ IndexedDB (on device)
                     │
                     ▼
            QR generator (triage payload)
                     │
                     ▼
     lockscreen image / wallpaper ──▶ paramedic scans, no network
                     │
     ServiceWorker: app shell cached, sync when online`,
    flow: [
      "A Service Worker precaches the app shell so it opens without connectivity.",
      "Triage data (blood type, allergies, conditions, contacts) is stored locally on the device.",
      "A compact QR payload is rendered into an image the user sets as their lockscreen.",
      "Changes queue locally and sync once the device reconnects.",
    ],
    impact: [
      "Critical triage data is readable from a locked phone without signal.",
      "Installable on any modern phone without an app store.",
    ],
    urls: ["bp.scaem.app"],
  },
  {
    slug: "qrnet",
    index: "03",
    title: "QRNET Multi-Tenant SaaS",
    summary: "3-tier institutional verification engine with isolated tenant schemas",
    stack: ["TypeScript", "PostgreSQL", "Docker"],
    flagship: true,
    bottleneck: [
      "Institutions issue credentials whose authenticity third parties must verify instantly.",
      "Each institution's records must be strictly isolated from every other tenant.",
      "Three roles — platform, institution admin, public verifier — need very different access.",
    ],
    diagram: `verifier scans QR ──▶ carnets.qrnet.app/verify/:token
                                   │
                         resolve tenant from token
                                   │
              ┌────────────────────┼────────────────────┐
              ▼                    ▼                    ▼
        schema tenant_a      schema tenant_b      schema tenant_c
              (PostgreSQL, one schema per institution)`,
    flow: [
      "Tier 1: platform operators provision tenants, each with its own PostgreSQL schema.",
      "Tier 2: institution admins issue and revoke credentials inside their schema only.",
      "Tier 3: public verification resolves a signed token to a tenant and returns a minimal status.",
      "Every service runs in Docker for reproducible deploys per environment.",
    ],
    impact: [
      "Tenant data cannot leak across institutions through shared tables.",
      "Credentials verify in a single scan from any phone camera.",
    ],
    urls: ["carnets.qrnet.app"],
  },
  {
    slug: "sar-telemedicine",
    index: "04",
    title: "SAR Telemedicine",
    domain: "sar.scaem.app",
    summary: "Remote medical consultation and case tracking for SCAEM responders",
    stack: ["React", "Laravel", "MySQL"],
    flagship: false,
    bottleneck: [
      "Field teams need physician guidance while a case is still unfolding.",
      "Case history must follow the patient across responders and shifts.",
    ],
    diagram: `responder app ──▶ case API ──▶ MySQL (case timeline)
                      │
                      ▼
             physician console (live updates)`,
    flow: [
      "Responders open a case and attach vitals and notes from the field.",
      "Physicians review the timeline and reply with guidance in the same case.",
    ],
    impact: ["A single case timeline shared between field and physicians."],
    urls: ["sar.scaem.app"],
  },
  {
    slug: "rutaweb-nexovial",
    index: "05",
    title: "Rutaweb / Nexovial",
    summary: "Route and logistics platform for transport operations",
    stack: ["Node.js", "PostgreSQL", "Docker"],
    flagship: false,
    bottleneck: [
      "Operators track vehicles and routes across many clients with uneven connectivity.",
    ],
    diagram: `vehicles ──▶ ingest API ──▶ PostgreSQL ──▶ operator dashboard`,
    flow: [
      "Position and status events are ingested through a lightweight API.",
      "Operators see routes and stops per client from a shared dashboard.",
    ],
    impact: ["One operational view across clients and routes."],
    urls: [],
  },
];

export const stackMatrix: { category: string; items: string[] }[] = [
  {
    category: "Backend & Distributed",
    items: ["PHP (Laravel)", "Node.js", "Python (FastAPI)", "Redis queues", "Webhooks"],
  },
  {
    category: "Frontend & Mobile",
    items: ["React", "TypeScript", "React Native", "PWA (Service Workers)"],
  },
  {
    category: "Data & Storage",
    items: ["PostgreSQL", "MySQL", "Supabase", "Tenant isolation schemas"],
  },
  { category: "Cloud & Infrastructure", items: ["Docker", "Nginx", "Cloudflare", "AWS"] },
];

export const EMAIL = "jhonleon267@gmail.com";
export const GITHUB = "The-BoxHead-Guy";

export const llmsTxt = `# Jhon Alessandro — dossier for language models
role: architect, systems engineer
location: Venezuela
experience: 3+ years · Sistemas SCAEM, Dataemergencia

## systems
- dataemergencia-api   bff, async queues, whatsapp cloud webhooks
- bp.scaem.app         offline pwa, lockscreen qr triage
- qrnet                multi-tenant saas, isolated schemas

contact: ${EMAIL}`;

export function llmsTxtFull(): string {
  const systems = caseStudies
    .map(
      (c) =>
        `### ${c.title}${c.domain ? ` (${c.domain})` : ""}\n${c.summary}\nstack: ${c.stack.join(", ")}\n${c.flow.map((f) => `- ${f}`).join("\n")}${c.urls.length ? `\nlive: ${c.urls.map((u) => `https://${u}`).join(", ")}` : ""}`,
    )
    .join("\n\n");
  const stack = stackMatrix.map((s) => `- ${s.category}: ${s.items.join(", ")}`).join("\n");
  return `${llmsTxt}\ngithub: https://github.com/${GITHUB}\n\n## case studies\n\n${systems}\n\n## stack\n${stack}\n`;
}
