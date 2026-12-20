import type { ComponentType } from 'react';
import { AuditIllustration } from './AuditIllustration';
import { CollabIllustration } from './CollabIllustration';
import { MapIllustration } from './MapIllustration';
import { OfflineIllustration } from './OfflineIllustration';
import { FormBuilderIllustration } from './FormBuilderIllustration';
import { SsoIllustration } from './SsoIllustration';
import { BackofficeIllustration } from './BackofficeIllustration';
import { VouchersIllustration } from './VouchersIllustration';
import { MokaRefundIllustration } from './MokaRefundIllustration';
import { LiveOrdersIllustration } from './LiveOrdersIllustration';
import { SecurityIllustration } from './SecurityIllustration';
import { PdfExportIllustration } from './PdfExportIllustration';
import { ComponentLibraryIllustration } from './ComponentLibraryIllustration';
import { E2eTestsIllustration } from './E2eTestsIllustration';
import { CultureAppIllustration } from './CultureAppIllustration';
import { AnalyticsIllustration } from './AnalyticsIllustration';
import { TaskBoardIllustration } from './TaskBoardIllustration';
import { MentoringIllustration } from './MentoringIllustration';

const registry: Record<string, ComponentType> = {
  'form-builder': FormBuilderIllustration,
  offline: OfflineIllustration,
  map: MapIllustration,
  audit: AuditIllustration,
  collab: CollabIllustration,
  sso: SsoIllustration,
  backoffice: BackofficeIllustration,
  vouchers: VouchersIllustration,
  'moka-refund': MokaRefundIllustration,
  'live-orders': LiveOrdersIllustration,
  security: SecurityIllustration,
  'pdf-export': PdfExportIllustration,
  'component-library': ComponentLibraryIllustration,
  'e2e-tests': E2eTestsIllustration,
  'culture-app': CultureAppIllustration,
  'analytics': AnalyticsIllustration,
  'task-management': TaskBoardIllustration,
  mentoring: MentoringIllustration,
};

export const illustrationFor = (id: string): ComponentType | undefined =>
  Object.hasOwn(registry, id) ? registry[id] : undefined;
