import { defineType, type FieldDefinition, type Rule } from "sanity";
import { LocationInput } from "../components/LocationInput";

type Options = Record<string, unknown>;
const field = (name: string, type: string, options: Options = {}) =>
  ({ name, type, ...options }) as FieldDefinition;
const required = (r: Rule) => r.required();
const short = (name: string, options: Options = {}) => field(name, "localizedString", options);
const long = (name: string, options: Options = {}) => field(name, "localizedText", options);
const text = (name: string, must = false) =>
  field(name, "string", must ? { validation: required } : {});
const flag = (name: string, initialValue = false) => field(name, "boolean", { initialValue });
const date = (name: string, must = false) =>
  field(name, "date", {
    validation: (r: Rule) => (must ? r.required().max(new Date().toISOString().slice(0, 10)) : r),
  });
const link = (name: string, host?: string) =>
  field(name, "url", {
    validation: (r: Rule) =>
      r
        .uri({ scheme: ["https"] })
        .custom(
          (v) =>
            !v ||
            !host ||
            String(v).startsWith("https://" + host + "/") ||
            "Use an official " + host + " link",
        ),
  });
const choice = (name: string, values: string[], initialValue?: string) =>
  field(name, "string", {
    options: {
      list: values.map((value) => ({
        value,
        title: value.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase()),
      })),
    },
    initialValue,
    validation: required,
  });
const array = (name: string, type: string, opts: Options = {}) =>
  field(name, "array", { of: [{ type }], ...opts });
const ref = (name: string, type: string) => field(name, "reference", { to: [{ type }] });
const slug = (source = "title.en") =>
  field("slug", "slug", { options: { source, maxLength: 80 }, validation: required });
const photo = (name = "image", opts: Options = {}) => field(name, "publicPhoto", opts);
const photos = array("photos", "publicPhoto");
const point = (name: string) =>
  field(name, "geopoint", {
    components: { input: LocationInput },
    description: "Use a public area only. Never enter equipment or private addresses.",
    validation: (r: Rule) =>
      r.custom((v, ctx) => {
        if (!v) return ctx.document?.showOnMap ? "Place a pin before showing this location" : true;
        const { lat, lng } = v as { lat: number; lng: number };
        return (
          (Number.isFinite(lat) &&
            Math.abs(lat) <= 90 &&
            Number.isFinite(lng) &&
            Math.abs(lng) <= 180) ||
          "Enter valid latitude and longitude"
        );
      }),
  });
const order = [
  field("order", "number", { initialValue: 100, validation: (r: Rule) => r.min(0).integer() }),
  flag("featured"),
  flag("visible"),
];
const status = ["available", "deploying", "soon", "planned", "unavailable"];
const location = ref("location", "coverageLocation");
const cta = [short("ctaLabel"), field("ctaUrl", "destination")];
const sections = ["solutions", "coverage", "network", "steps", "app", "about", "faq", "partner"];
const locales = (name: string, type: string, max: number) =>
  defineType({
    name,
    type: "object",
    fields: ["en", "ha"].map((key) =>
      field(key, type, {
        title: key === "en" ? "English" : "Hausa",
        description: key === "ha" ? "Optional. English is displayed if left blank." : undefined,
        validation: (r: Rule) => (key === "en" ? r.required().max(max) : r.max(max)),
      }),
    ),
    preview: { select: { title: "en", subtitle: "ha" } },
  });
const rich = defineType({
  name: "localizedRich",
  type: "object",
  fields: ["en", "ha"].map((k) =>
    field(k, "array", {
      title: k === "en" ? "English" : "Hausa (optional)",
      of: [
        {
          type: "block",
          styles: [
            { title: "Normal", value: "normal" },
            { title: "Heading", value: "h2" },
            { title: "Subheading", value: "h3" },
          ],
          marks: {
            decorators: [
              { title: "Bold", value: "strong" },
              { title: "Italic", value: "em" },
            ],
            annotations: [],
          },
        },
      ],
      validation: (r: Rule) => (k === "en" ? r.required().min(1) : r),
    }),
  ),
});
const object = (name: string, fields: FieldDefinition[]) =>
  defineType({ name, type: "object", fields });
const destination = defineType({
  name: "destination",
  type: "string",
  description: "An HTTPS page or #section on this website.",
  validation: (r) => r.regex(/^(#[a-z-]+|https:\/\/[^\s]+)$/),
});
const seo = [
  short("title"),
  long("description"),
  short("socialTitle"),
  long("socialDescription"),
  photo("share"),
  link("canonical"),
  flag("indexable"),
];
const categories = ["wifi", "home", "business", "pos", "campus", "community"];
const primary = short("title", { validation: required });
export const singles: Record<string, string> = {
  generalSettings: "General website settings",
  homepage: "Homepage",
  mobileShowcase: "Mobile applications",
  contactSettings: "Contact information",
  seoSettings: "SEO settings",
};
const lists: Record<string, string> = {
  connectivityService: "Connectivity solutions",
  coverageLocation: "Network coverage",
  networkExpansion: "Network expansion",
  infrastructureGallery: "Infrastructure gallery",
  announcement: "Announcements",
  partner: "Partnerships",
  faq: "Frequently asked questions",
  legalPage: "Legal pages",
};
export const titles = { ...singles, ...lists };
const homepageFields = [
  ...[
    "tag",
    "headline",
    "accent",
    "explore",
    "discover",
    "solutions",
    "flowTitle",
    "stepsTitle",
    "aboutTitle",
    "why",
    "partner",
    "expand",
    "fieldTitle",
    "questions",
    "mapTitle",
  ].map((x) => short(x, { title: x === "accent" ? "Highlighted end of headline" : undefined })),
  ...["intro", "serviceNote", "flowNote", "aboutCopy", "partnerText", "expandCopy", "mapNote"].map(
    (x) => long(x),
  ),
  field("primaryUrl", "destination"),
  field("secondaryUrl", "destination"),
  array("flow", "entry", {
    validation: (r: Rule) => r.length(5),
    description: "Five stages in the order shown by the diagram.",
  }),
  array("steps", "entry"),
  array("values", "localizedString"),
  ...["hiddenSections", "sectionOrder"].map((n) =>
    array(n, "string", {
      options: { list: sections },
      validation: (r: Rule) => r.unique(),
      description:
        n === "sectionOrder"
          ? "Drag sections into order. Omitted sections follow in their usual order."
          : "Selected sections are hidden after rebuilding.",
    }),
  ),
];
const documents: Record<string, FieldDefinition[]> = {
  generalSettings: [
    text("companyName", true),
    short("tagline"),
    long("summary"),
    long("description"),
    photo("lightLogo"),
    photo("darkLogo"),
    photo("favicon"),
    photo("share"),
    short("copyright"),
    choice("defaultLanguage", ["en", "ha"], "en"),
    link("website"),
    array("social", "socialLink"),
    ref("banner", "announcement"),
  ],
  homepage: homepageFields,
  connectivityService: [
    primary,
    slug(),
    long("summary", { validation: required }),
    long("description"),
    choice("category", categories),
    choice("icon", categories),
    photo(),
    choice("status", ["unconfirmed", "available", "soon", "planned", "unavailable"], "unconfirmed"),
    ...order,
    ...cta,
  ],
  coverageLocation: [
    primary,
    slug(),
    text("state", true),
    text("lga", true),
    text("city", true),
    text("area", true),
    short("address"),
    short("landmark"),
    point("coordinates"),
    choice("status", status),
    field("radiusMetres", "number", {
      description: "Approved public coverage radius only.",
      validation: (r: Rule) => r.min(0),
    }),
    field("services", "array", {
      of: [{ type: "reference", to: [{ type: "connectivityService" }] }],
      validation: (r: Rule) => r.unique(),
    }),
    long("summary", { validation: required }),
    long("description"),
    photos,
    date("estimatedLaunch"),
    date("launched"),
    date("verified", true),
    flag("showOnMap"),
    ...order.slice(0, 2),
  ],
  infrastructureGallery: [
    primary,
    long("description"),
    choice("category", [
      "survey",
      "solar",
      "installation",
      "wireless",
      "equipment",
      "deployment",
      "community",
      "completed",
    ]),
    location,
    date("captured"),
    photo("image", { validation: required }),
    photos,
    ...order,
  ],
  networkExpansion: [
    primary,
    location,
    long("description", { validation: required }),
    choice("stage", ["planned", "surveyed", "deploying", "testing", "operational"]),
    date("target"),
    photos,
    ...order,
  ],
  announcement: [
    primary,
    slug(),
    long("summary", { validation: required }),
    field("body", "localizedRich"),
    photo(),
    choice("category", [
      "expansion",
      "service",
      "serviceUpdate",
      "maintenance",
      "company",
      "general",
    ]),
    field("published", "datetime", { validation: required }),
    field("expires", "datetime", {
      validation: (r: Rule) => r.greaterThan(r.valueOfField("published")),
    }),
    location,
    flag("featured"),
    flag("homepage"),
  ],
  mobileShowcase: [
    primary,
    long("description"),
    array("features", "localizedString"),
    array("screenshots", "publicPhoto"),
    link("androidUrl", "play.google.com"),
    link("iosUrl", "apps.apple.com"),
    link("webUrl"),
    choice("androidStatus", ["soon", "published"], "soon"),
    choice("iosStatus", ["soon", "published"], "soon"),
    flag("visible", true),
  ],
  contactSettings: [
    ...["email", "supportEmail", "businessEmail"].map((n) => field(n, "email")),
    ...["phone", "secondaryPhone", "whatsapp"].map((n) =>
      field(n, "string", {
        description: "International number with country code",
        validation: (r: Rule) => r.regex(/^\+?[1-9]\d{6,14}$/),
      }),
    ),
    long("address"),
    point("office"),
    short("businessHours"),
    short("supportHours"),
    array("social", "socialLink"),
    short("title"),
    long("description"),
  ],
  partner: [
    text("name", true),
    photo("image", { validation: required }),
    long("description"),
    link("website"),
    text("category", true),
    flag("approved"),
    ...order,
  ],
  faq: [
    short("question", { validation: required }),
    field("answer", "localizedRich", { validation: required }),
    text("category"),
    ...order,
  ],
  legalPage: [
    primary,
    field("slug", "slug", {
      validation: (r: Rule) =>
        r
          .required()
          .custom(
            (v) =>
              ["privacy", "terms", "acceptable-use"].includes(
                (v as { current: string })?.current,
              ) || "Use privacy, terms or acceptable-use",
          ),
    }),
    field("body", "localizedRich", { validation: required }),
    date("effective"),
    date("updated", true),
    text("version"),
    flag("approved"),
    field("seo", "pageSeo"),
  ],
  seoSettings: [...seo, text("organization"), long("organizationDescription")],
};
export const schemaTypes = [
  locales("localizedString", "string", 140),
  locales("localizedText", "text", 3000),
  rich,
  destination,
  object("entry", [primary, long("description", { validation: required })]),
  object("socialLink", [
    text("label", true),
    field("url", "url", { validation: (r: Rule) => r.required().uri({ scheme: ["https"] }) }),
  ]),
  object("pageSeo", seo),
  defineType({
    name: "publicPhoto",
    type: "image",
    options: { hotspot: true },
    fields: [
      short("alt", {
        validation: required,
        description: "Describe the visible content for screen readers.",
      }),
      short("caption"),
      text("credit"),
    ],
  }),
  ...Object.entries(documents).map(([name, fields]) =>
    defineType({
      name,
      type: "document",
      title: titles[name],
      fields,
      preview: {
        select: {
          title: name === "partner" ? "name" : name === "faq" ? "question.en" : "title.en",
          subtitle: name === "networkExpansion" ? "stage" : "status",
          media: name === "generalSettings" ? "lightLogo" : "image",
          visible: name === "coverageLocation" ? "showOnMap" : "visible",
        },
        prepare({ title, subtitle, media, visible }) {
          return {
            title: title || titles[name],
            media,
            subtitle: [subtitle, visible === false ? "Hidden" : visible ? "Visible" : ""]
              .filter(Boolean)
              .join(" · "),
          };
        },
      },
      ...(fields.some((f) => f.name === "order")
        ? {
            orderings: [
              {
                title: "Display order",
                name: "order",
                by: [{ field: "order", direction: "asc" as const }],
              },
            ],
          }
        : {}),
    }),
  ),
];
