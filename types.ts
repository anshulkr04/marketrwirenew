import React from 'react';

export interface User {
  id: number;
  email: string;
  full_name: string;
  subscription_tier: 'free' | 'premium' | 'trial';
}

export enum Sentiment {
  Positive = 'POSITIVE',
  Negative = 'NEGATIVE',
  Neutral = 'NEUTRAL',
}

export interface Company {
  id: number;
  company_name: string;
  isin: string;
  bse_code?: string | null;
  nse_code?: string | null;
  industry_id?: number;
  sector?: string;
  industry?: string;
  is_sme: boolean;
  market_cap_cr?: number;
  is_active: boolean;
  profile?: string;
}

export interface StockPrice {
    price: number;
    change: number;
    changePercent: number;
    lastUpdated: string;
}

export interface AnnouncementItem {
  id: number;
  company_id: number;
  company: Company; // Hydrated for frontend use
  source_url: string;
  headline: string;
  category_value: string;
  ai_summary?: string;
  ai_sentiment: Sentiment;
  published_at: string; // ISO 8601 format
  mentioned_investor_ids?: number[]; // New field to link investors
  isSaved?: boolean; // Derived from saved_items
  notes?: string; // Derived from saved_items
}

export interface FinancialResult {
    id: number; // This is the ID of the financial_results record
    announcement_id: number;
    company_id: number;
    company: Company; // Hydrated
    announcement: AnnouncementItem, // Hydrated
    period: string; // e.g., 'Q4FY25'
    sales_current: number;
    sales_previous_year_period: number;
    sales_previous_quarter?: number;
    pat_current: number;
    pat_previous_year_period: number;
    pat_previous_quarter?: number;
    isSaved?: boolean; // Derived state
    notes?: string; // Derived state
}

export interface ConcallTranscript {
    id: number;
    company_id: number;
    company: Company;
    period: string;
    date: string;
    analysts: { name: string; firm: string; }[];
    ai_summary: string;
    source_url: string;
    mentioned_investor_ids?: number[];
    isSaved?: boolean;
    notes?: string;
}

export interface InvestorPresentation {
    id: number;
    company_id: number;
    company: Company;
    period: string;
    date: string;
    ai_summary: string;
    source_url: string;
    isSaved?: boolean;
    notes?: string;
}

export interface AnnualReport {
    id: number;
    company_id: number;
    company: Company;
    financial_year: string;
    date: string; // Added to support date filtering/sorting
    sales_current_year: number;
    sales_previous_year: number;
    pat_current_year: number;
    pat_previous_year: number;
    ai_summary: string;
    source_url: string;
    isSaved?: boolean;
    notes?: string;
}

export interface CorporateActionItem {
    id: number;
    company_id: number;
    company: Company;
    action_type: string;
    details: string;
    date: string;
    source_url: string;
    isSaved?: boolean;
    notes?: string;
}

export interface Investor {
  id: number;
  primary_name: string;
  aliases?: string[];
}

export type AlertPreference = 'instant' | 'daily' | 'none';

export interface Watchlist {
  id: number;
  user_id: number;
  name: string;
  is_smart_alerts: boolean;
  alert_preference: AlertPreference;
  companies: number[]; // company IDs from watchlist_companies
  categories: string[]; // category_value strings from watchlist_categories
  superInvestors: number[]; // investor IDs from watchlist_investors
  count?: number;
}

export interface LargeDeal {
    id: number;
    company_id: number;
    company: Company; // hydrated
    deal_date: string; // YYYY-MM-DD
    deal_type: 'BULK' | 'BLOCK' | 'INSIDER';
    transaction_type: 'BUY' | 'SELL' | 'PLEDGE_CREATED'; // and others
    entity_name: string;
    linked_investor_id?: number;
    investor?: Investor; // hydrated
    quantity: number;
    avg_price: number;
    value_cr: number;
    holdings_pre_pct?: number;
    holdings_post_pct?: number;
    isSaved?: boolean;
    notes?: string;
}

export type SavedItemType = 'ANNOUNCEMENT' | 'FINANCIAL_RESULT' | 'LARGE_DEAL' | 'CONCALL_TRANSCRIPT' | 'INVESTOR_PRESENTATION' | 'ANNUAL_REPORT' | 'CORPORATE_ACTION';
export type SavedItemContent = AnnouncementItem | FinancialResult | LargeDeal | ConcallTranscript | InvestorPresentation | AnnualReport | CorporateActionItem;

export interface SavedItem {
  id: number; // This is the ID of the saved_items record itself
  user_id: number;
  item_type: SavedItemType;
  related_announcement_id?: number; // Maps to AnnouncementItem.id
  related_market_data_id?: number; // Maps to FinancialResult.id, ConcallTranscript.id, etc.
  related_deal_id?: number; // Maps to LargeDeal.id
  note?: string;
  saved_at: string; // ISO 8601 format
  content: SavedItemContent;
  
  eventDate: string; 
  priceChangeSinceSaved?: string | React.ReactNode; // New field for the UI
}

export interface FilterCategory {
  name: string; // Super category name
  subCategories: { name: string; value: string; count: number; checked?: boolean }[]; // name is label, value is schema value
  allChecked?: boolean; // Super category allChecked
  expanded?: boolean;
}

export interface MarketCapRange {
  label: string;
  value: {
    min: number | null;
    max: number | null;
  };
}

export interface GrowthRange {
  label: string;
  value: {
    min: number | null;
    max: number | null;
  };
}


export type PageName = 'dashboard' | 'saved' | 'watchlist' | 'market_feed' | 'smart_money' | 'company_page' | 'not_found' | 'manage_investors' | 'search' | 'category_page' | 'category_guide';

// Aliases for dashboard items derived from announcements
export type CorporateAction = AnnouncementItem;
export type KeyDocument = AnnouncementItem;

// Used in pages that display multiple types of data items, like MarketDataPage or WatchlistPage feeds
export type AnyItem = FinancialResult | ConcallTranscript | InvestorPresentation | AnnualReport | CorporateActionItem | LargeDeal | AnnouncementItem | Company | Investor;