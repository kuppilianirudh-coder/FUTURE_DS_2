/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Customer, CohortData } from '../types';

// Seeded random number generator for predictability
function seededRandom(seed: number) {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

export function generateCustomers(count: number = 1000): Customer[] {
  const customers: Customer[] = [];
  
  const genders: ('Male' | 'Female')[] = ['Male', 'Female'];
  const subscriptionTypes: ('Basic' | 'Standard' | 'Premium')[] = ['Basic', 'Standard', 'Premium'];
  const paymentMethods: ('Credit Card' | 'Bank Transfer' | 'PayPal' | 'Electronic Check')[] = [
    'Credit Card',
    'Bank Transfer',
    'PayPal',
    'Electronic Check'
  ];
  const usageFrequencies: ('Low' | 'Medium' | 'High' | 'Very High')[] = ['Low', 'Medium', 'High', 'Very High'];
  
  const cohorts = [
    '2025-05', '2025-06', '2025-07', '2025-08', 
    '2025-09', '2025-10', '2025-11', '2025-12', 
    '2026-01', '2026-02', '2026-03', '2026-04'
  ];

  for (let i = 0; i < count; i++) {
    const seed = i + 1500;
    const r1 = seededRandom(seed);
    const r2 = seededRandom(seed + 1);
    const r3 = seededRandom(seed + 2);
    const r4 = seededRandom(seed + 3);
    const r5 = seededRandom(seed + 4);
    const r6 = seededRandom(seed + 5);
    const r7 = seededRandom(seed + 6);
    
    const id = `CUST-${10000 + i}`;
    const gender = genders[Math.floor(r1 * genders.length)];
    
    // Age normally distributed around 38, range 18 to 72
    const age = Math.floor(18 + r2 * 55);
    
    // Subscription Plan distribution: Basic (45%), Standard (35%), Premium (20%)
    let subscriptionType: 'Basic' | 'Standard' | 'Premium' = 'Basic';
    if (r3 > 0.45 && r3 <= 0.8) {
      subscriptionType = 'Standard';
    } else if (r3 > 0.8) {
      subscriptionType = 'Premium';
    }
    
    // Choose cohort join month
    const cohortIdx = Math.floor(r4 * cohorts.length);
    const joinCohort = cohorts[cohortIdx];
    const [joinYearStr, joinMonthStr] = joinCohort.split('-');
    const joinYear = parseInt(joinYearStr, 10);
    const joinMonth = parseInt(joinMonthStr, 10);
    
    // Generate signup day
    const signupDay = Math.floor(1 + r5 * 28);
    const joinDate = `${joinCohort}-${signupDay.toString().padStart(2, '0')}`;
    
    // Determine base monthly charges based on plan
    let monthlyCharges = 0;
    if (subscriptionType === 'Basic') {
      monthlyCharges = Math.floor(20 + r6 * 20); // $20 - $40
    } else if (subscriptionType === 'Standard') {
      monthlyCharges = Math.floor(50 + r6 * 30); // $50 - $80
    } else {
      monthlyCharges = Math.floor(90 + r6 * 60); // $90 - $150
    }
    
    // Payment method
    const paymentMethod = paymentMethods[Math.floor(r6 * paymentMethods.length)];
    
    // Base usage frequency and support tickets
    let usageFrequency = usageFrequencies[Math.floor(r7 * usageFrequencies.length)];
    let supportTickets = Math.floor(seededRandom(seed + 8) * 5); // 0 to 4 base
    
    // Establish relationships for Churn risk score
    // Factors increasing churn: High support tickets, high monthly charges, low usage, Basic plan, Electronic Check
    // Factors decreasing churn: Premium plan, high tenure, Credit card/Bank transfer, High/Very High usage
    let churnProbability = 0.15; // baseline
    
    if (subscriptionType === 'Basic') churnProbability += 0.15;
    if (subscriptionType === 'Premium') churnProbability -= 0.08;
    
    if (paymentMethod === 'Electronic Check') churnProbability += 0.20;
    if (paymentMethod === 'Credit Card') churnProbability -= 0.05;
    
    // Support tickets relation
    if (supportTickets >= 3) {
      churnProbability += 0.35;
    } else if (supportTickets === 0) {
      churnProbability -= 0.08;
    }
    
    // Usage frequency relation
    if (usageFrequency === 'Low') {
      churnProbability += 0.30;
      // Low usage often correlates with more support tickets or frustration
      if (r1 > 0.6) supportTickets += 2;
    } else if (usageFrequency === 'Very High') {
      churnProbability -= 0.18;
    } else if (usageFrequency === 'High') {
      churnProbability -= 0.10;
    }
    
    // High monthly charges within subscription type
    const normalMid = subscriptionType === 'Basic' ? 30 : subscriptionType === 'Standard' ? 65 : 120;
    if (monthlyCharges > normalMid) {
      churnProbability += 0.12;
    } else {
      churnProbability -= 0.05;
    }
    
    // Age correlation with churn (older customers churn slightly less)
    if (age > 50) {
      churnProbability -= 0.08;
    } else if (age < 26) {
      churnProbability += 0.08;
    }
    
    // Bound churnProbability
    churnProbability = Math.max(0.01, Math.min(0.99, churnProbability));
    
    // Final Churn status determination
    const finalR = seededRandom(seed + 9);
    const churnStatus = finalR < churnProbability;
    
    // Tenure calculation
    // Max tenure is standard months from join dates until May 2026 (Max 12 months)
    const currentYear = 2026;
    const currentMonth = 5; // May
    
    const maxTenure = (currentYear - joinYear) * 12 + (currentMonth - joinMonth);
    
    let tenure = maxTenure;
    if (churnStatus) {
      // If customer churned, tenure is a random months count less than maxTenure
      tenure = Math.max(1, Math.floor(seededRandom(seed + 10) * maxTenure));
    }
    
    // Total spend calculated from monthly charges and tenure
    const totalSpend = parseFloat((monthlyCharges * tenure).toFixed(2));
    
    // Determine Last Active Date
    let lastActiveDate = '2026-05-28'; // standard for active
    if (churnStatus) {
      // Last active date calculated based on join date + tenure months
      let activeMonth = joinMonth + tenure;
      let activeYear = joinYear;
      while (activeMonth > 12) {
        activeMonth -= 12;
        activeYear += 1;
      }
      const activeDay = Math.floor(1 + seededRandom(seed + 11) * 28);
      lastActiveDate = `${activeYear}-${activeMonth.toString().padStart(2, '0')}-${activeDay.toString().padStart(2, '0')}`;
    }
    
    customers.push({
      id,
      gender,
      age,
      subscriptionType,
      joinDate,
      lastActiveDate,
      monthlyCharges,
      totalSpend,
      churnStatus,
      tenure,
      supportTickets,
      paymentMethod,
      usageFrequency
    });
  }
  
  return customers;
}

// Pre-calculated ML weights (logistic regression style coefficients)
// for churn probability estimation based on synthetic logic
export function calculateCustomerChurnRisk(input: any): { riskScore: number; riskLevel: string; topFactors: string[] } {
  let score = -1.38; // bias constant for base retention

  // Feature 1: Subscription Type (Basic increases, Premium decreases)
  if (input.subscriptionType === 'Basic') score += 0.65;
  if (input.subscriptionType === 'Premium') score -= 0.55;

  // Feature 2: Support Tickets (extremely high impact)
  score += input.supportTickets * 0.75;

  // Feature 3: Usage Frequency (Very high usage lowers risk deeply)
  if (input.usageFrequency === 'Low') score += 1.25;
  if (input.usageFrequency === 'Medium') score += 0.40;
  if (input.usageFrequency === 'High') score -= 0.50;
  if (input.usageFrequency === 'Very High') score -= 1.15;

  // Feature 4: Tenure (Higher tenure lowers churn risk)
  score -= (input.tenure * 0.18);

  // Feature 5: Monthly Charges (Very high charges increases churn risk)
  if (input.subscriptionType === 'Basic' && input.monthlyCharges > 32) score += 0.45;
  if (input.subscriptionType === 'Standard' && input.monthlyCharges > 68) score += 0.45;
  if (input.subscriptionType === 'Premium' && input.monthlyCharges > 125) score += 0.45;

  // Feature 6: Payment Method (Electronic Check increases risk)
  if (input.paymentMethod === 'Electronic Check') score += 0.85;
  if (input.paymentMethod === 'Credit Card') score -= 0.35;

  // Feature 7: Age (Older is slightly better retention)
  if (input.age < 26) score += 0.35;
  if (input.age > 50) score -= 0.45;

  // Logistic function (sigmoid)
  const probability = 1 / (1 + Math.exp(-score));
  const pctRisk = Math.round(probability * 100);

  let riskLevel = 'Low Churn Risk';
  if (pctRisk >= 75) {
    riskLevel = 'Critical Churn Risk';
  } else if (pctRisk >= 40) {
    riskLevel = 'Medium Churn Risk';
  }

  // Calculate top risk contributors
  const factors: { text: string; val: number }[] = [];
  if (input.supportTickets >= 3) factors.push({ text: `Frequent support inquiries (${input.supportTickets} tickets)`, val: 3 });
  if (input.usageFrequency === 'Low') factors.push({ text: 'Low service engagement', val: 2.8 });
  if (input.paymentMethod === 'Electronic Check') factors.push({ text: 'Selected manual payment (Electronic Check)', val: 2 });
  if (input.tenure <= 3) factors.push({ text: `Low tenure duration (${input.tenure} months)`, val: 2.3 });
  if (input.subscriptionType === 'Basic') factors.push({ text: 'Basic plan pricing tier characteristics', val: 1.2 });
  
  if (input.subscriptionType === 'Basic' && input.monthlyCharges > 32) factors.push({ text: 'High pricing relative to Basic level', val: 1.4 });
  if (input.subscriptionType === 'Standard' && input.monthlyCharges > 68) factors.push({ text: 'High pricing relative to Standard level', val: 1.4 });
  if (input.subscriptionType === 'Premium' && input.monthlyCharges > 125) factors.push({ text: 'High pricing relative to Premium level', val: 1.4 });
  
  if (input.age < 26) factors.push({ text: 'Demographic group (Age under 26)', val: 1 });

  // Sort and pick top 3
  const topFactorsList = factors
    .sort((a, b) => b.val - a.val)
    .map(f => f.text)
    .slice(0, 3);
    
  if (topFactorsList.length === 0) {
    topFactorsList.push('Healthy overall account factors');
  }

  return {
    riskScore: pctRisk,
    riskLevel,
    topFactors: topFactorsList
  };
}

export function generateCohorts(customers: Customer[]): CohortData[] {
  // Signup cohorts
  const cohortsList = [
    '2025-05', '2025-06', '2025-07', '2025-08', 
    '2025-09', '2025-10', '2025-11', '2025-12', 
    '2026-01', '2026-02', '2026-03', '2026-04'
  ];

  const results: CohortData[] = [];

  cohortsList.forEach(cName => {
    // Customers joining in this month (joinDate matches YYYY-MM)
    const cohortCustomers = customers.filter(cust => cust.joinDate.startsWith(cName));
    const size = cohortCustomers.length;
    
    if (size === 0) return;

    // Calculate maximum age of this cohort in months (e.g. 2025-05 to 2026-05 is 12)
    const [cYear, cMonth] = cName.split('-').map(x => parseInt(x, 10));
    const maxAge = (2026 - cYear) * 12 + (5 - cMonth); // limit cohort retention index

    const retention: number[] = [100]; // Month 0 is always 100%

    for (let month = 1; month <= 12; month++) {
      if (month > maxAge) {
        break; // Future months not occurred yet
      }

      // Customer is retained in month X if they aren't churned, OR if churned, their tenure is >= month
      const retainedInMonth = cohortCustomers.filter(cust => {
        if (!cust.churnStatus) return true; // retained overall
        return cust.tenure >= month; // churned but occurred after this month
      });

      const retentionPct = Math.round((retainedInMonth.length / size) * 1000) / 10;
      retention.push(retentionPct);
    }

    results.push({
      cohortName: cName,
      size,
      retention
    });
  });

  return results;
}
