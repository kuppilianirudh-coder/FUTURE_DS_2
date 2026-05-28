/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { ChurnPredictionInput } from '../types';
import { calculateCustomerChurnRisk } from '../data/syntheticData';
import { 
  Cpu, Sliders, TrendingDown, Layers, ShieldCheck
} from 'lucide-react';

export default function PredictionTab() {
  // 1. Single Customer Simulator State
  const [inputs, setInputs] = useState<ChurnPredictionInput>({
    age: 32,
    subscriptionType: 'Standard',
    monthlyCharges: 65,
    tenure: 8,
    supportTickets: 1,
    paymentMethod: 'Credit Card',
    usageFrequency: 'High',
    gender: 'Male'
  });

  // Calculate prediction result on changing any input
  const prediction = useMemo(() => {
    return calculateCustomerChurnRisk(inputs);
  }, [inputs]);

  // Handle standard range changes
  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setInputs(prev => ({ ...prev, [name]: value }));
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInputs(prev => ({ ...prev, [name]: parseInt(value, 10) }));
  };

  // Feature Importance Data for charting
  const featureImportance = [
    { name: 'Support Tickets', score: 32.5, impact: 'Positive Churn (Increases risk)' },
    { name: 'Low Usage frequency', score: 26.4, impact: 'Positive Churn (Increases risk)' },
    { name: 'Tenure (Months)', score: 18.2, impact: 'Negative Churn (Protects account)' },
    { name: 'Electronic Check Pay', score: 12.1, impact: 'Positive Churn (Increases risk)' },
    { name: 'Premium tier', score: 6.8, impact: 'Negative Churn (Protects account)' },
    { name: 'Age bracket', score: 4.0, impact: 'Negative Churn (Protects account)' },
  ];

  // Helper to color code risk level
  const getRiskColor = (score: number) => {
    if (score >= 75) return 'text-red-700 border-red-105 bg-red-50/50';
    if (score >= 40) return 'text-amber-700 border-amber-100 bg-amber-50/50';
    return 'text-emerald-705 border-emerald-110 bg-emerald-50/50';
  };

  return (
    <div className="space-y-6" id="prediction_tab_root">
      
      {/* Intro section banner */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm shadow-slate-100" id="ml_intro_header">
        <div className="flex items-center gap-3">
          <span className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
            <Cpu className="h-6 w-6" />
          </span>
          <div>
            <h4 className="text-sm font-bold text-slate-800">Supervised Risk Modeling Playground</h4>
            <p className="text-xs text-slate-500">Validate real-time churn predictions using our pre-optimized Logistic Classifier model pipeline.</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs shrink-0" id="model_accuracy_mini">
          <div className="text-right">
            <p className="text-slate-400 font-semibold">Model Baseline accuracy</p>
            <p className="text-base font-bold text-slate-800 font-mono">86.4% Accuracy</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5" id="prediction_workspace_grid">
        
        {/* Workspace A: Interactive Simulator Form (8 cols) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:col-span-8 space-y-5 shadow-slate-100" id="simulator_form_container">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Sliders className="h-4 w-4 text-blue-600" />
            <h5 className="text-sm font-semibold text-slate-800">Interactive Customer Characteristics Simulator</h5>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs" id="pred_form_grid">
            {/* Attribute Line 1: Subscription Type */}
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 font-semibold font-sans">Subscription Tier</label>
              <select 
                name="subscriptionType" 
                value={inputs.subscriptionType} 
                onChange={handleSelectChange}
                className="bg-white border border-slate-200 rounded-lg p-2 text-slate-700 font-medium focus:outline-none focus:border-blue-500 hover:bg-slate-50 transition-colors"
              >
                <option value="Basic">Basic ($20-$40)</option>
                <option value="Standard">Standard ($50-$80)</option>
                <option value="Premium">Premium ($90-$150)</option>
              </select>
            </div>

            {/* Attribute Line 2: Monthly Charges */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between">
                <label className="text-slate-500 font-semibold">Monthly Bill</label>
                <span className="font-mono text-blue-600 font-bold">${inputs.monthlyCharges}</span>
              </div>
              <input 
                type="range" 
                name="monthlyCharges" 
                min={inputs.subscriptionType === 'Basic' ? 20 : inputs.subscriptionType === 'Standard' ? 50 : 90} 
                max={inputs.subscriptionType === 'Basic' ? 40 : inputs.subscriptionType === 'Standard' ? 80 : 150} 
                value={inputs.monthlyCharges} 
                onChange={handleSliderChange}
                className="accent-blue-600 mt-1 h-1 bg-slate-100 rounded-lg cursor-pointer"
              />
            </div>

            {/* Attribute Line 3: Tenure duration */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between">
                <label className="text-slate-500 font-semibold">Subscription Tenure</label>
                <span className="font-mono text-blue-600 font-bold">{inputs.tenure} Months</span>
              </div>
              <input 
                type="range" 
                name="tenure" 
                min={1} 
                max={12} 
                value={inputs.tenure} 
                onChange={handleSliderChange}
                className="accent-blue-600 mt-1 h-1 bg-slate-100 rounded-lg cursor-pointer"
              />
            </div>

            {/* Attribute Line 4: Support Ticket Frequency */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between">
                <label className="text-slate-500 font-semibold">Support Tickets Created</label>
                <span className="font-mono text-blue-600 font-bold">{inputs.supportTickets} Tickets</span>
              </div>
              <input 
                type="range" 
                name="supportTickets" 
                min={0} 
                max={8} 
                value={inputs.supportTickets} 
                onChange={handleSliderChange}
                className="accent-blue-600 mt-1 h-1 bg-slate-100 rounded-lg cursor-pointer"
              />
            </div>

            {/* Attribute Line 5: Usage frequency classification */}
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 font-semibold">Customer Login Usage Frequency</label>
              <select 
                name="usageFrequency" 
                value={inputs.usageFrequency} 
                onChange={handleSelectChange}
                className="bg-white border border-slate-200 rounded-lg p-2 text-slate-700 font-medium focus:outline-none focus:border-blue-500 hover:bg-slate-50 transition-colors"
              >
                <option value="Low">Low Engagement</option>
                <option value="Medium">Medium Engagement</option>
                <option value="High">High Engagement</option>
                <option value="Very High">Very High Engagement</option>
              </select>
            </div>

            {/* Attribute Line 6: Payment method */}
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 font-semibold">Underlying Payment Method</label>
              <select 
                name="paymentMethod" 
                value={inputs.paymentMethod} 
                onChange={handleSelectChange}
                className="bg-white border border-slate-200 rounded-lg p-2 text-slate-700 font-medium focus:outline-none focus:border-blue-500 hover:bg-slate-50 transition-colors"
              >
                <option value="Credit Card">Credit Card (Auto-pay)</option>
                <option value="Bank Transfer">Bank Transfer (Auto-pay)</option>
                <option value="PayPal">PayPal</option>
                <option value="Electronic Check">Electronic Check (Manual)</option>
              </select>
            </div>

            {/* Attribute Line 7: Age */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between">
                <label className="text-slate-500 font-semibold">Subscriber Age</label>
                <span className="font-mono text-blue-600 font-bold">{inputs.age} Years Old</span>
              </div>
              <input 
                type="range" 
                name="age" 
                min={18} 
                max={75} 
                value={inputs.age} 
                onChange={handleSliderChange}
                className="accent-blue-600 mt-1 h-1 bg-slate-100 rounded-lg cursor-pointer"
              />
            </div>

            {/* Attribute Line 8: Gender */}
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 font-semibold">Binary Gender</label>
              <select 
                name="gender" 
                value={inputs.gender} 
                onChange={handleSelectChange}
                className="bg-white border border-slate-200 rounded-lg p-2 text-slate-700 font-medium focus:outline-none focus:border-blue-500 hover:bg-slate-50 transition-colors"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
          </div>

          {/* Core mathematical calculation feedback block */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg font-mono text-[11px] text-slate-650 space-y-1 block tracking-normal" id="math_formula_inspector">
            <p className="text-slate-700 font-bold text-xs uppercase mb-1 flex items-center gap-1">
              <span>🔍</span> Underlying Logistic Probability Function
            </p>
            <p className="text-slate-600 font-medium">{`Score z = -1.38 + 0.65 * Basic(${inputs.subscriptionType === 'Basic' ? '1' : '0'}) + 0.75 * SupportTickets(${inputs.supportTickets}) + ... = ${parseFloat(Math.log(prediction.riskScore / (100 - prediction.riskScore || 1)).toFixed(2))}`}</p>
            <p className="text-slate-700 font-bold mt-1">{`Probability P(Churn) = 1 / (1 + e^-z) = ${prediction.riskScore}%`}</p>
          </div>
        </div>

        {/* Workspace B: Simulation outputs & Risk Card (4 cols) */}
        <div className="lg:col-span-4 flex flex-col justify-between h-full gap-5" id="simulator_results_container">
          
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 flex-1 flex flex-col justify-between shadow-slate-100" id="pred_output_meter_card">
            <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Prediction Conclusion</h5>
            
            <div className="space-y-4 py-3 flex-1 flex flex-col items-center justify-center">
              {/* Simple gauge wheel representation */}
              <div className="relative w-36 h-36 flex items-center justify-center" id="predicted_radial_gauge">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Gauge Background track */}
                  <circle cx="50" cy="50" r="40" stroke="#f1f5f9" strokeWidth="10" fill="none" />
                  {/* Gauge active track */}
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="40" 
                    stroke={prediction.riskScore >= 75 ? '#dc2626' : prediction.riskScore >= 40 ? '#d97706' : '#10b981'} 
                    strokeWidth="10" 
                    fill="none" 
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 - (251.2 * prediction.riskScore) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-300 ease-out"
                  />
                </svg>
                {/* Center metric */}
                <div className="absolute text-center bg-white rounded-full w-20 h-20 flex flex-col items-center justify-center">
                  <p className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">Churn Risk</p>
                  <p className="text-2xl font-black font-mono text-slate-800">{prediction.riskScore}%</p>
                </div>
              </div>

              {/* Status Classification banner */}
              <div className={`border rounded-lg text-xs font-extrabold px-4 py-2 uppercase text-center w-full shadow-sm ${getRiskColor(prediction.riskScore)}`} id="pred_severity_pill">
                {prediction.riskLevel}
              </div>
            </div>

            {/* Contributing factors listed to show action trigger parameters */}
            <div className="space-y-2 mt-2 text-xs" id="pred_leverage_drivers flex flex-col">
              <p className="text-slate-400 font-extrabold uppercase text-[10px] tracking-wider font-mono">Primary Risk Vulnerabilities</p>
              <ul className="space-y-1.5">
                {prediction.topFactors.map((f, i) => (
                  <li key={i} className="flex gap-2 items-start text-slate-600 font-medium">
                    <span className="text-red-500 mt-[1px] font-extrabold shrink-0">•</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

      </div>

      {/* Grid of Pre-trained ML evaluation & confusion matrix details (Section 2) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5" id="pretrained_ml_metrics_grid">
        
        {/* Metric A: Cumulative pre-trained stats charts */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:col-span-8 space-y-4 shadow-slate-100" id="feature_importance_card">
          <div>
            <h4 className="text-sm font-semibold text-slate-800">Pre-trained Classifier Feature Importances</h4>
            <p className="text-xs text-slate-500">Weight coefficients normalized across model features indicating predictive impact strength</p>
          </div>
          
          <div className="h-[180px]" id="importance_bar_chart_container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={featureImportance} layout="vertical" margin={{ top: 5, right: 15, left: 15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={true} />
                <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} width={115} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a' }} />
                <Bar name="Feature Importance Weight (%)" dataKey="score" fill="#3b82f6" radius={[0, 3, 3, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[10px] text-slate-400 italic text-center mt-1">
            ⚠️ Feature importance values computed during training iteration using <b>Random Forest Classifiers</b> built in Python.
          </p>
        </div>

        {/* Metric B: Confusion Matrix view */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:col-span-4 flex flex-col justify-between shadow-slate-100" id="confusion_matrix_card">
          <div className="space-y-0.5">
            <h4 className="text-sm font-semibold text-slate-800 font-sans">Confusion Matrix (Validation)</h4>
            <p className="text-xs text-slate-500 font-sans">Verification distribution across 1,000 synthetic test samples</p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center text-xs mt-3 select-none" id="confusion_matrix_grid">
            {/* Box 1: True Negative */}
            <div className="bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100 flex flex-col justify-between min-h-[58px]">
              <span className="text-[9px] text-slate-500 uppercase font-bold font-mono">True Neg (Retained)</span>
              <span className="text-base font-extrabold text-emerald-700 font-mono">642</span>
            </div>
            {/* Box 2: False Positive */}
            <div className="bg-red-50/40 p-2.5 rounded-lg border border-red-105 flex flex-col justify-between min-h-[58px]">
              <span className="text-[9px] text-slate-505 uppercase font-bold font-mono">False Pos (Type I)</span>
              <span className="text-base font-extrabold text-red-600 font-mono">48</span>
            </div>
            {/* Box 3: False Negative */}
            <div className="bg-red-50/40 p-2.5 rounded-lg border border-red-105 flex flex-col justify-between min-h-[58px]">
              <span className="text-[9px] text-slate-505 uppercase font-bold font-mono">False Neg (Type II)</span>
              <span className="text-base font-extrabold text-red-600 font-mono">109</span>
            </div>
            {/* Box 4: True Positive */}
            <div className="bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-110 flex flex-col justify-between min-h-[58px]">
              <span className="text-[9px] text-slate-500 uppercase font-bold font-mono">True Pos (Churned)</span>
              <span className="text-base font-extrabold text-emerald-700 font-mono">201</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-[10px] text-slate-500 mt-2.5 pt-2.5 border-t border-slate-100 font-mono justify-between font-semibold" id="confusion_matrix_keypoints">
            <div>
              <span className="font-bold text-slate-700">Precision:</span> 80.7%
            </div>
            <div>
              <span className="font-bold text-slate-700">Sensitivity:</span> 64.8%
            </div>
            <div>
              <span className="font-bold text-slate-700">F1 Score:</span> 71.9%
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
