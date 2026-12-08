const networkRecords = {
  verifiedHatches: Array.from({ length: 187 }, (_, index) => ({ id: `hatch-${index + 1}`, verified: true })),
  reviewCases: Array.from({ length: 6 }, (_, index) => ({ id: `review-${index + 1}`, state: 'needs-review' as const })),
  cameras: Array.from({ length: 24 }, (_, index) => ({ id: `camera-${index + 1}`, active: true })),
  protectedSites: Array.from({ length: 8 }, (_, index) => ({ id: `protected-${index + 1}`, protected: true })),
};

export const networkKpis = {
  hatched: networkRecords.verifiedHatches.filter((record) => record.verified).length,
  review: networkRecords.reviewCases.filter((record) => record.state === 'needs-review').length,
  cameras: networkRecords.cameras.filter((record) => record.active).length,
  protected: networkRecords.protectedSites.filter((record) => record.protected).length,
};
