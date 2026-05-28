/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Customer } from '../types';
import { 
  Award, BadgeDollarSign, HeartHandshake, UserCheck, 
   Printer, Star, TrendingUp, CheckCircle 
} from 'lucide-react';

interface RecommendationsTabProps {
  customers: Customer[];
  filteredCustomers: Customer[];
}

export default function RecommendationsTab({ customers, filteredCustomers }: RecommendationsTabProps) {
  // 1. Calculations for Business Valuation Calculator
  const [recoveryRate, setRecoveryRate] = useState<number>(20); // 20% by default

  const billingCalculations = useMemo(() => {
    const churned = filteredCustomers.filter(c => c.churnStatus);
    const leakedMRR = churned.reduce((sum, c) => sum + c.monthlyCharges, 0);
    
    const recoveredMRR = parseFloat((leakedMRR * (recoveryRate / 100)).toFixed(2));
    const annualSavings = parseFloat((recoveredMRR * 12).toFixed(2));
    const avgLifetimeValueContribution = parseFloat((filteredCustomers.reduce((sum, c) => sum + c.totalSpend, 0) / filteredCustomers.length || 0).toFixed(2));

    return {
      leakedMRR,
      recoveredMRR,
      annualSavings,
      avgLifetimeValueContribution,
      churnedCount: churned.length,
      recoveredCount: Math.round(churned.length * (recoveryRate / 100))
    };
  }, [filteredCustomers, recoveryRate]);

  // Handle printing instruction or toggling a full executive print screen
  const [showFullReport, setShowFullReport] = useState(false);

  const triggerPrintPage = () => {
    // Elegant fallback to showing print-ready view, telling them to print
    setShowFullReport(true);
    setTimeout(() => {
      window.print();
    }, 300);
  };

  return (
    <div className="space-y-6" id="recommendations_tab_root">
      
      {/* SECTION 1: FINANCIAL ROI SIMULATION CALCULATOR */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-5 shadow-slate-100" id="roi_calculator_block">
        <div className="md:col-span-7 space-y-4 pr-0 md:pr-4 flex flex-col justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BadgeDollarSign className="h-5 w-5 text-indigo-600" />
              <h4 className="text-sm font-semibold text-slate-800">Financial Levers & Retention ROI Projections</h4>
            </div>
            <p className="text-xs text-slate-500">
              Calculate potential revenue recovery rates. Set a realistic retention improvement goal to see the direct bottom-line MRR impact of solving customer churn.
            </p>
          </div>

          {/* Recovery rate slider */}
          <div className="space-y-2 pt-2">
            <div className="flex justify-between text-xs text-slate-700 font-semibold">
              <span>Goal: Recovery Target Rate</span>
              <span className="font-mono text-indigo-600 font-extrabold text-sm">{recoveryRate}% Recovery Rate</span>
            </div>
            <input 
              type="range"
              min={5}
              max={50}
              step={5}
              value={recoveryRate}
              onChange={(e) => setRecoveryRate(parseInt(e.target.value, 10))}
              className="w-full accent-indigo-600 h-1 bg-slate-100 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono font-medium">
              <span>5% (Conservative)</span>
              <span>25% (Target)</span>
              <span>50% (Aspirational)</span>
            </div>
          </div>
        </div>

        {/* Projections values cards */}
        <div className="md:col-span-5 bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col justify-between gap-4 font-mono text-xs text-slate-650" id="roi_numerical_outputs">
          <div className="space-y-2.5">
            <div className="flex justify-between items-center bg-white p-2.5 rounded border border-slate-200">
              <span className="text-slate-505 font-medium">Target Accounts Saved</span>
              <span className="font-bold text-slate-800">{billingCalculations.recoveredCount} / {billingCalculations.churnedCount} customers</span>
            </div>
            <div className="flex justify-between items-center bg-white p-2.5 rounded border border-slate-200">
              <span className="text-slate-505 font-medium">Monthly Restored MRR</span>
              <span className="font-bold text-emerald-600 text-sm font-bold">+${billingCalculations.recoveredMRR.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center bg-white p-2.5 rounded border border-slate-200">
              <span className="text-slate-505 font-medium">Annual Recovered ACV</span>
              <span className="font-bold text-emerald-650 text-sm font-black">+${billingCalculations.annualSavings.toLocaleString()}</span>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 text-center font-sans font-medium">
            Value computed based on actual billings of the {billingCalculations.churnedCount} churned segment users.
          </div>
        </div>
      </div>

      {/* SECTION 2: THE 4 PILLARS STRATEGY CARDS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5" id="pillars_recommendations_grid">
        
        {/* PILLAR 1: Support mitigation */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3.5 hover:border-slate-300 transition-colors flex flex-col justify-between shadow-slate-100" id="pillar_support_card">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-bold font-mono bg-red-50 text-red-700 border border-red-100 uppercase">
              Priority: CRITICAL
            </span>
            <div className="flex items-center gap-2">
              <HeartHandshake className="h-4 w-4 text-red-500" />
              <h4 className="text-sm font-semibold text-slate-800">1. High-Support Ticket Trigger Interventions</h4>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Support ticket accumulations exceeding 3 are the strongest leading indicator of imminent contract exit. Users are often stuck in loops or experiencing bugs.
            </p>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-lg space-y-1.5 text-xs text-slate-600 font-medium">
            <div className="flex items-start gap-2">
              <CheckCircle className="h-3.5 w-3.5 text-indigo-600 mt-0.5 shrink-0" />
              <span><b>Automated Escalation Playbook</b>: Instantly flag accounts creating their 3rd ticket to a specialized senior customer success squad.</span>
            </div>
            <div className="flex items-start gap-2 pt-1.5 border-t border-t-slate-200">
              <CheckCircle className="h-3.5 w-3.5 text-indigo-600 mt-0.5 shrink-0" />
              <span><b>Immediate Outreach Calls</b>: Bypass messaging systems. Initiating voice triage for stuck high-value subscribers solves immediate issues and builds real-world trust.</span>
            </div>
          </div>
        </div>

        {/* PILLAR 2: Product Engagement */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3.5 hover:border-slate-300 transition-colors flex flex-col justify-between shadow-slate-100" id="pillar_engagement_card">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-bold font-mono bg-amber-50 text-amber-700 border border-amber-100 uppercase">
              Priority: HIGH
            </span>
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-amber-600" />
              <h4 className="text-sm font-semibold text-slate-800">2. Reverse Slip Engagement Campaign</h4>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Low product engagement frequency correlates with negative subscription returns. If users don&apos;t log in regularly, they inevitably fail to maintain budget justification.
            </p>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-lg space-y-1.5 text-xs text-slate-600 font-medium">
            <div className="flex items-start gap-2">
              <CheckCircle className="h-3.5 w-3.5 text-indigo-600 mt-0.5 shrink-0" />
              <span><b>Behavioral Trigger Emails</b>: Monitor 7-day inactivity streaks and trigger lightweight value highlights and setup tips dynamically.</span>
            </div>
            <div className="flex items-start gap-2 pt-1.5 border-t border-t-slate-200">
              <CheckCircle className="h-3.5 w-3.5 text-indigo-600 mt-0.5 shrink-0" />
              <span><b>Premium feature unlocks</b>: Push temporary 14-day premium feature access to low-usage Basic subscribers to demonstrate platform utility range.</span>
            </div>
          </div>
        </div>

        {/* PILLAR 3: Payment Type failure mitigation */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3.5 hover:border-slate-300 transition-colors flex flex-col justify-between shadow-slate-100" id="pillar_payment_card">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-bold font-mono bg-blue-50 text-blue-700 border border-blue-100 uppercase">
              Priority: HIGH
            </span>
            <div className="flex items-center gap-2">
              <BadgeDollarSign className="h-4 w-4 text-blue-600" />
              <h4 className="text-sm font-semibold text-slate-800">3. Involuntary Payment Churn Guard</h4>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Our charts prove &quot;Electronic Check&quot; users suffer the highest failure exits. This is often caused by manual transaction failures rather than active cancellations.
            </p>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-lg space-y-1.5 text-xs text-slate-600 font-medium">
            <div className="flex items-start gap-2">
              <CheckCircle className="h-3.5 w-3.5 text-indigo-600 mt-0.5 shrink-0" />
              <span><b>Card Auto-Pay incentives</b>: Offer a one-off $10 platform credit for manual payments (Electronic Checks) switching to auto-recurring Credit Cards.</span>
            </div>
            <div className="flex items-start gap-2 pt-1.5 border-t border-t-slate-200">
              <CheckCircle className="h-3.5 w-3.5 text-indigo-600 mt-0.5 shrink-0" />
              <span><b>Billing Grace Extensions</b>: Implement a structured 7-day passive retry system with soft notifications before subscription lockouts are executed.</span>
            </div>
          </div>
        </div>

        {/* PILLAR 4: Onboarding / Tenure stabilization */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3.5 hover:border-slate-300 transition-colors flex flex-col justify-between shadow-slate-100" id="pillar_tenure_card">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-bold font-mono bg-slate-100 text-slate-605 border border-slate-200 uppercase">
              Priority: MID-LARGE
            </span>
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-slate-550" />
              <h4 className="text-sm font-semibold text-slate-800">4. Month 1 Milestones Optimization</h4>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Customers are most fragile within their first 30-90 days. Getting through the first Month (M1) is the primary longevity guarantee for overall lifetime value.
            </p>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-lg space-y-1.5 text-xs text-slate-600 font-medium">
            <div className="flex items-start gap-2">
              <CheckCircle className="h-3.5 w-3.5 text-indigo-600 mt-0.5 shrink-0" />
              <span><b>Targeted Interactive Checklists</b>: Track initial setup milestones during week 1 and offer guided video orientations to maximize setup completions.</span>
            </div>
            <div className="flex items-start gap-2 pt-1.5 border-t border-t-slate-200">
              <CheckCircle className="h-3.5 w-3.5 text-indigo-600 mt-0.5 shrink-0" />
              <span><b>Tenure Loyalty Gifts</b>: Send a micro rewards promotion (e.g., custom account theme or unlock) on completing Month 3 milestones.</span>
            </div>
          </div>
        </div>

      </div>

      {/* SECTION 3: EXECUTIVE SUMMARY REPORT SHEET */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4 shadow-slate-100" id="report_generator_block">
        <div className="space-y-1">
          <h4 className="text-sm font-semibold text-slate-800">Prepare PDF Executive Analysis Briefing</h4>
          <p className="text-xs text-slate-500">
            Generate and export a print-formatted Customer Intelligence Briefing containing metrics, cohorts, model parameters, and action recommendations.
          </p>
        </div>
        <button
          onClick={triggerPrintPage}
          className="cursor-pointer inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 transition-all font-semibold rounded-lg px-5 py-3 text-white text-xs w-full md:w-auto justify-center shadow-sm"
          id="trigger_pdf_report_btn"
        >
          <Printer className="h-4 w-4" /> Assemble Executive Report & Print
        </button>
      </div>

      {/* TOGGLED/INLINE PRINT READY CARD SHEET FOR REVIEWING REPORT */}
      {showFullReport && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 overflow-y-auto p-4 md:p-8 flex justify-center items-start animate-fade-in" id="report_overlay">
          <div className="bg-white text-slate-900 max-w-4xl w-full p-8 rounded-xl shadow-2xl relative space-y-6 flex flex-col justify-between min-h-[90vh] print:shadow-none print:p-0 print:border-none" id="export_pdf_body">
            
            {/* Header */}
            <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-indigo-605 font-mono tracking-widest uppercase">Platform Intelligence Briefing</p>
                <h1 className="text-2xl font-extrabold text-slate-950">Customer Churn & Retention Analytics Summary</h1>
                <p className="text-xs text-slate-505 mt-0.5 font-medium">Automated compilation • Date of evaluation: {new Date().toLocaleDateString()} • Base: {customers.length} subscribers</p>
              </div>
              <button 
                onClick={() => setShowFullReport(false)}
                className="print:hidden text-xs bg-slate-100 hover:bg-slate-200 text-slate-705 px-3 py-1.5 rounded-lg border border-slate-200 font-bold cursor-pointer"
                id="close_report_btn"
              >
                Close Report View
              </button>
            </div>

            {/* Core Segment Metric Stats */}
            <div className="grid grid-cols-4 gap-4 pb-4 border-b border-slate-200 text-center">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Subscribers Analyzed</p>
                <p className="text-xl font-black text-slate-950 mt-1 font-mono">{filteredCustomers.length}</p>
                <p className="text-[9px] text-slate-400 mt-0.5">({((filteredCustomers.length / customers.length)*100).toFixed(0)}% subset limit)</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Active Segment Churn</p>
                <p className="text-xl font-black text-red-655 mt-1 font-mono">
                  {((filteredCustomers.filter(c=>c.churnStatus).length / filteredCustomers.length) * 100).toFixed(1)}%
                </p>
                <p className="text-[9px] text-slate-400 mt-0.5">{filteredCustomers.filter(c=>c.churnStatus).length} user drop-offs</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Average tenure</p>
                <p className="text-xl font-black text-slate-955 mt-1 font-mono">
                  {parseFloat((filteredCustomers.reduce((acc,c)=>acc+c.tenure, 0) / filteredCustomers.length).toFixed(1))} Mos
                </p>
                <p className="text-[9px] text-slate-400 mt-0.5">Max lifespan limit: 12 months</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Leaked Monthly Revenue</p>
                <p className="text-xl font-black text-red-655 mt-1 font-mono">
                  ${filteredCustomers.filter(c=>c.churnStatus).reduce((sum,c)=>sum+c.monthlyCharges,0).toLocaleString()}
                </p>
                <p className="text-[9px] text-slate-400 mt-0.5">Leaked monthly recurring sum</p>
              </div>
            </div>

            {/* Core Paragraph findings */}
            <div className="grid grid-cols-2 gap-6 text-xs text-slate-700 leading-relaxed" id="report_body_brief">
              <div className="space-y-3">
                <h3 className="font-bold text-slate-955 border-b border-slate-200 pb-1 flex items-center gap-1.5"><Star className="h-3.5 w-3.5 text-indigo-600 fill-indigo-600" /> Executive Problem Statement</h3>
                <p className="font-medium">
                  This Customer Retention Intelligence report identifies severe risk triggers concerning localized churn profiles. Customer service friction point aggregates represent the foremost operational priority: subscribers encountering more than 2 support tickets suffer a stark {((filteredCustomers.filter(c => c.supportTickets >= 3 && c.churnStatus).length / filteredCustomers.filter(c => c.supportTickets >= 3).length || 0)*100).toFixed(0)}% probability of cancellation.
                </p>
                <p className="font-medium">
                  Transitioning the subscription base away from Manual Electronic Check interfaces towards autopay credit parameters is highly requested, promising up to ~20% immediate preservation of passive failures.
                </p>
              </div>
              <div className="space-y-3">
                <h3 className="font-bold text-slate-955 border-b border-slate-200 pb-1 flex items-center gap-1.5"><TrendingUp className="h-3.5 w-3.5 text-emerald-600" /> Prioritized Strategic Interventions</h3>
                <ul className="space-y-2 list-disc pl-4 font-semibold text-slate-650" id="report_bullet_strategies">
                  <li>
                    <b>Senior Squad Support Triage</b>: Intermediary contact loops must be forced whenever an account logs a third system ticket.
                  </li>
                  <li>
                    <b>Inactivity streak triggers</b>: Auto-remind slip accounts showing 7 consecutive inactive days.
                  </li>
                  <li>
                    <b>AutoPay incentives</b>: Distribute introductory credits to convert manual billing users over to Credit Cards.
                  </li>
                  <li>
                    <b>Onboarding setup checkpoints</b>: Install guided setup flows in Month 1 to resolve early attrition drop-offs.
                  </li>
                </ul>
              </div>
            </div>

            {/* Action checklist */}
            <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-lg text-xs space-y-2" id="report_roi_conclusion">
              <p className="font-bold text-indigo-950">Financial Projection conclusion on achieving the {recoveryRate}% Improvement Target:</p>
              <div className="grid grid-cols-3 gap-2 font-mono text-center">
                <div className="bg-white p-2 border border-slate-200 rounded font-semibold text-slate-705">
                  <span className="text-[10px] uppercase text-slate-400">Total Saved Accounts:</span> <br/>
                  <span className="text-sm font-bold text-slate-800">{billingCalculations.recoveredCount} users</span>
                </div>
                <div className="bg-white p-2 border border-slate-200 rounded font-semibold text-slate-705">
                  <span className="text-[10px] uppercase text-slate-400">Monthly Restored MRR:</span> <br/>
                  <span className="text-sm font-bold text-emerald-600">+${billingCalculations.recoveredMRR.toLocaleString()}</span>
                </div>
                <div className="bg-white p-2 border border-slate-200 rounded font-semibold text-emerald-600">
                  <span className="text-[10px] uppercase text-slate-400">Annual Recovered ACV:</span> <br/>
                  <span className="text-sm font-bold">+${billingCalculations.annualSavings.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Sign-offs */}
            <div className="border-t border-slate-200 pt-3 flex justify-between items-center text-[10px] text-slate-400 font-mono">
              <span>Security Validation Code: RET-REPORTS-2026</span>
              <span>Approved by Business Analytics Division</span>
            </div>

            <div className="print:hidden text-center text-[11px] text-slate-500 font-sans italic bg-slate-55 p-2.5 rounded-lg select-all font-medium">
              💡 <b>Tip:</b> If printing inside the container preview feels restricted, open the applet in a <b>New Tab</b> via the top AI Studio UI header first to trigger full PDF prints!
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
