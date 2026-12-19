import { createClient } from "@sanity/client";
import { config } from "./client";
import { refreshQuery } from "./queries";
import type { Live } from "./types";
const client = createClient(config);
let touched = 0,
  pending: Promise<Live> | undefined;
export function refresh() {
  if (!pending || Date.now() - touched > 300000) {
    touched = Date.now();
    pending = client
      .fetch<Live>(refreshQuery)
      .then((value) => {
        if (
          ![value.services, value.locations, value.albums, value.announcements].every(Array.isArray)
        )
          throw Error("Incomplete content");
        return value;
      })
      .catch((error) => {
        pending = undefined;
        throw error;
      });
  }
  return pending;
}
