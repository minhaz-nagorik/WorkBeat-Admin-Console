'use client';
import { Approvals } from '@/components/approvals';

// Staff maker-checker (staff-approvals): a super_admin decides on another super_admin's change.
export default function Page() {
  return <Approvals staff />;
}
