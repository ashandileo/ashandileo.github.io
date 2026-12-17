import type { ComponentType } from 'react';
import { ExpenseMockup } from './ExpenseMockup';
import { MapTrackMockup } from './MapTrackMockup';
import { ShopbotMockup } from './ShopbotMockup';
import { StoquMockup } from './StoquMockup';
import { TeazziDemo } from './TeazziDemo';
import { TeazziMockup } from './TeazziMockup';

export { PhoneFrame } from './PhoneFrame';

const registry: Record<string, ComponentType> = {
  teazzi: TeazziMockup,
  maptrack: MapTrackMockup,
  'shopbot-assistant': ShopbotMockup,
  'expense-tracker': ExpenseMockup,
  'stoqu-inamawangi': StoquMockup,
};

/** The decorative product mockup for a project, if one is drawn. */
export const mockupFor = (slug: string): ComponentType | undefined => registry[slug];

/** Projects whose slide shows a demo with its own controls; stories and detail pages keep the decorative mockup. */
const demos: Record<string, ComponentType> = { teazzi: TeazziDemo, maptrack: MapTrackMockup };

/** What a project's slide shows. */
export const slideMockupFor = (slug: string): ComponentType | undefined => demos[slug] ?? mockupFor(slug);

/** A card with a demo on it cannot be one big link. */
export const isInteractiveMockup = (slug: string) => slug in demos;
