interface Insight {
    title: string;
    content: string;
}

export const categoryInsights: { [key: string]: Insight } = {
    FINANCIAL_RESULTS: {
        title: "How to Interpret Financial Results",
        content: "Financial results are a company's quarterly or annual report card. They provide a quantitative look at a company's performance.\n\nKey things to look for:\n• Revenue Growth (YoY & QoQ): Is the company selling more? Consistent growth is a strong positive signal.\n• Profitability (PAT & Margins): Is the company not just growing, but making more money? Stable or improving margins (like Operating Profit Margin or Net Profit Margin) are crucial.\n• Debt Levels: Is the company managing its debt effectively?\n• Analyst Estimates: Did the company meet, beat, or miss market expectations? A significant beat can lead to positive stock movement."
    },
    MERGERS_ACQUISITIONS: {
        title: "Understanding Mergers & Acquisitions (M&A)",
        content: "M&A announcements can be transformative, indicating a company's strategic direction.\n\nConsider these factors:\n• Strategic Fit: Does the acquired company complement the existing business? Look for synergies.\n• Valuation: Did the acquirer pay a fair price? Overpaying can destroy shareholder value.\n• Funding: Was it an all-cash deal, all-stock, or a mix? All-cash shows confidence, while an all-stock deal can dilute existing shareholders.\n• Integration Risk: How difficult will it be to merge the two companies' cultures and operations?"
    },
    NEW_ORDER: {
        title: "Decoding New Order Wins",
        content: "A new order announcement is direct evidence of business momentum and demand for a company's products or services.\n\nKey questions to ask:\n• Order Size: How significant is this order relative to the company's annual revenue? A large order can provide significant revenue visibility.\n• Client Quality: Is the client a reputable, large-scale entity? This can validate the company's capabilities.\n• Margins: While not always disclosed, consider if this is a high-margin or low-margin order. This will impact future profitability.\n• Repetitive Nature: Is this a one-off contract or likely to lead to recurring business?"
    },
    REGULATORY_APPROVALS: {
        title: "The Impact of Regulatory Approvals",
        content: "For sectors like pharmaceuticals, chemicals, and banking, regulatory approvals are critical milestones that can unlock significant value.\n\nWhat to watch for:\n• USFDA/Global Pharma: For pharma companies, an approval (e.g., from the USFDA) can mean the launch of a new drug, opening up massive new revenue streams.\n• Environmental/Other Clearances: For industrial companies, these approvals are necessary to begin or expand projects, removing a key execution uncertainty.\n• The approval de-risks future earnings and can lead to a re-rating of the stock."
    },
    FUNDRAISE_QIP: {
        title: "Analyzing a Fundraise (QIP, Rights, etc.)",
        content: "When a company raises capital, it's crucial to understand why.\n\nLook at the 'Objects of the Issue':\n• Expansion/Capex: Raising money for growth is generally viewed positively.\n• Debt Reduction: Using funds to pay down debt strengthens the balance sheet and reduces interest costs.\n• Working Capital: May indicate stress in business operations if consistently required.\n• Acquisitions: Signals inorganic growth ambitions.\n\nDilution is also a key factor. A fundraise increases the number of shares, which can dilute the earnings per share (EPS) for existing shareholders. The market weighs the benefits of the fundraise against this dilution."
    },
    DEFAULT: {
        title: "Investor Insight",
        content: "Each announcement category provides a unique signal about a company's health, strategy, and future prospects. Analyzing these events in context is a key part of fundamental research."
    }
};
