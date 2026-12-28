import { notFound } from 'next/navigation';
import { cache } from 'react';

import { getThesisCampaigns, getThesisDepartments } from '@/actions/thesis.actions';

/** The campaign of the route and what the user may do in it; shared by the layout and the page of one request. */
export const getCampaignAccess = cache(async (id: string) => {
  const [campaigns, departments] = await Promise.all([getThesisCampaigns(), getThesisDepartments()]);
  const campaign = campaigns.find((item) => String(item.id) === id);
  if (!campaign) {
    notFound();
  }

  const isCoordinator = departments.some(
    (department) => department.id === campaign.departmentId && department.canManage,
  );
  return { campaign, isCoordinator, canManage: campaign.state === 'Active' && isCoordinator };
});
