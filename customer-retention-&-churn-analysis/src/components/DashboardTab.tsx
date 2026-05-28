/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area 
} from 'recharts';
import { Customer } from '../types';
import { 
  TrendingUp, Users, DollarSign, Clock, HelpCircle, AlertTriangle, ArrowUpRight, ArrowDownRight, RefreshCcw
} from 'lucide-react';

interface DashboardTabProps {
  customers: Customer[];
  filteredCustomers: Customer[];
  onResetFilters: () => void;
}

export default function DashboardTab({ customers, filteredCustomers, onResetFilters }: DashboardTabProps) {
  // 1. Calculations for KPI cards
  const kpis = useMemo(() => {
    const total = filteredCustomers.length;
    if (total === 0) return { churnRate: 0, activeCount: 0, churnedCount: 0, revenueLoss: 0, activeMrr: 0, avgTenure: 0, ticketAvg: 0 };
    
    const churned = filteredCustomers.filter(c => c.churnStatus);
    const active = filteredCustomers.filter(c => !c.churnStatus);
    
    const churnRate = (churned.length / total) * 100;
    
    // Revenue lost is monthlyCharges of churned customers
    const revenueLoss = churned.reduce((sum, c) => sum + c.monthlyCharges, 0);
    // Active MRR (Monthly Recurring Revenue) is charges of retained customers
    const activeMrr = active.reduce((sum, c) => sum + c.monthlyCharges, 0);
    
    const avgTenure = filteredCustomers.reduce((sum, c) => sum + c.tenure, 0) / total;
    const ticketAvg = filteredCustomers.reduce((sum, c) => sum + c.supportTickets, 0) / total;
    
    return {
      churnRate,
      activeCount: active.length,
      churnedCount: churned.length,
      revenueLoss,
      activeMrr,
      avgTenure,
      ticketAvg
    };
  }, [filteredCustomers]);

  // Overall benchmark (unfiltered) to compare filters against
  const benchmarkChurnRate = useMemo(() => {
    const total = customers.length;
    if (total === 0) return 0;
    return (customers.filter(c => c.churnStatus).length / total) * 100;
  }, [customers]);

  // Calculations for charts:
  // Chart A: Churn rate by Subscription Plan
  const planData = useMemo(() => {
    const plans: ('Basic' | 'Standard' | 'Premium')[] = ['Basic', 'Standard', 'Premium'];
    return plans.map(plan => {
      const planCusts = filteredCustomers.filter(c => c.subscriptionType === plan);
      const total = planCusts.length;
      const churned = planCusts.filter(c => c.churnStatus).length;
      return {
        name: plan,
        'Total Customers': total,
        'Churned': churned,
        'Churn Rate (%)': total > 0 ? parseFloat(((churned / total) * 100).toFixed(1)) : 0
      };
    });
  }, [filteredCustomers]);

  // Chart B: Churn rate by Support Tickets
  const ticketData = useMemo(() => {
    const ticketBins = [0, 1, 2, 3, 4, 5];
    return ticketBins.map(bin => {
      // Find customers with bin number of tickets (or higher for 5)
      const matches = filteredCustomers.filter(c => bin === 5 ? c.supportTickets >= 5 : c.supportTickets === bin);
      const total = matches.length;
      const churned = matches.filter(c => c.churnStatus).length;
      return {
        tickets: bin === 5 ? '5+ Tickets' : `${bin} Ticket${bin !== 1 ? 's' : ''}`,
        'Volume': total,
        'Churn Rate (%)': total > 0 ? parseFloat(((churned / total) * 100).toFixed(1)) : 0
      };
    }).filter(d => d.Volume > 0);
  }, [filteredCustomers]);

  // Chart C: Churn and Retention by Age Group
  const ageData = useMemo(() => {
    const bins = [
      { name: '18-25', min: 18, max: 25 },
      { name: '26-35', min: 26, max: 35 },
      { name: '36-50', min: 36, max: 50 },
      { name: '51-65', min: 51, max: 65 },
      { name: '66+', min: 66, max: 120 }
    ];
    return bins.map(bin => {
      const match = filteredCustomers.filter(c => c.age >= bin.min && c.age <= bin.max);
      const total = match.length;
      const churned = match.filter(c => c.churnStatus).length;
      return {
        group: bin.name,
        'Customers': total,
        'Churn Rate (%)': total > 0 ? parseFloat(((churned / total) * 100).toFixed(1)) : 0
      };
    });
  }, [filteredCustomers]);

  // Chart D: Payment Method Churn comparison
  const paymentData = useMemo(() => {
    const methods: ('Credit Card' | 'Bank Transfer' | 'PayPal' | 'Electronic Check')[] = [
      'Credit Card', 'Bank Transfer', 'PayPal', 'Electronic Check'
    ];
    return methods.map(method => {
      const match = filteredCustomers.filter(c => c.paymentMethod === method);
      const total = match.length;
      const churned = match.filter(c => c.churnStatus).length;
      return {
        method,
        'Customers': total,
        'Churn Rate (%)': total > 0 ? parseFloat(((churned / total) * 100).toFixed(1)) : 0
      };
    }).sort((a,b) => b['Churn Rate (%)'] - a['Churn Rate (%)']);
  }, [filteredCustomers]);

  // Chart E: Usage frequency connection
  const usageData = useMemo(() => {
    const freqs: ('Low' | 'Medium' | 'High' | 'Very High')[] = ['Low', 'Medium', 'High', 'Very High'];
    return freqs.map(freq => {
      const match = filteredCustomers.filter(c => c.usageFrequency === freq);
      const total = match.length;
      const churned = match.filter(c => c.churnStatus).length;
      return {
        frequency: freq,
        'Customers': total,
        'Churn Rate (%)': total > 0 ? parseFloat(((churned / total) * 100).toFixed(1)) : 0
      };
    });
  }, [filteredCustomers]);

  // Pie Chart: Churned vs Retained customers
  const churnSplitData = [
    { name: 'Retained', value: kpis.activeCount, color: '#10b981' }, // emerald-500
    { name: 'Churned', value: kpis.churnedCount, color: '#ef4444' } // red-500
  ];

  return (
    <div className="space-y-6" id="dashboard_tab_root">
      {/* Empty State Banner if Filter matches zero customers */}
      {filteredCustomers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center max-w-xl mx-auto space-y-4 my-10 shadow-sm" id="empty_state">
          <AlertTriangle className="h-12 w-12 text-amber-600 mx-auto animate-bounce" id="empty_state_icon" />
          <h3 className="text-xl font-semibold text-slate-800" id="empty_state_title">No Customer Data Fits Current Filters</h3>
          <p className="text-slate-500 text-sm" id="empty_state_desc">
            You have filtered the subscriber segment so strictly that no users match the criteria. Adjust the criteria parameters or reset filters to continue.
          </p>
          <button
            onClick={onResetFilters}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 transition-colors text-white font-medium rounded-lg text-sm flex items-center justify-center gap-2 mx-auto cursor-pointer shadow-sm"
            id="reset_filters_btn"
          >
            <RefreshCcw className="h-4 w-4" /> Reset Filters
          </button>
        </div>
      ) : (
        <>
          {/* Segment Alert comparison banner */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm" id="segment_alert_banner">
            <div>
              <p className="text-xs font-mono text-blue-600 uppercase tracking-widest font-bold">Active Cohort Scope</p>
              <h3 className="text-sm font-medium text-slate-700 mt-1">
                Analyzing a subset of <span className="font-bold text-slate-900 font-mono">{filteredCustomers.length}</span> customers ({((filteredCustomers.length / customers.length) * 100).toFixed(0)}% of total userbase of {customers.length}).
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs text-slate-450 font-semibold">Segment Churn Rate</p>
                <div className="flex items-center gap-1.5 justify-end mt-0.5">
                  <span className="font-mono text-base font-bold text-slate-805">{kpis.churnRate.toFixed(1)}%</span>
                  {kpis.churnRate > benchmarkChurnRate ? (
                    <span className="text-[11px] font-bold text-red-700 flex items-center bg-red-50 border border-red-100 rounded px-1.5 py-0.5">
                      <ArrowUpRight className="h-3 w-3 mr-0.5" /> +{(kpis.churnRate - benchmarkChurnRate).toFixed(1)}% vs base
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-emerald-700 flex items-center bg-emerald-50 border border-emerald-100 rounded px-1.5 py-0.5">
                      <ArrowDownRight className="h-3 w-3 mr-0.5" /> {(kpis.churnRate - benchmarkChurnRate).toFixed(1)}% vs base
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Grid of KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="kpi_cards_grid">
            {/* CARD 1: Churn Rate */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:border-slate-350 hover:shadow-md transition-all cursor-pointer relative overflow-hidden group shadow-slate-100" id="kpi_churn_rate">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Segment Churn Rate</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold font-mono tracking-tight text-slate-800">{kpis.churnRate.toFixed(1)}%</span>
                  </div>
                </div>
                <span className={`p-2.5 rounded-lg border ${kpis.churnRate > 30 ? 'bg-red-50 text-red-600 border-red-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'}`}>
                  <AlertTriangle className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-xs">
                <span className={kpis.churnRate > 25 ? 'text-red-600 font-bold' : 'text-emerald-700 font-bold'}>
                  {kpis.churnedCount} customers left
                </span>
                <span className="text-slate-400 font-medium">of {filteredCustomers.length} total</span>
              </div>
              {/* Highlight bar */}
              <div className={`absolute bottom-0 left-0 right-0 h-1 ${kpis.churnRate > 30 ? 'bg-red-500' : kpis.churnRate < 20 ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            </div>

            {/* CARD 2: Active Monthly Recurring Revenue (MRR) */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:border-slate-350 hover:shadow-md transition-all cursor-pointer relative overflow-hidden group shadow-slate-100" id="kpi_active_mrr">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Active Contract MRR</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold font-mono tracking-tight text-slate-800">${kpis.activeMrr.toLocaleString()}</span>
                  </div>
                </div>
                <span className="p-2.5 rounded-lg bg-blue-50 text-blue-600 border border-blue-105">
                  <DollarSign className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
                <span className="text-slate-800 font-bold font-mono">${(kpis.activeMrr / kpis.activeCount || 0).toFixed(1)}</span>
                <span className="text-slate-400">Average billing / active user</span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600" />
            </div>

            {/* CARD 3: Revenue Loss from Churn */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:border-slate-350 hover:shadow-md transition-all cursor-pointer relative overflow-hidden group shadow-slate-100" id="kpi_revenue_loss">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold text-red-650">Revenue Leaked (MRR)</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold font-mono tracking-tight text-red-600">${kpis.revenueLoss.toLocaleString()}</span>
                  </div>
                </div>
                <span className="p-2.5 rounded-lg bg-red-50 text-red-600 border border-red-100">
                  <TrendingUp className="h-5 w-5 rotate-90" />
                </span>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
                <span className="text-red-700 font-bold">
                  {((kpis.revenueLoss / (kpis.activeMrr + kpis.revenueLoss || 1)) * 100).toFixed(1)}% MRR leaked
                </span>
                <span className="text-slate-400">due to churned accounts</span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-red-500" />
            </div>

            {/* CARD 4: Retention Drivers Metrics */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:border-slate-350 hover:shadow-md transition-all cursor-pointer relative overflow-hidden group shadow-slate-100" id="kpi_support_avg">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Avg Support Tickets</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold font-mono tracking-tight text-slate-800">{kpis.ticketAvg.toFixed(2)}</span>
                  </div>
                </div>
                <span className={`p-2.5 rounded-lg border ${kpis.ticketAvg > 2 ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-slate-50 text-slate-500 border-slate-150'}`}>
                  <HelpCircle className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-550">
                <span className="text-slate-400 font-medium">Average tenure:</span>
                <span className="text-slate-800 font-bold font-mono">{kpis.avgTenure.toFixed(1)} mo</span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-400" />
            </div>
          </div>

          {/* Visualizations Panel Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5" id="charts_panel_grid">
            {/* Chart 1: Subscription Tier Churn Rate (Recharts bar chart) */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:col-span-8 flex flex-col justify-between min-h-[350px] shadow-slate-100" id="chart_subscription_tiers">
              <div className="flex justify-between items-center mb-4">
                <div className="space-y-0.5">
                  <h4 className="text-sm font-semibold text-slate-800">Subscription Plans Performance</h4>
                  <p className="text-xs text-slate-500 pb-0.5">Comparison of customer volumes and churn rates across product tiers</p>
                </div>
                <span className="text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200 rounded px-2.5 py-1 font-mono">PLAN_METRICS</span>
              </div>
              <div className="h-[240px]" id="plan_bar_chart_container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={planData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis yAxisId="left" orientation="left" stroke="#64748b" fontSize={11} tickLine={false} label={{ value: 'Customers Count', angle: -90, position: 'insideLeft', style: { fill: '#64748b', fontSize: 10, fontWeight: 'medium' } }} />
                    <YAxis yAxisId="right" orientation="right" stroke="#dc2626" fontSize={11} tickLine={false} label={{ value: 'Churn Rate (%)', angle: 90, position: 'insideRight', style: { fill: '#dc2626', fontSize: 10, fontWeight: 'medium' } }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a' }}
                      labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar yAxisId="left" name="Total Customers" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={40} />
                    <Bar yAxisId="right" name="Churn Rate (%)" dataKey="Churn Rate (%)" fill="#dc2626" radius={[4, 4, 0, 0]} barSize={15} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Customer Composition Breakdown Pie Chart */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:col-span-4 flex flex-col justify-between min-h-[350px] shadow-slate-100" id="chart_composition">
              <div className="flex justify-between items-start mb-2">
                <div className="space-y-0.5">
                  <h4 className="text-sm font-semibold text-slate-800">Segment Health Ratio</h4>
                  <p className="text-xs text-slate-500 pb-0.5">Proportion of retained vs churned accounts</p>
                </div>
              </div>
              
              <div className="h-[180px] flex items-center justify-center relative" id="retained_churned_pie_container">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={churnSplitData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {churnSplitData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center text on Donut */}
                <div className="absolute flex flex-col items-center justify-center pointer-events-none">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Retention</p>
                  <p className="text-xl font-bold font-mono text-slate-800">{(100 - kpis.churnRate).toFixed(1)}%</p>
                </div>
              </div>

              <div className="space-y-2 mt-2" id="pie_legend_metrics">
                <div className="flex items-center justify-between text-xs border-b border-b-slate-100 pb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="text-slate-500 font-semibold">Retained Active</span>
                  </div>
                  <span className="font-mono text-slate-700 font-bold">{kpis.activeCount} <span className="text-slate-400 text-[10px] font-normal">({(100 - kpis.churnRate).toFixed(0)}%)</span></span>
                </div>
                <div className="flex items-center justify-between text-xs pb-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                    <span className="text-slate-500 font-semibold">Lost Churned</span>
                  </div>
                  <span className="font-mono text-red-650 font-bold">{kpis.churnedCount} <span className="text-slate-400 text-[10px] font-normal font-normal">({kpis.churnRate.toFixed(0)}%)</span></span>
                </div>
              </div>
            </div>

            {/* Chart 3: Churn rate by Support tickets (High impact driver) */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:col-span-6 min-h-[350px] flex flex-col justify-between shadow-slate-100" id="chart_support_escalations">
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-slate-800">Support Inquiries vs Churn Leverage</h4>
                <p className="text-xs text-slate-500">Evaluating customer drop-off based on customer service ticket volumes</p>
              </div>
              <div className="h-[240px]" id="support_bar_chart_container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ticketData} margin={{ top: 10, right: 15, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="tickets" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis yAxisId="left" stroke="#64748b" fontSize={11} tickLine={false} label={{ value: 'User Count', angle: -90, position: 'insideLeft', style: { fill: '#64748b', fontSize: 10, fontWeight: 'medium' } }} />
                    <YAxis yAxisId="right" orientation="right" stroke="#dc2626" fontSize={11} tickLine={false} label={{ value: 'Churn Rate (%)', angle: 90, position: 'insideRight', style: { fill: '#dc2626', fontSize: 10, fontWeight: 'medium' } }} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a' }} />
                    <Bar yAxisId="left" name="Customer Pool" dataKey="Volume" fill="#93c5fd" radius={[3, 3, 0, 0]} barSize={25} />
                    <Bar yAxisId="right" name="Churn Rate (%)" dataKey="Churn Rate (%)" fill="#dc2626" radius={[3, 3, 0, 0]} barSize={12} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[10px] text-slate-550 text-center mt-2 italic font-medium">📌 Action Indicator: Support ticket frequencies exceeding 3 correlate tightly with high risk.</p>
            </div>

            {/* Chart 4: Payment Methods impact comparison */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:col-span-6 min-h-[350px] flex flex-col justify-between shadow-slate-100" id="chart_payment_impact">
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-slate-800">How Payment Infrastructure Matters</h4>
                <p className="text-xs text-slate-500">Direct relationship between chosen payment method and loyalty profiles</p>
              </div>
              <div className="h-[240px]" id="payment_bar_chart_container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={paymentData} layout="vertical" margin={{ top: 10, right: 15, left: 15, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={true} />
                    <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis type="category" dataKey="method" stroke="#64748b" fontSize={10} tickLine={false} width={110} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a' }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar name="Churn Rate (%)" dataKey="Churn Rate (%)" fill="#d97706" radius={[0, 4, 4, 0]} barSize={14} />
                    <Bar name="Total Pool" dataKey="Customers" fill="#e2e8f0" radius={[0, 4, 4, 0]} barSize={6} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[10px] text-slate-550 text-center mt-2 italic font-medium">📌 Action Indicator: Manual billing types like &quot;Electronic Check&quot; result in higher passive churn.</p>
            </div>

            {/* Chart 5: Retention Rate vs Service engagement */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:col-span-6 min-h-[350px] flex flex-col justify-between shadow-slate-100" id="chart_usage_engagement">
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-slate-800">Risk vs Product Usage Engagement</h4>
                <p className="text-xs text-slate-505">Validating the relationship between login activity frequency and system exits</p>
              </div>
              <div className="h-[240px]" id="usage_bar_chart_container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={usageData} margin={{ top: 10, right: 15, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="frequency" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis yAxisId="left" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis yAxisId="right" orientation="right" stroke="#10b981" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a' }} />
                    <Bar yAxisId="left" name="Size" dataKey="Customers" fill="#3b82f6" radius={[3, 3, 0, 0]} barSize={25} />
                    <Bar yAxisId="right" name="Churn Rate (%)" dataKey="Churn Rate (%)" fill="#10b981" radius={[3, 3, 0, 0]} barSize={12} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[10px] text-slate-550 text-center mt-2 italic font-medium">📌 High usage metrics are the primary preventative driver of involuntary cancellations.</p>
            </div>

            {/* Chart 6: Age Demographics influence */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:col-span-6 min-h-[350px] flex flex-col justify-between shadow-slate-100" id="chart_age_demographics">
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-slate-800">Cancellation Propensity by Age brackets</h4>
                <p className="text-xs text-slate-505">Demographic analysis focusing on subscription longevity curves</p>
              </div>
              <div className="h-[240px]" id="age_chart_container">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ageData} margin={{ top: 10, right: 15, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorChurnRate" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="group" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a' }} />
                    <Area type="monotone" name="Churn Rate (%)" dataKey="Churn Rate (%)" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorChurnRate)" />
                    <Area type="monotone" name="Customer Pool" dataKey="Customers" stroke="#3b82f6" strokeWidth={1} fillOpacity={0.03} fill="#3b82f6" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[10px] text-slate-550 text-center mt-2 italic font-medium">📌 Older demographic segments demonstrate greater budget consistency and loyalty resilience.</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
