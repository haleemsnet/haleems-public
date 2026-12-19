import type { Local, Service, Status } from "./site";
export type Place = {
  id: string;
  name: Local;
  state: string;
  city: string;
  area: string;
  latitude: number;
  longitude: number;
  status: Status;
  services: Service[];
  description: Local;
  radiusMetres?: number;
  updated:string; lga?:string;address?:Local; landmark?:Local;detail?:Local;launch?:string;
photos?:{src:string;thumb?:string;caption:Local;alt:Local}[];
};
// Publish only approved public area coordinates, never network equipment positions.
export const coverage: Place[] = [];
