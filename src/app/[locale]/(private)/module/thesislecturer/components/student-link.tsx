import { Link } from '@/i18n/routing';
import { ThesisWorkSummary } from '@/types/models/thesis';

import { getThesisCardPath } from '../utils/get-thesis-card-path';

interface Props {
  campaignId: number;
  work: ThesisWorkSummary;
}

/** The student's name, opening the card of their work. */
export const StudentLink = ({ campaignId, work }: Props) => (
  <Link href={getThesisCardPath(campaignId, work.studentId)} className="text-basic-blue underline">
    {work.fullName}
  </Link>
);
