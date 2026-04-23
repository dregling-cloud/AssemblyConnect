import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";

export function AnalyticsDashboard() {
  const [daysBack, setDaysBack] = useState(30);

  const contactAnalytics = trpc.analytics.contactSubmissions.useQuery({ daysBack });
  const leadMetrics = trpc.analytics.leadPerformance.useQuery({ daysBack });

  const timeRangeButtons = [
    { label: "7 days", value: 7 },
    { label: "30 days", value: 30 },
    { label: "90 days", value: 90 },
  ];

  return (
    <div className="space-y-6">
      {/* Time Range Selector */}
      <div className="flex gap-2">
        {timeRangeButtons.map((btn) => (
          <Button
            key={btn.value}
            variant={daysBack === btn.value ? "default" : "outline"}
            onClick={() => setDaysBack(btn.value)}
          >
            {btn.label}
          </Button>
        ))}
      </div>

      {/* Contact Submission Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Submissions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {contactAnalytics.data?.totalSubmissions || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Avg Response Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {contactAnalytics.data?.avgResponseTime || 0}h
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Response Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {contactAnalytics.data?.statusStats
                ? Math.round(
                    ((contactAnalytics.data.statusStats.find((s) => s.status === "responded")?.count || 0) /
                      contactAnalytics.data.totalSubmissions) *
                      100
                  )
                : 0}
              %
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Submission Status Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Submission Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {contactAnalytics.data?.statusStats?.map((stat) => (
              <div key={stat.status} className="flex justify-between items-center">
                <span className="capitalize text-gray-700">{stat.status}</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{
                        width: `${
                          ((stat.count || 0) / (contactAnalytics.data?.totalSubmissions || 1)) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                  <span className="font-semibold w-12 text-right">{stat.count}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* User Type Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Submissions by User Type</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {contactAnalytics.data?.userTypeStats?.map((stat) => (
              <div key={stat.userType} className="flex justify-between items-center">
                <span className="capitalize text-gray-700">{stat.userType}</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{
                        width: `${
                          ((stat.count || 0) / (contactAnalytics.data?.totalSubmissions || 1)) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                  <span className="font-semibold w-12 text-right">{stat.count}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Lead Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top Schools */}
        <Card>
          <CardHeader>
            <CardTitle>Top Schools by Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {leadMetrics.data?.schoolActivity?.map((school, idx) => (
                <div key={idx} className="flex justify-between items-center">
                  <span className="text-gray-700 truncate flex-1">{school.schoolName}</span>
                  <span className="font-semibold ml-2">{school.leadCount}</span>
                </div>
              ))}
              {!leadMetrics.data?.schoolActivity?.length && (
                <p className="text-gray-500 text-sm">No data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top Performers */}
        <Card>
          <CardHeader>
            <CardTitle>Top Performers by Conversion</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {leadMetrics.data?.performerConversionRates?.map((performer, idx) => (
                <div key={idx} className="flex justify-between items-center">
                  <span className="text-gray-700 flex-1">Performer {performer.performerId}</span>
                  <span className="font-semibold">{performer.conversionRate}%</span>
                </div>
              ))}
              {!leadMetrics.data?.performerConversionRates?.length && (
                <p className="text-gray-500 text-sm">No data available</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lead Status Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Lead Status Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {leadMetrics.data?.leadStatusDistribution?.map((stat) => (
              <div key={stat.status} className="flex justify-between items-center">
                <span className="capitalize text-gray-700">{stat.status}</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-600 h-2 rounded-full"
                      style={{
                        width: `${
                          ((stat.count || 0) /
                            (leadMetrics.data?.leadStatusDistribution?.reduce(
                              (sum, s) => sum + (s.count || 0),
                              0
                            ) || 1)) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                  <span className="font-semibold w-12 text-right">{stat.count}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {(contactAnalytics.isLoading || leadMetrics.isLoading) && (
        <div className="text-center py-8 text-gray-500">Loading analytics...</div>
      )}

      {/* Error State */}
      {(contactAnalytics.error || leadMetrics.error) && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <p className="text-red-700">Failed to load analytics data. Please try again.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
