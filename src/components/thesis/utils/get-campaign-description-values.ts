import { ThesisCampaign, ThesisLevel } from '@/types/models/thesis';

import { formatAcademicYear } from './academic-year';

/** The `department`, `year` and `level` of the translations that name a campaign. */
export const getCampaignDescriptionValues = (
  campaign: ThesisCampaign,
  getLevelName: (level: ThesisLevel) => string,
) => ({
  department: campaign.departmentName,
  year: formatAcademicYear(campaign.studyYear),
  level: getLevelName(campaign.level),
});
