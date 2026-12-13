import { ThesisCampaign, ThesisLevel } from '@/types/models/thesis';

import { academicYearLabel } from './academic-year';

/** The `department`, `year` and `level` of the texts that name a campaign. */
export const campaignParams = (campaign: ThesisCampaign, levelName: (level: ThesisLevel) => string) => ({
  department: campaign.departmentName,
  year: academicYearLabel(campaign.studyYear),
  level: levelName(campaign.level),
});
