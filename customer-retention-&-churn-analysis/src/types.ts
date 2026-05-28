/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Customer {
  id: string;
  gender: 'Male' | 'Female';
  age: number;
  subscriptionType: 'Basic' | 'Standard' | 'Premium';
  joinDate: string;
  lastActiveDate: string;
  monthlyCharges: number;
  totalSpend: number;
  churnStatus: boolean;
  tenure: number; // in months
  supportTickets: number;
  paymentMethod: 'Credit Card' | 'Bank Transfer' | 'PayPal' | 'Electronic Check';
  usageFrequency: 'Low' | 'Medium' | 'High' | 'Very High';
}

export interface CohortData {
  cohortName: string; // e.g., "2025-01"
  size: number;
  retention: number[]; // e.g., [100, 95, 88, 80, ...] (percentages)
}

export interface ChurnPredictionInput {
  age: number;
  subscriptionType: 'Basic' | 'Standard' | 'Premium';
  monthlyCharges: number;
  tenure: number;
  supportTickets: number;
  paymentMethod: 'Credit Card' | 'Bank Transfer' | 'PayPal' | 'Electronic Check';
  usageFrequency: 'Low' | 'Medium' | 'High' | 'Very High';
  gender: 'Male' | 'Female';
}

export interface DashboardFilters {
  subscriptionType: string; // 'all' | subscriptionTypes
  paymentMethod: string; // 'all' | paymentMethods
  usageFrequency: string; // 'all' | usageFrequencies
  gender: string; // 'all' | gender
  ageGroup: string; // 'all' | '18-25' | '26-35' | '36-50' | '51+'
}

export interface CodeFile {
  name: string;
  path: string;
  content: string;
  language: string;
}
