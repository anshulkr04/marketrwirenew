
import React, { useState } from 'react';
import { 
  IconChevronRight, 
  IconChevronDown, 
  IconCheckCircle, 
  IconAlertCircle, 
  IconCalendar,
  IconTrendingUp,
  IconFileText,
  IconClock,
  IconDollarSign,
  IconBookOpen,
  IconInfoCircle,
} from '../constants';

const DemergerGuidePage: React.FC = () => {
  const [activeSection, setActiveSection] = useState('overview');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [activeTimelineItem, setActiveTimelineItem] = useState(0);

  const toggleCheck = (item: string) => {
    setCheckedItems(prev => ({ ...prev, [item]: !prev[item] }));
  };

  const sections = [
    { id: 'overview', label: 'What is a Demerger?', icon: IconBookOpen },
    { id: 'timeline', label: 'Timeline & Process', icon: IconClock },
    { id: 'dates', label: 'Key Dates', icon: IconCalendar },
    { id: 'checklist', label: 'Your Checklist', icon: IconCheckCircle },
    { id: 'price', label: 'Price Impact', icon: IconTrendingUp },
    { id: 'tax', label: 'Tax Implications', icon: IconDollarSign },
    { id: 'faq', label: 'Common Questions', icon: IconInfoCircle },
    { id: 'warnings', label: 'Warning Signs', icon: IconAlertCircle }
  ];

  const timelineData = [
    {
      phase: 'Announcement',
      months: '1-3',
      description: 'Company announces demerger plans',
      details: ['Share price may react', 'No action needed from you', 'Start following news'],
      color: 'bg-blue-500'
    },
    {
      phase: 'Approvals',
      months: '4-8',
      description: 'Regulatory and shareholder approvals',
      details: ['You may receive voting forms', 'Court hearings begin', 'Scheme details finalized'],
      color: 'bg-indigo-500'
    },
    {
      phase: 'Final Approvals',
      months: '9-12',
      description: 'Court approval and record date',
      details: ['Record date announced', 'Final court approval', 'Share ratio confirmed'],
      color: 'bg-purple-500'
    },
    {
      phase: 'Implementation',
      months: '13-18',
      description: 'New shares distributed',
      details: ['New shares in your account', 'New company starts trading', 'Both companies independent'],
      color: 'bg-green-500'
    }
  ];

  const faqs = [
    {
      question: "Will I lose money in a demerger?",
      answer: "No, you're not losing anything. You're getting shares in two companies instead of one. The total value should remain the same initially."
    },
    {
      question: "What if I don't receive my new shares?",
      answer: "Contact your broker immediately. Sometimes it takes 2-3 weeks after the listing date. Keep checking your Demat account."
    },
    {
      question: "Can I sell during the demerger process?",
      answer: "Yes, but if you sell before the record date, you won't get new shares. Plan your trades carefully around the record date."
    },
    {
      question: "Do I need to pay for new shares?",
      answer: "No, they're completely free for existing shareholders. This is the beauty of demergers - you get more without paying!"
    }
  ];

  const checklistItems = {
    before: [
      { id: 'contact', text: 'Update contact details with broker' },
      { id: 'demat', text: 'Keep Demat account active' },
      { id: 'calm', text: "Don't panic on price fluctuations" },
      { id: 'vote', text: 'Vote if you receive papers (optional)' }
    ],
    record: [
      { id: 'own', text: 'Ensure you own shares on record date' },
      { id: 'hold', text: "Don't sell on/before record date" }
    ],
    after: [
      { id: 'check', text: 'Check Demat for new shares (2-3 weeks)' },
      { id: 'decide', text: 'Decide to keep or sell based on goals' },
      { id: 'update', text: 'Update portfolio tracking' }
    ]
  };

  const renderContent = () => {
    switch(activeSection) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-200">
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                <IconInfoCircle className="mr-2 text-blue-500 w-6 h-6" />
                Understanding Demergers
              </h3>
              <p className="text-gray-600 mb-4">
                Think of a demerger like dividing a joint family property. When a large company has multiple businesses under one roof, 
                it may decide to separate them into independent companies.
              </p>
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <p className="text-blue-800">
                  <strong>Key Point:</strong> If you own shares in the original company, you'll automatically receive shares in the new company too - without paying anything extra!
                </p>
              </div>
            </div>

            <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-200">
              <h4 className="font-semibold mb-3 text-lg">Simple Example</h4>
              <div className="bg-white p-4 rounded border">
                <p className="text-gray-700">
                  Imagine a company that makes both cars and motorcycles. In a demerger:
                </p>
                <ul className="list-disc list-inside mt-2 text-gray-600 space-y-1">
                  <li>The motorcycle business becomes separate</li>
                  <li>You owned 100 shares of original company</li>
                  <li>You might get 10 shares of new motorcycle company</li>
                  <li>You still keep your 100 original shares!</li>
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h4 className="font-semibold mb-2 text-green-700">Why Companies Demerge</h4>
                <ul className="text-gray-700 space-y-2 text-sm">
                  <li className="flex items-start">
                    <IconChevronRight className="mr-1 mt-0.5 text-green-500 flex-shrink-0 w-4 h-4" />
                    <span>Better focus on core business</span>
                  </li>
                  <li className="flex items-start">
                    <IconChevronRight className="mr-1 mt-0.5 text-green-500 flex-shrink-0 w-4 h-4" />
                    <span>Clearer value for investors</span>
                  </li>
                  <li className="flex items-start">
                    <IconChevronRight className="mr-1 mt-0.5 text-green-500 flex-shrink-0 w-4 h-4" />
                    <span>Easier to raise funds</span>
                  </li>
                  <li className="flex items-start">
                    <IconChevronRight className="mr-1 mt-0.5 text-green-500 flex-shrink-0 w-4 h-4" />
                    <span>Strategic flexibility</span>
                  </li>
                </ul>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h4 className="font-semibold mb-2 text-blue-700">Benefits for You</h4>
                <ul className="text-gray-700 space-y-2 text-sm">
                  <li className="flex items-start">
                    <IconChevronRight className="mr-1 mt-0.5 text-blue-500 flex-shrink-0 w-4 h-4" />
                    <span>Own two companies instead of one</span>
                  </li>
                  <li className="flex items-start">
                    <IconChevronRight className="mr-1 mt-0.5 text-blue-500 flex-shrink-0 w-4 h-4" />
                    <span>No additional cost</span>
                  </li>
                  <li className="flex items-start">
                    <IconChevronRight className="mr-1 mt-0.5 text-blue-500 flex-shrink-0 w-4 h-4" />
                    <span>Both can grow independently</span>
                  </li>
                  <li className="flex items-start">
                    <IconChevronRight className="mr-1 mt-0.5 text-blue-500 flex-shrink-0 w-4 h-4" />
                    <span>More investment options</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        );
      case 'timeline':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold mb-4">Demerger Timeline: 12-18 Months Journey</h3>
            <div className="relative">
              {timelineData.map((item, index) => (
                <div key={index} className={`mb-8 flex cursor-pointer transition-all ${activeTimelineItem === index ? 'scale-105' : ''}`} onClick={() => setActiveTimelineItem(index)}>
                  <div className="flex-shrink-0 w-24 text-right pr-4"><span className="text-sm text-gray-500">Month {item.months}</span></div>
                  <div className="flex-shrink-0 relative">
                    <div className={`w-4 h-4 rounded-full ${item.color} ${activeTimelineItem === index ? 'ring-4 ring-opacity-30 ring-blue-400' : ''}`}></div>
                    {index < timelineData.length - 1 && <div className="absolute top-4 left-1.5 w-0.5 h-full bg-gray-300"></div>}
                  </div>
                  <div className={`flex-grow pl-4 pb-8 ${activeTimelineItem === index ? 'opacity-100' : 'opacity-70'}`}>
                    <h4 className="font-semibold text-lg mb-1">{item.phase}</h4>
                    <p className="text-gray-500 mb-2">{item.description}</p>
                    {activeTimelineItem === index && (
                      <ul className="text-sm text-gray-600 space-y-1">
                        {item.details.map((detail, idx) => (
                          <li key={idx} className="flex items-start">
                            <IconChevronRight className="mr-1 mt-0.5 text-gray-400 flex-shrink-0 w-[14px] h-[14px]" />{detail}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'dates':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold mb-4">Critical Dates for Investors</h3>
            <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-4 sm:mb-6">
              <div className="flex items-start">
                <IconAlertCircle className="text-red-500 mr-3 flex-shrink-0 w-6 h-6" />
                <div>
                  <h4 className="font-semibold text-red-800">Most Important: Record Date</h4>
                  <p className="text-gray-700 text-sm mt-1">You MUST own shares on this date to receive new shares. Mark this date in your calendar!</p>
                </div>
              </div>
            </div>
            <div className="grid gap-4">
              <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-200">
                <div className="flex items-center mb-3"><IconCalendar className="text-blue-500 mr-2 w-6 h-6" /><h4 className="text-lg font-semibold">Record Date</h4></div>
                <p className="text-gray-600 mb-3">The cut-off date to determine eligible shareholders. If you own shares on this date, you'll get new shares.</p>
                <div className="bg-white p-3 rounded border"><p className="text-sm text-gray-500"><strong>Example:</strong> If record date is March 15, you must own shares by end of trading on March 15.</p></div>
              </div>
              <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-200">
                <div className="flex items-center mb-3"><IconFileText className="text-green-500 mr-2 w-6 h-6" /><h4 className="text-lg font-semibold">Share Entitlement Ratio</h4></div>
                <p className="text-gray-600 mb-3">This determines how many new shares you'll receive for your existing shares.</p>
                <div className="space-y-2">
                  <div className="bg-white p-3 rounded border flex flex-col sm:flex-row justify-between items-start sm:items-center"><span className="text-gray-600 mb-1 sm:mb-0">1:1 Ratio</span><span className="text-gray-700 font-medium text-left sm:text-right">1 new share for every 1 old share</span></div>
                  <div className="bg-white p-3 rounded border flex flex-col sm:flex-row justify-between items-start sm:items-center"><span className="text-gray-600 mb-1 sm:mb-0">1:5 Ratio</span><span className="text-gray-700 font-medium text-left sm:text-right">1 new share for every 5 old shares</span></div>
                  <div className="bg-white p-3 rounded border flex flex-col sm:flex-row justify-between items-start sm:items-center"><span className="text-gray-600 mb-1 sm:mb-0">1:10 Ratio</span><span className="text-gray-700 font-medium text-left sm:text-right">1 new share for every 10 old shares</span></div>
                </div>
              </div>
              <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-200">
                <div className="flex items-center mb-3"><IconTrendingUp className="text-purple-500 mr-2 w-6 h-6" /><h4 className="text-lg font-semibold">Listing Date</h4></div>
                <p className="text-gray-600">When the new company's shares start trading on the stock exchange. This is when you can buy or sell the new shares.</p>
              </div>
            </div>
          </div>
        );
      case 'checklist':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold mb-4">Your Action Checklist</h3>
            <div className="space-y-6">
              <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-200">
                <h4 className="font-semibold text-lg mb-4 text-blue-700">Before the Demerger</h4>
                <div className="space-y-3">
                  {checklistItems.before.map(item => (
                    <div key={item.id} className="flex items-center p-3 bg-white rounded-md border cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => toggleCheck(item.id)}>
                      <div className={`mr-3 transition-colors ${checkedItems[item.id] ? 'text-green-500' : 'text-gray-400'}`}><IconCheckCircle className="w-5 h-5" /></div>
                      <span className={`${checkedItems[item.id] ? 'text-gray-500 line-through' : 'text-gray-700'}`}>{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-200">
                <h4 className="font-semibold text-lg mb-4 text-yellow-700">On Record Date</h4>
                <div className="space-y-3">
                  {checklistItems.record.map(item => (
                    <div key={item.id} className="flex items-center p-3 bg-white rounded-md border cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => toggleCheck(item.id)}>
                      <div className={`mr-3 transition-colors ${checkedItems[item.id] ? 'text-green-500' : 'text-gray-400'}`}><IconCheckCircle className="w-5 h-5" /></div>
                      <span className={`${checkedItems[item.id] ? 'text-gray-500 line-through' : 'text-gray-700'}`}>{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-200">
                <h4 className="font-semibold text-lg mb-4 text-green-700">After the Demerger</h4>
                <div className="space-y-3">
                  {checklistItems.after.map(item => (
                    <div key={item.id} className="flex items-center p-3 bg-white rounded-md border cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => toggleCheck(item.id)}>
                      <div className={`mr-3 transition-colors ${checkedItems[item.id] ? 'text-green-500' : 'text-gray-400'}`}><IconCheckCircle className="w-5 h-5" /></div>
                      <span className={`${checkedItems[item.id] ? 'text-gray-500 line-through' : 'text-gray-700'}`}>{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      case 'price':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold mb-4">Understanding Price Movements</h3>
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-4 sm:mb-6"><p className="text-blue-800"><strong>Remember:</strong> Price changes during demerger are normal and don't represent actual losses.</p></div>
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-200">
                <h4 className="font-semibold text-lg mb-3 text-yellow-700">Before Demerger</h4>
                <p className="text-gray-600 mb-3">Share prices may rise if investors are excited about "unlocking value".</p>
                <div className="bg-white p-4 rounded border">
                  <div className="flex items-center justify-between mb-2"><span className="text-gray-500">Original Company Share Price</span><span className="text-green-600 font-mono">₹1,000</span></div>
                  <div className="text-sm text-gray-500">Price might increase on positive sentiment</div>
                </div>
              </div>
              <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-200">
                <h4 className="font-semibold text-lg mb-3 text-purple-700">After Demerger</h4>
                <p className="text-gray-600 mb-3">Original company's price will fall because part of its business is now separate. This is normal!</p>
                <div className="bg-white p-4 rounded border space-y-3">
                  <div className="flex items-center justify-between"><span className="text-gray-600">Original Company (after split)</span><span className="text-yellow-600 font-mono">₹800</span></div>
                  <div className="flex items-center justify-between"><span className="text-gray-600">New Company</span><span className="text-green-600 font-mono">₹200</span></div>
                  <div className="border-t border-gray-200 pt-3 flex items-center justify-between"><span className="text-gray-700 font-semibold">Total Value</span><span className="text-blue-600 font-mono font-semibold">₹1,000</span></div>
                </div>
                <p className="text-sm text-gray-500 mt-3">Your total investment value remains the same initially!</p>
              </div>
            </div>
          </div>
        );
      case 'tax':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold mb-4">Tax Implications Made Simple</h3>
            <div className="bg-green-50 border border-green-200 p-4 rounded-lg mb-4 sm:mb-6">
              <div className="flex items-start">
                <IconCheckCircle className="text-green-500 mr-3 flex-shrink-0 w-6 h-6" />
                <div>
                  <h4 className="font-semibold text-green-800">Good News!</h4>
                  <p className="text-gray-700 text-sm mt-1">Demergers are generally tax-neutral events in India. You don't pay tax when receiving new shares.</p>
                </div>
              </div>
            </div>
            <div className="grid gap-4">
              <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-200">
                <h4 className="font-semibold text-lg mb-3">What "Tax-Neutral" Means</h4>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-start"><span className="text-green-500 mr-2">✓</span><span>No tax when you receive new shares</span></li>
                  <li className="flex items-start"><span className="text-green-500 mr-2">✓</span><span>Your original purchase price gets split between both companies</span></li>
                  <li className="flex items-start"><span className="text-green-500 mr-2">✓</span><span>You only pay tax when you eventually sell either share</span></li>
                </ul>
              </div>
              <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-200">
                <h4 className="font-semibold text-lg mb-3 text-yellow-700">Important Record Keeping</h4>
                <p className="text-gray-600 mb-3">Keep these documents for future tax calculations:</p>
                <div className="bg-white p-4 rounded border space-y-2">
                  <div className="flex items-center text-sm"><IconFileText className="text-gray-500 mr-2 w-4 h-4" /><span className="text-gray-600">Original share purchase records</span></div>
                  <div className="flex items-center text-sm"><IconFileText className="text-gray-500 mr-2 w-4 h-4" /><span className="text-gray-600">Demerger scheme document</span></div>
                  <div className="flex items-center text-sm"><IconFileText className="text-gray-500 mr-2 w-4 h-4" /><span className="text-gray-600">New share allotment details</span></div>
                  <div className="flex items-center text-sm"><IconFileText className="text-gray-500 mr-2 w-4 h-4" /><span className="text-gray-600">Cost allocation between companies</span></div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'faq':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold mb-4">Frequently Asked Questions</h3>
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <div key={index} className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
                  <button className="w-full p-4 text-left flex items-center justify-between hover:bg-gray-100 transition-colors" onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}>
                    <span className="font-medium text-gray-800">{faq.question}</span>
                    {expandedFaq === index ? <IconChevronDown className="text-gray-500 w-5 h-5" /> : <IconChevronRight className="text-gray-500 w-5 h-5" />}
                  </button>
                  {expandedFaq === index && <div className="p-4 pt-0 text-gray-600"><p>{faq.answer}</p></div>}
                </div>
              ))}
            </div>
            <div className="bg-blue-50 border border-blue-200 p-4 sm:p-6 rounded-lg mt-6">
              <h4 className="font-semibold text-blue-800 mb-2">Need More Help?</h4>
              <ul className="text-gray-700 space-y-2 text-sm">
                <li>• Contact your broker's customer service</li><li>• Check the company's investor relations website</li><li>• Consult your financial advisor</li><li>• Read the simplified scheme document</li>
              </ul>
            </div>
          </div>
        );
      case 'warnings':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold mb-4">Warning Signs to Watch</h3>
            <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-4 sm:mb-6"><p className="text-red-800">Be cautious if you notice any of these red flags in a demerger announcement:</p></div>
            <div className="space-y-4">
                <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-red-200">
                    <div className="flex items-start mb-3">
                    <IconAlertCircle className="text-red-500 mr-3 flex-shrink-0 w-6 h-6" />
                    <div><h4 className="font-semibold text-red-800">Unfair Benefit Distribution</h4><p className="text-gray-700 mt-1">The demerger seems to benefit promoters more than minority shareholders</p></div>
                    </div>
                </div>
                <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-red-200">
                    <div className="flex items-start mb-3">
                    <IconAlertCircle className="text-red-500 mr-3 flex-shrink-0 w-6 h-6" />
                    <div><h4 className="font-semibold text-red-800">Unequal Business Split</h4><p className="text-gray-700 mt-1">One business is highly profitable while the other has heavy losses</p></div>
                    </div>
                </div>
                <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-red-200">
                    <div className="flex items-start mb-3">
                    <IconAlertCircle className="text-red-500 mr-3 flex-shrink-0 w-6 h-6" />
                    <div><h4 className="font-semibold text-red-800">Debt Loading</h4><p className="text-gray-700 mt-1">Debt is being unfairly loaded onto one entity, especially the one going to minorities</p></div>
                    </div>
                </div>
                <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-red-200">
                    <div className="flex items-start mb-3">
                    <IconAlertCircle className="text-red-500 mr-3 flex-shrink-0 w-6 h-6" />
                    <div><h4 className="font-semibold text-red-800">Unclear Rationale</h4><p className="text-gray-700 mt-1">The business rationale doesn't make sense or isn't clearly explained</p></div>
                    </div>
                </div>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 p-4 sm:p-6 rounded-lg mt-6">
              <h4 className="font-semibold text-yellow-800 mb-2">What You Can Do</h4>
              <ul className="text-gray-700 space-y-2 text-sm">
                <li>• Vote against the scheme if you're not comfortable</li><li>• Attend shareholder meetings and ask questions</li><li>• Consider selling before record date if very concerned</li><li>• Consult with a financial advisor for guidance</li>
              </ul>
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="lg:grid lg:grid-cols-4 lg:gap-6">
      {/* Sidebar - Desktop Only */}
      <aside className="hidden lg:block lg:col-span-1 bg-gray-50 border border-gray-200 rounded-lg p-4 self-start sticky top-6">
        <div className="mb-8">
          <h1 className="text-xl font-bold text-blue-600 flex items-center">
            <IconTrendingUp className="mr-2 w-6 h-6" />
            Demerger Guide
          </h1>
          <p className="text-xs text-gray-500 mt-1">For Everyday Investors</p>
        </div>
        <nav className="space-y-1">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button key={section.id} onClick={() => setActiveSection(section.id)}
                className={`w-full text-left p-2.5 rounded-lg flex items-center transition-colors ${
                  activeSection === section.id
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
                }`}>
                <Icon className="mr-3 flex-shrink-0 w-[18px] h-[18px]" />
                <span className="text-sm font-medium">{section.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="mt-8 p-4 bg-white rounded-lg border border-gray-200">
          <h3 className="text-sm font-semibold text-gray-800 mb-2">Quick Tip</h3>
          <p className="text-xs text-gray-500">The most important date in any demerger is the <strong>Record Date</strong>. Mark it in your calendar!</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:col-span-3">
        {/* Mobile Navigation */}
        <div className="lg:hidden mb-6">
          <label htmlFor="guide-section-select" className="sr-only">Select a section</label>
          <div className="relative">
            <select
              id="guide-section-select"
              value={activeSection}
              onChange={(e) => setActiveSection(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg text-base sm:text-lg font-semibold bg-white focus:ring-blue-500 focus:border-blue-500 appearance-none"
            >
              {sections.map(section => (
                <option key={section.id} value={section.id}>{section.label}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-700">
              <IconChevronDown className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-2xl lg:text-3xl font-bold text-gray-800">{sections.find(s => s.id === activeSection)?.label}</h2>
          <p className="text-gray-500 mt-2">Everything you need to know about demergers, explained simply.</p>
        </div>
        
        {renderContent()}

        <div className="mt-12 p-4 sm:p-6 bg-gray-50 rounded-lg border border-gray-200 text-center">
          <p className="text-gray-600 text-sm">Remember: Demergers are generally positive events. You get to own two focused businesses instead of one!</p>
        </div>
      </main>
    </div>
  );
};

export default DemergerGuidePage;
