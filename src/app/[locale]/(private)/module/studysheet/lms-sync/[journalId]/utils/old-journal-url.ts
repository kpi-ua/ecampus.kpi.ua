/** The journal lives in the old Campus; the sync page only sends the teacher back to it. */
export const oldJournalUrl = (monitoringId: number) =>
  `${process.env.OLD_CAMPUS_URL}/tutor/index.php?mode=studysheet&action=view&id=${monitoringId}`;
