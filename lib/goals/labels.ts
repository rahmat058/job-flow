export function goalMetricLabel(metric: string) {
  const labels: Record<string, string> = {
    APPLICATIONS_PER_WEEK: 'Applications / week',
    RECRUITER_CONTACTS_PER_WEEK: 'Recruiter contacts / week',
    NETWORKING_CONTACTS_PER_WEEK: 'Networking contacts / week',
    INTERVIEW_PREP_HOURS: 'Interview prep hours',
    CUSTOM: 'Custom',
  }
  return labels[metric] ?? metric
}
