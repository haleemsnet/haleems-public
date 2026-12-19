import type { StructureResolver } from "sanity/structure";
import HomeIcon from "@sanity/icons/Home";
import PinIcon from "@sanity/icons/Pin";
import ImagesIcon from "@sanity/icons/Images";
import MobileDeviceIcon from "@sanity/icons/MobileDevice";
import DocumentsIcon from "@sanity/icons/Documents";
import CogIcon from "@sanity/icons/Cog";
import { titles, singles } from "../schemas";
export const structure: StructureResolver = (S) => {
  const item = (type: string, icon = DocumentsIcon) =>
    S.listItem()
      .title(titles[type])
      .icon(icon)
      .child(
        singles[type]
          ? S.document().schemaType(type).documentId(type).title(titles[type])
          : S.documentTypeList(type).title(titles[type]),
      );
  return S.list()
    .title("Website overview")
    .items([
      item("homepage", HomeIcon),
      item("connectivityService"),
      item("coverageLocation", PinIcon),
      item("networkExpansion"),
      item("infrastructureGallery", ImagesIcon),
      S.divider(),
      item("announcement"),
      item("mobileShowcase", MobileDeviceIcon),
      item("partner"),
      item("faq"),
      item("contactSettings"),
      S.divider(),
      item("legalPage"),
      item("seoSettings", CogIcon),
      item("generalSettings", CogIcon),
    ]);
};
