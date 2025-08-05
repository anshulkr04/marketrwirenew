import React from 'react';
import { FilterCategory, GrowthRange, MarketCapRange } from './types';

export const RoutesPath = {
  DASHBOARD: '/dashboard',
  SAVED: '/saved',
  WATCHLIST: '/watchlist',
  MARKET_FEED: '/market-feed',
  SMART_MONEY: '/smart-money',
  SEARCH: '/search',
  MANAGE_INVESTORS: '/manage-investors',
  INVESTOR_PROFILE_BASE: '/smart-money', // Base path for constructing links
  INVESTOR_PROFILE: '/smart-money/:investorId', // Dynamic route for specific investors
  COMPANY_PAGE_BASE: '/company',
  COMPANY_PAGE: '/company/:companyId',
  CATEGORY_PAGE_BASE: '/category',
  CATEGORY_PAGE: '/category/:categoryValue',
  CATEGORY_GUIDE_BASE: '/category-guide',
  CATEGORY_GUIDE: '/category-guide/:categoryValue',
  DEMERGER_GUIDE: '/category-guide/DEMERGER',
};

interface NavItemType {
  name: string;
  path: string;
  icon: React.ReactNode;
  activeIcon: React.ReactNode;
  pageId: string;
}

export const TABS_CONFIG_MARKET_FEED = [
    { key: 'announcements', name: 'Announcements' },
    { key: 'financial-results', name: 'Financial Results' },
    { key: 'concall-transcripts', name: 'Concall Transcripts' },
    { key: 'investor-presentations', name: 'Investor Presentations' },
    { key: 'annual-reports', name: 'Annual Reports' },
    { key: 'bulk-block-deals', name: 'Bulk & Block Deals' },
    { key: 'insider-trades', name: 'Insider Trades' },
    { key: 'corporate-actions', name: 'Corporate Actions' },
];

export const TABS_CONFIG_SAVED = [
    { key: 'announcements', name: 'Announcements' },
    { key: 'financial-results', name: 'Financial Results' },
    { key: 'concall-transcripts', name: 'Concall Transcripts' },
    { key: 'investor-presentations', name: 'Investor Presentations' },
    { key: 'annual-reports', name: 'Annual Reports' },
    { key: 'bulk-block-deals', name: 'Bulk & Block Deals' },
    { key: 'insider-trades', name: 'Insider Trades' },
    { key: 'corporate-actions', name: 'Corporate Actions' },
];

export const TABS_CONFIG_SMART_MONEY = [
    { key: 'announcements', name: 'Announcements' },
    { key: 'bulk-block-deals', name: 'Bulk & Block Deals' },
];

export const SMART_ALERTS_TOOLTIP = "AI analyzes each announcement for relevance before sending. Typical delivery: 2-3 minutes after publication. Benefits: Filters out noise, highlights key impacts, adds intelligent context.";

export const NavItems: NavItemType[] = [
  { name: 'Dashboard', path: RoutesPath.DASHBOARD, icon: <IconLayoutDashboard className="w-5 h-5" />, activeIcon: <IconLayoutDashboardFilled className="w-5 h-5" />, pageId: 'dashboard' },
  { name: 'Search', path: RoutesPath.SEARCH, icon: <IconSearch className="w-5 h-5" />, activeIcon: <IconSearchFilled className="w-5 h-5" />, pageId: 'search' },
  { name: 'Saved', path: RoutesPath.SAVED, icon: <IconBookmark className="w-5 h-5" />, activeIcon: <IconBookmarkFilled className="w-5 h-5" />, pageId: 'saved' },
  { name: 'Market Feed', path: RoutesPath.MARKET_FEED, icon: <IconChartBar className="w-5 h-5" />, activeIcon: <IconChartBarFilled className="w-5 h-5" />, pageId: 'market_feed' },
  { name: 'Smart Money', path: RoutesPath.SMART_MONEY, icon: <IconUsers className="w-5 h-5" />, activeIcon: <IconUsersFilled className="w-5 h-5" />, pageId: 'smart_money' },
];

export const MarketCapFilterOptions: MarketCapRange[] = [
    { label: "Large Cap (> ₹20,000 Cr)", value: { min: 20000, max: null } },
    { label: "Mid Cap (₹5,000 - ₹20,000 Cr)", value: { min: 5000, max: 20000 } },
    { label: "Small Cap (₹500 - ₹5,000 Cr)", value: { min: 500, max: 5000 } },
    { label: "Micro Cap (₹100 - ₹500 Cr)", value: { min: 100, max: 500 } },
    { label: "Nano Cap (< ₹100 Cr)", value: { min: null, max: 100 } }
];

export const GrowthFilterOptions: GrowthRange[] = [
    { label: "High Growth (> 25%)", value: { min: 25, max: null } },
    { label: "Strong Growth (15% - 25%)", value: { min: 15, max: 25 } },
    { label: "Moderate Growth (5% - 15%)", value: { min: 5, max: 15 } },
    { label: "Low Growth (0% - 5%)", value: { min: 0, max: 5 } },
    { label: "Negative Growth (< 0%)", value: { min: null, max: 0 } }
];

export const SectorFilterData: FilterCategory[] = [
  { name: "Technology & Telecom", expanded: false, subCategories: [
      { name: "IT Software & Services", value: "IT_SOFTWARE_SERVICES", count: 0 },
      { name: "Hardware", value: "HARDWARE", count: 0 },
      { name: "Telecom", value: "TELECOM", count: 0 },
      { name: "Fintech", value: "FINTECH", count: 0 }
  ]},
  { name: "Financial Services", expanded: false, subCategories: [
      { name: "Banking", value: "BANKING", count: 0 },
      { name: "Insurance", value: "INSURANCE", count: 0 },
      { name: "Capital Markets", value: "CAPITAL_MARKETS", count: 0 },
      { name: "Finance", value: "FINANCE", count: 0 }
  ]},
  { name: "Healthcare", expanded: false, subCategories: [
      { name: "Healthcare Services", value: "HEALTHCARE_SERVICES", count: 0 },
      { name: "Pharma & Biotech", value: "PHARMA_BIOTECH", count: 0 },
      { name: "Medical Equipment", value: "MEDICAL_EQUIPMENT", count: 0 }
  ]},
  { name: "Industrial", expanded: false, subCategories: [
      { name: "Manufacturing", value: "MANUFACTURING", count: 0 },
      { name: "Electrical Equipment", value: "ELECTRICAL_EQUIPMENT", count: 0 },
      { name: "Engineering", value: "ENGINEERING", count: 0 },
      { name: "Aerospace & Defense", value: "AEROSPACE_DEFENSE", count: 0 }
  ]},
  { name: "Materials", expanded: false, subCategories: [
      { name: "Metals & Mining", value: "METALS_MINING", count: 0 },
      { name: "Chemicals", value: "CHEMICALS", count: 0 },
      { name: "Construction Materials", value: "CONSTRUCTION_MATERIALS", count: 0 },
      { name: "Paper & Forest", value: "PAPER_FOREST", count: 0 }
  ]},
  { name: "Energy", expanded: false, subCategories: [
      { name: "Oil & Gas", value: "OIL_GAS", count: 0 },
      { name: "Power & Utilities", value: "POWER_UTILITIES", count: 0 },
      { name: "Alternative Energy", value: "ALTERNATIVE_ENERGY", count: 0 }
  ]},
  { name: "Consumer", expanded: false, subCategories: [
      { name: "Food & Beverages", value: "FOOD_BEVERAGES", count: 0 },
      { name: "Consumer Durables", value: "CONSUMER_DURABLES", count: 0 },
      { name: "Personal Care", value: "PERSONAL_CARE", count: 0 },
      { name: "Retail", value: "RETAIL", count: 0 },
      { name: "Textiles", value: "TEXTILES", count: 0 }
  ]},
  { name: "Transportation", expanded: false, subCategories: [
      { name: "Automotive", value: "AUTOMOTIVE", count: 0 },
      { name: "Transport Services", value: "TRANSPORT_SERVICES", count: 0 },
      { name: "Infrastructure", value: "INFRASTRUCTURE", count: 0 }
  ]},
  { name: "Real Estate", expanded: false, subCategories: [
      { name: "Real Estate", value: "REAL_ESTATE", count: 0 },
      { name: "Construction", value: "CONSTRUCTION", count: 0 }
  ]},
  { name: "Agriculture", expanded: false, subCategories: [
      { name: "Agriculture", value: "AGRICULTURE", count: 0 },
      { name: "Fertilizers", value: "FERTILIZERS", count: 0 },
      { name: "Commodities", value: "COMMODITIES", count: 0 }
  ]},
  { name: "Media", expanded: false, subCategories: [
      { name: "Media & Publishing", value: "MEDIA_PUBLISHING", count: 0 },
      { name: "Entertainment", value: "ENTERTAINMENT", count: 0 }
  ]}
];


export const FilterCategoriesData: FilterCategory[] = [
    {
        name: "Key Documents & Meetings",
        expanded: true,
        subCategories: [
            { name: "Annual Report", value: "ANNUAL_REPORT", count: 0 },
            { name: "Investor/Analyst Meet", value: "INVESTOR_MEET", count: 0 },
            { name: "Investor Presentation", value: "INVESTOR_PRESENTATION", count: 0 },
            { name: "Concall Transcript", value: "CONCALL_TRANSCRIPT", count: 0 }
        ]
    },
    {
        name: "Corporate Actions",
        expanded: false,
        subCategories: [
            { name: "Mergers/Acquisitions", value: "MERGERS_ACQUISITIONS", count: 0 },
            { name: "Bonus/Stock Split", value: "BONUS_SPLIT", count: 0 },
            { name: "Divestitures", value: "DIVESTITURES", count: 0 },
            { name: "Buyback", value: "BUYBACK", count: 0 },
            { name: "Consolidation of Shares", value: "CONSOLIDATION_SHARES", count: 0 },
            { name: "Demerger", value: "DEMERGER", count: 0 },
            { name: "Joint Ventures", value: "JOINT_VENTURES", count: 0 },
            { name: "Incorporation/Cessation of Subsidiary", value: "SUBSIDIARY_CHANGE", count: 0 },
            { name: "Open Offer", value: "OPEN_OFFER", count: 0 }
        ]
    },
    {
        name: "Capital & Financing",
        expanded: false,
        subCategories: [
            { name: "Fundraise - Rights Issue", value: "FUNDRAISE_RIGHTS", count: 0 },
            { name: "Fundraise - Preferential Issue", value: "FUNDRAISE_PREFERENTIAL", count: 0 },
            { name: "Increase in Share Capital", value: "INCREASE_SHARE_CAPITAL", count: 0 },
            { name: "Fundraise - QIP", value: "FUNDRAISE_QIP", count: 0 },
            { name: "DRHP", value: "DRHP", count: 0 },
            { name: "Reduction in Share Capital", value: "REDUCTION_SHARE_CAPITAL", count: 0 },
            { name: "Debt & Financing", value: "DEBT_FINANCING", count: 0 },
            { name: "Debt Reduction", value: "DEBT_REDUCTION", count: 0 },
            { name: "Interest Rates Updates", value: "INTEREST_RATE_UPDATE", count: 0 },
            { name: "One Time Settlement (OTS)", value: "OTS", count: 0 }
        ]
    },
    {
        name: "Strategic & Business Operations",
        expanded: false,
        subCategories: [
            { name: "Agreements/MoUs", value: "AGREEMENTS_MOUS", count: 0 },
            { name: "Expansion", value: "EXPANSION", count: 0 },
            { name: "Operational Update", value: "OPERATIONAL_UPDATE", count: 0 },
            { name: "New Order", value: "NEW_ORDER", count: 0 },
            { name: "New Product", value: "NEW_PRODUCT", count: 0 },
            { name: "Factory Closure", value: "FACTORY_CLOSURE", count: 0 },
            { name: "Disruption of Operations", value: "OPERATIONS_DISRUPTION", count: 0 },
            { name: "PLI Scheme", value: "PLI_SCHEME", count: 0 }
        ]
    },
    {
        name: "Financial Reporting & Ratings",
        expanded: false,
        subCategories: [
            { name: "Financial Results", value: "FINANCIAL_RESULTS", count: 0 },
            { name: "Credit Rating", value: "CREDIT_RATING", count: 0 }
        ]
    },
    {
        name: "Regulatory & Legal",
        expanded: false,
        subCategories: [
            { name: "Regulatory Approvals/Orders", value: "REGULATORY_APPROVALS", count: 0 },
            { name: "USFDA", value: "USFDA", count: 0 },
            { name: "Global Pharma Regulation", value: "GLOBAL_PHARMA_REGULATION", count: 0 },
            { name: "Litigation & Notices", value: "LITIGATION_NOTICES", count: 0 },
            { name: "Insolvency and Bankruptcy", value: "IBC", count: 0 },
            { name: "Anti-dumping Duty", value: "ANTI_DUMPING", count: 0 },
            { name: "Delisting", value: "DELISTING", count: 0 },
            { name: "Trading Suspension", value: "TRADING_SUSPENSION", count: 0 },
            { name: "Clarifications/Confirmations", value: "CLARIFICATIONS", count: 0 }
        ]
    },
    {
        name: "Corporate Governance & Admin",
        expanded: false,
        subCategories: [
            { name: "Change in KMP", value: "CHANGE_KMP", count: 0 },
            { name: "Name Change", value: "NAME_CHANGE", count: 0 },
            { name: "Demise of KMP", value: "DEMISE_KMP", count: 0 },
            { name: "Change in Address", value: "ADDRESS_CHANGE", count: 0 },
            { name: "Change in MOA", value: "MOA_CHANGE", count: 0 }
        ]
    }
];


// Icons (Tabler Icons style)
// New filled icons for active nav state
export function IconLayoutDashboardFilled(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 4h6v8H4zM4 16h6v4H4zM14 12h6v8h-6zM14 4h6v4h-6z" />
    </svg>
  );
}

export function IconSearchFilled(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

export function IconBellFilled(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M10 5a2 2 0 0 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3H4a4 4 0 0 0 2-3v-3a7 7 0 0 1 4-6M9 17v1a3 3 0 0 0 6 0v-1" />
    </svg>
  );
}

export function IconChartBarFilled(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 12h1m8-9v18m8-14v14M11 6h1M7 12h1M3 6.005L3.005 6M7 6.005L7.005 6" />
    </svg>
  );
}

export function IconUsersFilled(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0" />
      <path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      <path d="M21 21v-2a4 4 0 0 0-3-3.85" />
    </svg>
  );
}

export function IconLayoutDashboard(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 4h6v8H4zM4 16h6v4H4zM14 12h6v8h-6zM14 4h6v4h-6z" />
    </svg>
  );
}

export function IconBookmark(props: React.SVGProps<SVGSVGElement>) { // Outline version
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export function IconBookmarkFilled(props: React.SVGProps<SVGSVGElement>) { // Filled version
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}


export function IconListDetails(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M13 5h8M13 9h5M13 15h8M13 19h5M3 4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4zm0 12a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4z" />
    </svg>
  );
}

export function IconBell(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M10 5a2 2 0 0 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3H4a4 4 0 0 0 2-3v-3a7 7 0 0 1 4-6M9 17v1a3 3 0 0 0 6 0v-1" />
    </svg>
  );
}

export function IconChartBar(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 12h1m8-9v18m8-14v14M11 6h1M7 12h1M3 6.005L3.005 6M7 6.005L7.005 6" />
    </svg>
  );
}

export function IconUsers(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 3.13a4 4 0 0 1 0 7.75M21 21v-2a4 4 0 0 0-3-3.85" />
    </svg>
  );
}

export function IconUserPlus(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <line x1="20" y1="8" x2="20" y2="14" />
      <line x1="17" y1="11" x2="23" y2="11" />
    </svg>
  );
}

export function IconStar(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z"/>
    </svg>
  );
}

export function IconStarFilled(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z"/>
    </svg>
  );
}

export function IconSearch(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

export function IconRefresh(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 11A8.1 8.1 0 0 0 4.5 9M4 5v4h4M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" />
    </svg>
  );
}

export function IconDots(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </svg>
  );
}

export function IconSettings(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M19.44 12.99c.04-.32.06-.64.06-.99s-.02-.67-.06-.99L21.5 9.3c.18-.14.24-.41.12-.62l-2-3.46c-.12-.22-.39-.29-.61-.21l-2.49 1c-.52-.39-1.08-.73-1.69-.98l-.38-2.65A.488.488 0 0014 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.23-.08-.49 0-.61.21l-2 3.46c-.12.22-.07.49.12.62l2.06 1.65c-.04.32-.06.67-.06.99s.02.67.06.99L2.5 14.7c-.18.14-.24.41-.12.62l2 3.46c.12.22.39.29.61.21l2.49-1c.52.39 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0,.46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.23.08.49 0,.61-.21l2-3.46c.12-.22-.07-.49-.12-.62l-2.06-1.65zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z"/>
    </svg>
  );
}

export function IconChevronDown(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export function IconChevronUp(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="18 15 12 9 6 15" />
    </svg>
  );
}

export function IconSelector(props: React.SVGProps<SVGSVGElement>) {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M8 9l4 -4l4 4" />
        <path d="M16 15l-4 4l-4 -4" />
      </svg>
    );
}

export function IconPlus(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
    );
}

export function IconX(props: React.SVGProps<SVGSVGElement>) {
    const { fill = "none", stroke = "currentColor", ...otherProps } = props;
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill={fill} stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...otherProps}>
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    );
}

export function IconEdit(props: React.SVGProps<SVGSVGElement>) { // Used for "View/Edit Note"
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

export function IconMessageCircle(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
    );
}

export function IconCheck(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function IconMenu2(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
    </svg>
  );
}

export function IconFilter(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  );
}

export function IconFilterFilled(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" {...props}>
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  );
}

export function IconShare(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <polyline points="16 6 12 2 8 6" />
      <line x1="12" y1="2" x2="12" y2="15" />
    </svg>
  );
}

export function IconDownload(props: React.SVGProps<SVGSVGElement>) { // Can be used for Export List
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

export function IconCalendar(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

export function IconDatabase(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
  );
}

export function IconSparkles(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9.5 2.5l1.64 3.36L15 7.5l-3.86 1.64L9.5 12.5l-1.64-3.36L4 7.5l3.86-1.64L9.5 2.5zM18 10l.82 1.68L20.5 12.5l-1.68.82L18 15l-.82-1.68L15.5 12.5l1.68-.82L18 10zM14 18l.82 1.68L16.5 20.5l-1.68.82L14 23l-.82-1.68L11.5 20.5l1.68-.82L14 18z"/>
    </svg>
  );
}

export function IconTrash(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  );
}

export function IconTarget(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

export function IconExternalLink(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

export function IconFileImport(props: React.SVGProps<SVGSVGElement>) { // CSV Import
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M14 3v4a1 1 0 0 0 1 1h4" />
      <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" />
      <path d="M12 11v6" />
      <path d="M9.5 13.5l2.5 -2.5l2.5 2.5" />
    </svg>
  );
}

export function IconEye(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
      <path d="M21 12c-2.76 4 -7.24 6 -9 6s-6.24 -2 -9 -6c2.76 -4 7.24 -6 9 -6s6.24 2 9 6" />
    </svg>
  );
}

export function IconBolt(props: React.SVGProps<SVGSVGElement>) { // For Smart Alerts
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

export function IconInfoCircle(props: React.SVGProps<SVGSVGElement>) { // For tooltips
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

export function IconLoader(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

export function IconBuilding(props: React.SVGProps<SVGSVGElement>) { // For company icon
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <rect x="4" y="4" width="16" height="18" rx="2" ry="2" />
        <path d="M9 22v-4h6v4" />
        <path d="M8 6h.01" />
        <path d="M16 6h.01" />
        <path d="M12 6h.01" />
        <path d="M12 10h.01" />
        <path d="M12 14h.01" />
        <path d="M16 10h.01" />
        <path d="M16 14h.01" />
        <path d="M8 10h.01" />
        <path d="M8 14h.01" />
    </svg>
  );
}


export function IconPlusCircle(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="16" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  );
}

export function IconUpload(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

export function IconBrandWhatsapp(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 21l1.65 -3.8a9 9 0 1 1 3.4 2.9l-5.05 .9" />
      <path d="M9 10a.5 .5 0 0 0 1 0v-1a.5 .5 0 0 0 -1 0v1a5 5 0 0 0 5 5h1a.5 .5 0 0 0 0 -1h-1a.5 .5 0 0 0 0 1" />
    </svg>
  );
}

export function IconMail(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <polyline points="3 7 12 13 21 7" />
    </svg>
  );
}

export function IconBellOff(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M10 5a2 2 0 0 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3H4a4 4 0 0 0 2-3v-3a7 7 0 0 1 1.27 -4.14M9 17v1a3 3 0 0 0 6 0v-1" />
      <line x1="3" y1="3" x2="21" y2="21" />
    </svg>
  );
}

export function IconMessageCircle2(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
        </svg>
    );
}

export function IconChevronRight(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <polyline points="9 18 15 12 9 6" />
        </svg>
    );
}

export function IconCheckCircle(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
      <path d="M9 12l2 2l4 -4" />
    </svg>
  );
}

export function IconAlertCircle(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
      <path d="M12 8l0 4" />
      <path d="M12 16l.01 0" />
    </svg>
  );
}

export function IconTrendingUp(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 17l6 -6l4 4l8 -8" />
      <path d="M14 7l7 0l0 7" />
    </svg>
  );
}

export function IconFileText(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M14 3v4a1 1 0 0 0 1 1h4" />
      <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" />
      <path d="M9 9l1 0" /><path d="M9 13l6 0" /><path d="M9 17l6 0" />
    </svg>
  );
}

export function IconClock(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
      <path d="M12 12l0 -4" />
      <path d="M12 12l3 2" />
    </svg>
  );
}

export function IconDollarSign(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M16.7 8a3 3 0 0 0 -2.7 -2h-4a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6h-4a3 3 0 0 1 -2.7 -2" />
      <path d="M12 3v3m0 12v3" />
    </svg>
  );
}

export function IconBookOpen(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 5a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2v-10z" />
      <path d="M14 3v14" />
    </svg>
  );
}