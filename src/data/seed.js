export function createSeedState() {
  const now = Date.now()

  return {
    version: 1,
    profile: {
      name: 'Dimple Kanwar',
      college: 'Pacific University',
      program: 'BCA · 2nd Year',
      location: 'Udaipur, Rajasthan',
      joinedAt: new Date(now).toISOString(),
    },
    drafts: {},
    submissions: [],
  }
}