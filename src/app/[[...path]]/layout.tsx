import "@fontsource-variable/geist";
import "maplibre-gl/dist/maplibre-gl.css";
import "../globals.css";
import "../cms.css";
import { Provider } from "@/components/Controls";
import { policies } from "@/config/site";
export const dynamicParams = false;
export function generateStaticParams() {
  return [[], ["ha"], ...policies.flatMap((x) => [[x], ["ha", x]])].map((path) => ({ path }));
}
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ path?: string[] }>;
}) {
  const ha = (await params).path?.[0] === "ha";
  return (
    <html lang={ha ? "ha" : "en"} suppressHydrationWarning>
      <body>
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
