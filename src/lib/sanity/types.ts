import type { PortableTextBlock } from "@portabletext/react";
import type { Service, Status } from "../../config/site";
export type Localized<T = string> = { en?: T; ha?: T };
type Rich = Localized<PortableTextBlock[]>;
export type Photo = {
  asset?: { _ref: string };
  alt?: Localized;
  caption?: Localized;
  credit?: string;
  crop?: { top: number; bottom: number; left: number; right: number };
  hotspot?: { x: number; y: number; width: number; height: number };
};
interface Entry {
  title: Localized;
  description: Localized;
}
type Base = {
  _id: string;
  title?: Localized;
  description?: Localized;
  summary?: Localized;
  image?: Photo;
  photos?: Photo[];
  slug?: string;
  category?: string;
  location?: Localized;
};
export interface Home {
  tag?: Localized;
  headline?: Localized;
  accent?: Localized;
  intro?: Localized;
  explore?: Localized;
  discover?: Localized;
  primaryUrl?: string;
  secondaryUrl?: string;
  solutions?: Localized;
  serviceNote?: Localized;
  mapTitle?: Localized;
  mapNote?: Localized;
  flowTitle?: Localized;
  flowNote?: Localized;
  flow?: Entry[];
  stepsTitle?: Localized;
  steps?: Entry[];
  aboutTitle?: Localized;
  aboutCopy?: Localized;
  why?: Localized;
  values?: Localized[];
  partner?: Localized;
  partnerText?: Localized;
  expand?: Localized;
  expandCopy?: Localized;
  fieldTitle?: Localized;
  questions?: Localized;
  hiddenSections?: string[];
  sectionOrder?: string[];
}
type Social = { label: string; url: string };
type Seo = Base & {
  socialTitle?: Localized;
  socialDescription?: Localized;
  canonical?: string;
  indexable?: boolean;
  share?: Photo;
  organization?: string;
  organizationDescription?: Localized;
};
export type ServiceDoc = Base & {
  category: Service;
  icon: Service;
  status: Status | "unconfirmed";
  ctaLabel?: Localized;
  ctaUrl?: string;
};
export type Notice = Base & {
  published: string;
  expires?: string;
  body?: Rich;
  homepage?: boolean;
};
export type Spot = Base & {
  area: string;
  city: string;
  state: string;
  lga: string;
  address?: Localized;
  landmark?: Localized;
  coordinates?: { lat: number; lng: number };
  verified: string;
  showOnMap: boolean;
  status: Status;
  services?: Service[];
  radiusMetres?: number;
  estimatedLaunch?: string;
  launched?: string;
};
export type Live = {
  services: ServiceDoc[];
  locations: Spot[];
  albums: (Base & { captured?: string })[];
  announcements: Notice[];
  banner?: string;
  contact?: Base & {
    email?: string;
    supportEmail?: string;
    businessEmail?: string;
    phone?: string;
    secondaryPhone?: string;
    whatsapp?: string;
    address?: Localized;
    office?: { lat: number; lng: number };
    businessHours?: Localized;
    supportHours?: Localized;
    social?: Social[];
  };
};
export type Snapshot = Partial<Live> & {
  home?: Home;
  general?: Base & {
    companyName?: string;
    tagline?: Localized;
    copyright?: Localized;
    lightLogo?: Photo;
    darkLogo?: Photo;
    favicon?: Photo;
    share?: Photo;
    website?: string;
    social?: Social[];
    defaultLanguage?: string;
  };
  app?: Base & {
    features?: Localized[];
    screenshots?: Photo[];
    iosStatus?: string;
    androidStatus?: string;
    iosUrl?: string;
    androidUrl?: string;
    webUrl?: string;
    visible?: boolean;
  };
  seo?: Seo;
  expansion?: (Base & {
    stage: "planned" | "surveyed" | "deploying" | "testing" | "operational";
    target?: string;
  })[];
  partners?: (Base & { name: string; website?: string })[];
  faqs?: { _id: string; question: Localized; answer: Rich }[];
  legal?: (Base & {
    body: Rich;
    updated: string;
    version?: string;
    effective?: string;
    seo?: Seo;
  })[];
};
