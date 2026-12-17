import type { ComponentType } from 'react';
import { ExpenseMockup } from './ExpenseMockup';
import { MapTrackMockup } from './MapTrackMockup';
import { ShopbotMockup } from './ShopbotMockup';
import { StoquMockup } from './StoquMockup';
import { TeazziMockup } from './TeazziMockup';

export { PhoneFrame } from './PhoneFrame';

const registry: Record<string, ComponentType> = {
  teazzi: TeazziMockup,
  maptrack: MapTrackMockup,
  'shopbot-assistant': ShopbotMockup,
  'expense-tracker': ExpenseMockup,
  'stoqu-inamawangi': StoquMockup,
};

/** Mockups with their own controls; their card cannot be one big link. */
export const isInteractiveMockup = (slug: string) => slug === 'maptrack';

/** The decorative product mockup for a project, if one is drawn. */
export const mockupFor = (slug: string): ComponentType | undefined => registry[slug];
