export const INTL_NAMESPACE = 'private.deans-office';

export const GROUP_COLUMNS = [
  ['department', 'department'],
  ['course', 'course'],
  ['groupName', 'group'],
  ['studentCount', 'studentCount'],
] as const;

export const REPORT_COLUMNS = [
  ['course', 'course'],
  ['educationLevel', 'educationLevel'],
  ['groupCount', 'groupCount'],
  ['studentCount', 'studentCount'],
  ['attestedCount', 'attested'],
  ['notAttestedCount', 'notAttested'],
  ['threeOrMoreFailuresCount', 'threeOrMoreFailures'],
  ['oneOrTwoFailuresCount', 'oneOrTwoFailures'],
] as const;
