import { Company, Investor, Watchlist, AnnouncementItem, Sentiment, SavedItem, LargeDeal, FinancialResult, KeyDocument, ConcallTranscript, InvestorPresentation, AnnualReport, CorporateActionItem, StockPrice } from '../types';
import { FilterCategoriesData } from '../constants';

export const mockCompanies: Company[] = [
  { id: 1, company_name: 'Reliance Industries Ltd', isin: 'INE002A01018', nse_code: 'RELIANCE', bse_code: '500325', sector: 'OIL_GAS', industry: 'Oil & Gas', market_cap_cr: 2000000, is_sme: false, is_active: true, profile: 'Reliance Industries Limited is a Fortune 500 company and the largest private sector corporation in India. Its activities span hydrocarbon exploration and production, petroleum refining and marketing, petrochemicals, retail, and telecommunications. The company is known for its major presence in the Indian market and its continuous expansion into new sectors.' },
  { id: 2, company_name: 'Tata Consultancy Services Ltd', isin: 'INE467B01029', nse_code: 'TCS', bse_code: '532540', sector: 'IT_SOFTWARE_SERVICES', industry: 'IT Software & Services', market_cap_cr: 1500000, is_sme: false, is_active: true, profile: 'Tata Consultancy Services is an Indian multinational information technology services and consulting company. It is a part of the Tata Group and operates in 149 locations across 46 countries. TCS is the largest Indian company by market capitalization.' },
  { id: 3, company_name: 'HDFC Bank Ltd', isin: 'INE040A01034', nse_code: 'HDFCBANK', bse_code: '500180', sector: 'BANKING', industry: 'Banking', market_cap_cr: 1200000, is_sme: false, is_active: true, profile: 'HDFC Bank Limited is an Indian banking and financial services company headquartered in Mumbai, Maharashtra. It is India\'s largest private sector bank by assets and by market capitalization as of April 2021. It has a base of 1,20,000 permanent employees as of 30 June 2021.' },
  { id: 4, company_name: 'Infosys Ltd', isin: 'INE009A01021', nse_code: 'INFY', bse_code: '500209', sector: 'IT_SOFTWARE_SERVICES', industry: 'IT Software & Services', market_cap_cr: 700000, is_sme: false, is_active: true, profile: 'Infosys Limited is an Indian multinational corporation that provides business consulting, information technology and outsourcing services. The company is headquartered in Bangalore, Karnataka, India. Infosys is the second-largest Indian IT company after Tata Consultancy Services.'},
  { id: 5, company_name: 'ICICI Bank Ltd', isin: 'INE090A01021', nse_code: 'ICICIBANK', bse_code: '532174', sector: 'BANKING', industry: 'Banking', market_cap_cr: 800000, is_sme: false, is_active: true, profile: 'ICICI Bank Limited is an Indian multinational banking and financial services company with its registered office in Vadodara, Gujarat, and corporate office in Mumbai, Maharashtra. It offers a wide range of banking products and financial services for corporate and retail customers through a variety of delivery channels and through its group companies.' },
  { id: 6, company_name: 'New India Assurance Company Ltd', isin: 'INE450A01011', nse_code: 'NIACL', bse_code: '540755', sector: 'INSURANCE', industry: 'Insurance', market_cap_cr: 40000, is_sme: false, is_active: true, profile: 'New India Assurance is a leading global insurance group, with offices and branches throughout India and various other countries.' },
  { id: 7, company_name: 'Indo Farm Equipment Ltd', isin: 'INE021A01011', nse_code: 'INDOFARM', bse_code: null, sector: 'MANUFACTURING', industry: 'Manufacturing', market_cap_cr: 450, is_sme: true, is_active: true, profile: 'Indo Farm Equipment Limited is an Indian tractor and crane manufacturing company based in Himachal Pradesh. The company was founded in 1994 and is one of the leading tractor brands in India.' },
  { id: 8, company_name: 'Lupin Ltd', isin: 'INE326A01037', nse_code: 'LUPIN', bse_code: '500257', sector: 'PHARMA_BIOTECH', industry: 'Pharma & Biotech', market_cap_cr: 75000, is_sme: false, is_active: true, profile: 'Lupin Limited is an Indian multinational pharmaceutical company based in Mumbai, Maharashtra, India. It is one of the largest generic pharmaceutical companies by revenue globally.' },
  { id: 9, company_name: 'RattanIndia Power Ltd', isin: 'INE699K01014', nse_code: 'RTNPOWER', bse_code: '533122', sector: 'POWER_UTILITIES', industry: 'Power & Utilities', market_cap_cr: 8000, is_sme: false, is_active: true, profile: 'Rattanindia Power Limited is a power generation company, which is engaged in the business of dealing in power generation, distribution, trading and transmission and other ancillary and incidental activities.' },
  { id: 10, company_name: 'Royal India Corporation Ltd', isin: 'INE326A01038', nse_code: 'ROYALIND', bse_code: '512047', sector: 'FINANCE', industry: 'Finance', market_cap_cr: 80, is_sme: true, is_active: true, profile: 'Royal India Corporation Limited is engaged in the business of trading of bullion and investments. The company\'s segments include Trading of Diamonds and Trading of Bullion.' },
  { id: 11, company_name: 'Rossari Biotech Ltd', isin: 'INE021A01012', nse_code: 'ROSSARI', bse_code: '543213', sector: 'CHEMICALS', industry: 'Chemicals', market_cap_cr: 4000, is_sme: false, is_active: true, profile: 'Rossari Biotech Limited is an India-based company that is engaged in manufacturing of specialty chemicals. The Company provides customized solutions to specific industrial and production requirements of its customers.' },
  { id: 12, company_name: 'Knowledge Marine & Engineering Works Ltd', isin: 'INE021A01013', nse_code: 'KMEW', bse_code: '543292', sector: 'ENGINEERING', industry: 'Engineering', market_cap_cr: 1500, is_sme: true, is_active: true, profile: 'Knowledge Marine & Engineering Works Limited is an India-based company engaged in the business of owning, chartering/hiring along with manning, operation and technical maintenance of marine crafts.' },
  { id: 13, company_name: 'Mid East Portfolio Management Ltd', isin: 'INE326A01039', nse_code: 'MIDEASTP', bse_code: '531159', sector: 'CAPITAL_MARKETS', industry: 'Capital Markets', market_cap_cr: 95, is_sme: true, is_active: true, profile: 'Mid East Portfolio Management Limited is an India-based company, which is engaged in providing services of a stock and sharebroker, and dealer in securities.' },
  { id: 14, company_name: 'ICICI Lombard General Insurance Company Ltd', isin: 'INE765G01017', nse_code: 'ICICIGI', bse_code: '540716', sector: 'INSURANCE', industry: 'Insurance', market_cap_cr: 85000, is_sme: false, is_active: true, profile: 'ICICI Lombard is one of the leading private sector general insurance companies in India with a Gross Written Premium (GWP) of ?135.92 billion for the year ended March 31, 2020.' },
  { id: 15, company_name: 'Alkyl Amines Chemicals Ltd', isin: 'INE150B01039', nse_code: 'ALKYLAMINE', bse_code: '506767', sector: 'CHEMICALS', industry: 'Chemicals', market_cap_cr: 11000, is_sme: false, is_active: true, profile: 'Alkyl Amines Chemicals Limited is an India-based company, which is engaged in the business of manufacturing and marketing of various aliphatic amines, amine derivatives and other specialty chemicals.' },
  { id: 16, company_name: 'AMS Polymers Ltd', isin: 'INE021A01014', nse_code: 'AMSPOLY', bse_code: null, sector: 'CHEMICALS', industry: 'Chemicals', market_cap_cr: 75, is_sme: true, is_active: true, profile: 'AMS Polymers Ltd is engaged in the business of manufacturing and trading of plastic products.' },
  { id: 17, company_name: 'Bank of Maharashtra', isin: 'INE457A01014', nse_code: 'MAHABANK', bse_code: '532525', sector: 'BANKING', industry: 'Banking', market_cap_cr: 45000, is_sme: false, is_active: true, profile: 'Bank of Maharashtra is a major public sector bank in India. Government of India holds 92.49% of the total shares. The bank has 15 million customers and 1,897 branches in the country.' },
  { id: 18, company_name: 'JTL Industries Ltd', isin: 'INE393P01029', nse_code: 'JTLIND', bse_code: '534600', sector: 'METALS_MINING', industry: 'Metals & Mining', market_cap_cr: 3800, is_sme: false, is_active: true, profile: 'JTL Industries Limited is a producer of electric resistance welded (ERW) steel pipes, including section pipes and tubes in India. The company is engaged in the manufacturing and sale of iron and steel products.' },
  { id: 19, company_name: 'Life Insurance Corporation of India', isin: 'INE0J1Y01017', nse_code: 'LICI', bse_code: '543526', sector: 'INSURANCE', industry: 'Insurance', market_cap_cr: 600000, is_sme: false, is_active: true, profile: 'Life Insurance Corporation of India is an Indian statutory insurance and investment corporation. It is under the ownership of Ministry of Finance, Government of India.' },
  { id: 20, company_name: 'Piramal Enterprises Ltd', isin: 'INE140A01024', nse_code: 'PEL', bse_code: '500302', sector: 'FINANCE', industry: 'Finance', market_cap_cr: 21000, is_sme: false, is_active: true, profile: 'Piramal Enterprises Limited is an Indian multinational company based in Mumbai, Maharashtra. It has a presence in over 30 countries and a brand presence in more than 100 markets.' },
  { id: 43, company_name: 'Kirloskar Pneumatic Company Ltd', isin: 'INE477A01023', nse_code: 'KIRLPNU', bse_code: '500241', sector: 'ENGINEERING', industry: 'Engineering', market_cap_cr: 8500, is_sme: false, is_active: true, profile: 'Kirloskar Pneumatic Company Limited is an India-based company, which is engaged in the manufacturing of engineering goods. The Company operates through two segments: Compression and Transmission.' },
  { id: 44, company_name: 'Innovatech Dynamics Ltd.', isin: 'INE123A01011', nse_code: 'INVD', bse_code: '512345', sector: 'IT_SOFTWARE_SERVICES', industry: 'IT Software & Services', market_cap_cr: 15200, is_sme: false, is_active: true, profile: 'Innovatech Dynamics Ltd. is a leading provider of digital transformation solutions, specializing in AI-driven analytics, cloud services, and IoT integration. The company empowers businesses to optimize operations and drive growth through cutting-edge technology.' },
];

export const mockInvestors: Investor[] = [
  { id: 1, primary_name: 'Ashish Kacholia', aliases: ['Big Whale'] },
  { id: 2, primary_name: 'Mukul Agrawal' },
  { id: 3, primary_name: 'Rakesh Jhunjhunwala Estate', aliases: ['RARE Enterprises', 'Rekha Jhunjhunwala'] },
  { id: 4, primary_name: 'Radhakishan Damani' },
  { id: 5, primary_name: 'Vijay Kedia' },
  { id: 6, primary_name: 'Nemish Shah' },
  { id: 7, primary_name: 'Dolly Khanna' },
  { id: 8, primary_name: 'Porinju Veliyath' },
  { id: 9, primary_name: 'Anil Kumar Goel' },
];

export const mockWatchlists: Watchlist[] = [
  { 
    id: 1, 
    user_id: 1,
    name: 'Smart Alerts', 
    companies: [15, 3, 1], 
    categories: ['FINANCIAL_RESULTS', 'MERGERS_ACQUISITIONS', 'ANNUAL_REPORT'], 
    superInvestors: [1, 3], 
    is_smart_alerts: true,
    alert_preference: 'instant',
  },
  { 
    id: 2, 
    user_id: 1,
    name: 'My Watchlist 1', 
    companies: [1, 2, 3], 
    categories: ['INVESTOR_MEET'], 
    superInvestors: [3],
    is_smart_alerts: false,
    alert_preference: 'daily',
  },
  { 
    id: 3, 
    user_id: 1,
    name: 'Pharma Track', 
    companies: [8], 
    categories: ['REGULATORY_APPROVALS', 'FINANCIAL_RESULTS'], 
    superInvestors: [5],
    is_smart_alerts: false,
    alert_preference: 'none',
  },
  { 
    id: 4, 
    user_id: 1,
    name: 'Core Portfolio', 
    companies: [1, 2, 3, 4, 5], 
    categories: ['ANNUAL_REPORT', 'FINANCIAL_RESULTS', 'INVESTOR_MEET', 'BONUS_SPLIT'], 
    superInvestors: [1, 3, 5],
    is_smart_alerts: false,
    alert_preference: 'instant',
  },
];

const getCompany = (id: number) => mockCompanies.find(c => c.id === id)!;

export const mockStockPrice = (companyId: number): StockPrice => {
    const seededRandom = (companyId * 123) % 10000;
    const price = 1000 + seededRandom;
    const change = (seededRandom % 100) - 50;
    const changePercent = (change / price) * 100;
    const date = new Date('2025-07-14T15:30:00Z'); // A fixed recent date for predictability
    const displayDate = date.toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric'});


    if (companyId === 44) { // Specific mock for Innovatech
        return {
            price: 349.75,
            change: -5.50,
            changePercent: -1.55,
            lastUpdated: `${displayDate}, 15:30 IST`
        }
    }

    return {
        price: price,
        change: change,
        changePercent: changePercent,
        lastUpdated: `${displayDate}, 15:30 IST`
    };
};

const allCategoryValues = FilterCategoriesData.flatMap(cat => cat.subCategories.map(sub => sub.value));

const tableStyles = `width: 100%; border-collapse: collapse; margin-top: 1rem; font-size: 0.875rem;`;
const thStyles = `padding: 8px; border: 1px solid #e5e7eb; text-align: left; background-color: #f9fafb; font-weight: 600;`;
const tdStyles = `padding: 8px; border: 1px solid #e5e7eb;`;
const tdRightStyles = `${tdStyles} text-align: right;`;
const positiveStyles = `color: #15803d;`;
const negativeStyles = `color: #b91c1c;`;

export const rawMockAnnouncements: AnnouncementItem[] = [
    { id: 1, company_id: 7, company: getCompany(7), category_value: 'INVESTOR_MEET', headline: 'Indo Farm Equipment to host Analyst Meet on June 15 to discuss Q2 performance.', ai_sentiment: Sentiment.Neutral, published_at: '2025-06-07T09:30:00Z', source_url: '#', ai_summary: '<p>Indo Farm Equipment Ltd. will host a meeting with investors and analysts to discuss its financial performance for the second quarter and outline future growth strategies for its tractor and agricultural machinery segments. The management will provide an update on operational efficiency and market expansion plans.</p>'},
    { id: 2, company_id: 8, company: getCompany(8), category_value: 'FUNDRAISE_RIGHTS', headline: 'Lupin Ltd Board Approves Rights Issue to Raise ₹1,500 Crore for Expansion.', ai_sentiment: Sentiment.Positive, published_at: '2025-06-07T10:15:00Z', source_url: '#', ai_summary: '<p>Lupin Ltd. announced that its board has approved a rights issue to raise up to ₹1,500 crore. The funds will be utilized for capital expenditure for its new manufacturing facilities and to reduce existing debt. The issue price and record date will be announced later.</p>', mentioned_investor_ids: [2, 5] },
    { id: 3, company_id: 9, company: getCompany(9), category_value: 'REGULATORY_APPROVALS', headline: 'RattanIndia Power receives crucial environmental clearance for its new 500MW solar project.', ai_sentiment: Sentiment.Positive, published_at: '2025-06-07T11:00:00Z', source_url: '#', ai_summary: '<p>RattanIndia Power Ltd. has received environmental clearance from the Ministry of Environment, Forest and Climate Change for its upcoming 500MW solar power project in Rajasthan. This approval is a significant milestone, paving the way for the project\'s commissioning in the next fiscal year.</p>' },
    { id: 4, company_id: 10, company: getCompany(10), category_value: 'CHANGE_KMP', headline: 'Royal India Corporation appoints Mr. John Doe as new Chief Financial Officer.', ai_sentiment: Sentiment.Neutral, published_at: '2025-06-07T11:45:00Z', source_url: '#', ai_summary: '<p>Royal India Corporation Ltd. announced a change in Key Managerial Personnel. Mr. John Doe has been appointed as the new Chief Financial Officer, effective immediately, following the resignation of the previous CFO.</p>' },
    { id: 5, company_id: 11, company: getCompany(11), category_value: 'ANNUAL_REPORT', headline: 'Rossari Biotech releases Annual Report for FY25, highlights double-digit growth.', ai_sentiment: Sentiment.Neutral, published_at: '2025-06-07T12:30:00Z', source_url: '#', ai_summary: '<p>Rossari Biotech Ltd. released its Annual Report for FY2024-25, detailing financial performance and strategic initiatives. The report highlights a 15% growth in revenue and a 12% increase in net profit, driven by strong performance in its specialty chemicals division.</p>' },
    { id: 6, company_id: 12, company: getCompany(12), category_value: 'INVESTOR_PRESENTATION', headline: 'Knowledge Marine & Engineering Works publishes new investor presentation showcasing strong order book.', ai_sentiment: Sentiment.Positive, published_at: '2025-06-07T13:15:00Z', source_url: '#', ai_summary: '<p>Knowledge Marine & Engineering Works Ltd. has published a new investor presentation outlining its robust order book, which stands at a record high of ₹500 crore. The presentation details the company\'s expansion into new international markets and its focus on high-margin dredging projects.</p>' },
    { id: 7, company_id: 13, company: getCompany(13), category_value: 'INCREASE_SHARE_CAPITAL', headline: 'Mid East Portfolio Management to increase authorized share capital for future acquisitions.', ai_sentiment: Sentiment.Positive, published_at: '2025-06-07T14:00:00Z', source_url: '#', ai_summary: '<p>Mid East Portfolio Management Ltd. announced an increase in its authorized share capital from ₹10 crore to ₹20 crore to support future acquisitions and organic growth opportunities in the wealth management space.</p>', mentioned_investor_ids: [6] },
    { id: 8, company_id: 14, company: getCompany(14), category_value: 'ANNUAL_REPORT', headline: 'ICICI Lombard Annual Report FY25: Market share gains and digital transformation detailed.', ai_sentiment: Sentiment.Neutral, published_at: '2025-06-07T14:45:00Z', source_url: '#', ai_summary: '<p>ICICI Lombard General Insurance Company Ltd. released its comprehensive annual report, highlighting a 50 basis point gain in market share in the general insurance sector. The report emphasizes the company\'s focus on digital-first customer service and AI-driven claims processing.</p>' },
    { id: 9, company_id: 15, company: getCompany(15), category_value: 'ANNUAL_REPORT', headline: 'Alkyl Amines Chemicals FY25 Annual Report focuses on sustainable practices and capacity expansion.', ai_sentiment: Sentiment.Neutral, published_at: '2025-06-07T15:30:00Z', source_url: '#', ai_summary: '<p>Alkyl Amines Chemicals Ltd. published its annual report, focusing on sustainable manufacturing practices and a planned 30% capacity expansion in its core amine products. The company aims to cater to the growing demand from the pharmaceutical and agrochemical sectors.</p>', mentioned_investor_ids: [1] },
    { id: 10, company_id: 1, company: getCompany(1), category_value: 'FINANCIAL_RESULTS', headline: 'Reliance Industries Reports Strong Q1FY26: Profit Jumps 15% YoY to Rs. 18,540 Cr, Revenue Up 12%', ai_sentiment: Sentiment.Positive, published_at: '2025-07-15T09:00:00Z', source_url: '#', ai_summary: `<p>Reliance Industries Ltd. announced a strong start to the fiscal year with its Q1FY26 results. The company reported a 15% year-over-year increase in consolidated net profit. Revenue from operations grew by 12% YoY, primarily driven by strong momentum in its O2C and Retail businesses.</p>
        <table style="${tableStyles}">
          <thead style="background-color: #f9fafb;">
            <tr>
              <th style="${thStyles}">Metric (Consolidated)</th>
              <th style="${thStyles} text-align: right;">Q1 FY26</th>
              <th style="${thStyles} text-align: right;">Q1 FY25</th>
              <th style="${thStyles} text-align: right;">Growth</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="${tdStyles}">Revenue (₹ Cr)</td><td style="${tdRightStyles}">2,40,532</td><td style="${tdRightStyles}">2,14,760</td><td style="${tdRightStyles} ${positiveStyles}">+12.0%</td></tr>
            <tr><td style="${tdStyles}">EBITDA (₹ Cr)</td><td style="${tdRightStyles}">42,350</td><td style="${tdRightStyles}">38,150</td><td style="${tdRightStyles} ${positiveStyles}">+11.0%</td></tr>
            <tr><td style="${tdStyles}">Net Profit (₹ Cr)</td><td style="${tdRightStyles}">18,540</td><td style="${tdRightStyles}">16,120</td><td style="${tdRightStyles} ${positiveStyles}">+15.0%</td></tr>
            <tr><td style="${tdStyles}">EPS (₹)</td><td style="${tdRightStyles}">27.4</td><td style="${tdRightStyles}">23.8</td><td style="${tdRightStyles} ${positiveStyles}">+15.1%</td></tr>
          </tbody>
        </table>` },
    { id: 11, company_id: 16, company: getCompany(16), category_value: 'PROCEDURAL_ADMIN', headline: 'AMS Polymers Ltd announces details for upcoming Annual General Meeting and e-voting.', ai_sentiment: Sentiment.Neutral, published_at: '2025-06-25T10:00:00Z', source_url: '#', ai_summary: '<p>AMS Polymers Ltd. has provided a procedural update regarding its upcoming shareholder meeting, including the schedule, agenda, and instructions for the e-voting process.</p>' },
    { id: 12, company_id: 3, company: getCompany(3), category_value: 'LITIGATION_NOTICES', headline: 'HDFC Bank Disputes Lawsuit Regarding Loan Debt', ai_sentiment: Sentiment.Negative, published_at: '2024-08-12T09:00:00Z', source_url: '#', ai_summary: "<p>HDFC Bank Ltd. is currently disputing a lawsuit filed by the Mehta family concerning a loan debt amounting to INR 65.22 crore. The bank maintains that the legal action is without merit and is an attempt to obstruct debt recovery.</p>" },
    { 
      id: 100, 
      company_id: 2, // TCS
      company: getCompany(2), 
      category_value: 'FINANCIAL_RESULTS', 
      headline: 'TCS reports steady Q1FY26 with revenue at Rs. 62,500 Cr, net profit up 5.9% YoY.', 
      ai_sentiment: Sentiment.Positive, 
      published_at: '2025-06-29T18:47:00Z', 
      source_url: '#', 
      ai_summary: `<p>Tata Consultancy Services Ltd. announced its financial results for Q1FY26, showing steady performance. Sales grew by 9.4% YoY. Operating margin stood at 24.5%, a contraction of 50 bps YoY. The company secured new deals worth $10.2 billion during the quarter.</p>
        <table style="${tableStyles}">
          <thead style="background-color: #f9fafb;">
            <tr><th style="${thStyles}">Metric (Consolidated)</th><th style="${thStyles} text-align: right;">Q1 FY26</th><th style="${thStyles} text-align: right;">Q1 FY25</th><th style="${thStyles} text-align: right;">Growth</th></tr>
          </thead>
          <tbody>
            <tr><td style="${tdStyles}">Revenue (₹ Cr)</td><td style="${tdRightStyles}">62,500</td><td style="${tdRightStyles}">57,120</td><td style="${tdRightStyles} ${positiveStyles}">+9.4%</td></tr>
            <tr><td style="${tdStyles}">Net Profit (₹ Cr)</td><td style="${tdRightStyles}">11,850</td><td style="${tdRightStyles}">11,190</td><td style="${tdRightStyles} ${positiveStyles}">+5.9%</td></tr>
          </tbody>
        </table>`
    },
    { 
        id: 101, 
        company_id: 11, // Rossari Biotech Ltd
        company: getCompany(11), 
        category_value: 'FINANCIAL_RESULTS', 
        headline: 'Rossari Biotech posts robust Q4FY25 numbers; PAT grows 25% YoY', 
        ai_sentiment: Sentiment.Positive, 
        published_at: '2025-04-28T16:00:00Z', 
        source_url: '#', 
        ai_summary: `<p>Rossari Biotech Ltd reported strong earnings for the fourth quarter ended March 31, 2025. The company's net profit surged by 25% year-over-year, driven by higher volumes and better operational efficiency.</p>`
    },
    { 
        id: 102, 
        company_id: 14, // ICICI Lombard General Insurance Company Ltd
        company: getCompany(14), 
        category_value: 'FINANCIAL_RESULTS', 
        headline: 'ICICI Lombard Q4FY25: Net premium written up 12%, PAT at Rs. 450 Cr', 
        ai_sentiment: Sentiment.Neutral, 
        published_at: '2025-04-25T17:00:00Z', 
        source_url: '#', 
        ai_summary: `<p>ICICI Lombard General Insurance Company Ltd announced its Q4FY25 results, reporting a 12% rise in net premium written. Profit after tax stood at Rs. 450 crore for the quarter. The company's combined ratio improved marginally to 102.5%.</p>`
    },
    { 
        id: 211,
        company_id: 44, // Innovatech Dynamics Ltd.
        company: getCompany(44),
        category_value: 'FINANCIAL_RESULTS',
        headline: 'Innovatech Dynamics Kicks Off FY26 with Strong Q1: Revenue Climbs 18.06% to Rs. 850 Cr, PAT Surges 19.05%.',
        ai_sentiment: Sentiment.Positive,
        published_at: '2025-07-11T09:00:00Z',
        source_url: '#',
        ai_summary: `<p>Innovatech Dynamics Ltd. has announced a robust start to the fiscal year. The company's strong performance was driven by significant growth in its AI-driven analytics and cloud services divisions.</p>
        <table style="${tableStyles}">
          <thead style="background-color: #f9fafb;">
            <tr><th style="${thStyles}">Metric (Consolidated)</th><th style="${thStyles} text-align: right;">Q1 FY26</th><th style="${thStyles} text-align: right;">Q1 FY25</th><th style="${thStyles} text-align: right;">Growth</th></tr>
          </thead>
          <tbody>
            <tr><td style="${tdStyles}">Revenue (₹ Cr)</td><td style="${tdRightStyles}">850</td><td style="${tdRightStyles}">720</td><td style="${tdRightStyles} ${positiveStyles}">+18.06%</td></tr>
            <tr><td style="${tdStyles}">PAT (₹ Cr)</td><td style="${tdRightStyles}">125</td><td style="${tdRightStyles}">105</td><td style="${tdRightStyles} ${positiveStyles}">+19.05%</td></tr>
            <tr><td style="${tdStyles}">EBITDA Margin</td><td style="${tdRightStyles}">22.5%</td><td style="${tdRightStyles}">21.8%</td><td style="${tdRightStyles} ${positiveStyles}">+70 bps</td></tr>
          </tbody>
        </table>`
    },
    {
        id: 212,
        company_id: 44, // Innovatech Dynamics Ltd.
        company: getCompany(44),
        category_value: 'CONCALL_TRANSCRIPT',
        headline: "Innovatech Dynamics' CEO Outlines Aggressive Growth, Eyes Acquisitions in AI Governance Space in Q1 Earnings Call.",
        ai_sentiment: Sentiment.Positive,
        published_at: '2025-07-11T11:30:00Z',
        source_url: '#',
        ai_summary: "<p>Following the announcement of its Q1FY26 results, Innovatech Dynamics Ltd. hosted an earnings conference call. CEO Aryan Kapoor highlighted a new strategic partnership with a major European automotive firm. Addressing analysts, the CFO confirmed that the company has allocated Rs. 300 crore for potential acquisitions to strengthen its position in the AI governance and ethics market. Management reiterated its positive guidance, projecting a full-year growth outlook in the 15-20% range.</p>",
        mentioned_investor_ids: [2, 5]
    },
    {
        id: 213,
        company_id: 44, // Innovatech Dynamics Ltd.
        company: getCompany(44),
        category_value: 'INVESTOR_PRESENTATION',
        headline: "Innovatech's Q1 Presentation Reveals Record Order Book of Rs. 2,500 Cr, Details North American Expansion Plan.",
        ai_sentiment: Sentiment.Positive,
        published_at: '2025-07-11T09:05:00Z',
        source_url: '#',
        ai_summary: "<p>The Investor Presentation for Q1FY26 underscores Innovatech Dynamics' market leadership, particularly in its 'Digital Twin' simulation segment which recorded a 35% YoY growth. Key slides detail the company's strategic roadmap, which prioritizes expansion into the North American market. The presentation reveals that the company's order book has reached a record high of Rs. 2,500 crore, providing strong revenue visibility.</p>"
    },
    {
        id: 214,
        company_id: 44, // Innovatech Dynamics Ltd.
        company: getCompany(44),
        category_value: 'ANNUAL_REPORT',
        headline: 'Innovatech Dynamics Releases FY25 Annual Report: Confirms 17% Revenue Growth, Focuses on Ethical AI and Risk Mitigation.',
        ai_sentiment: Sentiment.Neutral,
        published_at: '2025-07-11T14:00:00Z',
        source_url: '#',
        ai_summary: "<p>Innovatech Dynamics Ltd. has published its Annual Report for the fiscal year ended March 31, 2025. The report confirms a full-year consolidated revenue of Rs. 3,100 crore, a 16.98% increase over the previous year. Audited Profit After Tax stood at Rs. 450 crore, up 18.42%. The Management Discussion & Analysis (MD&A) section identifies global supply chain volatility as a key risk and outlines the company's mitigation strategies.</p>"
    },

    // July 13, 2025
    { id: 300, company_id: 1, company: getCompany(1), category_value: 'NEW_ORDER', headline: 'Reliance Industries secures major new order in petrochemicals division', ai_sentiment: Sentiment.Positive, published_at: '2025-07-13T09:05:00Z', source_url: '#', ai_summary: '<p>Reliance Industries has won a significant new contract to supply petrochemical products to a European conglomerate, strengthening its international market presence.</p>' },
    { id: 301, company_id: 2, company: getCompany(2), category_value: 'EXPANSION', headline: 'TCS announces new delivery center in Poland', ai_sentiment: Sentiment.Positive, published_at: '2025-07-13T09:30:00Z', source_url: '#', ai_summary: '<p>Tata Consultancy Services will expand its European operations with a new 1,000-seat delivery center in Warsaw, focusing on AI and digital transformation services.</p>' },
    { id: 302, company_id: 3, company: getCompany(3), category_value: 'INTEREST_RATE_UPDATE', headline: 'HDFC Bank revises interest rates on fixed deposits', ai_sentiment: Sentiment.Neutral, published_at: '2025-07-13T10:15:00Z', source_url: '#', ai_summary: '<p>HDFC Bank has announced an update to its interest rates for various fixed deposit tenures, effective from July 15, 2025.</p>' },
    { id: 303, company_id: 4, company: getCompany(4), category_value: 'LITIGATION_NOTICES', headline: 'Infosys provides clarification on a pending legal matter in the US', ai_sentiment: Sentiment.Negative, published_at: '2025-07-13T11:00:00Z', source_url: '#', ai_summary: '<p>Infosys has issued a clarification regarding a previously disclosed litigation notice, stating that it is taking necessary legal steps to address the matter.</p>' },
    { id: 304, company_id: 5, company: getCompany(5), category_value: 'AGREEMENTS_MOUS', headline: 'ICICI Bank partners with fintech firm for new digital lending platform', ai_sentiment: Sentiment.Positive, published_at: '2025-07-13T12:00:00Z', source_url: '#', ai_summary: '<p>ICICI Bank has signed an MoU with a leading fintech company to co-develop a new digital lending platform aimed at MSMEs.</p>', mentioned_investor_ids: [3] },
    { id: 305, company_id: 8, company: getCompany(8), category_value: 'USFDA', headline: 'Lupin receives EIR from USFDA for its Pithampur facility', ai_sentiment: Sentiment.Positive, published_at: '2025-07-13T13:30:00Z', source_url: '#', ai_summary: '<p>Lupin Ltd. announced that it has received the Establishment Inspection Report (EIR) from the USFDA for its Pithampur Unit-2 manufacturing facility, marking a successful inspection closure.</p>' },
    { id: 306, company_id: 15, company: getCompany(15), category_value: 'OPERATIONAL_UPDATE', headline: 'Alkyl Amines plant to undergo scheduled maintenance shutdown', ai_sentiment: Sentiment.Neutral, published_at: '2025-07-13T14:15:00Z', source_url: '#', ai_summary: '<p>Alkyl Amines Chemicals Ltd. has provided an operational update that its main production facility will undergo a planned maintenance shutdown for one week in August.</p>', mentioned_investor_ids: [1] },
    { id: 307, company_id: 18, company: getCompany(18), category_value: 'CREDIT_RATING', headline: 'Credit Rating upgraded for JTL Industries by ICRA', ai_sentiment: Sentiment.Positive, published_at: '2025-07-13T15:00:00Z', source_url: '#', ai_summary: '<p>ICRA has upgraded the long-term credit rating for JTL Industries Ltd. to [ICRA]AA- from [ICRA]A+, citing improved financial performance and strong market position.</p>' },
    { id: 308, company_id: 20, company: getCompany(20), category_value: 'DIVESTITURES', headline: 'Piramal Enterprises to divest minority stake in a subsidiary', ai_sentiment: Sentiment.Neutral, published_at: '2025-07-13T16:00:00Z', source_url: '#', ai_summary: '<p>The board of Piramal Enterprises has approved the divestiture of a minority stake in one of its non-core subsidiaries to unlock value.</p>' },
    { id: 309, company_id: 43, company: getCompany(43), category_value: 'INVESTOR_MEET', headline: 'Kirloskar Pneumatic to hold analyst meet on July 20', ai_sentiment: Sentiment.Neutral, published_at: '2025-07-13T17:30:00Z', source_url: '#', ai_summary: '<p>Kirloskar Pneumatic Company Ltd. will host a virtual meeting with analysts and institutional investors on July 20, 2025, to discuss the company\'s performance and outlook.</p>' },
    
    // July 14, 2025
    { id: 310, company_id: 1, company: getCompany(1), category_value: 'BONUS_SPLIT', headline: 'Reliance board to consider stock split proposal', ai_sentiment: Sentiment.Positive, published_at: '2025-07-14T09:10:00Z', source_url: '#', ai_summary: '<p>Reliance Industries Ltd. has informed the exchanges that its board will meet next week to consider a proposal for a stock split to enhance liquidity.</p>' },
    { id: 311, company_id: 3, company: getCompany(3), category_value: 'CHANGE_KMP', headline: 'HDFC Bank appoints new head of retail banking', ai_sentiment: Sentiment.Neutral, published_at: '2025-07-14T09:45:00Z', source_url: '#', ai_summary: '<p>HDFC Bank has announced the appointment of a new Group Head for its Retail Banking division, following the retirement of the incumbent.</p>' },
    { id: 312, company_id: 44, company: getCompany(44), category_value: 'NEW_PRODUCT', headline: 'Innovatech Dynamics launches new AI-powered analytics suite "Neuron"', ai_sentiment: Sentiment.Positive, published_at: '2025-07-14T10:30:00Z', source_url: '#', ai_summary: '<p>Innovatech Dynamics Ltd. has launched "Neuron", a next-generation AI and machine learning suite designed to help enterprises with predictive analytics and data-driven decision-making.</p>', mentioned_investor_ids: [2, 5] },
    { id: 313, company_id: 7, company: getCompany(7), category_value: 'JOINT_VENTURES', headline: 'Indo Farm Equipment signs JV with a European company for electric tractors', ai_sentiment: Sentiment.Positive, published_at: '2025-07-14T11:20:00Z', source_url: '#', ai_summary: '<p>Indo Farm Equipment Ltd. has entered into a joint venture with a European agricultural machinery company to manufacture and distribute electric tractors in India and SAARC nations.</p>' },
    { id: 314, company_id: 9, company: getCompany(9), category_value: 'DEBT_REDUCTION', headline: 'RattanIndia Power announces pre-payment of debt', ai_sentiment: Sentiment.Positive, published_at: '2025-07-14T12:15:00Z', source_url: '#', ai_summary: '<p>RattanIndia Power Ltd. has utilized its operational cash flows to pre-pay a portion of its term loans, resulting in a stronger balance sheet and reduced interest costs.</p>' },
    { id: 315, company_id: 12, company: getCompany(12), category_value: 'NEW_ORDER', headline: 'Knowledge Marine wins dredging contract from a major port', ai_sentiment: Sentiment.Positive, published_at: '2025-07-14T13:00:00Z', source_url: '#', ai_summary: '<p>Knowledge Marine & Engineering Works Ltd. has been awarded a significant contract for maintenance dredging at a major port on the east coast of India.</p>' },
    { id: 316, company_id: 17, company: getCompany(17), category_value: 'FUNDRAISE_QIP', headline: 'Bank of Maharashtra to raise funds via QIP', ai_sentiment: Sentiment.Neutral, published_at: '2025-07-14T14:00:00Z', source_url: '#', ai_summary: '<p>The Board of Directors of Bank of Maharashtra has approved a proposal to raise capital through a Qualified Institutional Placement (QIP) to shore up its capital adequacy ratio.</p>' },
    { id: 317, company_id: 19, company: getCompany(19), category_value: 'OPERATIONAL_UPDATE', headline: 'LIC reports strong growth in new business premium for June', ai_sentiment: Sentiment.Positive, published_at: '2025-07-14T15:10:00Z', source_url: '#', ai_summary: '<p>Life Insurance Corporation of India has reported a healthy year-on-year growth in its new business premium collection for the month of June 2025, indicating strong policy uptake.</p>' },
    { id: 318, company_id: 2, company: getCompany(2), category_value: 'CLARIFICATIONS', headline: 'TCS issues clarification on media report', ai_sentiment: Sentiment.Neutral, published_at: '2025-07-14T16:05:00Z', source_url: '#', ai_summary: '<p>In response to a news article, Tata Consultancy Services has issued a clarification stating that the information mentioned in the report is speculative and inaccurate.</p>' },
    { id: 319, company_id: 4, company: getCompany(4), category_value: 'BUYBACK', headline: 'Infosys board to consider share buyback proposal', ai_sentiment: Sentiment.Positive, published_at: '2025-07-14T17:00:00Z', source_url: '#', ai_summary: '<p>Infosys Ltd. announced that its Board of Directors will meet later this month to consider a proposal for the buyback of its equity shares.</p>' },
    { 
        id: 400, 
        company_id: 1, // Reliance
        company: getCompany(1), 
        category_value: 'JOINT_VENTURES', 
        headline: "Reliance Industries Announces Landmark Multi-Billion Dollar Strategic Joint Venture with Global Tech Giant 'InnovateCorp' to Revolutionize India's Green Energy and Digital Ecosystem, Pledging Over ₹1,00,000 Crore Investment in New Gigafactories and 5G Infrastructure Expansion Across the Country", 
        ai_sentiment: Sentiment.Positive, 
        published_at: '2025-07-27T10:00:00Z', 
        source_url: '#', 
        ai_summary: `<p><strong>Mumbai, India</strong> - Reliance Industries Limited (RIL) today announced a historic strategic joint venture (JV) with the global technology powerhouse, <em>InnovateCorp</em>, to establish a world-class integrated Green Energy and Digital Infrastructure platform in India. This landmark partnership aims to accelerate India's transition to sustainable energy and build a next-generation digital backbone for the nation, with a combined initial investment commitment exceeding <strong>₹1,00,000 Crores (approximately $12 Billion)</strong> over the next five years.</p><p>The joint venture, to be named <em>'Jio-GreenTech Future'</em>, will focus on two primary verticals: establishing state-of-the-art Gigafactories for clean energy solutions and a rapid expansion of 5G and fiber optic networks to the last mile.</p><blockquote><p>"This is not just a business partnership; it is a commitment to our nation's future. By combining Reliance's deep understanding of the Indian market and execution capabilities with InnovateCorp's cutting-edge technology, we will empower every Indian with clean energy and world-class digital services," said Mr. Mukesh D. Ambani, Chairman and Managing Director of Reliance Industries.</p></blockquote><h4>Key Highlights of the Joint Venture:</h4><ul><li><strong>Green Energy Vertical:</strong> The JV will set up four Gigafactories focused on an integrated solar photovoltaic module factory, an advanced energy storage battery factory, an electrolyser factory for green hydrogen production, and a fuel cell factory.</li><li><strong>Digital Infrastructure Vertical:</strong> A significant portion of the investment will be directed towards accelerating the rollout of Jio's True 5G network to cover 90% of India's population by the end of 2026 and expanding the JioFiber network to 50 million more premises.</li><li><strong>Investment & Ownership:</strong> RIL will hold a 51% majority stake in the JV, with InnovateCorp holding the remaining 49%. The investment will be funded through a mix of equity and debt.</li><li><strong>Employment Generation:</strong> The project is expected to create over 2,50,000 direct and indirect jobs across the country, fostering skill development in new-age technologies.</li></ul><h4>Projected Financial Outlay and Key Metrics:</h4><table style="width: 100%; border-collapse: collapse; margin-top: 1rem; font-size: 0.875rem;"><thead style="background-color: #f9fafb;"><tr><th style="padding: 8px; border: 1px solid #e5e7eb; text-align: left; font-weight: 600;">Vertical</th><th style="padding: 8px; border: 1px solid #e5e7eb; text-align: left; font-weight: 600;">Total Investment (5 Yrs, ₹ Cr)</th><th style="padding: 8px; border: 1px solid #e5e7eb; text-align: left; font-weight: 600;">Key Targets</th></tr></thead><tbody><tr><td style="padding: 8px; border: 1px solid #e5e7eb;">Green Energy Gigafactories</td><td style="padding: 8px; border: 1px solid #e5e7eb; text-align: right;">60,000</td><td style="padding: 8px; border: 1px solid #e5e7eb;">20 GW Solar Capacity, 50 GWh Battery Storage</td></tr><tr><td style="padding: 8px; border: 1px solid #e5e7eb;">Digital Infrastructure (5G & Fiber)</td><td style="padding: 8px; border: 1px solid #e5e7eb; text-align: right;">40,000</td><td style="padding: 8px; border: 1px solid #e5e7eb;">90% Population 5G Coverage, 50M+ Fiber Homes</td></tr><tr><td style="padding: 8px; border: 1px solid #e5e7eb; font-weight: 600;">Total</td><td style="padding: 8px; border: 1px solid #e5e7eb; text-align: right; font-weight: 600;">1,00,000</td><td style="padding: 8px; border: 1px solid #e5e7eb;">-</td></tr></tbody></table><p>This strategic alliance is expected to have a profound impact on India's economic landscape, reducing carbon emissions, enhancing digital connectivity, and positioning India as a global leader in the green energy revolution. The transaction is subject to regulatory and other customary approvals. Further details on the demerger and listing of the new entity will be provided in subsequent filings.</p>` 
    },
    ...Array.from({ length: 80 }, (_, i) => {
        const id = 13 + i;
        const company = mockCompanies[i % mockCompanies.length];
        const category_value = allCategoryValues[i % allCategoryValues.length];
        const sentiment = [Sentiment.Positive, Sentiment.Neutral, Sentiment.Negative][i % 3];
        const date = new Date();
        date.setDate(date.getDate() - (i % 180));
        
        const headlineTemplates: {[key: string]: string[]} = {
            'MERGERS_ACQUISITIONS': [`to acquire {rival} in a strategic move`, `announces merger with {rival} to create industry leader`],
            'NEW_ORDER': [`bags a significant order worth Rs. {amount} Cr from {client}`, `wins new contract for {project}`],
            'EXPANSION': [`to invest Rs. {amount} Cr in new manufacturing facility`, `announces expansion of operations in {location}`],
            'DEFAULT': [`provides an update on {category}`]
        };

        const generateRealisticHeadline = (category: string, companyName: string): string => {
            const templates = headlineTemplates[category] || headlineTemplates['DEFAULT'];
            let headline = templates[i % templates.length];
            headline = headline.replace('{rival}', 'a rival firm')
                               .replace('{amount}', String(50 + (i * 17 % 150)))
                               .replace('{client}', 'a major domestic client')
                               .replace('{project}', 'a new infrastructure project')
                               .replace('{location}', 'a new high-growth market')
                               .replace('{category}', category.replace(/_/g, ' ').toLowerCase());
            return `${companyName} ${headline}.`;
        };

        return {
            id,
            company_id: company.id,
            company,
            category_value,
            headline: generateRealisticHeadline(category_value, company.company_name),
            ai_sentiment: sentiment,
            published_at: date.toISOString(),
            source_url: '#',
            ai_summary: `<p>This is a mock AI summary for the ${category_value.replace(/_/g, ' ').toLowerCase()} announcement by ${company.company_name}.</p>`,
        };
    })
];


export const mockFinancialResults: FinancialResult[] = [
  { id: 1, announcement_id: 10, company_id: 1, company: getCompany(1), announcement: rawMockAnnouncements.find(a=>a.id===10)!, period: 'Q1FY26', sales_current: 240532, sales_previous_year_period: 214760, sales_previous_quarter: 235000, pat_current: 18540, pat_previous_year_period: 16120, pat_previous_quarter: 17900 },
  { id: 2, announcement_id: 101, company_id: 11, company: getCompany(11), announcement: rawMockAnnouncements.find(a=>a.id===101)!, period: 'Q4FY25', sales_current: 350, sales_previous_year_period: 300, sales_previous_quarter: 330, pat_current: 45, pat_previous_year_period: 36, pat_previous_quarter: 42 },
  { id: 3, announcement_id: 102, company_id: 14, company: getCompany(14), announcement: rawMockAnnouncements.find(a=>a.id===102)!, period: 'Q4FY25', sales_current: 5500, sales_previous_year_period: 4900, sales_previous_quarter: 5300, pat_current: 450, pat_previous_year_period: 430, pat_previous_quarter: 440 },
  { id: 4, announcement_id: 100, company_id: 2, company: getCompany(2), announcement: rawMockAnnouncements.find(a=>a.id===100)!, period: 'Q1FY26', sales_current: 62500, sales_previous_year_period: 57120, sales_previous_quarter: 61000, pat_current: 11850, pat_previous_year_period: 11190, pat_previous_quarter: 11700 },
  { id: 5, announcement_id: 211, company_id: 44, company: getCompany(44), announcement: rawMockAnnouncements.find(a=>a.id===211)!, period: 'Q1FY26', sales_current: 850, sales_previous_year_period: 720, sales_previous_quarter: 810, pat_current: 125, pat_previous_year_period: 105, pat_previous_quarter: 115 },
];

export const mockLargeDeals: LargeDeal[] = [
    { id: 1, company_id: 15, company: getCompany(15), deal_date: '2025-06-15', deal_type: 'BULK', transaction_type: 'BUY', entity_name: 'Ashish Kacholia', linked_investor_id: 1, investor: mockInvestors.find(i=>i.id===1), quantity: 50000, avg_price: 2000, value_cr: 10 },
    { id: 2, company_id: 3, company: getCompany(3), deal_date: '2025-06-10', deal_type: 'BLOCK', transaction_type: 'BUY', entity_name: 'REKHA RAKESH JHUNJHUNWALA', linked_investor_id: 3, investor: mockInvestors.find(i=>i.id===3), quantity: 1500000, avg_price: 1500, value_cr: 225 },
    { id: 3, company_id: 7, company: getCompany(7), deal_date: '2025-06-05', deal_type: 'INSIDER', transaction_type: 'SELL', entity_name: 'Porinju Veliyath (Promoter)', linked_investor_id: 8, investor: mockInvestors.find(i=>i.id===8), quantity: 200000, avg_price: 300, value_cr: 6, holdings_pre_pct: 5.5, holdings_post_pct: 4.2 },
    { id: 4, company_id: 44, company: getCompany(44), deal_date: '2025-07-10', deal_type: 'BULK', transaction_type: 'BUY', entity_name: 'Mukul Agrawal', linked_investor_id: 2, investor: mockInvestors.find(i=>i.id===2), quantity: 100000, avg_price: 355, value_cr: 3.55 },
    { id: 5, company_id: 44, company: getCompany(44), deal_date: '2025-07-08', deal_type: 'INSIDER', transaction_type: 'SELL', entity_name: 'Aryan Kapoor (CEO)', linked_investor_id: undefined, investor: undefined, quantity: 50000, avg_price: 360, value_cr: 1.80, holdings_pre_pct: 2.5, holdings_post_pct: 2.1 },
    { id: 6, company_id: 1, company: getCompany(1), deal_date: '2025-05-10', deal_type: 'BULK', transaction_type: 'BUY', entity_name: 'Mukul Agrawal', linked_investor_id: 2, investor: mockInvestors.find(i => i.id === 2), quantity: 500000, avg_price: 2800, value_cr: 140 },
    { id: 7, company_id: 4, company: getCompany(4), deal_date: '2025-06-20', deal_type: 'BLOCK', transaction_type: 'SELL', entity_name: 'Mukul Agrawal', linked_investor_id: 2, investor: mockInvestors.find(i => i.id === 2), quantity: 200000, avg_price: 1600, value_cr: 32 },
    { id: 8, company_id: 8, company: getCompany(8), deal_date: '2025-07-01', deal_type: 'BULK', transaction_type: 'BUY', entity_name: 'Mukul Agrawal', linked_investor_id: 2, investor: mockInvestors.find(i => i.id === 2), quantity: 150000, avg_price: 1700, value_cr: 25.5 },
    { id: 9, company_id: 44, company: getCompany(44), deal_date: '2025-05-25', deal_type: 'BULK', transaction_type: 'BUY', entity_name: 'Ashish Kacholia', linked_investor_id: 1, investor: mockInvestors.find(i => i.id === 1), quantity: 200000, avg_price: 340, value_cr: 6.8 },
    { id: 10, company_id: 44, company: getCompany(44), deal_date: '2025-06-15', deal_type: 'BLOCK', transaction_type: 'BUY', entity_name: 'Vijay Kedia', linked_investor_id: 5, investor: mockInvestors.find(i => i.id === 5), quantity: 75000, avg_price: 350, value_cr: 2.625 },
];

export const mockConcallTranscripts: ConcallTranscript[] = [
    { id: 1, company_id: 1, company: getCompany(1), period: 'Q1FY26', date: '2025-05-21T00:00:00Z', analysts: [{name: 'Rahul Sharma', firm: 'ICICI Securities'}, {name: 'Priya Mehta', firm: 'Kotak Institutional Equities'}], ai_summary: 'Management discussed strong retail growth and future 5G rollout plans. They remain optimistic about maintaining margins despite rising operational costs.', source_url: '#', mentioned_investor_ids: [3] },
    { id: 2, company_id: 11, company: getCompany(11), period: 'Q4FY25', date: '2025-06-08T00:00:00Z', analysts: [{name: 'Ankit Jain', firm: 'Motilal Oswal'}], ai_summary: 'Rossari Biotech management highlighted the successful integration of recent acquisitions and a positive outlook on the specialty chemicals segment for the upcoming fiscal year.', source_url: '#', mentioned_investor_ids: [1, 9] },
    { id: 3, company_id: 2, company: getCompany(2), period: 'Q1FY26', date: '2025-07-18T00:00:00Z', analysts: [{name: 'Gaurav Kumar', firm: 'UBS'}, {name: 'Ruchi Sharma', firm: 'J.P. Morgan'}], ai_summary: 'TCS management addressed concerns about margin pressures in Europe and highlighted a strong deal pipeline in North America as a mitigating factor. Focus remains on AI and cloud adoption to drive future growth.', source_url: '#'},
    { id: 4, company_id: 44, company: getCompany(44), period: 'Q1FY26', date: '2025-07-11T11:30:00Z', analysts: [{name: 'Aryan Kapoor', firm: 'Innovatech Dynamics (CEO)'}, {name: 'Analyst 1', firm: 'Morgan Stanley'}], ai_summary: "Following the announcement of its Q1FY26 results, Innovatech Dynamics Ltd. hosted an earnings conference call. CEO Aryan Kapoor highlighted a new strategic partnership with a major European automotive firm. Addressing analysts, the CFO confirmed that the company has allocated Rs. 300 crore for potential acquisitions to strengthen its position in the AI governance and ethics market. Management reiterated its positive guidance, projecting a full-year growth outlook in the 15-20% range.", source_url: '#', mentioned_investor_ids: [2, 5] },
];

export const mockInvestorPresentations: InvestorPresentation[] = [
    { id: 1, company_id: 1, company: getCompany(1), period: 'Q1FY26', date: '2025-05-20T00:00:00Z', ai_summary: 'The presentation focused on the digital ecosystem, showcasing user growth in Jio and transaction volumes in retail. New energy investments were also detailed as a key future driver.', source_url: '#' },
    { id: 2, company_id: 2, company: getCompany(2), period: 'Q1FY26', date: '2025-07-17T00:00:00Z', ai_summary: 'TCS Q1 presentation highlighted robust growth in key verticals and continued investments in AI research and talent development. The presentation also detailed the company\'s strategy for expanding its footprint in emerging markets.', source_url: '#'},
    { id: 3, company_id: 44, company: getCompany(44), period: 'Q1FY26', date: '2025-07-11T09:05:00Z', ai_summary: "The Investor Presentation for Q1FY26 underscores Innovatech Dynamics' market leadership, particularly in its 'Digital Twin' simulation segment which recorded a 35% YoY growth. Key slides detail the company's strategic roadmap, which prioritizes expansion into the North American market. The presentation reveals that the company's order book has reached a record high of Rs. 2,500 crore, providing strong revenue visibility.", source_url: '#'},
];

export const mockAnnualReports: AnnualReport[] = [
    { id: 1, company_id: 2, company: getCompany(2), financial_year: 'FY2025', date: '2025-06-30T00:00:00Z', sales_current_year: 150000, sales_previous_year: 130000, pat_current_year: 40000, pat_previous_year: 35000, ai_summary: 'The annual report for TCS details sustained growth in cloud services and digital transformation projects. Management discussion highlights a strong deal pipeline and investments in AI capabilities as key strategic pillars for FY2026.', source_url: '#' },
    { id: 2, company_id: 3, company: getCompany(3), financial_year: 'FY2025', date: '2025-07-15T00:00:00Z', sales_current_year: 250000, sales_previous_year: 220000, pat_current_year: 60000, pat_previous_year: 55000, ai_summary: 'HDFC Bank\'s annual report for FY25 emphasizes the successful integration post-merger, leading to expanded market reach and synergistic efficiencies. The report outlines a strategic focus on digital banking innovations and SME lending to drive future growth.', source_url: '#'},
    { id: 3, company_id: 44, company: getCompany(44), financial_year: 'FY2025', date: '2025-07-11T14:00:00Z', sales_current_year: 3100, sales_previous_year: 2650, pat_current_year: 450, pat_previous_year: 380, ai_summary: "Innovatech Dynamics Ltd. has published its Annual Report for the fiscal year ended March 31, 2025. The report confirms a full-year consolidated revenue of Rs. 3,100 crore, a 16.98% increase over the previous year. Audited Profit After Tax stood at Rs. 450 crore, up 18.42%. The Management Discussion & Analysis (MD&A) section identifies global supply chain volatility as a key risk and outlines the company's mitigation strategies.", source_url: '#' },
];

export const mockCorporateActionItems: CorporateActionItem[] = [
    { id: 1, company_id: 1, company: getCompany(1), action_type: 'Dividend', details: 'Final Dividend - Rs 9 per share', date: '2025-08-15T00:00:00Z', source_url: '#' },
    { id: 2, company_id: 3, company: getCompany(3), action_type: 'AGM', details: 'Annual General Meeting', date: '2025-09-01T00:00:00Z', source_url: '#' },
    { id: 3, company_id: 4, company: getCompany(4), action_type: 'Bonus Issue', details: 'Bonus Issue 1:1', date: '2025-07-20T00:00:00Z', source_url: '#' },
    { id: 4, company_id: 1, company: getCompany(1), action_type: 'Stock Split', details: 'Stock Split from Rs.10 to Rs.5', date: '2025-08-20T00:00:00Z', source_url: '#' },
    { id: 5, company_id: 2, company: getCompany(2), action_type: 'Buyback', details: 'Buyback of shares at Rs. 4500 per share', date: '2025-08-18T00:00:00Z', source_url: '#' },
    { id: 6, company_id: 3, company: getCompany(3), action_type: 'Dividend', details: 'Interim Dividend - Rs 15 per share', date: '2025-08-10T00:00:00Z', source_url: '#' },
    { id: 7, company_id: 5, company: getCompany(5), action_type: 'Dividend', details: 'Final Dividend - Rs 2 per share', date: '2025-08-05T00:00:00Z', source_url: '#' },
    { id: 8, company_id: 6, company: getCompany(6), action_type: 'EGM', details: 'Extra-ordinary General Meeting to consider fund raising', date: '2025-08-25T00:00:00Z', source_url: '#' },
    { id: 9, company_id: 8, company: getCompany(8), action_type: 'Rights Issue', details: 'Rights Issue in the ratio of 1:5', date: '2025-09-05T00:00:00Z', source_url: '#' },
    { id: 10, company_id: 9, company: getCompany(9), action_type: 'Scheme of Arrangement', details: 'Scheme of Arrangement for restructuring', date: '2025-09-10T00:00:00Z', source_url: '#' },
    { id: 11, company_id: 11, company: getCompany(11), action_type: 'Dividend', details: 'Final Dividend - Rs 1.25 per share', date: '2025-07-30T00:00:00Z', source_url: '#' },
    { id: 12, company_id: 18, company: getCompany(18), action_type: 'Stock Split', details: 'Stock Split from Rs.2 to Rs.1', date: '2025-07-28T00:00:00Z', source_url: '#' },
    { id: 13, company_id: 19, company: getCompany(19), action_type: 'Dividend', details: 'Maiden Dividend - Rs 2.5 per share', date: '2025-09-12T00:00:00Z', source_url: '#' },
    { id: 14, company_id: 20, company: getCompany(20), action_type: 'Demerger', details: 'Record date for demerger of pharma business', date: '2025-09-20T00:00:00Z', source_url: '#' },
    { id: 15, company_id: 43, company: getCompany(43), action_type: 'Dividend', details: 'Final Dividend - Rs 20 per share', date: '2025-08-22T00:00:00Z', source_url: '#' },
    { id: 16, company_id: 44, company: getCompany(44), action_type: 'AGM', details: 'Annual General Meeting and Final Dividend declaration', date: '2025-09-15T00:00:00Z', source_url: '#' },
    { id: 17, company_id: 15, company: getCompany(15), action_type: 'Bonus Issue', details: 'Bonus Issue 2:1', date: '2025-08-28T00:00:00Z', source_url: '#' },
    { id: 18, company_id: 17, company: getCompany(17), action_type: 'Dividend', details: 'Interim Dividend - Rs 0.5 per share', date: '2025-08-12T00:00:00Z', source_url: '#' },
];

export const mockSavedItems: SavedItem[] = [
    { 
        id: 1,
        user_id: 1,
        item_type: 'ANNOUNCEMENT',
        related_announcement_id: 1,
        content: rawMockAnnouncements.find(ann => ann.id === 1)!, 
        note: 'Crucial meet. Follow up on growth strategies.', 
        saved_at: '2025-06-10T10:00:00Z',
        eventDate: rawMockAnnouncements.find(ann => ann.id === 1)!.published_at,
        priceChangeSinceSaved: '+1.5%',
    },
    { 
        id: 2, 
        user_id: 1,
        item_type: 'FINANCIAL_RESULT',
        related_market_data_id: 1,
        content: mockFinancialResults.find(mr => mr.id === 1)!, 
        note: 'Keep an eye on next quarter results. Debt levels?', 
        saved_at: '2025-07-10T11:00:00Z',
        eventDate: mockFinancialResults.find(mr => mr.id === 1)!.announcement.published_at,
        priceChangeSinceSaved: '-0.5%',
    },
    {
        id: 3,
        user_id: 1,
        item_type: 'LARGE_DEAL',
        related_deal_id: 1,
        content: mockLargeDeals.find(d => d.id === 1)!,
        note: 'Kacholia buying more. Bullish sign.',
        saved_at: '2025-06-16T10:00:00Z',
        eventDate: mockLargeDeals.find(d => d.id === 1)!.deal_date,
        priceChangeSinceSaved: '+5.2%',
    },
    {
        id: 4,
        user_id: 1,
        item_type: 'CONCALL_TRANSCRIPT',
        related_market_data_id: 1,
        content: mockConcallTranscripts.find(c => c.id === 1)!,
        note: 'Confident management commentary.',
        saved_at: '2025-05-22T10:00:00Z',
        eventDate: mockConcallTranscripts.find(c => c.id === 1)!.date,
        priceChangeSinceSaved: '+3.1%',
    }
];

rawMockAnnouncements.forEach(ann => {
    const savedVersion = mockSavedItems.find(si => si.related_announcement_id === ann.id);
    if (savedVersion) {
        ann.isSaved = true;
        ann.notes = savedVersion.note;
    } else {
        ann.isSaved = false;
        ann.notes = undefined;
    }
});

mockFinancialResults.forEach(mr => {
    const savedVersion = mockSavedItems.find(si => si.related_market_data_id === mr.id && si.item_type === 'FINANCIAL_RESULT');
    if (savedVersion) {
        mr.isSaved = true;
        mr.notes = savedVersion.note;
    } else {
        mr.isSaved = false;
        mr.notes = undefined;
    }
});

export const mockAnnouncements: AnnouncementItem[] = [...rawMockAnnouncements];

// For Dashboard
export const mockKeyDocuments: KeyDocument[] = mockAnnouncements.filter(a => a.category_value === 'ANNUAL_REPORT').slice(0, 2);