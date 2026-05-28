/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { generateCustomers } from './data/syntheticData';
import { Customer, DashboardFilters } from './types';
import DashboardTab from './components/DashboardTab';
import CohortTab from './components/CohortTab';
import PredictionTab from './components/PredictionTab';
import RecommendationsTab from './components/RecommendationsTab';
import PythonCodeTab from './components/PythonCodeTab';
import { 
  LayoutDashboard, CalendarRange, Binary, Heading, RefreshCcw, Filter,
  TrendingUp, Code, GraduationCap, CheckCircle2, User, Landmark, Sparkles
} from 'lucide-react';

export default function App() {
  // 1. Instantiating our core deterministic synthetic subscriber list (1,000 users)
  const customers = useMemo(() => {
    return generateCustomers(1000);
  }, []);

  // 2. Navigation Tab selection state
  const [activeTab, setActiveTab] = useState<'dashboard' | 'cohort' | 'prediction' | 'recommendations' | 'pythonCode'>('dashboard');

  // 3. Global customer criteria filtering parameters
  const initialFilters: DashboardFilters = {
    subscriptionType: 'all',
    paymentMethod: 'all',
    usageFrequency: 'all',
    gender: 'all',
    ageGroup: 'all'
  };

  const [filters, setFilters] = useState<DashboardFilters>(initialFilters);

  // 4. Reset filtering parameters to standard baselines
  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  // 5. Dynamic filtering computation block (re-calculates instantly on state mutations)
  const filteredCustomers = useMemo(() => {
    return customers.filter(cust => {
      // Filter A: Subscription Tier
      if (filters.subscriptionType !== 'all' && cust.subscriptionType !== filters.subscriptionType) {
        return false;
      }
      // Filter B: Payment Mode
      if (filters.paymentMethod !== 'all' && cust.paymentMethod !== filters.paymentMethod) {
        return false;
      }
      // Filter C: Usage Level
      if (filters.usageFrequency !== 'all' && cust.usageFrequency !== filters.usageFrequency) {
        return false;
      }
      // Filter D: Gender representation
      if (filters.gender !== 'all' && cust.gender !== filters.gender) {
        return false;
      }
      // Filter E: Age Group bins
      if (filters.ageGroup !== 'all') {
        const age = cust.age;
        if (filters.ageGroup === '18-25' && (age < 18 || age > 25)) return false;
        if (filters.ageGroup === '26-35' && (age < 26 || age > 35)) return false;
        if (filters.ageGroup === '36-50' && (age < 36 || age > 50)) return false;
        if (filters.ageGroup === '51+' && age < 51) return false;
      }
      return true;
    });
  }, [customers, filters]);

  // Handle dropdown value changes
  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-blue-150 selection:text-blue-900" id="app_view_container">
      
      {/* GLOWING HEADER BLOCK */}
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-30 px-4 py-3.5 md:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4" id="app_header">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 text-white rounded-xl shadow-md" id="app_logo">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] bg-slate-100 border border-slate-200 text-slate-600 font-bold font-mono px-2 py-0.5 rounded-full tracking-wider uppercase">Future DS Suite</span>
              <span className="text-[9px] bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold font-mono px-2 py-0.5 rounded-full tracking-wider uppercase font-semibold">Active Live Predictor</span>
            </div>
            <h1 className="text-base font-extrabold text-slate-800 tracking-tight mt-1 font-sans">Customer Retention & Churn Intelligence Center</h1>
          </div>
        </div>

        {/* Global Filter Reset and Quick stats */}
        <div className="flex items-center gap-4 text-xs font-medium" id="quick_header_stats">
          <div className="text-right hidden sm:block">
            <span className="text-slate-400 font-semibold font-sans">Segment Active Ratio:</span> <br/>
            <span className="text-slate-700 font-bold font-mono">
              {((filteredCustomers.filter(c => !c.churnStatus).length / filteredCustomers.length || 0) * 100).toFixed(1)}% Retained
            </span>
          </div>
          <button
            onClick={handleResetFilters}
            className="cursor-pointer inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-3.5 py-2 hover:bg-slate-50 text-slate-700 font-sans font-semibold transition shadow-sm"
            id="reset_global_filters_btn"
          >
            <RefreshCcw className="h-3.5 w-3.5" /> Reset Parameters
          </button>
        </div>
      </header>

      {/* FILTER CONTROL TOOLBAR BOX - STAYS SECURELY ON TOP OF ALL TAB CONTENT */}
      <section className="bg-white border-b border-slate-200 px-4 md:px-8 py-5 space-y-4 shadow-sm" id="toolbar_filters_panel">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
          <Filter className="h-3.5 w-3.5 text-blue-600" />
          <span>Active Customer Cohort Segmentation Filter Suite</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-xs" id="fitlers_row">
          {/* Segment Selector 1: Subscription Tier */}
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 font-semibold font-sans">Plan Tier</label>
            <select 
              name="subscriptionType" 
              value={filters.subscriptionType} 
              onChange={handleFilterChange}
              className="bg-white border border-slate-200 hover:border-slate-400 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 select-none cursor-pointer font-medium shadow-sm"
            >
              <option value="all">All Plan Tiers</option>
              <option value="Basic">Basic Plan</option>
              <option value="Standard">Standard Plan</option>
              <option value="Premium">Premium Plan</option>
            </select>
          </div>

          {/* Segment Selector 2: Payment Gateway */}
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 font-semibold font-sans">Payment Channel</label>
            <select 
              name="paymentMethod" 
              value={filters.paymentMethod} 
              onChange={handleFilterChange}
              className="bg-white border border-slate-200 hover:border-slate-400 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 select-none cursor-pointer font-medium shadow-sm"
            >
              <option value="all">All Payment Channels</option>
              <option value="Credit Card">Credit Card (autopay)</option>
              <option value="Bank Transfer">Bank Transfer (autopay)</option>
              <option value="PayPal">PayPal</option>
              <option value="Electronic Check">Electronic Check</option>
            </select>
          </div>

          {/* Segment Selector 3: Active login frequency */}
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 font-semibold font-sans">Product Usage Engagement</label>
            <select 
              name="usageFrequency" 
              value={filters.usageFrequency} 
              onChange={handleFilterChange}
              className="bg-white border border-slate-200 hover:border-slate-400 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 select-none cursor-pointer font-medium shadow-sm"
            >
              <option value="all">All Usage Levels</option>
              <option value="Low">Low Engagement</option>
              <option value="Medium">Medium Engagement</option>
              <option value="High">High Engagement</option>
              <option value="Very High">Very High Engagement</option>
            </select>
          </div>

          {/* Segment Selector 4: Demographics Age */}
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 font-semibold font-sans">Age Demographic Group</label>
            <select 
              name="ageGroup" 
              value={filters.ageGroup} 
              onChange={handleFilterChange}
              className="bg-white border border-slate-200 hover:border-slate-400 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 select-none cursor-pointer font-medium shadow-sm"
            >
              <option value="all">All Age Groups</option>
              <option value="18-25">18 - 25 Years Old</option>
              <option value="26-35">26 - 35 Years Old</option>
              <option value="36-50">36 - 50 Years Old</option>
              <option value="51+">51+ Years Old</option>
            </select>
          </div>

          {/* Segment Selector 5: Demographics Gender */}
          <div className="flex flex-col gap-1.5 col-span-2 md:col-span-1">
            <label className="text-slate-500 font-semibold font-sans">Demographic Gender</label>
            <select 
              name="gender" 
              value={filters.gender} 
              onChange={handleFilterChange}
              className="bg-white border border-slate-200 hover:border-slate-400 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 select-none cursor-pointer font-medium shadow-sm"
            >
              <option value="all">All Gender Groups</option>
              <option value="Male">Male Only</option>
              <option value="Female">Female Only</option>
            </select>
          </div>
        </div>
      </section>

      {/* PRIMARY STYLED WORKSPACE INTERFACES tabs RATING NAV */}
      <main className="flex-1 px-4 md:px-8 py-6 max-w-7xl w-full mx-auto space-y-6" id="primary_app_dashboard">
        
        {/* Navigation panel */}
        <div className="flex border-b border-slate-200 overflow-x-auto scrollbar-none gap-2 font-sans font-semibold text-xs" id="tab_navigation_bar">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`cursor-pointer inline-flex items-center gap-1.5 px-4 py-3 select-none transition border-b-2 font-sans font-semibold ${
              activeTab === 'dashboard' 
                ? 'border-blue-600 text-blue-600 font-bold' 
                : 'border-transparent text-slate-500 hover:text-slate-850 hover:border-slate-300'
            }`}
            id="tab_trigger_dashboard"
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Analytical Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('cohort')}
            className={`cursor-pointer inline-flex items-center gap-1.5 px-4 py-3 select-none transition border-b-2 font-sans font-semibold ${
              activeTab === 'cohort' 
                ? 'border-blue-600 text-blue-600 font-bold' 
                : 'border-transparent text-slate-500 hover:text-slate-850 hover:border-slate-300'
            }`}
            id="tab_trigger_cohort"
          >
            <CalendarRange className="h-4 w-4" />
            <span>Cohort Retention Matrix</span>
          </button>

          <button
            onClick={() => setActiveTab('prediction')}
            className={`cursor-pointer inline-flex items-center gap-1.5 px-4 py-3 select-none transition border-b-2 font-sans font-semibold ${
              activeTab === 'prediction' 
                ? 'border-blue-600 text-blue-600 font-bold' 
                : 'border-transparent text-slate-500 hover:text-slate-850 hover:border-slate-300'
            }`}
            id="tab_trigger_prediction"
          >
            <Binary className="h-4 w-4" />
            <span>ML Predictive Playground</span>
          </button>

          <button
            onClick={() => setActiveTab('recommendations')}
            className={`cursor-pointer inline-flex items-center gap-1.5 px-4 py-3 select-none transition border-b-2 font-sans font-semibold ${
              activeTab === 'recommendations' 
                ? 'border-blue-600 text-blue-600 font-bold' 
                : 'border-transparent text-slate-500 hover:text-slate-850 hover:border-slate-300'
            }`}
            id="tab_trigger_recommendations"
          >
            <TrendingUp className="h-4 w-4" />
            <span>Strategic ROI & Actions</span>
          </button>

          <button
            onClick={() => setActiveTab('pythonCode')}
            className={`cursor-pointer inline-flex items-center gap-1.5 px-4 py-3 select-none transition border-b-2 font-sans font-semibold ${
              activeTab === 'pythonCode' 
                ? 'border-blue-600 text-blue-600 font-bold' 
                : 'border-transparent text-slate-500 hover:text-slate-850 hover:border-slate-300'
            }`}
            id="tab_trigger_pythonCode"
          >
            <Code className="h-4 w-4" />
            <span>Python Workspace Files</span>
          </button>
        </div>

        {/* Tab body rendering */}
        <div className="ani-fade-in" id="active_tab_container">
          {activeTab === 'dashboard' && (
            <DashboardTab 
              customers={customers} 
              filteredCustomers={filteredCustomers} 
              onResetFilters={handleResetFilters} 
            />
          )}

          {activeTab === 'cohort' && (
            <CohortTab 
              filteredCustomers={filteredCustomers} 
            />
          )}

          {activeTab === 'prediction' && (
            <PredictionTab />
          )}

          {activeTab === 'recommendations' && (
            <RecommendationsTab 
              customers={customers}
              filteredCustomers={filteredCustomers}
            />
          )}

          {activeTab === 'pythonCode' && (
            <PythonCodeTab />
          )}
        </div>

      </main>

      {/* HUMBLE LITERAL FOOTER ACCORDING TO DESIGN PRINCIPLES */}
      <footer className="bg-white border-t border-slate-250 py-4.5 px-4 text-center text-[11px] text-slate-400 font-mono tracking-wide mt-auto" id="app_footer">
        <span>Platform: Customer Retention & Churn Analytics Applet • Developed with Node.js & React</span>
      </footer>

    </div>
  );
}
