import type { ComponentType } from 'react';
import { ShopbotMockup } from './ShopbotMockup';
import { StoquMockup } from './StoquMockup';
import { HseMockup } from './HseMockup';

export { PhoneFrame } from './PhoneFrame';
export { FlowPreview } from './FlowPreview';

const registry: Record<string, ComponentType> = {
  'shopbot-assistant': ShopbotMockup,
  'stoqu-inamawangi': StoquMockup,
  'hospital-hse-monitoring': HseMockup,
};

/** The decorative product mockup for a side project, if one is drawn. Work projects show their flow instead. */
export const mockupFor = (slug: string): ComponentType | undefined => registry[slug];
