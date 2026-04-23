import { getDb } from "./db";
import { contactSubmissions, leads, shows } from "../drizzle/schema";
import { sql, and, gte, lte } from "drizzle-orm";

export async function getContactSubmissionAnalytics(daysBack: number = 30) {
  const db = (await getDb())!;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - daysBack);

  // Get daily submission counts
  const dailySubmissions = await db
    .select({
      date: sql<string>`DATE(${contactSubmissions.createdAt})`,
      count: sql<number>`COUNT(*)`,
      status: contactSubmissions.status,
    })
    .from(contactSubmissions)
    .where(gte(contactSubmissions.createdAt, startDate))
    .groupBy(sql`DATE(${contactSubmissions.createdAt})`, contactSubmissions.status)
    .orderBy(sql`DATE(${contactSubmissions.createdAt})`);

  // Get submission stats by status
  const statusStats = await db
    .select({
      status: contactSubmissions.status,
      count: sql<number>`COUNT(*)`,
    })
    .from(contactSubmissions)
    .where(gte(contactSubmissions.createdAt, startDate))
    .groupBy(contactSubmissions.status);

  // Get submission stats by user type
  const userTypeStats = await db
    .select({
      userType: contactSubmissions.userType,
      count: sql<number>`COUNT(*)`,
    })
    .from(contactSubmissions)
    .where(gte(contactSubmissions.createdAt, startDate))
    .groupBy(contactSubmissions.userType);

  // Get responded submissions for response time calculation
  const respondedSubmissions = await db
    .select({
      id: contactSubmissions.id,
      createdAt: contactSubmissions.createdAt,
      updatedAt: contactSubmissions.updatedAt,
    })
    .from(contactSubmissions)
    .where(
      and(
        gte(contactSubmissions.createdAt, startDate),
        sql`${contactSubmissions.status} = 'responded'`
      )
    );

  // Calculate average response time
  const avgResponseTime =
    respondedSubmissions.length > 0
      ? respondedSubmissions.reduce((sum, item) => {
          return (
            sum +
            (item.updatedAt.getTime() - item.createdAt.getTime()) /
              (1000 * 60 * 60)
          ); // hours
        }, 0) / respondedSubmissions.length
      : 0;

  return {
    dailySubmissions,
    statusStats,
    userTypeStats,
    avgResponseTime: Math.round(avgResponseTime * 10) / 10,
    totalSubmissions: respondedSubmissions.length,
  };
}

export async function getLeadPerformanceMetrics(daysBack: number = 30) {
  const db = (await getDb())!;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - daysBack);

  // Get leads by category
  const leadsByCategory = await db
    .select({
      categoryId: shows.categoryId,
      leadCount: sql<number>`COUNT(${leads.id})`,
    })
    .from(leads)
    .innerJoin(shows, sql`${leads.showId} = ${shows.id}`)
    .where(gte(leads.createdAt, startDate))
    .groupBy(shows.categoryId)
    .orderBy(sql`COUNT(${leads.id}) DESC`);

  // Get school activity
  const schoolActivity = await db
    .select({
      schoolName: leads.schoolName,
      leadCount: sql<number>`COUNT(${leads.id})`,
    })
    .from(leads)
    .where(gte(leads.createdAt, startDate))
    .groupBy(leads.schoolName)
    .orderBy(sql`COUNT(${leads.id}) DESC`)
    .limit(10);

  // Get performer conversion metrics
  const performerMetrics = await db
    .select({
      performerId: shows.performerId,
      showCount: sql<number>`COUNT(DISTINCT ${shows.id})`,
      leadCount: sql<number>`COUNT(DISTINCT ${leads.id})`,
    })
    .from(shows)
    .leftJoin(leads, sql`${shows.id} = ${leads.showId}`)
    .where(gte(shows.createdAt, startDate))
    .groupBy(shows.performerId)
    .orderBy(sql`COUNT(DISTINCT ${leads.id}) DESC`)
    .limit(10);

  // Calculate conversion rates
  const performerConversionRates = performerMetrics.map((metric) => ({
    ...metric,
    conversionRate:
      metric.showCount > 0
        ? Math.round((metric.leadCount / metric.showCount) * 100)
        : 0,
  }));

  // Get lead status distribution
  const leadStatusDistribution = await db
    .select({
      status: leads.status,
      count: sql<number>`COUNT(*)`,
    })
    .from(leads)
    .where(gte(leads.createdAt, startDate))
    .groupBy(leads.status);

  // Get daily lead counts
  const dailyLeads = await db
    .select({
      date: sql<string>`DATE(${leads.createdAt})`,
      count: sql<number>`COUNT(*)`,
    })
    .from(leads)
    .where(gte(leads.createdAt, startDate))
    .groupBy(sql`DATE(${leads.createdAt})`)
    .orderBy(sql`DATE(${leads.createdAt})`);

  return {
    leadsByCategory,
    schoolActivity,
    performerConversionRates,
    leadStatusDistribution,
    dailyLeads,
  };
}
