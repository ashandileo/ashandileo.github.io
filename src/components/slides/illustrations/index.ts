import type { ComponentType } from 'react';
import { AuditIllustration } from './AuditIllustration';
import { CollabIllustration } from './CollabIllustration';
import { MapIllustration } from './MapIllustration';
import { OfflineIllustration } from './OfflineIllustration';
import { FormBuilderIllustration } from './FormBuilderIllustration';
import { SsoIllustration } from './SsoIllustration';

const registry: Record<string, ComponentType> = {
  'form-builder': FormBuilderIllustration,
  offline: OfflineIllustration,
  map: MapIllustration,
  audit: AuditIllustration,
  collab: CollabIllustration,
  sso: SsoIllustration,
};

export const illustrationFor = (id: string): ComponentType | undefined =>
  Object.hasOwn(registry, id) ? registry[id] : undefined;
