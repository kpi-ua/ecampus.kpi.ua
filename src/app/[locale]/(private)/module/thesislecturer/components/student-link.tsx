import { Link } from '@/i18n/routing';
import { ThesisWorkSummary } from '@/types/models/thesis';

import { thesisCardPath } from '../constants';

interface Props {
  campaignId: number;
  work: ThesisWorkSummary;
}

/** The student's name, opening the card of their work. */
export const StudentLink = ({ campaignId, work }: Props) => (
  <Link href={thesisCardPath(campaignId, work.studentId)} className="text-basic-blue underline">
    {work.fullName}
  </Link>
);
