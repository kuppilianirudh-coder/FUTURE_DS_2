/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { Customer } from '../types';
import { generateCohorts } from '../data/syntheticData';
import { Calendar, Layers, ShieldCheck, HeartPulse, Sparkles, TrendingDown } from 'lucide-react';

interface CohortTabProps {
  filteredCustomers: Customer[];
}

export default function CohortTab({ filteredCustomers }: CohortTabProps) {
  // Generate cohort metrics based on filtered subset
  const cohorts = useMemo(() => {
    return generateCohorts(filteredCustomers);
  }, [filteredCustomers]);

  // Aggregate survival curve averages across cohorts
  const survivalData = useMemo(() => {
    if (cohorts.length === 0) return [];
    
    const maxMonths = 12;
    const sums: number[] = Array(maxMonths + 1).fill(0);
    const counts: number[] = Array(maxMonths + 1).fill(0);
    
    cohorts.forEach(cohort => {
      cohort.retention.forEach((rate, monthIdx) => {
        sums[monthIdx] += rate;
        counts[monthIdx] += 1;
      });
    });
    
    return sums.map((sum, monthIdx) => {
      const count = counts[monthIdx];
      return {
        month: `M${monthIdx}`,
        'Avg Retention Rate (%)': count > 0 ? parseFloat((sum / count).toFixed(1)) : 0,
        'Projected Survival Rate (%)': count > 0 ? parseFloat((sum / count).toFixed(1)) : 0,
      };
    }).filter((_, idx) => counts[idx] > 0);
  }, [cohorts]);

  // Cohort Heatmap Cell background scaling
  const getCellColor = (val: number | undefined) => {
    if (val === undefined) return 'transparent';
    if (val === 100) return 'rgba(16, 185, 129, 0.7)'; // emerald
    if (val >= 90) return 'rgba(16, 185, 129, 0.55)';
    if (val >= 80) return 'rgba(16, 185, 129, 0.4)';
    if (val >= 70) return 'rgba(234, 179, 8, 0.35)'; // yellow
    if (val >= 60) return 'rgba(234, 179, 8, 0.25)';
    if (val >= 50) return 'rgba(249, 115, 22, 0.2)'; // orange
    if (val >= 40) return 'rgba(239, 68, 68, 0.15)'; // red
    return 'rgba(239, 68, 68, 0.3)'; // deep red
  };

  const getTextColor = (val: number | undefined) => {
    if (val === undefined) return 'text-slate-400';
    if (val >= 85) return 'text-slate-900 font-extrabold';
    return 'text-slate-800 font-semibold';
  };

  return (
    <div className="space-y-6" id="cohort_tab_root">
      
      {/* Intro explainers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="cohorts_header_widgets">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2 shadow-slate-100">
          <div className="flex items-center gap-2 text-indigo-600">
            <Layers className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-wider font-mono">Cohort Purpose</span>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Cohorts isolate groups of users based on their sign-up month. This prevents standard metric bias by revealing if active users joining today are staying longer than ones who joined 6 months ago.
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2 shadow-slate-100">
          <div className="flex items-center gap-2 text-emerald-600">
            <HeartPulse className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-wider font-mono">Survival Rate</span>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            The steady decay rate across months represents your raw user-life expectation. Identifying inflection points (e.g., month 3 drop-offs) highlights critical onboarding timeline friction.
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2 shadow-slate-100">
          <div className="flex items-center gap-2 text-blue-600">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-wider font-mono">Stability Threshold</span>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Healthy cohorts flatten out over time. If retention stops dropping after Month 6, it signals long-term Product-Market Fit (PMF) amongst the surviving customer core.
          </p>
        </div>
      </div>

      {cohorts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm" id="cohorts_empty">
          <p className="text-slate-500 text-sm">Please clear/adjust filters to calculate Cohorts.</p>
        </div>
      ) : (
        <>
          {/* Heatmap Section */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm shadow-slate-100" id="cohort_heatmap_section">
            <div className="flex justify-between items-center mb-4">
              <div className="space-y-0.5">
                <h4 className="text-sm font-semibold text-slate-800">Customer Retention Cohort Grid (Heatmap)</h4>
                <p className="text-xs text-slate-505">Subscription longevity trends tracked monthly by sign-up cohort groups</p>
              </div>
              <span className="text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200 rounded px-2.5 py-1 font-mono">RETENTION_HEATMAP</span>
            </div>

            {/* Scrollable table container */}
            <div className="overflow-x-auto rounded-lg border border-slate-200" id="matrix_table_container">
              <table className="w-full text-left border-collapse table-fixed min-w-[850px]">
                <thead>
                  <tr className="bg-slate-50 text-[11px] text-slate-500 uppercase font-mono border-b border-slate-200">
                    <th className="p-3 w-28 font-bold">Cohort</th>
                    <th className="p-3 w-24 text-center font-bold border-r border-slate-200">Customers</th>
                    {Array.from({ length: 13 }).map((_, i) => (
                      <th key={i} className="p-2 text-center text-[10px] font-bold w-[48px]">M{i}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-705">
                  {cohorts.map((cohort, index) => (
                    <tr key={index} className="hover:bg-slate-50/50 font-mono">
                      {/* Cohort Name */}
                      <td className="p-3 text-slate-800 font-bold font-sans flex items-center gap-1.5 bg-slate-50 border-r border-slate-200">
                        <Calendar className="h-3.5 w-3.5 text-blue-500" />
                        {cohort.cohortName}
                      </td>
                      {/* Cohort Starting Size */}
                      <td className="p-3 text-center text-slate-700 font-extrabold border-r border-slate-200 bg-slate-50">
                        {cohort.size}
                      </td>
                      {/* Cohort monthly columns */}
                      {Array.from({ length: 13 }).map((_, monthIdx) => {
                        const val = cohort.retention[monthIdx];
                        const cellColor = getCellColor(val);
                        const textColor = getTextColor(val);
                        
                        return (
                          <td 
                            key={monthIdx} 
                            style={{ backgroundColor: val !== undefined ? cellColor : 'transparent' }}
                            className={`p-2 text-center text-[11px] select-all border border-slate-100 ${textColor} transition-all duration-150`}
                          >
                            {val !== undefined ? `${val.toFixed(0)}%` : '-'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Legend guide info */}
            <div className="flex flex-wrap items-center gap-4 mt-3 text-[10px] text-slate-500 justify-end font-medium" id="heatmap_legend_guide">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#10b981]/70" />
                <span>Excellent (90%+)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#10b981]/40" />
                <span>Healthy (80%+)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#eab308]/35" />
                <span>Transition (70%+)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#f97316]/20" />
                <span>Moderate (50%+)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#ef4444]/35" />
                <span>Critical Churn (&lt;50%)</span>
              </div>
            </div>
          </div>

          {/* Survival Curves Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5" id="survival_curves_grid">
            
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm min-h-[350px] flex flex-col justify-between shadow-slate-100" id="survival_decay_card">
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-slate-800">Customer Survival Decay Rate</h4>
                <p className="text-xs text-slate-505 font-medium">The average retention trajectory calculated across all active system cohorts</p>
              </div>
              <div className="h-[230px]" id="survival_line_chart_container">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={survivalData} margin={{ top: 10, right: 15, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSurvival" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} domain={[0, 100]} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a' }} />
                    <Area type="monotone" name="Avg Retention Rate (%)" dataKey="Avg Retention Rate (%)" stroke="#2563eb" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSurvival)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[10px] text-slate-500 font-semibold text-center mt-2 font-medium">📌 Key finding: Average retention decays down to {survivalData[survivalData.length - 1]?.['Avg Retention Rate (%)'] || 0}% by Month {survivalData.length - 1}.</p>
            </div>

            {/* Retention Risk Assessment / Cohort Quality Explainer */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 shadow-slate-100" id="cohort_analysis_text_card">
              <div className="space-y-0.5">
                <h4 className="text-sm font-semibold text-slate-800">Structural Cohort Insights</h4>
                <p className="text-xs text-slate-505 font-medium">Technical insights based on customer subscription survival mechanics</p>
              </div>

              <div className="space-y-3 mt-4 text-xs" id="cohort_quality_reporters">
                <div className="p-3.5 bg-red-50/50 border border-red-100 rounded-lg flex items-start gap-2.5">
                  <TrendingDown className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <p className="font-bold text-slate-800">The Month 1 Critical Filter</p>
                    <p className="text-slate-500 leading-relaxed font-semibold">
                      Across most cohorts, the largest immediate contraction occurred in the first month (M1). Onboarding frictional barriers remain a primary driver of immediate involuntary churning.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-emerald-50/50 border border-emerald-100 rounded-lg flex items-start gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <p className="font-bold text-slate-800">Month 4 Flattening Curve</p>
                    <p className="text-slate-500 leading-relaxed font-semibold">
                      Once a cohort surpasses Month 4, the survival curve begins to stabilize significantly. This denotes that users who find long-term value within their initial quarter of activity reach high subscription retention lifetimes.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-amber-50/40 border border-amber-100 rounded-lg flex items-start gap-2.5">
                  <Layers className="h-4 w-4 text-amber-700 mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <p className="font-bold text-slate-800">New Cohorts vs Historic Cohorts Quality</p>
                    <p className="text-slate-500 leading-relaxed font-semibold">
                      Recent cohorts show slightly improved Month 2 retention parameters (+4%) compared to older cohorts, suggesting recent onboarding optimizations are successfully proving value.
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </>
      )}
    </div>
  );
}
