import { CivicIssue, IssueType } from '../types';

export interface IssueCluster {
  id: string; // Represented by the newest/main issue ID
  issues: CivicIssue[]; // All issues belonging to this cluster
  mainIssue: CivicIssue; // The newest issue, which serves as the representative
  latitude: number; // Lat of the main issue
  longitude: number; // Lng of the main issue
  issueType: IssueType;
}

/**
 * Calculates the distance between two geographical coordinates in meters.
 * Uses the Haversine formula.
 */
export function getDistanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Groups a collection of CivicIssue elements into IssueClusters based on:
 * 1. Matching category (issueType)
 * 2. Geographical proximity within 100 meters.
 */
export function clusterIssues(issues: CivicIssue[]): IssueCluster[] {
  const clusters: IssueCluster[] = [];

  // Sort issues by newest first so that the latest submission acts as the representative/head of the cluster
  const sortedIssues = [...issues].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  for (const issue of sortedIssues) {
    let foundCluster = false;
    for (const cluster of clusters) {
      if (cluster.issueType === issue.issueType) {
        // Check distance to any item in the cluster
        const isNear = cluster.issues.some((existing) => {
          const meters = getDistanceInMeters(
            existing.latitude,
            existing.longitude,
            issue.latitude,
            issue.longitude
          );
          return meters <= 100;
        });

        if (isNear) {
          cluster.issues.push(issue);
          foundCluster = true;
          break;
        }
      }
    }

    if (!foundCluster) {
      clusters.push({
        id: issue.id,
        issues: [issue],
        mainIssue: issue,
        latitude: issue.latitude,
        longitude: issue.longitude,
        issueType: issue.issueType,
      });
    }
  }

  return clusters;
}
