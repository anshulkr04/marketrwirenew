import React, { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnyItem, SavedItemType, AnnouncementItem, FinancialResult, LargeDeal, ConcallTranscript, InvestorPresentation, AnnualReport, CorporateActionItem, Investor } from '../../types';
import { useAppContext } from '../../contexts/AppContext';
import { IconBookmark, IconBookmarkFilled, IconShare, IconDownload, IconX, IconExternalLink, RoutesPath, IconUsers } from '../../constants';
import { FilterCategoriesData } from '../../constants';
import { mockLargeDeals } from '../../services/mockData';

interface DetailsSidePanelProps {
  item: AnyItem | null;
  itemType: SavedItemType | null;
  isVisible: boolean;
  onClose: () => void;
  onSave: (item: AnyItem, itemType: SavedItemType) => void;
  onShare: (item: AnyItem, itemType: SavedItemType) => void;
  onDownload?: (item: AnyItem, itemType: SavedItemType) => void;
  priceChangeSinceSaved?: React.ReactNode;
}

const formatDateTimeForDisplay = (isoDateString?: string, format: 'date' | 'datetime' = 'datetime'): { date: string; time: string } => {
    if (!isoDateString) return { date: 'N/A', time: '' };
    try {
        const hasTime = isoDateString.includes('T');
        const dateObj = new Date(hasTime ? isoDateString : `${isoDateString}T00:00:00Z`);

        if (isNaN(dateObj.getTime())) throw new Error("Invalid date");

        const dateOptions: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' };
        const date = dateObj.toLocaleDateString('en-GB', dateOptions);

        if (format === 'date' || !hasTime) {
            return { date, time: '' };
        }
        
        const timeOptions: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata', hour12: false };
        const time = dateObj.toLocaleTimeString('en-GB', timeOptions) + ' IST'; 
        
        return { date, time };
    } catch (e) {
        const [datePart] = isoDateString.split('T');
        return { date: datePart || 'N/A', time: 'N/A' };
    }
};

const formatNumber = (value: number | undefined | null) => {
    if (value === undefined || value === null) return 'N/A';
    return value.toLocaleString('en-IN', { maximumFractionDigits: 2 });
};


export const Breadcrumbs: React.FC<{ crumbs: ({ name: string; path: string } | null)[] }> = ({ crumbs }) => {
    const validCrumbs = crumbs.filter(Boolean) as { name: string; path: string }[];
    return (
        <p className="text-sm text-black">
            {validCrumbs.map((crumb, index) => {
                const isLast = index === validCrumbs.length - 1;
                return (
                    <React.Fragment key={`${crumb.path}-${index}`}>
                        <Link to={crumb.path} className={`hover:underline ${isLast ? 'font-bold' : ''}`}>
                            {crumb.name}
                        </Link>
                        {!isLast && <span className="mx-2 text-gray-500">&rsaquo;</span>}
                    </React.Fragment>
                );
            })}
        </p>
    );
};

export const ItemDetailContent: React.FC<{ item: AnyItem, itemType: SavedItemType }> = ({ item, itemType }) => {
    const summary = useMemo(() => {
        const content = (item as any).content || item;
        let summaryHtml = '';

        switch (itemType) {
            case 'ANNOUNCEMENT': {
                const ann = content as AnnouncementItem;
                summaryHtml = ann.ai_summary || '<p>No summary available.</p>';
                break;
            }
            case 'FINANCIAL_RESULT': {
                const fr = content as FinancialResult;
                summaryHtml = fr.announcement?.ai_summary || '<p>No summary available.</p>';
                break;
            }
            case 'CONCALL_TRANSCRIPT': {
                const ct = content as ConcallTranscript;
                summaryHtml = ct.ai_summary || '<p>No summary available.</p>';
                break;
            }
            case 'INVESTOR_PRESENTATION': {
                const ip = content as InvestorPresentation;
                summaryHtml = ip.ai_summary || '<p>No summary available.</p>';
                break;
            }
            case 'ANNUAL_REPORT': {
                const ar = content as AnnualReport;
                summaryHtml = ar.ai_summary || '<p>No summary available.</p>';
                break;
            }
            case 'CORPORATE_ACTION': {
                const ca = content as CorporateActionItem;
                summaryHtml = `<p>${ca.details}</p>`;
                break;
            }
            case 'LARGE_DEAL': {
                const ld = content as LargeDeal;

                if (ld.deal_type === 'INSIDER') {
                    // For Insider trades, the user finds the "Last 5 Deals" widget not useful.
                    // We will provide a simple message instead.
                    summaryHtml = `<div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                        <h4 class="font-semibold text-base text-gray-800 mb-2">Insider Transaction</h4>
                                        <p class="text-sm text-gray-600">This is an insider transaction. Additional context can be found by reviewing other announcements from this company.</p>
                                   </div>`;
                    break;
                }

                const renderDealListAsHtml = (deals: LargeDeal[], title: string, titleLink: string | null, context: 'investor' | 'company'): string => {
                    const titleText = title.replace(/Last 5 Deals (by|in) /, '');
                    const titleHtml = titleLink ? 
                        `Last 5 Deals ${context === 'investor' ? 'by' : 'in'} <a href="${titleLink}" class="text-blue-600 hover:underline">${titleText}</a>`
                        : title;

                    if (deals.length === 0) {
                        return `<div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                    <h4 class="font-semibold text-base text-gray-800 mb-3">${titleHtml}</h4>
                                    <p class="text-sm text-gray-500">No other recent deals found.</p>
                                </div>`;
                    }

                    const tableHeaders = context === 'investor'
                        ? `<th class="px-2 py-2 font-medium">Date</th><th class="px-2 py-2 font-medium">Type</th><th class="px-2 py-2 font-medium">Company</th><th class="px-2 py-2 font-medium text-right">Value (Cr)</th>`
                        : `<th class="px-2 py-2 font-medium">Date</th><th class="px-2 py-2 font-medium">Type</th><th class="px-2 py-2 font-medium">Investor</th><th class="px-2 py-2 font-medium text-right">Value (Cr)</th>`;

                    const tableRows = deals.map(d => {
                        const transactionClass = d.transaction_type === 'BUY' ? 'text-green-600' : 'text-red-600';
                        const dateStr = formatDateTimeForDisplay(d.deal_date, 'date').date;

                        const companyCell = context === 'investor' 
                            ? `<td class="px-2 py-2"><a href="#${RoutesPath.COMPANY_PAGE_BASE}/${d.company.id}" class="text-blue-600 hover:underline">${d.company.company_name}</a></td>`
                            : '';
                        
                        const investorCell = context === 'company'
                            ? `<td class="px-2 py-2">${d.investor ? `<a href="#${RoutesPath.INVESTOR_PROFILE_BASE}/${d.investor.id}" class="text-blue-600 hover:underline">${d.entity_name}</a>` : d.entity_name}</td>`
                            : '';

                        return `
                            <tr class="border-t border-gray-200">
                                <td class="px-2 py-2 text-gray-600">${dateStr}</td>
                                <td class="px-2 py-2 font-semibold ${transactionClass}">${d.transaction_type}</td>
                                ${context === 'investor' ? companyCell : investorCell}
                                <td class="px-2 py-2 text-right font-semibold text-gray-800">${formatNumber(d.value_cr)}</td>
                            </tr>
                        `;
                    }).join('');

                    return `
                        <div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <h4 class="font-semibold text-base text-gray-800 mb-3">${titleHtml}</h4>
                            <table class="w-full text-sm text-left">
                                <thead class="text-xs text-gray-500 uppercase bg-gray-100">
                                    <tr>${tableHeaders}</tr>
                                </thead>
                                <tbody>
                                    ${tableRows}
                                </tbody>
                            </table>
                        </div>
                    `;
                };

                const lastFiveByInvestor = ld.linked_investor_id ? mockLargeDeals
                    .filter(d =>
                        d.linked_investor_id === ld.linked_investor_id &&
                        d.id !== ld.id &&
                        (ld.deal_type === 'INSIDER' ? d.deal_type === 'INSIDER' : (d.deal_type === 'BULK' || d.deal_type === 'BLOCK'))
                    )
                    .sort((a, b) => new Date(b.deal_date).getTime() - new Date(a.deal_date).getTime())
                    .slice(0, 5) : [];
                    
                const lastFiveInCompany = mockLargeDeals
                    .filter(d =>
                        d.company_id === ld.company_id &&
                        d.id !== ld.id &&
                        (ld.deal_type === 'INSIDER' ? d.deal_type === 'INSIDER' : (d.deal_type === 'BULK' || d.deal_type === 'BLOCK'))
                    )
                    .sort((a, b) => new Date(b.deal_date).getTime() - new Date(a.deal_date).getTime())
                    .slice(0, 5);
                
                const investorTitle = `Last 5 Deals by ${ld.entity_name}`;
                const investorLink = ld.investor ? `#${RoutesPath.INVESTOR_PROFILE_BASE}/${ld.investor.id}` : null;
                const companyTitle = `Last 5 Deals in ${ld.company.company_name}`;
                const companyLink = `#${RoutesPath.COMPANY_PAGE_BASE}/${ld.company.id}`;

                const investorDealsHtml = ld.linked_investor_id ? renderDealListAsHtml(lastFiveByInvestor, investorTitle, investorLink, 'investor') : '';
                const companyDealsHtml = renderDealListAsHtml(lastFiveInCompany, companyTitle, companyLink, 'company');

                summaryHtml = `<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">${investorDealsHtml}${companyDealsHtml}</div>`;
                break;
            }
            default:
                summaryHtml = '<p>Details not available.</p>';
        }
        return summaryHtml;
    }, [item, itemType]);

    return (
        <div
            className="prose prose-sm max-w-none prose-p:text-gray-700 prose-table:w-full prose-th:text-left prose-th:bg-gray-50 prose-td:border prose-th:border prose-td:p-2 prose-th:p-2"
            dangerouslySetInnerHTML={{ __html: summary }}
        />
    );
};


const DetailsSidePanel: React.FC<DetailsSidePanelProps> = ({
  item,
  itemType,
  isVisible,
  onClose,
  onSave,
  onShare,
  onDownload,
  priceChangeSinceSaved,
}) => {
  const { isItemSaved, getItemNotes, investors: allInvestors } = useAppContext();
  const location = useLocation();

  const getPanelContent = React.useCallback(() => {
    if (!item || !itemType) {
      return {
        headline: '', companyName: '', companyTicker: '', companyId: null,
        note: undefined, sourceUrl: '#',
        date: '', time: '', concallParticipants: undefined,
        breadcrumbPath: [], breadcrumbCategory: null,
      };
    }

    const savedNote = getItemNotes(item.id, itemType);
    const content = (item as any).content || item;

    let companyName = 'company' in content ? content.company.company_name : 'N/A';
    let companyTicker = 'company' in content ? (content.company.nse_code || content.company.bse_code) : '';
    let companyId = 'company' in content ? content.company.id : null;
    let headline = '';
    let sourceUrl = '#';
    let date = '';
    let time = '';
    let concallParticipants: Investor[] | undefined;
    let breadcrumbPath: { name: string; path: string }[] = [];
    let breadcrumbCategory: { name: string; path: string } | null = null;


    switch (itemType) {
      case 'ANNOUNCEMENT': {
        const ann = content as AnnouncementItem;
        headline = ann.headline;
        sourceUrl = ann.source_url;
        ({ date, time } = formatDateTimeForDisplay(ann.published_at));
        breadcrumbPath.push({ name: 'Announcements', path: RoutesPath.MARKET_FEED });
        const categoryInfo = FilterCategoriesData.flatMap(g => g.subCategories).find(s => s.value === ann.category_value);
        if (categoryInfo) {
            breadcrumbCategory = { name: categoryInfo.name, path: `${RoutesPath.CATEGORY_PAGE_BASE}/${ann.category_value}` };
        }
        if (ann.category_value === 'CONCALL_TRANSCRIPT' && ann.mentioned_investor_ids) {
            concallParticipants = allInvestors.filter(inv => ann.mentioned_investor_ids!.includes(inv.id));
        }
        break;
      }
      case 'FINANCIAL_RESULT': {
        const fr = content as FinancialResult;
        headline = `Financial Results - ${fr.period}`;
        sourceUrl = fr.announcement?.source_url || '#';
        ({ date, time } = formatDateTimeForDisplay(fr.announcement?.published_at));
        breadcrumbPath.push({ name: 'Market Data', path: RoutesPath.MARKET_FEED });
        breadcrumbCategory = { name: 'Financial Results', path: `${RoutesPath.MARKET_FEED}?tab=financial-results` };
        break;
      }
      case 'CONCALL_TRANSCRIPT': {
        const ct = content as ConcallTranscript;
        headline = `Concall Transcript - ${ct.period}`;
        sourceUrl = ct.source_url;
        ({ date, time } = formatDateTimeForDisplay(ct.date));
        breadcrumbPath.push({ name: 'Market Data', path: RoutesPath.MARKET_FEED });
        breadcrumbCategory = { name: 'Concall Transcripts', path: `${RoutesPath.MARKET_FEED}?tab=concall-transcripts` };
        if (ct.mentioned_investor_ids) {
            concallParticipants = allInvestors.filter(inv => ct.mentioned_investor_ids!.includes(inv.id));
        }
        break;
      }
      case 'INVESTOR_PRESENTATION': {
        const ip = content as InvestorPresentation;
        headline = `Investor Presentation - ${ip.period}`;
        sourceUrl = ip.source_url;
        ({ date, time } = formatDateTimeForDisplay(ip.date));
        breadcrumbPath.push({ name: 'Market Data', path: RoutesPath.MARKET_FEED });
        breadcrumbCategory = { name: 'Investor Presentations', path: `${RoutesPath.MARKET_FEED}?tab=investor-presentations` };
        break;
      }
      case 'ANNUAL_REPORT': {
        const ar = content as AnnualReport;
        headline = `Annual Report - ${ar.financial_year}`;
        sourceUrl = ar.source_url;
        ({ date, time } = formatDateTimeForDisplay(ar.date));
        breadcrumbPath.push({ name: 'Market Data', path: RoutesPath.MARKET_FEED });
        breadcrumbCategory = { name: 'Annual Reports', path: `${RoutesPath.MARKET_FEED}?tab=annual-reports` };
        break;
      }
      case 'CORPORATE_ACTION': {
        const ca = content as CorporateActionItem;
        headline = `Corporate Action - ${ca.action_type}`;
        sourceUrl = ca.source_url;
        ({ date, time } = formatDateTimeForDisplay(ca.date));
        breadcrumbPath.push({ name: 'Market Data', path: RoutesPath.MARKET_FEED });
        breadcrumbCategory = { name: 'Corporate Actions', path: `${RoutesPath.MARKET_FEED}?tab=corporate-actions` };
        break;
      }
      case 'LARGE_DEAL': {
        const ld = content as LargeDeal;
        const transactionText = ld.transaction_type === 'BUY' ? 'bought' : ld.transaction_type === 'SELL' ? 'sold' : 'transacted';
        headline = `${ld.entity_name} ${transactionText} shares worth ₹${formatNumber(ld.value_cr)} Cr`;
        sourceUrl = '#'; // No source URL for deals
        ({ date, time } = formatDateTimeForDisplay(ld.deal_date, 'date'));
        
        const tabName = ld.deal_type === 'INSIDER' ? 'Insider Trades' : 'Bulk & Block Deals';
        const tabKey = ld.deal_type === 'INSIDER' ? 'insider-trades' : 'bulk-block-deals';
        breadcrumbPath.push({ name: 'Market Data', path: RoutesPath.MARKET_FEED });
        breadcrumbPath.push({ name: tabName, path: `${RoutesPath.MARKET_FEED}?tab=${tabKey}` });
        if (ld.investor) {
            breadcrumbPath.push({ name: ld.entity_name, path: `${RoutesPath.INVESTOR_PROFILE_BASE}/${ld.investor.id}` });
        } else {
            breadcrumbPath.push({ name: ld.entity_name, path: `#` });
        }
        breadcrumbCategory = { name: companyName, path: `${RoutesPath.COMPANY_PAGE_BASE}/${companyId}` };

        break;
      }
      default:
        headline = 'Details';
        break;
    }

    return { headline, companyName, companyId, note: savedNote, sourceUrl, date, time, concallParticipants, breadcrumbPath, breadcrumbCategory };
  }, [item, itemType, getItemNotes, allInvestors, location.pathname]);

  const { headline, companyName, companyId, note, date, time, concallParticipants, breadcrumbPath, breadcrumbCategory } = getPanelContent();
  const currentIsSaved = item && itemType ? isItemSaved(item.id, itemType) : false;
  const showDownloadButton = onDownload && itemType !== 'CORPORATE_ACTION' && itemType !== 'LARGE_DEAL';
  const actionBtnClass = "flex items-center justify-center w-9 h-9 rounded-full border border-[#e5e5e5] bg-white text-gray-600 cursor-pointer transition-colors duration-150 hover:bg-gray-100";
  
  React.useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    if (isVisible) { 
      document.addEventListener('keydown', handleEscKey);
    }
    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isVisible, onClose]);


  return (
    <>
      <div
        className={`fixed inset-0 bg-black z-40 transition-opacity duration-300 ease-in-out
                   ${isVisible ? 'bg-opacity-60' : 'bg-opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden={!isVisible}
      ></div>
      <div
        className={`fixed top-0 right-0 h-full bg-white shadow-2xl z-50 flex flex-col
                   w-full md:w-3/5 lg:w-1/2 xl:w-2/5 max-w-[700px] min-w-[320px]
                   transform transition-transform duration-300 ease-in-out panel-gpu
                   ${isVisible ? 'translate-x-0' : 'translate-x-full'}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!isVisible}
        aria-labelledby="details-panel-title"
      >
        {item && itemType && (
          <>
            <div className="flex-grow overflow-y-auto">
                <div className="px-6 sm:px-8 pt-8 pb-24 lg:pb-8">
                    {/* Breadcrumb */}
                    <div className="pb-4 border-b border-gray-200 mb-8">
                       <Breadcrumbs crumbs={[...breadcrumbPath, breadcrumbCategory, companyId && itemType !== 'LARGE_DEAL' ? { name: companyName, path: `${RoutesPath.COMPANY_PAGE_BASE}/${companyId}` } : null]} />
                    </div>
                    
                    {/* Headline */}
                    <h1 id="details-panel-title" className="text-2xl font-bold text-gray-900 mb-4">{headline}</h1>
                    
                    {/* Meta and Actions */}
                    <div className="flex justify-between items-center mb-8 gap-4">
                        <p className="text-sm text-gray-500">{date} {time && `- ${time}`}</p>
                        <div className="flex items-center space-x-2 flex-shrink-0">
                            <button onClick={() => onSave(item, itemType)} className={actionBtnClass} title={currentIsSaved ? 'View/Edit Note' : 'Save'}>
                                {currentIsSaved ? <IconBookmarkFilled className="w-5 h-5 text-blue-600"/> : <IconBookmark className="w-5 h-5"/>}
                            </button>
                            <button onClick={() => onShare(item, itemType)} className={actionBtnClass} title="Share">
                                <IconShare className="w-5 h-5"/>
                            </button>
                            {showDownloadButton && (
                                <button onClick={() => onDownload(item, itemType)} className={actionBtnClass} title="Download PDF">
                                    <IconDownload className="w-5 h-5"/>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Separator */}
                    <hr className="mb-8" />
                    
                    {priceChangeSinceSaved && (
                      <div className="mb-6">
                        <h4 className="font-semibold text-sm text-gray-600">% change since saved:</h4>
                        <p className="text-sm text-gray-800 mt-1 font-medium">{priceChangeSinceSaved}</p>
                      </div>
                    )}
                    
                    {note && (
                        <div className="mb-6 p-3 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-md">
                            <h4 className="font-semibold text-sm text-yellow-800">Your Note:</h4>
                            <p className="text-sm text-yellow-700 italic mt-1 whitespace-pre-wrap">{note}</p>
                        </div>
                    )}
                    
                    {concallParticipants && concallParticipants.length > 0 && (
                      <div className="my-6 pt-6 border-t">
                          <h4 className="font-semibold text-sm text-gray-800 flex items-center mb-2"><IconUsers className="w-4 h-4 mr-2 text-gray-500" /> Key Participants</h4>
                          <div className="text-sm text-gray-600 space-y-1">
                              {concallParticipants.map(investor => (
                                  <Link key={investor.id} to={`${RoutesPath.INVESTOR_PROFILE_BASE}/${investor.id}`} className="block text-blue-600 hover:underline">{investor.primary_name}</Link>
                              ))}
                          </div>
                      </div>
                    )}

                    <ItemDetailContent item={item} itemType={itemType} />
                </div>
            </div>
          </>
        )}
      </div>
      
      {/* Mobile Floating Close Button */}
      <button
        onClick={onClose}
        className={`lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] flex items-center space-x-2 px-4 py-2 bg-gray-800 text-white rounded-full shadow-lg transition-all duration-300 ease-in-out transform
                    ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-16 opacity-0 pointer-events-none'}`}
        aria-label="Close details panel"
      >
        <IconX className="w-5 h-5" />
        <span>Close</span>
      </button>
    </>
  );
};

export default DetailsSidePanel;