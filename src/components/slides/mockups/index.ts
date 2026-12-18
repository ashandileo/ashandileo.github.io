import type { ComponentType } from 'react';
import { ExpenseMockup } from './ExpenseMockup';
import { ShopbotMockup } from './ShopbotMockup';
import { StoquMockup } from './StoquMockup';

export { PhoneFrame } from './PhoneFrame';
export { FlowPreview } from './FlowPreview';

const registry: Record<string, ComponentType> = {
  'shopbot-assistant': ShopbotMockup,
  'expense-tracker': ExpenseMockup,
  'stoqu-inamawangi': StoquMockup,
};

/** The decorative product mockup for a side project, if one is drawn. Work projects show their flow instead. */
export const mockupFor = (slug: string): ComponentType | undefined => registry[slug];
