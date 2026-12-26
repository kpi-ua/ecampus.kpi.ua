import { ThesisWorkSummary } from '@/types/models/thesis';

/** The works that match, without the students who are no longer among the department's thesis students. */
export const countWorksInPlan = (works: ThesisWorkSummary[], matches: (work: ThesisWorkSummary) => boolean) =>
  works.filter((work) => work.inStudyPlan && matches(work)).length;

export const countWithoutSupervisor = (works: ThesisWorkSummary[]) =>
  countWorksInPlan(works, (work) => work.assignmentState !== 'Assigned');

export const countWithoutTopic = (works: ThesisWorkSummary[]) =>
  countWorksInPlan(works, (work) => work.topic.state === 'None');
