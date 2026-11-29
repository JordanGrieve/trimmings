import sys, datetime
sys.stdout.reconfigure(encoding="utf-8")
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter as CL
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule
from openpyxl.chart import LineChart, BarChart, Reference, Series

OUT = sys.argv[1]

BLUE = 'FF0000FF'; GREEN = 'FF008000'; BLACK = 'FF000000'; GREY = 'FF595959'; WHITE = 'FFFFFFFF'
F_IN = PatternFill('solid', fgColor='FFFFF2CC'); F_SEL = PatternFill('solid', fgColor='FFE2EFDA')
F_HDR = PatternFill('solid', fgColor='FF1F3864'); F_SEC = PatternFill('solid', fgColor='FFD9E1F2')
INT = r'#,##0;\(#,##0\);"-"'; DEC1 = r'#,##0.0;\(#,##0.0\);"-"'
USD = r'\$#,##0;\(\$#,##0\);"-"'; USD2 = r'\$#,##0.00;\(\$#,##0.00\);"-"'
GBP = r'\£#,##0;\(\£#,##0\);"-"'; GBP2 = r'\£#,##0.00;\(\£#,##0.00\);"-"'
PCT = r'0.0%;\(0.0%\);"-"'; X = r'0.00"x";\(0.00"x"\);"-"'; X1 = r'0.0"x";\(0.0"x"\);"-"'
MO = r'0.0" mo";\(0.0" mo"\);"-"'; N0 = '0'; HRS = r'#,##0.0;\(#,##0.0\);"-"'
MON = '"Month "0'

SCN = ['Pessimistic', 'Base (revised)', 'Stretch', 'Original plan']
SCN_SHEETS = ['Scen_Pessimistic', 'Scen_Base', 'Scen_Stretch', 'Scen_Original']
MOD_U = 'Usage % (net, capped)'; MOD_T = 'Tiered (old)'; MOD_F = 'Flat (Abakira-style)'
MODS = [MOD_U, MOD_T, MOD_F]


def W(ws, ref, v, kind=None, fmt=None, bold=False, wrap=False):
    c = ws[ref]
    c.value = v
    if kind is None:
        if isinstance(v, str) and v.startswith('='):
            kind = 'link' if '!' in v else 'calc'
        else:
            kind = 'label'
    color = {'input': BLUE, 'calc': BLACK, 'link': GREEN, 'label': BLACK, 'note': GREY,
             'hdr': WHITE, 'title': BLACK, 'sec': BLACK, 'bold': BLACK}[kind]
    sz = 11
    if kind == 'note':
        sz = 9
    if kind == 'title':
        sz = 14; bold = True
    if kind in ('hdr', 'sec', 'bold'):
        bold = True
    c.font = Font(name='Arial', size=sz, bold=bold, color=color)
    if kind == 'input':
        c.fill = F_IN
    if kind == 'hdr':
        c.fill = F_HDR
        c.alignment = Alignment(wrap_text=True, vertical='center')
    if kind == 'sec':
        c.fill = F_SEC
    if fmt:
        c.number_format = fmt
    if wrap:
        c.alignment = Alignment(wrap_text=True, vertical='top')
    return c


def dv_list(ws, ref, items):
    dv = DataValidation(type='list', formula1='"' + ','.join(items) + '"', allow_blank=True)
    ws.add_data_validation(dv)
    dv.add(ref)


wb = Workbook()

# =====================================================================================
# INPUTS
# =====================================================================================
ws = wb.active
ws.title = 'Inputs'
for col, w in {'A': 66, 'B': 15, 'C': 15, 'D': 15, 'E': 15, 'F': 14, 'G': 14, 'H': 110}.items():
    ws.column_dimensions[col].width = w
W(ws, 'A1', 'Inputs and assumptions — Shopify post-purchase / upsell app, 24-month model (v3: market-size report inputs)', 'title')
W(ws, 'A2', 'Legend:', 'bold')
W(ws, 'B2', 123, 'input'); W(ws, 'C2', 'Input you can edit (blue font, yellow fill)', 'note')
W(ws, 'D2', 123, 'link'); W(ws, 'E2', 'Link from another sheet (green)', 'note')
W(ws, 'F2', 123, 'calc'); W(ws, 'G2', 'Formula (black). All money in USD unless labelled £.', 'note')

W(ws, 'A4', "Scenario selector (drives Monthly Model, Channels, Summary 'Selected')", 'bold')
W(ws, 'B4', 'Base (revised)', 'input'); dv_list(ws, 'B4', SCN)
W(ws, 'C4', 'Index:'); W(ws, 'D4', '=MATCH($B$4,$B$9:$E$9,0)', fmt=N0)
W(ws, 'E4', "Pick Pessimistic / Base (revised) / Stretch (was 'Optimistic' in v2) / Original plan from the dropdown", 'note')
W(ws, 'A5', 'Pricing model (applies to Pessimistic, Base (revised) and Stretch)', 'bold')
W(ws, 'B5', MOD_U, 'input'); dv_list(ws, 'B5', MODS)
W(ws, 'D5', f"'{MOD_U}' = first $150/mo of net accepted upsells free, then 1.5%, capped at B7 (Option A on Shopify App Pricing). '{MOD_F}' = one flat price (B8) per paying merchant. '{MOD_T}' = v1 price list. All three priced on the Pricing sheet.", 'note')
W(ws, 'A6', 'Include founder salary? (Yes = salary is a cost; profit before founder pay is always shown too)', 'bold')
W(ws, 'B6', 'Yes', 'input'); dv_list(ws, 'B6', ['Yes', 'No'])
W(ws, 'D6', 'Default ON at the salary below (scope report C5: founder time was priced at zero in v1).', 'note')
W(ws, 'A7', 'Usage pricing monthly cap, $ — self-enforced (App Pricing has no native cap)', 'bold')
W(ws, 'B7', 79, 'input', USD)
W(ws, 'D7', "Market-size report: App Pricing says 'usage caps aren't currently supported', so the cap is the app's own code. Recommended $79 or lower so large stores never pay more than Abakira's top plan ($79.99). v2 used $149. Cap cases $149 / $79 / $49 on Sensitivity.", 'note')
W(ws, 'A8', 'Flat price $/mo per paying merchant (flat pricing option, Abakira Pro-style)', 'bold')
W(ws, 'B8', 19.99, 'input', USD2)
W(ws, 'D8', "Market-size report: 'test a flat $19.99 page against it in interviews'. Abakira Pro = $19.99 flat (listing, Nov 2026). Used only when B5 = Flat.", 'note')

for i, h in enumerate(['Scenario assumption'] + SCN + ['Selected', 'Unit', 'Source / basis']):
    W(ws, f'{CL(i+1)}9', h, 'hdr')

# (key, label, [P, B, O, Orig], fmt, unit, source)
S_ROWS = [
    ('org0', 'Organic installs / month at Thank-you launch month', [8, 15, 30, 35], INT, 'installs/mo',
     "[E] Gate B threshold is ≥15 organic installs/mo at launch +60 days (scope report); zero-review listing (red team C1). Original = v1 total-install ramp 35→180."),
    ('org24', 'Organic installs / month at month 24 (linear ramp from launch)', [40, 80, 150, 180], INT, 'installs/mo',
     "[E] Organic now a separate line (red team C1/m3); v1 put all ~2,258 installs on one typed ramp. Base ≈ v1 ramp less the share now attributed to paid channels."),
    ('scale', 'Paid channel spend scale (× Channels sheet plan)', [1, 1, 1, 0], X, 'x',
     "Channels sheet = ad-cost report year-1 plan ($8.2k committed, $14.25k all-in) + year-2 plan. Original = 0 (v1 spend did not drive installs; see legacy rows)."),
    ('gated', 'Share of gated (conditional *) channel spend released', [0, 0.5, 1, 0], PCT, '%',
     "Ad-cost report: starred cells spent only if the channel test passes. 0% = $8.2k year 1 (all tests fail), 100% = $14.25k. Base 50% ≈ $11.2k mid-range [E]."),
    ('cpim', 'Paid CPI multiplier (× Channels mid-case CPI)', [1.5, 1.0, 0.8, 1.0], X, 'x',
     "[E] Mid-case CPIs from the ad-cost report; Pessimistic +50% (high cases are 2–4× mid), Stretch −20%."),
    ('ref', 'Affiliate / agency referral installs factor (× Channels referral row)', [0.5, 1, 1.5, 0], X, 'x',
     "[E] Referral installs (25% lifetime commission programme) on Channels sheet; cost via commission % below."),
    ('leg1', 'Legacy marketing NOT linked to installs: launch to month 6', [0, 0, 0, 400], USD, '$/mo',
     "v1 budget kept only so 'Original plan' reproduces v1 (the disconnected-spend problem, red team C1). Revised scenarios use 0."),
    ('leg2', 'Legacy marketing NOT linked to installs: months 7–12', [0, 0, 0, 1000], USD, '$/mo', 'v1 Inputs C16'),
    ('leg3', 'Legacy marketing NOT linked to installs: months 13–24', [0, 0, 0, 2000], USD, '$/mo', 'v1 Inputs C17'),
    ('conv', 'Install-to-paid conversion (blended, all install sources)', [0.05, 0.12, 0.20, 0.22], PCT, '%',
     "Freemium benchmark 3–5% → Pess 5% [S Taylor Sicard via red team C2]; red team 'use 10% as the planning case' and Gate B ≥12% → Base 12%; ad-cost mid 18% / billed-trial 25–35% → Stretch 20%. Original = v1 22%. Market-size report: keep Pess 5% and treat Pessimistic as at least as likely as before (Abakira $19.99 flat, Intelligems bundling)."),
    ('lag', 'Months from install to first paid month (trial / free-threshold lag)', [1, 1, 1, 0], N0, 'months',
     "Red team m3: v1 converted installs in the same month despite a 14-day trial; usage billing starts once net upsells pass $150 in a cycle [E]."),
    ('churn', 'Monthly paid churn (base, logo)', [0.08, 0.06, 0.04, 0.05], PCT, '%/mo',
     "Vendor ranges 5–12% (Marmeto) and 3–5% 'normal' (Taylor Sicard) via red team M3; Gate E wants ≤5% at month 12."),
    ('jan', 'January churn bump (added to base churn in January)', [0.05, 0.03, 0.02, 0], PCT, 'pp',
     "[E] Post-BFCM January uninstalls (economics report; red team M3) — no published figure, so an estimate."),
    ('mixf', 'Merchant-mix ARPU factor (× Pricing-sheet mature ARPU)', [0.8, 1.0, 1.2, 1.0], X, 'x',
     "[E] Base 1.0 gives ~$22 mature ARPU under usage pricing at the $79 cap (v2: ~$25 at $149), inside the market-size report's expected $20–22; ±20% for smaller / larger store mix. Not applied to flat pricing."),
    ('arpuovr', 'Mature ARPU override $/mo (blank = use Pricing sheet)', [None, None, None, 38], USD2, '$/mo',
     "Original = v1 month-24 ARPU $38 (v1 Inputs C13). Leave blank to use the Pricing-sheet calculator."),
    ('lfrac', 'ARPU at launch as % of mature ARPU (ramps linearly to 100% at month 24)', [0.75, 0.75, 0.75, '=28/38'], PCT, '%',
     "[E] Early merchants are smaller; v1 ramp was $28→$38 (=73.7%)."),
    ('model', 'Pricing model used', ['=$B$5', '=$B$5', '=$B$5', MOD_T], None, 'text',
     "Revised scenarios follow the switch in B5; Original plan is fixed to the v1 tiered price list."),
    ('ty', 'Thank-you page launch month (first live month, model month)', [4, 4, 4, 4], N0, 'month #',
     "Build 8–10 weeks after the 4-week validation sprint (scope report); month 1 = Dec 2026 (see calendar input)."),
    ('pp', 'Post-purchase live month (after API access approval)', [7, 6, 4, 4], N0, 'month #',
     "Manual access review, suspensions and missing Dev Dashboard card (scope report M1). Pess = 3-month slip (red team); Base = 2 months after launch [E]; Stretch/Original = at launch."),
    ('tyarpu', 'Revenue (ARPU) multiplier before post-purchase is live', [0.5, 0.5, 0.5, 1], PCT, '%',
     "Red team M1 / scope report: model Thank-you-only conversion and ARPU 'at roughly half the Base levels' until access is granted."),
    ('tyconv', 'Install-to-paid multiplier before post-purchase is live', [0.5, 0.5, 0.5, 1], PCT, '%', 'As above.'),
    ('supthr', 'Hired-support threshold (paying merchants; below it the founder answers tickets)', [120, 120, 120, 400], INT, 'merchants',
     "Market-size report: raise from 75 to about 120 (hired support took ~21% of Base revenue in v2). Below the retainer threshold on Inputs support is billed hourly with no minimum. Original = v1 hire at 400."),
    ('v2', 'Include v2 cost additions? (1 = yes): ops/legal/insurance uplift, BFCM retainer, solicitor ToS/DPA, free-install infra', [1, 1, 1, 0], N0, '1/0',
     "Scope report: support, BFCM, solicitor ToS/DPA and payment-path insurance add roughly £2–4k a year and were not in v1."),
    ('affpct', 'Affiliate / agency commission as % of total revenue', [0.03, 0.03, 0.03, 0.03], PCT, '% of MRR',
     "v1 / economics report: 25% share on ~12% of revenue ≈ 3% [E]."),
    ('affstart', 'Affiliate programme start (launch-relative month; 1 = launch month)', [3, 3, 3, 6], N0, 'month',
     "Ad-cost report launches the 25% lifetime programme in its month 3. Original = v1 model month 9 (= launch month 6)."),
    ('v3', 'Include v3 cost additions? (1 = yes): UK Regulatory Operating Fee, late-refund cost', [1, 1, 1, 0], N0, '1/0',
     "Market-size report: 2% UK Regulatory Operating Fee and cross-cycle refunds that App Pricing cannot reverse (PERIOD_CLOSED). Original = 0 so it still reproduces v1."),
    ('swcap', 'Switcher-outbound capture (% of yearly outflow from ReConvert + OCU won as installs)', [0.01, 0.02, 0.03, 0], PCT, '% per year',
     "Market-size report: size a switcher-outbound sub-line at 1–3% of the ~6,800 stores/yr leaving ReConvert and OCU (about 70–200 installs/yr). Shown as an 'of which' line inside cold-email paid installs, so it does not add installs (neutral, as the report says)."),
]
IN = {}
r = 10
for key, label, vals, fmt, unit, src in S_ROWS:
    IN[key] = r
    W(ws, f'A{r}', label)
    for j, v in enumerate(vals):
        ref = f'{CL(2+j)}{r}'
        if key == 'model' and j < 3:
            W(ws, ref, v, 'calc')
        elif v is None:
            W(ws, ref, None, 'input', fmt)
        else:
            W(ws, ref, v, 'input', fmt)
    c = W(ws, f'F{r}', f'=INDEX($B{r}:$E{r},$D$4)', 'calc', fmt)
    c.fill = F_SEL
    W(ws, f'G{r}', unit, 'note'); W(ws, f'H{r}', src, 'note')
    r += 1
W(ws, f'A{r}', "The 'Selected' column (green fill) is what the Monthly Model uses. Scen_* sheets read each column directly, so Summary shows all four scenarios side by side.", 'note')
r += 1
W(ws, f'A{r}', "The 'Original plan' column reproduces the v1 Base case (v1 pricing, installs ramp not linked to marketing, no v2/v3 cost additions) for comparison only. 'Stretch' was 'Optimistic' in v2: at ~750 paying by month 24 it already sits inside the 3-year obtainable share (650–2,000), so treat it as a stretch, not a plan.", 'note')
r += 2

W(ws, f'A{r}', 'General assumption', 'hdr'); W(ws, f'B{r}', 'Value', 'hdr'); W(ws, f'C{r}', 'Unit', 'hdr'); W(ws, f'D{r}', 'Source / basis', 'hdr')
r += 1
G_ROWS = [
    ('fx', 'GBP/USD exchange rate (USD per £1)', 1.3, '0.00', '$ per £', 'Reports assume £1 = $1.30 — check live rate'),
    ('proc', 'Shopify payment processing on app billing', 0.029, PCT, '% of revenue', '[S] shopify.dev revenue-share docs'),
    ('fxfee', 'Payout FX conversion (Hyperwallet)', 0.005, PCT, '% of revenue', '[S] Shopify Help, getting paid'),
    ('rsthr', 'Revenue-share threshold (lifetime gross app revenue)', 1000000, USD, '$', '[S] shopify.dev: 0% up to $1M lifetime'),
    ('rsrate', 'Revenue share above threshold', 0.15, PCT, '%', '[S] shopify.dev'),
    ('rsprior', 'Lifetime app revenue already earned before month 1', 0, USD, '$', 'New Partner account assumed [E]'),
    ('infrapre', 'Infrastructure, pre-launch months', 30, USD, '$/mo', 'v1 / economics report [E]'),
    ('infrabase', 'Infrastructure base once live', 40, USD, '$/mo', 'v1 / economics report [E]'),
    ('infrapm', 'Infrastructure per paying merchant', 0.30, USD2, '$/merchant/mo', 'v1 / economics report [E]'),
    ('infrapi', 'Infrastructure per new install (free-plan load) — v2 addition', 0.10, USD2, '$/install', '[E] Red team m3: v1 carried no cost for free-plan users'),
    ('toolbase', 'Tooling & AI coding tools, base', 190, USD, '$/mo', 'v1 calibration [E]'),
    ('toolpm', 'Tooling per paying merchant (help desk / Sentry / email tiers)', 0.30, USD2, '$/merchant/mo', 'v1 calibration [E]'),
    ('admin', 'Accountant, insurance, ICO, confirmation statement', 150, USD, '$/mo', 'v1 / economics report $1,800/yr'),
    ('uplift', 'Ops/legal/insurance uplift: payment-path PI & cyber, status page, load tests — v2 addition', 2000, GBP, '£/yr', 'Scope report: BFCM ops, solicitor ToS/DPA and proper insurance add ~£2–4k/yr in total [E]. Market-size report: keep; PI + cyber insurance is ~£250–700/yr of it (Simply Business, Policybee)'),
    ('sol', 'Solicitor-reviewed ToS/DPA (one-off month 1, on top of £150 generator) — v2 addition', 850, GBP, '£', 'Scope report legal table: £500–1,500 → £1,000 total [E]'),
    ('ret', 'BFCM contractor on-call retainer (each November once live) — v2 addition', 1000, GBP, '£ per BFCM', 'Scope report: £500–1,500 for the peak weeks'),
    ('hpm', 'Support hours per paying merchant per month', 0.25, HRS, 'hours', '[E] ~1 ticket per merchant per month at ~15 min; no tickets-per-merchant data in any report (red team Q4)'),
    ('hpi', 'Onboarding / support hours per new install (incl. free-plan installs)', 0.15, HRS, 'hours', '[E] ~10 min per install (under-5-minute setup target, many installs never contact support); covers free-plan load'),
    ('bfcmx', 'BFCM-month support-hours multiplier', 2.5, X1, 'x', '[E] Volume concentrates on BFCM weekend (Rebuy BFCM 2025)'),
    ('suprate', 'Hired support cost per hour (offshore contractor)', 12, USD2, '$/hour', '[E] consistent with $500–1,800/mo offshore agent [S VA Masters]'),
    ('supmin', 'Hired support minimum monthly retainer', 500, USD, '$/mo', '[S] VA Masters $500–1,800/mo (scope report)'),
    ('supminthr', 'Paying merchants at/above which the minimum retainer applies (below it: hourly, no minimum) — v3', 150, INT, 'merchants', "Market-size report: 'bill support hourly with no minimum below 150 merchants' (fixes the $500 minimum eating ~21% of Base revenue)"),
    ('start', 'Calendar date of model month 1', datetime.datetime(2026, 12, 1), 'mmm-yyyy', 'date', 'Build starts after the sprint; first BFCM ≈ month 12 = Nov 2027 (scope report)'),
    ('janm', 'Calendar month of the January churn bump', 1, N0, 'month 1–12', 'January'),
    ('bfcmm', 'Calendar month of BFCM peak', 11, N0, 'month 1–12', 'November'),
    ('outs', 'Optional outsourced build cost (one-off, month 1)', 0, USD, '$', 'Default 0 (founder codes)'),
    ('salary', 'Founder salary (gross, annual)', 36000, GBP, '£/yr', "Economics report 'modest £36k founder salary'; scope report C5"),
    ('hours', 'Founder hours per week on the business (excl. support tickets, which are added)', 25, HRS, 'hours/week', '[E] Build + sales + 5–15 h/week community work (ad-cost report); part-time income kept'),
    ('refund', 'Refund rate on upsold items (net-of-refund billing)', 0.05, PCT, '% of upsell revenue', '[E] Unknown — ask in V4 interviews (red team Q4 gap). Used by the revised pricing. Market-size report: keep at 5%.'),
    ('late', 'Late refunds: % of usage revenue NOT reversible (refund lands after the billing cycle closes) — v3', 0.005, PCT, '% of usage revenue', "Market-size report: App Pricing reverses usage only inside the current cycle; earlier cycles fail with PERIOD_CLOSED, so a cross-cycle refund is credited at your cost. Report: 'about 0.5% of revenue'. Applies to usage pricing only."),
    ('ukshare', '% of app revenue from UK merchants — v3', 0.10, PCT, '% of revenue', "Market-size report: 10% default; 25% for a UK-first plan (UK is ~7.8–8.7% of AfterSell / OCU installs). Sensitivity runs 25%."),
    ('rof', 'Shopify UK Regulatory Operating Fee on UK app sales — v3', 0.02, PCT, '% of UK revenue', '[S] Shopify Help, Partner sales taxes: 2% on UK public app sales (linked to UK Digital Services Tax)'),
    ('swpool', 'Stores per year leaving ReConvert + Zipify OCU (switcher pool) — v3', 6800, INT, 'stores/yr', 'Market-size report: ~5,000 (ReConvert −34% YoY) + ~1,900 (OCU −15.9%) on StoreLeads counts; net, not gross [E]'),
    ('flatconv', 'Install-to-paid multiplier under flat pricing (1 = same as usage pricing) — v3', 1.0, X, 'x', '[E] Unknown: flat removes the free-under-$150 band (could convert worse) but is simpler to sell (could convert better). Test the $19.99 page in V4 interviews.'),
    ('ctsmall', 'UK corporation tax: small profits rate', 0.19, PCT, '%', '[S] gov.uk rates and allowances FY2026: 19% up to £50k'),
    ('ctmain', 'UK corporation tax: main rate', 0.25, PCT, '%', '[S] gov.uk: 25% above £250k'),
    ('ctlow', 'Corporation tax lower limit (annual taxable profit)', 50000, GBP, '£', '[S] gov.uk'),
    ('cthigh', 'Corporation tax upper limit (annual taxable profit)', 250000, GBP, '£', '[S] gov.uk'),
    ('ctfrac', 'Marginal relief standard fraction (3/200)', 0.015, '0.000', 'fraction', '[S] gov.uk: marginal relief = 3/200 × (upper limit − profit) between the limits'),
    ('ctassoc', 'Associated companies (limits ÷ (1 + this))', 0, N0, '#', '[S] gov.uk: limits divided by associated companies; 0 assumed'),
    ('vatthr', 'VAT registration threshold (for the UK-turnover check only; VAT not modelled)', 90000, GBP, '£ / rolling 12 months', 'Market-size report: £90k (secondary sources). Only UK merchants’ revenue would be UK-taxable; left at $0 for 24 months'),
    ('exitlo', 'Exit multiple on trailing-12-month profit, low', 2.0, X1, 'x', 'Scope report correction 13: 2–3.5× is more realistic (Flippa 1.55× ecommerce; platform discount)'),
    ('exithi', 'Exit multiple on trailing-12-month profit, high', 3.5, X1, 'x', 'Scope report'),
]
G = {}
for key, label, val, fmt, unit, src in G_ROWS:
    G[key] = f'Inputs!$B${r}'
    W(ws, f'A{r}', label); W(ws, f'B{r}', val, 'input', fmt); W(ws, f'C{r}', unit, 'note'); W(ws, f'D{r}', src, 'note')
    r += 1
G['scn'] = 'Inputs!$B$4'; G['pricing'] = 'Inputs!$B$5'; G['salon'] = 'Inputs!$B$6'; G['cap'] = 'Inputs!$B$7'; G['flat'] = 'Inputs!$B$8'
r += 1
W(ws, f'A{r}', 'One-off setup cost (month 1)', 'hdr'); W(ws, f'B{r}', 'Amount', 'hdr'); W(ws, f'C{r}', 'Currency', 'hdr'); W(ws, f'D{r}', 'Source / basis', 'hdr'); W(ws, f'E{r}', 'USD', 'hdr')
r += 1
s0 = r
for label, amt, cur, src in [
    ('Shopify App Store registration', 19, 'USD', '[S] shopify.dev'),
    ('UK Ltd incorporation (digital)', 100, 'GBP', '[S] gov.uk'),
    ('UK trade mark, classes 9 + 42', 265, 'GBP', '[S] £205 + £60 extra class'),
    ('Privacy policy, ToS, DPA (generator / light review)', 150, 'GBP', '[E] v1; solicitor upgrade is the v2 addition above'),
    ('Listing assets (screenshots, demo video)', 300, 'USD', '[E]'),
    ('UI/UX design (Polaris admin, offer templates)', 500, 'USD', '[E]')]:
    W(ws, f'A{r}', label); W(ws, f'B{r}', amt, 'input', GBP if cur == 'GBP' else USD); W(ws, f'C{r}', cur, 'input'); W(ws, f'D{r}', src, 'note')
    W(ws, f'E{r}', f'=IF(C{r}="GBP",B{r}*$B${int(G["fx"].split("$")[-1])},B{r})', 'calc', USD)
    r += 1
dv_list(ws, f'C{s0}:C{r-1}', ['USD', 'GBP'])
W(ws, f'A{r}', 'Total one-off setup (USD)', 'bold'); W(ws, f'E{r}', f'=SUM(E{s0}:E{r-1})', 'calc', USD)
G['setup'] = f'Inputs!$E${r}'
ws.freeze_panes = 'A10'

# =====================================================================================
# PRICING
# =====================================================================================
pw = wb.create_sheet('Pricing')
for col, w in {'A': 52, 'B': 14, 'C': 14, 'D': 16, 'E': 14, 'F': 14, 'G': 14, 'H': 14, 'I': 14, 'J': 14, 'K': 14, 'L': 14, 'M': 14, 'N': 60}.items():
    pw.column_dimensions[col].width = w
P = {}
W(pw, 'A1', 'Pricing — usage % of net accepted upsells (Option A), flat (Abakira-style) and tiered (v1), with Essential and Abakira comparisons', 'title')
W(pw, 'A2', "Source: scope report Option A; market-size report (App Pricing, Abakira, cap cases). Prices, bands and mix are inputs; blended ARPU is computed and feeds the model. Cap and flat price are set on Inputs!B7 / B8.", 'note')
W(pw, 'A4', 'Usage pricing (Option A on Shopify App Pricing) — on NET accepted upsell revenue (after refunds)', 'sec')
W(pw, 'A5', 'Free allowance: first $ of net accepted upsell revenue each month'); W(pw, 'B5', 150, 'input', USD); P['free'] = 'Pricing!$B$5'
W(pw, 'A6', 'Usage rate on net revenue above the allowance'); W(pw, 'B6', 0.015, 'input', PCT); P['rate'] = 'Pricing!$B$6'
W(pw, 'A7', 'Monthly cap — self-enforced (App Pricing has no native cap) [Inputs!B7]'); W(pw, 'B7', f'={G["cap"]}', fmt=USD); P['cap'] = 'Pricing!$B$7'
W(pw, 'A8', 'Refund rate on upsold items (from Inputs)'); W(pw, 'B8', f'={G["refund"]}', fmt=PCT)
W(pw, 'A9', 'Flat price per paying merchant (flat option) [Inputs!B8]'); W(pw, 'B9', f'={G["flat"]}', fmt=USD2); P['flat'] = 'Pricing!$B$9'
W(pw, 'C5', "Fee = MIN(cap, rate × MAX(0, net − allowance)). At a $149 cap this matches the scope report's ~$2 / ~$10 / ~$28 / ~$118 at $300 / $800 / $2,000 / $8,000 (check table below).", 'note')
W(pw, 'C7', "Not a Shopify guarantee: App Pricing 'usage caps aren't currently supported'. Enforce in code (stop sending events at the cap, or a $0 third meter tier — test on a dev store).", 'note')
W(pw, 'A10', 'Old tiered pricing (v1 plan) — on attributed (gross) upsell revenue', 'sec')
for i, h in enumerate(['Plan', 'Price $/mo', 'Up to $ attributed/mo']):
    W(pw, f'{CL(i+1)}11', h, 'hdr')
tiers = [('Free', 0, 150), ('Starter', 19, 1000), ('Growth', 49, 4000), ('Pro', 99, 10000), ('Scale', 199, 30000), ('High-volume cap (above Scale)', 349, None)]
for i, (n, p, cap) in enumerate(tiers):
    rr = 12 + i
    W(pw, f'A{rr}', n); W(pw, f'B{rr}', p, 'input', USD)
    if cap is not None:
        W(pw, f'C{rr}', cap, 'input', USD)
W(pw, 'D12', 'v1 Pricing sheet / economics report', 'note')
W(pw, 'F10', 'Essential (comparison) — on gross Added Revenue', 'sec')
for i, h in enumerate(['Essential tier', 'Price $/mo', 'Up to $/mo']):
    W(pw, f'{CL(6+i)}11', h, 'hdr')
ess = [('Free', 0, 100), ('Tier 1', 9.99, 500), ('Tier 2', 19.99, 1000), ('Tier 3', 39.99, 2500), ('Above $2,500 — UNVERIFIED', 39.99, None)]
for i, (n, p, cap) in enumerate(ess):
    rr = 12 + i
    W(pw, f'F{rr}', n); W(pw, f'G{rr}', p, 'input', USD2)
    if cap is not None:
        W(pw, f'H{rr}', cap, 'input', USD)
W(pw, 'F17', "[S] Essential listing, Nov 2026. ABOVE $2,500 IS UNVERIFIED: the help page (27 Oct 2026) publishes no prices and says the plan 'adjusts automatically'; $39.99 floor shown. Read the real rate from the in-app price page on a dev store (sprint week 1).", 'note')
W(pw, 'J10', 'Abakira (comparison) — flat, by feature tier', 'sec')
for i, h in enumerate(['Abakira plan', 'Price $/mo', 'Up to $/mo (band proxy)']):
    W(pw, f'{CL(10+i)}11', h, 'hdr')
abk = [('Free (100 offers)', 0, 150), ('Pro', 19.99, 5000), ('Scale (A/B, 3PL, Recharge)', 49.99, 10000), ('Scale Plus (Plus-only)', 79.99, None)]
for i, (n, p, cap) in enumerate(abk):
    rr = 12 + i
    W(pw, f'J{rr}', n); W(pw, f'K{rr}', p, 'input', USD2)
    if cap is not None:
        W(pw, f'L{rr}', cap, 'input', USD)
W(pw, 'J16', "[S] Abakira listing (22 Jul 2026; checked Nov 2026): Free / Pro $19.99 / Scale $49.99 / Scale Plus $79.99 — 'same price at 10 or 10,000 orders'. Tiers are by FEATURES, not revenue: the 'up to' revenue bands are [E] proxies.", 'note')
pw.row_dimensions[11].height = 30


def tiered_f(x):
    return (f'IF({x}<=$C$12,$B$12,IF({x}<=$C$13,$B$13,IF({x}<=$C$14,$B$14,IF({x}<=$C$15,$B$15,'
            f'IF({x}<=$C$16,$B$16,$B$17)))))')


def ess_f(x):
    return f'IF({x}<=$H$12,$G$12,IF({x}<=$H$13,$G$13,IF({x}<=$H$14,$G$14,IF({x}<=$H$15,$G$15,$G$16))))'


def abk_f(x):
    return f'IF({x}<=$L$12,$K$12,IF({x}<=$L$13,$K$13,IF({x}<=$L$14,$K$14,$K$15)))'


def rev_f(net, cap='$B$7'):
    return f'IF({net}<=$B$5,0,MIN({cap},$B$6*({net}-$B$5)))'


W(pw, 'A19', 'Merchant distribution by monthly accepted upsell revenue → blended ARPU under each model', 'sec')
hdrs = ['Band (accepted upsell revenue $/mo, gross)', 'From $', 'To $', 'Representative revenue $ (gross)', '% of active installed merchants',
        'Net of refunds $', 'Usage price $ (selected cap)', 'Old tiered price $', 'Essential price $ (>$2.5k unverified)', 'Abakira price $',
        'Usage − Essential $', 'Usage − Abakira $', 'Usage effective take %']
for i, h in enumerate(hdrs):
    W(pw, f'{CL(i+1)}20', h, 'hdr')
pw.row_dimensions[20].height = 45
bands = [(0, 150, 60, 0.50), (150, 300, 225, 0.08), (300, 500, 400, 0.07), (500, 1000, 750, 0.10), (1000, 2500, 1750, 0.14),
         (2500, 5000, 3750, 0.07), (5000, 10000, 7500, 0.03), (10000, None, 15000, 0.01)]
b0 = 21
for i, (lo, hi, rep, pct) in enumerate(bands):
    rr = b0 + i
    W(pw, f'A{rr}', f'${lo:,}–{hi:,}' if hi else f'${lo:,}+')
    W(pw, f'B{rr}', lo, 'input', USD)
    if hi:
        W(pw, f'C{rr}', hi, 'input', USD)
    W(pw, f'D{rr}', rep, 'input', USD); W(pw, f'E{rr}', pct, 'input', PCT)
    W(pw, f'F{rr}', f'=D{rr}*(1-$B$8)', fmt=USD)
    W(pw, f'G{rr}', '=' + rev_f(f'F{rr}'), fmt=USD2)
    W(pw, f'H{rr}', '=' + tiered_f(f'D{rr}'), fmt=USD2)
    W(pw, f'I{rr}', '=' + ess_f(f'D{rr}'), fmt=USD2)
    W(pw, f'J{rr}', '=' + abk_f(f'D{rr}'), fmt=USD2)
    W(pw, f'K{rr}', f'=G{rr}-I{rr}', fmt=USD2)
    W(pw, f'L{rr}', f'=G{rr}-J{rr}', fmt=USD2)
    W(pw, f'M{rr}', f'=IF(D{rr}>0,G{rr}/D{rr},0)', fmt=PCT)
b1 = b0 + len(bands) - 1
P['b0'] = b0; P['b1'] = b1
rr = b1 + 1
W(pw, f'A{rr}', 'Mix check (must equal 100%)'); W(pw, f'E{rr}', f'=SUM(E{b0}:E{b1})', fmt=PCT)
W(pw, f'F{rr}', f'=IF(ABS(E{rr}-1)<0.0001,"OK","Mix does not sum to 100%")')
W(pw, f'N{b0}', '[E] Mix unchanged from v2: usage pricing lands at ~$25 mature ARPU with a $149 cap and ~$22 with the $79 cap (market-size report: expect $20–22). Edit the % column; free band = never pays.', 'note')
W(pw, f'N{b0+1}', 'Representative revenue = band midpoint [E]; $10k+ band uses $15k.', 'note')
W(pw, f'N{b0+2}', 'Usage − Abakira > 0 means the usage price is dearer than Abakira at that band (report: above ~$1,480/mo of net upsells vs Pro).', 'note')
rr += 2


def arpu_cap_f(cap, pre='', b0=b0, b1=b1):
    """Blended usage ARPU per paying merchant for a given cap cell; element-wise MIN via SUMPRODUCT (no array entry needed)."""
    E = f'{pre}$E${b0}:$E${b1}'; F = f'{pre}$F${b0}:$F${b1}'; fr = f'{pre}$B$5'; rt = f'{pre}$B$6'
    U = f'(({F}>{fr})*({F}-{fr})*{rt})'
    return f'IF(SUMPRODUCT({E},--({U}>0))>0,SUMPRODUCT({E},{U}-({U}>{cap})*({U}-{cap}))/SUMPRODUCT({E},--({U}>0)),0)'


summ = [
    ('pay_rev', f'Share of active merchants who pay — {MOD_U}', f'=SUMPRODUCT(E{b0}:E{b1},--(G{b0}:G{b1}>0))', PCT),
    ('pay_old', f'Share of active merchants who pay — {MOD_T}', f'=SUMPRODUCT(E{b0}:E{b1},--(H{b0}:H{b1}>0))', PCT),
    ('pay_ess', 'Share of active merchants who pay — Essential', f'=SUMPRODUCT(E{b0}:E{b1},--(I{b0}:I{b1}>0))', PCT),
    ('pay_abk', 'Share of active merchants who pay — Abakira (band proxy)', f'=SUMPRODUCT(E{b0}:E{b1},--(J{b0}:J{b1}>0))', PCT),
    ('arpu_rev', f'Blended ARPU per paying merchant — {MOD_U} (selected cap)', None, USD2),
    ('arpu_old', f'Blended ARPU per paying merchant — {MOD_T}', None, USD2),
    ('arpu_flat', f'ARPU per paying merchant — {MOD_F}', '=$B$9', USD2),
    ('arpu_ess', 'Blended ARPU per paying merchant — Essential (same mix, comparison)', None, USD2),
    ('arpu_abk', 'Blended ARPU per paying merchant — Abakira (same mix, comparison)', None, USD2),
    ('rpi_rev', f'Revenue per active installed merchant — {MOD_U}', f'=SUMPRODUCT(E{b0}:E{b1},G{b0}:G{b1})', USD2),
    ('rpi_old', f'Revenue per active installed merchant — {MOD_T}', f'=SUMPRODUCT(E{b0}:E{b1},H{b0}:H{b1})', USD2),
    ('sel', 'Pricing model selected on Inputs', f'={G["pricing"]}', None),
    ('arpu_sel', 'Mature ARPU, selected model (before scenario mix factor)', None, USD2),
]
for key, label, f, fmt in summ:
    P[key] = f'Pricing!$B${rr}'; P[key + '_r'] = rr
    rr += 1


def _c(k):
    return P[k].split('!')[1]


for key, label, f, fmt in summ:
    row = P[key + '_r']
    if key == 'arpu_rev':
        f = '=' + arpu_cap_f('$B$7')
    if key == 'arpu_old':
        f = f'=IF({_c("pay_old")}>0,SUMPRODUCT(E{b0}:E{b1},H{b0}:H{b1})/{_c("pay_old")},0)'
    if key == 'arpu_ess':
        f = f'=IF({_c("pay_ess")}>0,SUMPRODUCT(E{b0}:E{b1},I{b0}:I{b1})/{_c("pay_ess")},0)'
    if key == 'arpu_abk':
        f = f'=IF({_c("pay_abk")}>0,SUMPRODUCT(E{b0}:E{b1},J{b0}:J{b1})/{_c("pay_abk")},0)'
    if key == 'arpu_sel':
        f = f'=IF({_c("sel")}="{MOD_U}",{_c("arpu_rev")},IF({_c("sel")}="{MOD_T}",{_c("arpu_old")},{_c("arpu_flat")}))'
    W(pw, f'A{row}', label, 'bold' if key.startswith('arpu') else None)
    c = W(pw, f'B{row}', f, fmt=fmt)
    if key in ('arpu_rev', 'arpu_old', 'arpu_flat', 'arpu_sel'):
        c.fill = F_SEL
W(pw, f'C{P["arpu_rev_r"]}', 'Feeds the model (× scenario mix factor, × launch ramp, × Thank-you-only multiplier). Engines recompute it with their own cap so cap sensitivities work.', 'note')
W(pw, f'C{P["arpu_flat_r"]}', 'Flat: no mix factor or launch ramp (price does not depend on store size); the Thank-you-only multiplier still applies.', 'note')
W(pw, f'C{P["pay_rev_r"]}', 'Informational: the scenario install-to-paid rates (5–20%) sit below this because they also include installs that uninstall or never go live.', 'note')
rr += 1
W(pw, f'A{rr}', 'Usage-pricing ARPU by cap (same band mix) — market-size report cap cases', 'sec'); rr += 1
for i, h in enumerate(['Cap case', 'Cap $/mo', 'Blended ARPU $', 'vs $149 cap', 'Report']):
    W(pw, f'{CL(i+1)}{rr}', h, 'hdr')
rr += 1
capr0 = rr
for lab, capv, rep in [('Selected (Inputs!B7)', f'={G["cap"]}', ''), ('v2 cap', 149, '$25.10'), ('Recommended cap', 79, '$22.16 (−11.7%)'), ('Low cap', 49, '$19.46 (−22.5%)')]:
    W(pw, f'A{rr}', lab)
    if isinstance(capv, str):
        W(pw, f'B{rr}', capv, fmt=USD)
    else:
        W(pw, f'B{rr}', capv, 'input', USD)
    W(pw, f'C{rr}', '=' + arpu_cap_f(f'B{rr}'), fmt=USD2)
    W(pw, f'D{rr}', f'=IF($C${capr0+1}>0,C{rr}/$C${capr0+1}-1,0)', fmt=PCT)
    W(pw, f'E{rr}', rep, 'note')
    rr += 1
P['cap149'] = f'$B${capr0+1}'
rr += 1
W(pw, f'A{rr}', "Check against the reports' price points (net upsell revenue, refunds already deducted)", 'sec'); rr += 1
for i, h in enumerate(['Net upsell revenue $/mo', 'Usage price $ (selected cap)', 'Usage price $ ($149 cap)', 'Old tiered price $', 'Essential price $',
                       'Abakira price $', 'Flat price $', 'Report: Option A ($149)', 'Report: Abakira']):
    W(pw, f'{CL(i+1)}{rr}', h, 'hdr')
pw.row_dimensions[rr].height = 30
rr += 1
for v, rep, repa in [(300, '~$2', '$19.99 Pro (Free if ≤100 offers)'), (800, '~$10', '$19.99'), (2000, '~$28', '$19.99'), (8000, '~$118', '$19.99–$49.99')]:
    W(pw, f'A{rr}', v, 'input', USD)
    W(pw, f'B{rr}', '=' + rev_f(f'A{rr}'), fmt=USD2)
    W(pw, f'C{rr}', '=' + rev_f(f'A{rr}', P['cap149']), fmt=USD2)
    W(pw, f'D{rr}', '=' + tiered_f(f'A{rr}'), fmt=USD2)
    W(pw, f'E{rr}', '=' + ess_f(f'A{rr}'), fmt=USD2)
    W(pw, f'F{rr}', '=' + abk_f(f'A{rr}'), fmt=USD2)
    W(pw, f'G{rr}', '=$B$9', fmt=USD2)
    W(pw, f'H{rr}', rep, 'note'); W(pw, f'I{rr}', repa, 'note')
    rr += 1
rr += 1
W(pw, f'A{rr}', 'Net upsell revenue/mo at which the usage price equals…', 'sec'); rr += 1
for lab, ref, rep in [('Abakira Pro ($19.99)', '$K$13', 'Report: ~$1,480'), ('Essential top published tier ($39.99)', '$G$15', 'Report: ~$2,800'),
                      ('Abakira Scale ($49.99)', '$K$14', 'Report: ~$3,480'), ('Flat price (Inputs!B8)', '$B$9', ''),
                      ('The cap (cap binds above this; = units where a $0 third meter tier would start)', '$B$7', '$79 cap → ~$5,417')]:
    W(pw, f'A{rr}', lab); W(pw, f'B{rr}', f'=IF($B$6>0,$B$5+{ref}/$B$6,0)', fmt=USD); W(pw, f'C{rr}', rep, 'note')
    rr += 1
rr += 1
W(pw, f'A{rr}', 'Founding-merchant offer: 12-month price lock at list price (replaces v1 50% lifetime discount)', 'sec'); rr += 1
fo = [
    ('fN', 'Founding merchants (first N paying merchants)', 50, INT, 'Scope report V5 / pricing section'),
    ('flock', 'Price-lock length (months from Thank-you launch)', 12, N0, 'Scope report: 12-month price lock + concierge setup'),
    ('fdisc', 'Discount vs list price during the lock', 0, PCT, '0% = lock at list price (scope report). Enter 50% and 24 months to test the old offer.'),
    ('fchg', 'Planned list-price change for non-founders', 0, PCT, '[E] 0% default: the lock costs nothing unless list prices rise'),
    ('fchgm', 'List-price change takes effect (launch-relative month)', 13, N0, '[E]'),
    ('v1disc', 'v1 offer for comparison: lifetime discount', 0.5, PCT, 'v1 Pricing B17 (red team: ~$975/mo forgone)'),
]
for key, label, val, fmt, src in fo:
    W(pw, f'A{rr}', label); W(pw, f'B{rr}', val, 'input', fmt); W(pw, f'C{rr}', src, 'note')
    P[key] = f'Pricing!$B${rr}'; rr += 1
W(pw, f'A{rr}', 'v1 50% lifetime offer: monthly MRR forgone at selected mature ARPU (all slots filled)')
W(pw, f'B{rr}', f'={P["fN"].split("!")[1]}*{P["arpu_sel"].split("!")[1]}*{P["v1disc"].split("!")[1]}', fmt=USD); rr += 1
P['fcost_row'] = rr
W(pw, f'A{rr}', 'Modelled cost of the founding offer, 24 months (selected scenario)')
rr += 1
W(pw, f'A{rr+1}', "Billing note (v3): Option A runs on Shopify App Pricing (default since 12 May 2026; the Billing API is 'legacy'). One graduated meter, 1 unit = $1 of net upsell revenue: first 150 units $0, then $0.015/unit. App Pricing has NO usage caps, so the cap is self-enforced (a cap bug would be the exact billing surprise the brand exists to prevent: test, alert, publish a ledger).", 'note')
W(pw, f'A{rr+2}', "Refunds: negative usage events reverse charges only inside the current cycle; events dated in a closed cycle fail with PERIOD_CLOSED. Cross-cycle refunds are credited at the app's cost → late-refund cost line (Inputs). USD only; GBP merchants are converted with a small fee.", 'note')


# =====================================================================================
# CHANNELS
# =====================================================================================
cw = wb.create_sheet('Channels')
cw.column_dimensions['A'].width = 58; cw.column_dimensions['B'].width = 12; cw.column_dimensions['C'].width = 11
for col in 'DEFGHIJ':
    cw.column_dimensions[col].width = 13
cw.column_dimensions['J'].width = 24
W(cw, 'A1', 'Marketing channels — monthly plan, cost per install and paid installs (drives the Monthly Model)', 'title')
W(cw, 'A2', "Plan = ad-cost report 'A £6,300–£11,000 first year' table (month 1 = Thank-you launch month), plus its year-two rule. CPIs = that report's mid cases [E]. Spend ÷ CPI = paid installs; the model shifts the plan to each scenario's launch month.", 'note')
CH = {}
top = [
    ('Selected scenario', f'={G["scn"]}', None),
    ('Install-to-paid, selected scenario (after post-purchase is live)', None, PCT),
    ('Paid CPI multiplier, selected scenario', None, X),
    ('ARPU at month 24, selected scenario', None, USD2),
    ('Modelled gross margin, year 2 (selected)', None, PCT),
    ('Average monthly churn incl. January bump (selected)', None, PCT),
    ('LTV per paying merchant = ARPU × margin ÷ churn', '=IF(C9>0,C7*C8/C9,0)', USD),
]
for i, (label, f, fmt) in enumerate(top):
    W(cw, f'A{4+i}', label);
    if f:
        W(cw, f'C{4+i}', f, fmt=fmt)
W(cw, 'A11', 'Year-2 scale-up spend released when prior-month paying merchants ≥'); W(cw, 'C11', 150, 'input', INT)
W(cw, 'D11', "Ad-cost report: rise to $2.5–3.5k/mo 'once paying merchants pass about 150'. Scale-up rows below are spent only above this level.", 'note')
CH['thr'] = 'Channels!$C$11'
W(cw, 'A12', '…and only while the scenario base monthly churn is ≤'); W(cw, 'C12', 0.05, 'input', PCT)
W(cw, 'D12', "Ad-cost report: '…and churn holds at 5% or below'.", 'note')
CH['churnmax'] = 'Channels!$C$12'
W(cw, 'A13', '…and only if scale-up CAC at the scenario install-to-paid is ≤'); W(cw, 'C13', 155, 'input', USD)
W(cw, 'D13', 'Blended scale-up CPI:'); CH['cacmax'] = 'Channels!$C$13'; CH['sucpi'] = 'Channels!$F$13'
W(cw, 'G13', "Ad-cost report year-2 rule: fund only channels with churn-adjusted payback < 6 months (CAC ≤ ~$155). Gated rows (*) are released per scenario on Inputs.", 'note')

# channels: (name, type, cpi, {rel month: spend}, ads cac text, source)
def rng(a, b, v):
    return {m: v for m in range(a, b + 1)}

chans = [
    ('Cold email tooling (StoreLeads Pro + Instantly + inboxes)', 'Committed', 12, rng(1, 24, 350), '$24 / $67 / $288',
     'ADS: $350/mo stack (StoreLeads Pro $250 + Instantly). Reconciles v1 $150/mo (red team Q3).'),
    ('App Store ads — long-tail & competitor terms', 'Committed', 10, {2: 150, 3: 300, 4: 300, 5: 450, 6: 450, **rng(13, 24, 450)}, '$20 / $56 / $250',
     'ADS months 1–6 ($5–15/day); year 2 continues at $15/day [E]'),
    ('App Store ads — scaled, head-term test once ≥10 reviews *', 'Gated', 15, {**rng(7, 9, 600), **rng(10, 12, 750), **rng(13, 24, 600)}, '$60 / $139 / $938 (head)',
     'ADS starred months 7–12 ($20–25/day). CPI $15 = blend of long-tail $10 and head-term $25 [E]'),
    ('Affiliate / agency programme tooling (no direct installs)', 'Committed', 0, {**rng(3, 6, 50), **rng(7, 24, 100)}, 'commission from revenue',
     'ADS: $50/mo from month 3, $100 from month 7'),
    ('YouTube creator — nano, fee + commission', 'Committed', 60, {4: 250}, '$80 / $333 / $3,125', 'ADS month 4'),
    ('Ecommerce newsletter — single Fastlane send', 'Committed', 33, {5: 1000}, '$88 / $183 / $1,660', 'ADS month 5 ($1,000/send, ~300 clicks)'),
    ('Community / Discord perk post', 'Committed', 35, {6: 300}, '$40 / $194 / $1,875', 'ADS month 6'),
    ('Newsletter repeat (best performer) *', 'Gated', 33, {8: 1000}, '$88 / $183 / $1,660', 'ADS starred month 8'),
    ('YouTube creator — winning creator, dedicated video *', 'Gated', 60, {10: 500, 12: 500}, '$80 / $333 / $3,125', 'ADS starred months 10 and 12'),
    ('Newsletter 4-pack, year 2 ($750/send) *', 'Gated', 25, {13: 750, 16: 750, 19: 750, 22: 750}, '~25% cheaper than single send', 'ADS year-2 candidate 3 [E timing]'),
    ('Google Search exact-match test (no "Shopify" keywords) *', 'Gated', 80, {18: 400}, '$100 / $444 / $3,375', 'ADS: year-2 capped $300–500 test'),
    ('Cold email part-time VA (doubles volume)', 'Scale-up', 20, rng(13, 24, 600), '[E]', 'ADS year-2 candidate 1 [E cost]'),
    ('App Store ads raised to $30–50/day on proven keywords', 'Scale-up', 15, rng(13, 24, 450), '[E]', 'ADS year-2 candidate 2'),
    ('Meta retargeting of listing visitors ($5–10/day)', 'Scale-up', 55, rng(13, 24, 200), '$120 / $306 / $1,250', 'ADS year-2 candidate 5'),
]
ref_inst = {**rng(3, 5, 2), **rng(6, 12, 4), **rng(13, 24, 8)}

# channel summary table rows 14..
hdr = ['Channel', 'Type', 'Mid CPI $', 'Spend, launch months 1–12', 'Spend, months 13–24', 'Installs, months 1–12',
       'CAC at selected conversion $', 'Payback (months)', 'Payback ≤ 6 mo?', 'ADS: CAC low / mid / high', 'Source / basis']
for i, h in enumerate(hdr):
    col = CL(i + 1)
    if i == 9:
        col = 'J'
    if i == 10:
        col = 'K'
    W(cw, f'{col}14', h, 'hdr')
cw.row_dimensions[14].height = 45
t0 = 15
nC = len(chans)
g_sp0 = t0 + nC + 1 + 4         # spend grid first row
# layout: table rows t0..t0+nC (incl referral), then grid
TAB_REF = t0 + nC
SP_H = TAB_REF + 3
SP0 = SP_H + 1
SP1 = SP0 + nC - 1
IN_H = SP1 + 3
IN0 = IN_H + 1
IN1 = IN0 + nC - 1
REFR = IN1 + 1
TOT_H = REFR + 3
MC = [CL(6 + i) for i in range(24)]   # F..AC = launch-relative months 1..24
FIRST, LAST = MC[0], MC[-1]
Y1 = f'{MC[0]}{{r}}:{MC[11]}{{r}}'
for blockhdr, rowh in [('Spend by launch-relative month ($)', SP_H), ('Paid installs by launch-relative month (= spend ÷ CPI)', IN_H)]:
    for i, h in enumerate([blockhdr, 'Type', 'CPI $', 'Months 1–12', 'Months 13–24']):
        W(cw, f'{CL(i+1)}{rowh}', h, 'hdr')
    for m in range(24):
        W(cw, f'{MC[m]}{rowh}', m + 1, 'hdr', N0)
for i, (name, typ, cpi, plan, adscac, src) in enumerate(chans):
    sr = SP0 + i; ir = IN0 + i; tr = t0 + i
    W(cw, f'A{sr}', name); W(cw, f'B{sr}', typ, 'input'); W(cw, f'C{sr}', cpi, 'input', USD2)
    W(cw, f'D{sr}', f'=SUM({MC[0]}{sr}:{MC[11]}{sr})', fmt=USD); W(cw, f'E{sr}', f'=SUM({MC[12]}{sr}:{MC[23]}{sr})', fmt=USD)
    for m in range(24):
        W(cw, f'{MC[m]}{sr}', plan.get(m + 1, 0), 'input', USD)
    W(cw, f'A{ir}', f'=A{sr}'); W(cw, f'B{ir}', f'=B{sr}'); W(cw, f'C{ir}', f'=C{sr}', fmt=USD2)
    W(cw, f'D{ir}', f'=SUM({MC[0]}{ir}:{MC[11]}{ir})', fmt=DEC1); W(cw, f'E{ir}', f'=SUM({MC[12]}{ir}:{MC[23]}{ir})', fmt=DEC1)
    for m in range(24):
        W(cw, f'{MC[m]}{ir}', f'=IF($C{ir}>0,{MC[m]}{sr}/$C{ir},0)', fmt=DEC1)
    # summary table
    W(cw, f'A{tr}', f'=A{sr}'); W(cw, f'B{tr}', f'=B{sr}'); W(cw, f'C{tr}', f'=C{sr}', fmt=USD2)
    W(cw, f'D{tr}', f'=D{sr}', fmt=USD); W(cw, f'E{tr}', f'=E{sr}', fmt=USD); W(cw, f'F{tr}', f'=D{ir}', fmt=DEC1)
    W(cw, f'G{tr}', f'=IF(AND(C{tr}>0,$C$5>0),C{tr}*$C$6/$C$5,0)', fmt=USD)
    W(cw, f'H{tr}', f'=IF(AND(G{tr}>0,$C$7*$C$8>0),G{tr}/($C$7*$C$8),0)', fmt=MO)
    W(cw, f'I{tr}', f'=IF(G{tr}=0,"n/a",IF(H{tr}<=6,"Yes","No"))')
    W(cw, f'J{tr}', adscac, 'note'); W(cw, f'K{tr}', src, 'note')
dv = DataValidation(type='list', formula1='"Committed,Gated,Scale-up"', allow_blank=False)
cw.add_data_validation(dv); dv.add(f'B{SP0}:B{SP1}')
# referral row
tr = TAB_REF
W(cw, f'A{tr}', 'Affiliates & agencies — referral installs (25% lifetime commission)'); W(cw, f'B{tr}', 'Referral')
W(cw, f'F{tr}', f'=D{REFR}', fmt=DEC1); W(cw, f'I{tr}', 'n/a')
W(cw, f'J{tr}', '$79 / $165 / $248 (from revenue)', 'note'); W(cw, f'K{tr}', 'ADS: programme from month 3; installs are [E]. Commission cost = affiliate % of revenue on Inputs.', 'note')
W(cw, f'A{REFR}', 'Affiliates & agencies — referral installs (input)'); W(cw, f'B{REFR}', 'Referral')
W(cw, f'D{REFR}', f'=SUM({MC[0]}{REFR}:{MC[11]}{REFR})', fmt=DEC1); W(cw, f'E{REFR}', f'=SUM({MC[12]}{REFR}:{MC[23]}{REFR})', fmt=DEC1)
for m in range(24):
    W(cw, f'{MC[m]}{REFR}', ref_inst.get(m + 1, 0), 'input', DEC1)
# totals
for i, h in enumerate(['Totals by type (used by the Monthly Model)', '', '', 'Months 1–12', 'Months 13–24']):
    W(cw, f'{CL(i+1)}{TOT_H}', h, 'hdr')
for m in range(24):
    W(cw, f'{MC[m]}{TOT_H}', m + 1, 'hdr', N0)
tots = [('csp', 'Committed spend', 'SP', 'Committed', USD), ('gsp', 'Gated spend (* — × share released)', 'SP', 'Gated', USD),
        ('ssp', 'Scale-up spend (only if paying ≥ threshold)', 'SP', 'Scale-up', USD),
        ('cin', 'Committed paid installs', 'IN', 'Committed', DEC1), ('gin', 'Gated paid installs', 'IN', 'Gated', DEC1),
        ('sin', 'Scale-up paid installs', 'IN', 'Scale-up', DEC1), ('rin', 'Referral installs', 'REF', None, DEC1),
        ('allsp', 'All-in spend (everything released)', 'ALL', None, USD)]
rr = TOT_H + 1
for key, label, kind, typ, fmt in tots:
    CH[key] = rr
    W(cw, f'A{rr}', label, 'bold')
    for m in range(24):
        col = MC[m]
        if kind == 'SP':
            f = f'=SUMIF($B${SP0}:$B${SP1},"{typ}",{col}${SP0}:{col}${SP1})'
        elif kind == 'IN':
            f = f'=SUMIF($B${IN0}:$B${IN1},"{typ}",{col}${IN0}:{col}${IN1})'
        elif kind == 'REF':
            f = f'={col}{REFR}'
        else:
            f = f'=SUM({col}{SP0}:{col}{SP1})'
        W(cw, f'{col}{rr}', f, fmt=fmt)
    W(cw, f'D{rr}', f'=SUM({MC[0]}{rr}:{MC[11]}{rr})', fmt=fmt); W(cw, f'E{rr}', f'=SUM({MC[12]}{rr}:{MC[23]}{rr})', fmt=fmt)
    rr += 1
rr += 1
W(cw, f'A{rr}', 'Check: year-1 committed spend vs ad-cost report ($8,200 if every test fails)'); W(cw, f'D{rr}', f'=D{CH["csp"]}', fmt=USD)
W(cw, f'E{rr}', 8200, 'input', USD); W(cw, f'F{rr}', f'=IF(ABS(D{rr}-E{rr})<1,"OK","Differs from report")'); rr += 1
W(cw, f'A{rr}', 'Check: year-1 committed + gated spend vs ad-cost report ($14,250 if every test passes)'); W(cw, f'D{rr}', f'=D{CH["csp"]}+D{CH["gsp"]}', fmt=USD)
W(cw, f'E{rr}', 14250, 'input', USD); W(cw, f'F{rr}', f'=IF(ABS(D{rr}-E{rr})<1,"OK","Differs from report")'); rr += 1
W(cw, f'A{rr}', 'Year-2 spend if everything is released (ad-cost report: ~$24k–36k)'); W(cw, f'D{rr}', f'=E{CH["allsp"]}', fmt=USD); rr += 2
W(cw, f'A{rr}', "Month numbering: this plan is launch-relative (ad-cost report Month 1 = launch). The model maps it to model months, so a later launch shifts spend too — fixes the 3-month offset (red team Q3).", 'note'); rr += 1
W(cw, f'A{rr}', "One install-to-paid rate (Inputs) applies to every source, so CAC moves with the scenario. The ad-cost report's CACs assume 18% (mid); at Base 12% they are ~1.5× higher.", 'note')
W(cw, 'F13', f'=IF(E{CH["sin"]}>0,E{CH["ssp"]}/E{CH["sin"]},0)', fmt=USD2)
CH['rng'] = lambda key: f'Channels!${FIRST}${CH[key]}:${LAST}${CH[key]}'
cw.freeze_panes = 'B15'

# =====================================================================================
# ENGINE (Monthly Model, Scen_*, Sens_*)
# =====================================================================================
MCOL = [CL(3 + i) for i in range(24)]   # C..Z = model months 1..24
R = {}
PR = {}   # param rows
row = 3
PR['idx'] = 3
ov = [('ov_inst', 'Sensitivity: install volume multiplier (1 = none)', X),
      ('ov_conv', 'Sensitivity: install-to-paid override (blank = scenario)', PCT),
      ('ov_churn', 'Sensitivity: base churn override (blank = scenario)', PCT),
      ('ov_arpu', 'Sensitivity: ARPU multiplier (1 = none)', X),
      ('ov_delay', 'Sensitivity: launch delay, months added to Thank-you and post-purchase launch (0 = none)', N0),
      ('ov_sal', 'Sensitivity: founder salary override (Yes/No; blank = Inputs toggle)', None),
      ('ov_cap', 'Sensitivity: usage-pricing cap override $ (blank = Inputs!B7)', USD),
      ('ov_model', 'Sensitivity: pricing model override (blank = scenario / Inputs!B5)', None),
      ('ov_uk', 'Sensitivity: UK revenue share override (blank = Inputs)', PCT)]
row = 5
for k, _, _ in ov:
    PR[k] = row; row += 1
row += 1  # section row 11
PSEC = row - 1
for key, *_ in S_ROWS:
    PR[key] = row; row += 1
for key in ['capu', 'arpuu', 'isflat', 'lfrace', 'ukuse', 'arpum', 'affabs', 'salon', 'salmo', 'ramplen']:
    PR[key] = row; row += 1
HDR = row + 1

def B(k):
    return f'$B${PR[k]}'

ENG = [
    ('sec', 'Timeline'),
    ('date', 'Calendar month', 'date', 'mmm-yy', lambda c, p, i: f'=EDATE({G["start"]},{c}${HDR}-1)', False),
    ('calm', 'Calendar month number', '#', N0, lambda c, p, i: f'=MONTH({c}{R["date"]})', False),
    ('live', 'Live flag (1 = Thank-you page launched)', 'flag', N0, lambda c, p, i: f'=IF({c}${HDR}>={B("ty")},1,0)', False),
    ('rel', 'Launch-relative month (1 = launch month)', '#', N0, lambda c, p, i: f'=IF({c}{R["live"]}=1,{c}${HDR}-{B("ty")}+1,0)', False),
    ('ppf', 'Post-purchase live flag', 'flag', N0, lambda c, p, i: f'=IF({c}${HDR}>={B("pp")},1,0)', False),
    ('ramp', 'Ramp fraction (0 at launch → 1 at month 24)', 'ratio', '0.00', lambda c, p, i: f'=IF({c}{R["live"]}=1,IF({B("ramplen")}>0,({c}${HDR}-{B("ty")})/{B("ramplen")},1),0)', False),
    ('sec', 'Installs (organic + paid channels + referrals)'),
    ('org', 'Organic installs', '#', DEC1, lambda c, p, i: f'=IF({c}{R["live"]}=1,({B("org0")}+({B("org24")}-{B("org0")})*{c}{R["ramp"]})*{B("ov_inst")},0)', True),
    ('scaleon', 'Year-2 scale-up active (prior-month paying ≥ 150, base churn ≤ 5%, scale-up CAC ≤ $155)', 'flag', N0,
     lambda c, p, i: '=0' if i == 0 else f'=IF(AND({p}{R["close"]}>={CH["thr"]},{B("churn")}<={CH["churnmax"]},{B("conv")}>0,IF({B("conv")}>0,{CH["sucpi"]}*{B("cpim")}/{B("conv")},0)<={CH["cacmax"]}),1,0)', False),
    ('spend', 'Paid channel spend (Channels plan × scale)', '$', USD,
     lambda c, p, i: (f'=IF({c}{R["live"]}=1,{B("scale")}*(INDEX({CH["rng"]("csp")},{c}{R["rel"]})+{B("gated")}*INDEX({CH["rng"]("gsp")},{c}{R["rel"]})'
                      f'+{c}{R["scaleon"]}*INDEX({CH["rng"]("ssp")},{c}{R["rel"]})),0)'), True),
    ('paid', 'Paid-channel installs (spend ÷ CPI × multipliers)', '#', DEC1,
     lambda c, p, i: (f'=IF(AND({c}{R["live"]}=1,{B("cpim")}>0),{B("ov_inst")}*{B("scale")}/{B("cpim")}*(INDEX({CH["rng"]("cin")},{c}{R["rel"]})'
                      f'+{B("gated")}*INDEX({CH["rng"]("gin")},{c}{R["rel"]})+{c}{R["scaleon"]}*INDEX({CH["rng"]("sin")},{c}{R["rel"]})),0)'), True),
    ('refi', 'Affiliate / agency referral installs', '#', DEC1,
     lambda c, p, i: f'=IF({c}{R["live"]}=1,{B("ov_inst")}*{B("ref")}*INDEX({CH["rng"]("rin")},{c}{R["rel"]}),0)', True),
    ('inst', 'Total installs', '#', DEC1, lambda c, p, i: f'={c}{R["org"]}+{c}{R["paid"]}+{c}{R["refi"]}', True),
    ('sw', 'of which switcher-outbound (stores leaving ReConvert/OCU; sub-line of cold-email paid installs, not added again)', '#', DEC1,
     lambda c, p, i: (f'=IF(AND({c}{R["live"]}=1,{B("cpim")}>0),MIN({B("ov_inst")}*{B("scale")}/{B("cpim")}*INDEX(Channels!${FIRST}${IN0}:${LAST}${IN0},{c}{R["rel"]}),'
                      f'{B("ov_inst")}*{G["swpool"]}*{B("swcap")}/12),0)'), True),
    ('sec', 'Paying merchants'),
    ('conve', 'Effective install-to-paid (× Thank-you-only multiplier before post-purchase; × flat-pricing multiplier)', '%', PCT,
     lambda c, p, i: f'=IF({c}{R["live"]}=1,{B("conv")}*IF({c}{R["ppf"]}=1,1,{B("tyconv")})*IF({B("isflat")}=1,{G["flatconv"]},1),0)', False),
    ('convi', 'Installs that will convert (installs × effective rate)', '#', DEC1, lambda c, p, i: f'={c}{R["inst"]}*{c}{R["conve"]}', True),
    ('newp', 'New paid merchants (after conversion lag)', '#', DEC1,
     lambda c, p, i: f'=IF({c}${HDR}-{B("lag")}>=1,INDEX($C${R["convi"]}:$Z${R["convi"]},{c}${HDR}-{B("lag")}),0)', True),
    ('open', 'Opening paying merchants', '#', DEC1, lambda c, p, i: '=0' if i == 0 else f'={p}{R["close"]}', False),
    ('churnr', 'Churn rate this month (base + January bump)', '%', PCT,
     lambda c, p, i: f'={B("churn")}+IF({c}{R["calm"]}={G["janm"]},{B("jan")},0)', False),
    ('churned', 'Churned merchants', '#', DEC1, lambda c, p, i: f'={c}{R["open"]}*{c}{R["churnr"]}', True),
    ('close', 'Paying merchants (closing)', '#', INT, lambda c, p, i: f'={c}{R["open"]}-{c}{R["churned"]}+{c}{R["newp"]}', False),
    ('sec', 'Revenue'),
    ('arpu', 'List ARPU per paying merchant', '$/mo', USD2,
     lambda c, p, i: (f'=IF({c}{R["live"]}=1,{B("arpum")}*({B("lfrace")}+(1-{B("lfrace")})*{c}{R["ramp"]})*IF({c}{R["ppf"]}=1,1,{B("tyarpu")})'
                      f'*(1+IF({c}{R["rel"]}>={P["fchgm"]},{P["fchg"]},0)),0)'), False),
    ('grev', 'Revenue at list price', '$', USD, lambda c, p, i: f'={c}{R["close"]}*{c}{R["arpu"]}', True),
    ('fact', 'Founding merchants under price lock', '#', DEC1,
     lambda c, p, i: f'=IF(AND({c}{R["live"]}=1,{c}{R["rel"]}<={P["flock"]}),MIN({P["fN"]},{c}{R["close"]}),0)', False),
    ('fcost', 'Founding-offer revenue forgone (lock / discount)', '$', USD,
     lambda c, p, i: f'={c}{R["fact"]}*{c}{R["arpu"]}*(1-(1-{P["fdisc"]})/(1+IF({c}{R["rel"]}>={P["fchgm"]},{P["fchg"]},0)))', True),
    ('mrr', 'MRR (revenue in month, net of founding offer)', '$', USD, lambda c, p, i: f'={c}{R["grev"]}-{c}{R["fcost"]}', True),
    ('nrc', 'Net revenue churn of existing merchants (negative = net expansion)', '%', PCT,
     lambda c, p, i: '=0' if i == 0 else f'=IF(AND({p}{R["close"]}>0,{p}{R["arpu"]}>0),1-(1-{c}{R["churnr"]})*{c}{R["arpu"]}/{p}{R["arpu"]},0)', False),
    ('lto', 'Lifetime app revenue, opening (for rev-share threshold)', '$', USD, lambda c, p, i: f'={G["rsprior"]}' if i == 0 else f'={p}{R["ltc"]}', False),
    ('ltc', 'Lifetime app revenue, closing', '$', USD, lambda c, p, i: f'={c}{R["lto"]}+{c}{R["mrr"]}', False),
    ('sec', 'Support workload'),
    ('suph', 'Support hours needed (paying × hrs, BFCM peak, + onboarding per install)', 'hours', DEC1,
     lambda c, p, i: f'=IF({c}{R["live"]}=1,{c}{R["close"]}*{G["hpm"]}*IF({c}{R["calm"]}={G["bfcmm"]},{G["bfcmx"]},1)+{c}{R["inst"]}*{G["hpi"]},0)', True),
    ('hired', 'Hired support active (paying ≥ threshold)', 'flag', N0,
     lambda c, p, i: f'=IF(AND({c}{R["live"]}=1,{c}{R["close"]}>={B("supthr")}),1,0)', False),
    ('fsup', 'Support hours carried by the founder', 'hours', DEC1, lambda c, p, i: f'=IF({c}{R["hired"]}=1,0,{c}{R["suph"]})', True),
    ('fhrs', 'Founder hours in month (weekly hours × 52/12 + founder support)', 'hours', DEC1,
     lambda c, p, i: f'={G["hours"]}*52/12+{c}{R["fsup"]}', True),
    ('sec', 'Costs'),
    ('proc', 'Shopify processing fee', '$', USD, lambda c, p, i: f'={c}{R["mrr"]}*{G["proc"]}', True),
    ('fxf', 'Payout FX conversion', '$', USD, lambda c, p, i: f'={c}{R["mrr"]}*{G["fxfee"]}', True),
    ('rs', 'Shopify revenue share (above $1M lifetime)', '$', USD, lambda c, p, i: f'={G["rsrate"]}*MAX(0,{c}{R["ltc"]}-MAX({c}{R["lto"]},{G["rsthr"]}))', True),
    ('rof', 'Shopify UK Regulatory Operating Fee (2% × UK share of revenue) — v3', '$', USD,
     lambda c, p, i: f'={B("v3")}*{c}{R["mrr"]}*{B("ukuse")}*{G["rof"]}', True),
    ('late', 'Late refunds not reversible after cycle close (usage pricing only) — v3', '$', USD,
     lambda c, p, i: f'=IF({B("model")}="{MOD_U}",{B("v3")}*{c}{R["mrr"]}*{G["late"]},0)', True),
    ('aff', 'Affiliate / agency commission', '$', USD, lambda c, p, i: f'=IF({c}${HDR}>={B("affabs")},{c}{R["mrr"]}*{B("affpct")},0)', True),
    ('infra', 'Infrastructure', '$', USD,
     lambda c, p, i: f'=IF({c}{R["live"]}=1,{G["infrabase"]}+{G["infrapm"]}*{c}{R["close"]}+{B("v2")}*{G["infrapi"]}*{c}{R["inst"]},{G["infrapre"]})', True),
    ('tool', 'Tooling & AI coding tools', '$', USD, lambda c, p, i: f'={G["toolbase"]}+{G["toolpm"]}*{c}{R["close"]}', True),
    ('adm', 'Accountant, insurance, admin (+ v2 ops/legal uplift)', '$', USD, lambda c, p, i: f'={G["admin"]}+{B("v2")}*{G["uplift"]}/12*{G["fx"]}', True),
    ('bfcm', 'BFCM contractor retainer (November, once live)', '$', USD,
     lambda c, p, i: f'=IF(AND({c}{R["live"]}=1,{c}{R["calm"]}={G["bfcmm"]}),{B("v2")}*{G["ret"]}*{G["fx"]},0)', True),
    ('supc', 'Hired support (hours × rate; MAX(retainer, hours × rate) once paying ≥ retainer threshold)', '$', USD,
     lambda c, p, i: f'=IF({c}{R["hired"]}=1,IF({c}{R["close"]}>={G["supminthr"]},MAX({G["supmin"]},{c}{R["suph"]}*{G["suprate"]}),{c}{R["suph"]}*{G["suprate"]}),0)', True),
    ('mkt', 'Marketing: paid channels (Channels sheet)', '$', USD, lambda c, p, i: f'={c}{R["spend"]}', True),
    ('mleg', 'Marketing: legacy budget not linked to installs (Original plan only)', '$', USD,
     lambda c, p, i: f'=IF({c}{R["live"]}=1,IF({c}${HDR}<=6,{B("leg1")},IF({c}${HDR}<=12,{B("leg2")},{B("leg3")})),0)', True),
    ('one', 'One-off setup + outsourced build (+ v2 solicitor ToS/DPA)', '$', USD,
     lambda c, p, i: f'=IF({c}${HDR}=1,{G["setup"]}+{G["outs"]}+{B("v2")}*{G["sol"]}*{G["fx"]},0)', True),
    ('cost', 'Total costs before founder pay', '$', USD, lambda c, p, i: f'=SUM({c}{R["proc"]}:{c}{R["one"]})', True),
    ('pbf', 'Operating profit BEFORE founder pay', '$', USD, lambda c, p, i: f'={c}{R["mrr"]}-{c}{R["cost"]}', True),
    ('cpbf', 'Cumulative profit before founder pay', '$', USD, lambda c, p, i: f'={c}{R["pbf"]}' if i == 0 else f'={p}{R["cpbf"]}+{c}{R["pbf"]}', False),
    ('sal', 'Founder salary (if on)', '$', USD, lambda c, p, i: f'={B("salmo")}', True),
    ('pa', 'Operating profit AFTER founder pay', '$', USD, lambda c, p, i: f'={c}{R["pbf"]}-{c}{R["sal"]}', True),
    ('cum', 'Cumulative cash (after founder pay)', '$', USD, lambda c, p, i: f'={c}{R["pa"]}' if i == 0 else f'={p}{R["cum"]}+{c}{R["pa"]}', False),
    ('sec', 'UK corporation tax (annual, on profit after founder pay; losses carried forward; accrued at each model year-end)'),
    ('yr', 'Model year', '#', N0, lambda c, p, i: f'=ROUNDUP({c}${HDR}/12,0)', False),
    ('yend', 'Year-end flag (months 12 and 24)', 'flag', N0, lambda c, p, i: f'=IF(MOD({c}${HDR},12)=0,1,0)', False),
    ('tpy', 'Annual profit after founder pay (shown in year-end month)', '$', USD,
     lambda c, p, i: f'=IF({c}{R["yend"]}=1,SUMIF($C${R["yr"]}:$Z${R["yr"]},{c}{R["yr"]},$C${R["pa"]}:$Z${R["pa"]}),0)', True),
    ('lbf', 'Tax losses brought forward', '$', USD, lambda c, p, i: '=0' if i == 0 else f'={p}{R["lcf"]}', False),
    ('taxp', 'Taxable profit after loss relief', '$', USD, lambda c, p, i: f'=IF({c}{R["yend"]}=1,MAX(0,{c}{R["tpy"]}-{c}{R["lbf"]}),0)', True),
    ('lcf', 'Tax losses carried forward (closing)', '$', USD,
     lambda c, p, i: f'={c}{R["lbf"]}+IF({c}{R["yend"]}=1,MAX(0,-{c}{R["tpy"]})-MIN({c}{R["lbf"]},MAX(0,{c}{R["tpy"]})),0)', False),
    ('taxg', 'Corporation tax £: 19% up to £50k; 25% less 3/200 × (£250k − profit) between; 25% from £250k', '£', GBP,
     lambda c, p, i: (lambda P_, LL, UL: f'=IF({P_}<=0,0,IF({P_}<={LL},{P_}*{G["ctsmall"]},IF({P_}>={UL},{P_}*{G["ctmain"]},{P_}*{G["ctmain"]}-{G["ctfrac"]}*({UL}-{P_}))))')(
         f'{c}{R["taxp"]}/{G["fx"]}', f'{G["ctlow"]}/(1+{G["ctassoc"]})', f'{G["cthigh"]}/(1+{G["ctassoc"]})'), True),
    ('tax', 'Corporation tax ($)', '$', USD, lambda c, p, i: f'={c}{R["taxg"]}*{G["fx"]}', True),
    ('pat', 'Profit AFTER founder pay and corporation tax', '$', USD, lambda c, p, i: f'={c}{R["pa"]}-{c}{R["tax"]}', True),
    ('cumt', 'Cumulative cash after founder pay and tax', '$', USD, lambda c, p, i: f'={c}{R["pat"]}' if i == 0 else f'={p}{R["cumt"]}+{c}{R["pat"]}', False),
    ('sec', 'GBP view (÷ GBP/USD rate)'),
    ('mrrg', 'MRR in GBP', '£', GBP, lambda c, p, i: f'={c}{R["mrr"]}/{G["fx"]}', True),
    ('pbfg', 'Profit before founder pay in GBP', '£', GBP, lambda c, p, i: f'={c}{R["pbf"]}/{G["fx"]}', True),
    ('pag', 'Profit after founder pay in GBP', '£', GBP, lambda c, p, i: f'={c}{R["pa"]}/{G["fx"]}', True),
    ('cumg', 'Cumulative cash in GBP (after founder pay)', '£', GBP, lambda c, p, i: f'={c}{R["cum"]}/{G["fx"]}', False),
    ('cumtg', 'Cumulative cash in GBP (after founder pay and tax)', '£', GBP, lambda c, p, i: f'={c}{R["cumt"]}/{G["fx"]}', False),
    ('sec', 'Helper rows (used by metrics)'),
    ('hprof', 'Helper: month number if profitable after founder pay & live, else 999', '#', N0,
     lambda c, p, i: f'=IF(AND({c}{R["pa"]}>0,{c}{R["live"]}=1),{c}${HDR},999)', False),
    ('hbe', 'Helper: month cumulative cash (after pay) first turns ≥ 0 after a hole, else 999', '#', N0,
     lambda c, p, i: '=999' if i == 0 else f'=IF(AND({c}{R["cum"]}>=0,MIN($C${R["cum"]}:{p}{R["cum"]})<0),{c}${HDR},999)', False),
    ('hbeb', 'Helper: same, before founder pay', '#', N0,
     lambda c, p, i: '=999' if i == 0 else f'=IF(AND({c}{R["cpbf"]}>=0,MIN($C${R["cpbf"]}:{p}{R["cpbf"]})<0),{c}${HDR},999)', False),
]
row = HDR + 1
for item in ENG:
    if item[0] == 'sec':
        row += 0
    R[item[0] if item[0] != 'sec' else f'sec{row}'] = row
    row += 1
MET0 = row + 1
def rowrng(k, a=0, b=23):
    return f'{MCOL[a]}{R[k]}:{MCOL[b]}{R[k]}'
def be_f(cumk, helpk, flowk):
    return (f'=IF(MIN({rowrng(cumk)})>=0,"Never below zero",IF(MIN({rowrng(helpk)})=999,IF(Z{R[flowk]}>0,"~Month "&(24+ROUNDUP(-Z{R[cumk]}/Z{R[flowk]},0))&" (extrapolated)","Not reached"),MIN({rowrng(helpk)})))')

MET = [
    ('m_pay12', 'Paying merchants, month 12', f'=N{R["close"]}', INT),
    ('m_mrr12', 'MRR, month 12', f'=N{R["mrr"]}', USD),
    ('m_pay24', 'Paying merchants, month 24', f'=Z{R["close"]}', INT),
    ('m_mrr24', 'MRR, month 24', f'=Z{R["mrr"]}', USD),
    ('m_arr24', 'ARR run-rate, month 24', f'=Z{R["mrr"]}*12', USD),
    ('m_arr24g', 'ARR run-rate, month 24 (£)', f'=Z{R["mrr"]}*12/{G["fx"]}', GBP),
    ('m_arpu24', 'List ARPU, month 24', f'=Z{R["arpu"]}', USD2),
    ('m_inst', 'Installs, 24 months (all sources)', f'=AA{R["inst"]}', INT),
    ('m_org', 'of which organic', f'=AA{R["org"]}', INT),
    ('m_paidi', 'of which paid channels', f'=AA{R["paid"]}', INT),
    ('m_refi', 'of which affiliate / agency referrals', f'=AA{R["refi"]}', INT),
    ('m_newp', 'New paid merchants, 24 months', f'=AA{R["newp"]}', INT),
    ('m_sp1', 'Marketing spend, first 12 live months', f'=SUMIFS({rowrng("mkt")},{rowrng("rel")},">=1",{rowrng("rel")},"<=12")+SUMIFS({rowrng("mleg")},{rowrng("rel")},">=1",{rowrng("rel")},"<=12")', USD),
    ('m_sp', 'Marketing spend, 24 months', f'=AA{R["mkt"]}+AA{R["mleg"]}', USD),
    ('m_rev', 'Cumulative revenue, 24 months', f'=AA{R["mrr"]}', USD),
    ('m_rev12', 'Revenue, months 1–12', f'=SUM({rowrng("mrr",0,11)})', USD),
    ('m_cost12', 'Total costs incl. founder pay, months 1–12', f'=SUM({rowrng("cost",0,11)})+SUM({rowrng("sal",0,11)})', USD),
    ('m_cost24', 'Monthly costs incl. founder pay, month 24', f'=Z{R["cost"]}+Z{R["sal"]}', USD),
    ('m_fcost', 'Founding-offer revenue forgone, 24 months', f'=AA{R["fcost"]}', USD),
    ('m_cpbf', 'Cumulative profit BEFORE founder pay, 24 months', f'=Z{R["cpbf"]}', USD),
    ('m_cpbfg', 'Cumulative profit BEFORE founder pay, 24 months (£)', f'=Z{R["cpbf"]}/{G["fx"]}', GBP),
    ('m_cum', 'Cumulative profit AFTER founder pay, 24 months', f'=Z{R["cum"]}', USD),
    ('m_cumg', 'Cumulative profit AFTER founder pay, 24 months (£)', f'=Z{R["cum"]}/{G["fx"]}', GBP),
    ('m_salt', 'Founder salary charged, 24 months', f'=AA{R["sal"]}', USD),
    ('m_tax', 'UK corporation tax, 24 months', f'=AA{R["tax"]}', USD),
    ('m_cumt', 'Cumulative profit AFTER founder pay and corporation tax, 24 months', f'=Z{R["cumt"]}', USD),
    ('m_cumtg', 'Cumulative profit AFTER founder pay and tax, 24 months (£)', f'=Z{R["cumt"]}/{G["fx"]}', GBP),
    ('m_rof', 'UK Regulatory Operating Fee, 24 months', f'=AA{R["rof"]}', USD),
    ('m_late', 'Late-refund cost (not reversible), 24 months', f'=AA{R["late"]}', USD),
    ('m_sw', 'Switcher-outbound installs inside cold-email installs, 24 months', f'=AA{R["sw"]}', INT),
    ('m_arpum', 'Mature ARPU used ($/mo, before launch ramp)', f'={B("arpum")}', USD2),
    ('m_ukttm', 'UK-merchant revenue, trailing 12 months at m24 (£) — VAT check', f'=SUM({rowrng("mrr",12,23)})*{B("ukuse")}/{G["fx"]}', GBP),
    ('m_vat', 'VAT threshold check (UK-taxable turnover vs £90k)', '=IF(B{m_ukttm}>=' + G["vatthr"] + ',"Over: register for VAT","Under threshold")', None),
    ('m_fprof', 'First month with monthly profit (after founder pay)', f'=IF(MIN({rowrng("hprof")})=999,"Not within 24 months",MIN({rowrng("hprof")}))', N0),
    ('m_be', 'Cumulative break-even month (after founder pay)', be_f('cum', 'hbe', 'pa'), N0),
    ('m_beb', 'Cumulative break-even month (before founder pay)', be_f('cpbf', 'hbeb', 'pbf'), N0),
    ('m_hole', 'Peak cash hole after founder pay (lowest cumulative)', f'=MIN(0,MIN({rowrng("cum")}))', USD),
    ('m_holeb', 'Peak cash outlay before founder pay (lowest cumulative)', f'=MIN(0,MIN({rowrng("cpbf")}))', USD),
    ('m_holebg', 'Peak cash outlay before founder pay (£)', f'=MIN(0,MIN({rowrng("cpbf")}))/{G["fx"]}', GBP),
    ('m_ttm', 'Trailing-12-month profit before founder pay, month 24', f'=SUM({rowrng("pbf",12,23)})', USD),
    ('m_exlo', 'Exit value, low (TTM profit before founder pay × low multiple)', f'=MAX(0,B{{m_ttm}})*{G["exitlo"]}', USD),
    ('m_exhi', 'Exit value, high (TTM profit before founder pay × high multiple)', f'=MAX(0,B{{m_ttm}})*{G["exithi"]}', USD),
    ('m_np2', 'New paid merchants, months 13–24', f'=SUM({rowrng("newp",12,23)})', INT),
    ('m_mk2', 'Marketing spend, months 13–24', f'=SUM({rowrng("mkt",12,23)})+SUM({rowrng("mleg",12,23)})', USD),
    ('m_cac2', 'Blended cash CAC, year 2 (marketing ÷ all new paid)', '=IF(B{m_np2}>0,B{m_mk2}/B{m_np2},0)', USD),
    ('m_pcac', 'Paid-channel CAC, 24 months (paid spend ÷ paid-sourced converting installs)',
     f'=IF(SUMPRODUCT({rowrng("paid")},{rowrng("conve")})>0,AA{R["mkt"]}/SUMPRODUCT({rowrng("paid")},{rowrng("conve")}),0)', USD),
    ('m_marg', 'Modelled gross margin, year 2 (fees, rev share, UK fee, late refunds, commission, infra, support)',
     f'=IF(SUM({rowrng("mrr",12,23)})>0,1-(SUM(O{R["proc"]}:Z{R["aff"]})+SUM({rowrng("infra",12,23)})+SUM({rowrng("supc",12,23)}))/SUM({rowrng("mrr",12,23)}),0)', PCT),
    ('m_churnavg', 'Average monthly churn incl. January bump', f'={B("churn")}+{B("jan")}/12', PCT),
    ('m_ltv', 'LTV = month-24 ARPU × modelled margin ÷ average churn', '=IF(B{m_churnavg}>0,B{m_arpu24}*B{m_marg}/B{m_churnavg},0)', USD),
    ('m_ltvcac', 'LTV : CAC (year-2 blended)', '=IF(B{m_cac2}>0,B{m_ltv}/B{m_cac2},0)', X1),
    ('m_payb', 'CAC payback (months) = CAC ÷ (ARPU × margin)', '=IF(B{m_arpu24}*B{m_marg}>0,B{m_cac2}/(B{m_arpu24}*B{m_marg}),0)', MO),
    ('m_supc', 'Hired support cost, 24 months', f'=AA{R["supc"]}', USD),
    ('m_hrs', 'Founder hours, 24 months', f'=AA{R["fhrs"]}', INT),
    ('m_fsup', 'of which founder support hours', f'=AA{R["fsup"]}', INT),
    ('m_rate', 'Effective founder hourly rate, 24 months (£, profit before founder pay ÷ hours)', f'=IF(B{{m_hrs}}>0,B{{m_cpbf}}/{G["fx"]}/B{{m_hrs}},0)', GBP2),
    ('m_rate24', 'Effective founder hourly rate, month-24 run-rate (£)', f'=IF(Z{R["fhrs"]}>0,Z{R["pbf"]}/{G["fx"]}/Z{R["fhrs"]},0)', GBP2),
]
M = {}
row = MET0 + 1
for k, *_ in MET:
    M[k] = row; row += 1
ENG_LAST = row


def build_engine(ws, title, idx_value, overrides, tab_grey=True):
    ws.column_dimensions['A'].width = 70; ws.column_dimensions['B'].width = 16
    for c in MCOL:
        ws.column_dimensions[c].width = 10
    ws.column_dimensions['AA'].width = 13
    W(ws, 'A1', title, 'title')
    W(ws, 'A2', 'USD unless labelled £. Months 1–24 across; column AA = 24-month total for flow lines. Same formulas on every engine sheet.', 'note')
    W(ws, 'A3', 'Scenario index', 'bold')
    if isinstance(idx_value, str):
        W(ws, 'B3', idx_value, fmt=N0)
    else:
        W(ws, 'B3', idx_value, 'input', N0)
    W(ws, 'C3', '=INDEX(Inputs!$B$9:$E$9,$B$3)')
    W(ws, 'A4', 'Sensitivity overrides (neutral values = no override)', 'sec')
    for k, label, fmt in ov:
        W(ws, f'A{PR[k]}', label)
        W(ws, f'B{PR[k]}', overrides.get(k, {'ov_inst': 1, 'ov_arpu': 1, 'ov_delay': 0}.get(k)), 'input', fmt)
    W(ws, f'A{PSEC}', 'Scenario parameters (pulled from Inputs column for this scenario)', 'sec')
    for key, label, vals, fmt, unit, src in S_ROWS:
        rr = PR[key]
        base = f'INDEX(Inputs!$B${IN[key]}:$E${IN[key]},$B$3)'
        if key == 'conv':
            f = f'=IF(ISNUMBER({B("ov_conv")}),{B("ov_conv")},{base})'
        elif key == 'churn':
            f = f'=IF(ISNUMBER({B("ov_churn")}),{B("ov_churn")},{base})'
        elif key == 'ty':
            f = f'={base}+{B("ov_delay")}'
        elif key == 'pp':
            f = f'=MAX({B("ty")},{base}+{B("ov_delay")})'
        elif key == 'model':
            f = f'=IF({B("ov_model")}="",{base},{B("ov_model")})'
        else:
            f = '=' + base
        W(ws, f'A{rr}', label); W(ws, f'B{rr}', f, fmt=fmt)
    der = [
        ('capu', 'Usage-pricing cap used ($/mo): sensitivity override, else Inputs!B7', f'=IF(ISNUMBER({B("ov_cap")}),{B("ov_cap")},{G["cap"]})', USD),
        ('arpuu', 'Usage-pricing blended ARPU at this cap (Pricing band mix)', '=' + arpu_cap_f(B("capu"), pre='Pricing!'), USD2),
        ('isflat', 'Flat pricing? (1 = yes)', f'=IF({B("model")}="{MOD_F}",1,0)', N0),
        ('lfrace', 'ARPU at launch as % of mature, used (flat pricing = 100%)', f'=IF({B("isflat")}=1,1,{B("lfrac")})', PCT),
        ('ukuse', 'UK revenue share used (sensitivity override, else Inputs)', f'=IF(ISNUMBER({B("ov_uk")}),{B("ov_uk")},{G["ukshare"]})', PCT),
        ('arpum', 'Mature ARPU used ($/mo): override, else by pricing model (usage × mix factor / tiered × mix factor / flat price); × sensitivity multiplier',
         f'=IF({B("arpuovr")}>0,{B("arpuovr")},IF({B("model")}="{MOD_U}",{B("arpuu")}*{B("mixf")},IF({B("model")}="{MOD_T}",{P["arpu_old"]}*{B("mixf")},{P["arpu_flat"]})))*{B("ov_arpu")}', USD2),
        ('affabs', 'Affiliate programme start (model month)', f'={B("ty")}+{B("affstart")}-1', N0),
        ('salon', 'Founder salary on? (1 = yes)', f'=IF({B("ov_sal")}="",IF({G["salon"]}="Yes",1,0),IF({B("ov_sal")}="Yes",1,0))', N0),
        ('salmo', 'Founder salary per month in USD (if on)', f'={B("salon")}*{G["salary"]}/12*{G["fx"]}', USD),
        ('ramplen', 'Ramp length (months from launch to month 24)', f'=MAX(24-{B("ty")},0)', N0),
    ]
    for k, label, f, fmt in der:
        W(ws, f'A{PR[k]}', label); W(ws, f'B{PR[k]}', f, fmt=fmt)
    W(ws, f'A{HDR-1}', 'Month →', 'bold')
    W(ws, f'A{HDR}', 'Line item', 'hdr'); W(ws, f'B{HDR}', 'Unit', 'hdr')
    for i, c in enumerate(MCOL):
        W(ws, f'{c}{HDR}', i + 1, 'hdr', N0)
    W(ws, f'AA{HDR}', '24-mo total', 'hdr')
    rr = HDR + 1
    for item in ENG:
        if item[0] == 'sec':
            W(ws, f'A{rr}', item[1], 'sec'); rr += 1; continue
        key, label, unit, fmt, fn, tot = item
        W(ws, f'A{rr}', label, 'bold' if key in ('close', 'mrr', 'pbf', 'pa', 'cum', 'inst') else None)
        W(ws, f'B{rr}', unit, 'note')
        for i, c in enumerate(MCOL):
            p = MCOL[i - 1] if i > 0 else None
            W(ws, f'{c}{rr}', fn(c, p, i), fmt=fmt)
        if tot:
            W(ws, f'AA{rr}', f'=SUM(C{rr}:Z{rr})', fmt=fmt)
        rr += 1
    W(ws, f'A{MET0}', 'Key metrics (referenced by Summary, Sensitivity and Gates)', 'sec')
    for k, label, f, fmt in MET:
        f2 = f
        for mk, mr in M.items():
            f2 = f2.replace('{' + mk + '}', str(mr))
        W(ws, f'A{M[k]}', label); W(ws, f'B{M[k]}', f2, fmt=fmt)
    ws.freeze_panes = f'C{HDR+1}'
    if tab_grey:
        ws.sheet_properties.tabColor = 'A6A6A6'


mm = wb.create_sheet('Monthly Model')
build_engine(mm, 'Monthly Model — selected scenario (Inputs!B4)', '=Inputs!$D$4', {}, tab_grey=False)
W(mm, 'D3', '← change scenario on Inputs!B4', 'note')

# Pricing / Channels links back to Monthly Model
W(pw, f'B{P["fcost_row"]}', f"='Monthly Model'!$B${M['m_fcost']}", fmt=USD)
W(cw, 'C5', f"='Monthly Model'!$B${PR['conv']}", fmt=PCT)
W(cw, 'C6', f"='Monthly Model'!$B${PR['cpim']}", fmt=X)
W(cw, 'C7', f"='Monthly Model'!$B${M['m_arpu24']}", fmt=USD2)
W(cw, 'C8', f"='Monthly Model'!$B${M['m_marg']}", fmt=PCT)
W(cw, 'C9', f"='Monthly Model'!$B${M['m_churnavg']}", fmt=PCT)

# =====================================================================================
# SUMMARY
# =====================================================================================
sm = wb.create_sheet('Summary')
sm.column_dimensions['A'].width = 74
for c in 'BCDEFG':
    sm.column_dimensions[c].width = 17
sm.column_dimensions['H'].width = 60
W(sm, 'A1', 'Summary — Shopify post-purchase / upsell app, 24-month model (v3)', 'title')
W(sm, 'A2', 'Selected scenario:', 'bold'); W(sm, 'B2', f'={G["scn"]}')
W(sm, 'C2', 'Pricing model:', 'bold'); W(sm, 'D2', f'={G["pricing"]}')
W(sm, 'E2', 'Founder salary on:', 'bold'); W(sm, 'F2', f'={G["salon"]}')
for i, h in enumerate(['Metric', 'Selected scenario'] + SCN + ['v1 published Base (reference)', 'Note on v1 reference']):
    W(sm, f'{CL(i+1)}4', h, 'hdr')
sm.row_dimensions[4].height = 32
SUMROWS = [
    ('m_pay12', 108), ('m_mrr12', 3460), ('m_pay24', 351), ('m_mrr24', 13330), ('m_arr24', 160000), ('m_arpu24', 38), ('m_arpum', None),
    ('m_inst', 2258), ('m_org', None), ('m_paidi', None), ('m_sw', None), ('m_refi', None), ('m_newp', None), ('m_sp1', 13200), ('m_sp', 31200),
    ('m_rev', 115000), ('m_fcost', None), ('m_rof', None), ('m_late', None), ('m_cpbf', 63600), ('m_cpbfg', 48900), ('m_cum', -30000), ('m_cumg', None),
    ('m_tax', None), ('m_cumt', None), ('m_cumtg', None),
    ('m_fprof', 8), ('m_be', 'Not reached'), ('m_beb', 12), ('m_hole', -52900), ('m_holeb', -3700), ('m_holebg', -2900), ('m_ttm', None),
    ('m_exlo', 190000), ('m_exhi', 320000), ('m_cac2', 65), ('m_pcac', None), ('m_ltv', 580), ('m_ltvcac', 9), ('m_marg', 0.92),
    ('m_supc', 0), ('m_hrs', None), ('m_fsup', None), ('m_rate', None), ('m_rate24', None), ('m_ukttm', None), ('m_vat', None)]
v1notes = {'m_cum': 'Report: Base + £36k salary = −$30.0k', 'm_be': 'Report: never breaks even with salary', 'm_hole': 'Report: −$52.9k with salary',
           'm_exlo': 'v1 used 3× (now 2×)', 'm_exhi': 'v1 used 5× (now 3.5×)', 'm_sp1': 'v1 months 4–15 ($7.2k in months 4–12)',
           'm_marg': 'v1 cross-check 92.3% (LTV used 88%)', 'm_beb': 'v1 had no salary'}
metfmt = {k: fmt for k, _, _, fmt in MET}
metlab = {k: lab for k, lab, _, _ in MET}
SR = {}
rr = 5
for k, v1 in SUMROWS:
    SR[k] = rr
    W(sm, f'A{rr}', metlab[k], 'bold' if k in ('m_pay24', 'm_mrr24', 'm_cpbf', 'm_cum', 'm_cumt', 'm_be', 'm_beb') else None)
    c = W(sm, f'B{rr}', f"='Monthly Model'!$B${M[k]}", fmt=metfmt[k]); c.fill = F_SEL
    for j, sh in enumerate(SCN_SHEETS):
        W(sm, f'{CL(3+j)}{rr}', f"={sh}!$B${M[k]}", fmt=metfmt[k])
    if v1 is None:
        W(sm, f'G{rr}', 'n/a', 'note')
    else:
        W(sm, f'G{rr}', v1, 'input', metfmt[k])
    if k in v1notes:
        W(sm, f'H{rr}', v1notes[k], 'note')
    rr += 1
W(sm, f'A{rr}', "Column G = v1 published Base results typed in for reference (blue); 'Original plan' recomputes v1 in this engine and should match them (with salary on, the report's −$30.0k).", 'note'); rr += 1
W(sm, f'A{rr}', 'Profit lines are operating cash. "Before founder pay" excludes the salary; "after" deducts it when Inputs!B6 = Yes; "after tax" also deducts UK corporation tax (19% / marginal relief / 25%) on each model year\'s profit after founder pay, with losses carried forward. Exit value uses TTM profit before founder pay.', 'note'); rr += 1
W(sm, f'A{rr}', "Original plan excludes the v2 and v3 cost additions so it still reproduces v1 (tax is shown for it too, below the pre-tax lines). VAT is not modelled; the last row checks UK-merchant turnover against the £90k threshold.", 'note'); rr += 2
CH_ROW = rr
# chart data: refer to Scen sheets
def line_chart(title, key, ytitle, anchor):
    ch = LineChart()
    ch.title = title; ch.y_axis.title = ytitle; ch.x_axis.title = 'Model month'
    ch.height = 8.5; ch.width = 17
    for j, sh in enumerate(SCN_SHEETS):
        wsx = wb[sh]
        ref = Reference(wsx, min_col=3, max_col=26, min_row=R[key])
        s = Series(ref, title=SCN[j])
        s.smooth = False
        s.graphicalProperties.line.solidFill = ['1F77B4', 'C0392B', '2CA02C', '7F7F7F'][j]
        s.graphicalProperties.line.width = 22000
        ch.series.append(s)
    ch.set_categories(Reference(wb[SCN_SHEETS[1]], min_col=3, max_col=26, min_row=HDR))
    ch.roundedCorners = False
    ch.legend.position = 'b'; ch.legend.overlay = False
    ch.title.overlay = False; ch.x_axis.title.overlay = False; ch.y_axis.title.overlay = False
    ch.x_axis.delete = False; ch.y_axis.delete = False
    ch.y_axis.number_format = '$#,##0'; ch.x_axis.tickLblPos = 'low'
    sm.add_chart(ch, anchor)


# =====================================================================================
# Scenario engines
# =====================================================================================
for j, sh in enumerate(SCN_SHEETS):
    ws_s = wb.create_sheet(sh)
    build_engine(ws_s, f'Scenario engine — {SCN[j]} (fixed scenario, same logic as Monthly Model)', j + 1, {})

line_chart('MRR by scenario ($)', 'mrr', 'MRR ($)', f'A{CH_ROW}')
line_chart('Cumulative cash after founder pay ($)', 'cum', 'Cumulative cash ($)', f'C{CH_ROW}')

# =====================================================================================
# SENSITIVITY
# =====================================================================================
sv = wb.create_sheet('Sensitivity', index=wb.sheetnames.index('Summary') + 1)
sv.column_dimensions['A'].width = 34; sv.column_dimensions['B'].width = 22; sv.column_dimensions['C'].width = 14
for c in 'DEFGHIJKLM':
    sv.column_dimensions[c].width = 16
sv.column_dimensions['N'].width = 12
W(sv, 'A1', 'Sensitivity — tornado table: 24-month cumulative profit and month-24 MRR (incl. usage-cap cases $149 / $79 / $49)', 'title')
W(sv, 'A2', 'Each case is a full copy of the 24-month engine on a hidden sheet (Sens_00 … Sens_20) with one override. All values are live formulas.', 'note')
W(sv, 'A4', 'Scenario the sensitivities are run on', 'bold'); W(sv, 'B4', 'Base (revised)', 'input'); dv_list(sv, 'B4', SCN)
W(sv, 'C4', 'Index:'); W(sv, 'D4', '=MATCH($B$4,Inputs!$B$9:$E$9,0)', fmt=N0)
W(sv, 'A5', 'Founder salary in the baseline (Inputs!B6)', 'bold'); W(sv, 'B5', f'={G["salon"]}')
W(sv, 'C5', 'Cap in the baseline (Inputs!B7):', 'note'); W(sv, 'E5', f'={G["cap"]}', fmt=USD)
W(sv, 'F5', 'Pricing model in the baseline:', 'note'); W(sv, 'H5', f'={G["pricing"]}')
CASES = [
    ('Baseline', '—', 'none', {}),
    ('Installs', '−50%', 'Installs −50%', {'ov_inst': 0.5}),
    ('Installs', '+50%', 'Installs +50%', {'ov_inst': 1.5}),
    ('Install-to-paid', '5%', 'Install-to-paid 5%', {'ov_conv': 0.05}),
    ('Install-to-paid', '10%', 'Install-to-paid 10%', {'ov_conv': 0.10}),
    ('Install-to-paid', '15%', 'Install-to-paid 15%', {'ov_conv': 0.15}),
    ('Install-to-paid', '22%', 'Install-to-paid 22%', {'ov_conv': 0.22}),
    ('Churn (base, + Jan bump)', '4%', 'Churn 4%', {'ov_churn': 0.04}),
    ('Churn (base, + Jan bump)', '6%', 'Churn 6%', {'ov_churn': 0.06}),
    ('Churn (base, + Jan bump)', '8%', 'Churn 8%', {'ov_churn': 0.08}),
    ('Churn (base, + Jan bump)', '10%', 'Churn 10%', {'ov_churn': 0.10}),
    ('ARPU', '−25%', 'ARPU −25%', {'ov_arpu': 0.75}),
    ('ARPU', '+25%', 'ARPU +25%', {'ov_arpu': 1.25}),
    ('Launch timing', '+3 months', 'Launch delayed 3 months', {'ov_delay': 3}),
    ('Founder salary', 'On', 'Founder salary ON', {'ov_sal': 'Yes'}),
    ('Founder salary', 'Off', 'Founder salary OFF', {'ov_sal': 'No'}),
    ('Usage cap (self-enforced)', '$149', 'Usage cap $149 (v2)', {'ov_cap': 149}),
    ('Usage cap (self-enforced)', '$79', 'Usage cap $79', {'ov_cap': 79}),
    ('Usage cap (self-enforced)', '$49', 'Usage cap $49', {'ov_cap': 49}),
    ('Pricing model', 'Flat', 'Flat price (Inputs!B8, $19.99)', {'ov_model': MOD_F}),
    ('UK revenue share', '25%', 'UK-first: 25% UK revenue', {'ov_uk': 0.25}),
]
hdr = ['Case', 'Driver', 'Setting', 'Paying merchants, m24', 'MRR, m24', 'Mature ARPU used', 'Cum. profit BEFORE founder pay',
       'Cum. profit AFTER founder pay', 'Cum. profit AFTER pay & tax', 'Δ cum. profit (after pay) vs baseline', 'Δ MRR m24 vs baseline',
       'Break-even month (after pay)', 'Break-even month (before pay)', 'Engine sheet']
for i, h in enumerate(hdr):
    W(sv, f'{CL(i+1)}7', h, 'hdr')
sv.row_dimensions[7].height = 45
CR = {}
for n, (drv, setting, name, ovr) in enumerate(CASES):
    shn = f'Sens_{n:02d}'
    wse = wb.create_sheet(shn)
    build_engine(wse, f'Sensitivity engine {shn} — {name}', '=Sensitivity!$D$4', ovr)
    wse.sheet_state = 'hidden'
    rr = 8 + n
    CR[n] = rr
    W(sv, f'A{rr}', name, 'bold' if n == 0 else None); W(sv, f'B{rr}', drv); W(sv, f'C{rr}', setting)
    W(sv, f'D{rr}', f'={shn}!$B${M["m_pay24"]}', fmt=INT)
    W(sv, f'E{rr}', f'={shn}!$B${M["m_mrr24"]}', fmt=USD)
    W(sv, f'F{rr}', f'={shn}!$B${M["m_arpum"]}', fmt=USD2)
    W(sv, f'G{rr}', f'={shn}!$B${M["m_cpbf"]}', fmt=USD)
    W(sv, f'H{rr}', f'={shn}!$B${M["m_cum"]}', fmt=USD)
    W(sv, f'I{rr}', f'={shn}!$B${M["m_cumt"]}', fmt=USD)
    W(sv, f'J{rr}', f'=H{rr}-$H$8', fmt=USD)
    W(sv, f'K{rr}', f'=E{rr}-$E$8', fmt=USD)
    W(sv, f'L{rr}', f'={shn}!$B${M["m_be"]}', fmt=N0)
    W(sv, f'M{rr}', f'={shn}!$B${M["m_beb"]}', fmt=N0)
    W(sv, f'N{rr}', shn, 'note')
rr = 8 + len(CASES) + 1
W(sv, f'A{rr}', 'Notes: install-to-paid and churn cases replace the scenario value (the January bump still applies on top of churn). Launch delay shifts the Thank-you launch AND post-purchase live month, and the channel plan with them. Founder ON/OFF override Inputs!B6.', 'note'); rr += 1
W(sv, f'A{rr}', 'Cap cases change only the usage-pricing cap (Inputs!B7 = $79 default, so the $79 case equals the baseline); they have no effect if the baseline scenario uses flat or tiered pricing. The flat case switches the pricing model to Flat at Inputs!B8. UK-first raises the UK share used for the 2% Regulatory Operating Fee.', 'note')
rr += 2
TOR_H = rr
for i, h in enumerate(['Tornado (one row per driver)', 'Downside case', 'Upside case', 'Downside Δ profit', 'Upside Δ profit', 'Swing (profit)',
                       'Rank', 'Downside Δ MRR', 'Upside Δ MRR']):
    W(sv, f'{CL(i+1)}{TOR_H}', h, 'hdr')
sv.row_dimensions[TOR_H].height = 32
drivers = [('Installs', '−50%', '+50%', [1, 2]), ('Install-to-paid', '5%', '22%', [3, 4, 5, 6]),
           ('Churn', '10%', '4%', [7, 8, 9, 10]), ('ARPU', '−25%', '+25%', [11, 12]),
           ('Launch timing', '+3 months', 'on plan', [13]), ('Founder salary', 'On', 'Off', [14, 15]),
           ('Usage cap', '$49', '$149', [16, 17, 18]), ('Pricing: flat $19.99', 'flat', 'usage', [19]), ('UK revenue share', '25%', '10%', [20])]
T0 = TOR_H + 1
for i, (d, lo, hi, idxs) in enumerate(drivers):
    r2 = T0 + i
    a, b = CR[idxs[0]], CR[idxs[-1]]
    W(sv, f'A{r2}', d); W(sv, f'B{r2}', lo); W(sv, f'C{r2}', hi)
    W(sv, f'D{r2}', f'=MIN(0,MIN(J{a}:J{b}))', fmt=USD)
    W(sv, f'E{r2}', f'=MAX(0,MAX(J{a}:J{b}))', fmt=USD)
    W(sv, f'F{r2}', f'=E{r2}-D{r2}', fmt=USD)
    W(sv, f'G{r2}', f'=RANK(F{r2},$F${T0}:$F${T0+len(drivers)-1})', fmt=N0)
    W(sv, f'H{r2}', f'=MIN(0,MIN(K{a}:K{b}))', fmt=USD)
    W(sv, f'I{r2}', f'=MAX(0,MAX(K{a}:K{b}))', fmt=USD)
T1 = T0 + len(drivers) - 1
bc = BarChart()
bc.type = 'bar'; bc.grouping = 'clustered'; bc.overlap = 100; bc.gapWidth = 40
bc.title = 'Tornado: Δ 24-month cumulative profit after founder pay vs baseline ($)'
bc.add_data(Reference(sv, min_col=4, max_col=5, min_row=TOR_H, max_row=T1), titles_from_data=True)
bc.set_categories(Reference(sv, min_col=1, min_row=T0, max_row=T1))
bc.roundedCorners = False; bc.legend.position = 'b'; bc.legend.overlay = False; bc.title.overlay = False
bc.x_axis.delete = False; bc.y_axis.delete = False; bc.y_axis.number_format = '$#,##0'
bc.x_axis.tickLblPos = 'low'
for s_, col_ in zip(bc.series, ['C0392B', '2CA02C']):
    s_.invertIfNegative = False
    s_.graphicalProperties.solidFill = col_
    s_.graphicalProperties.line.solidFill = col_
bc.height = 9; bc.width = 20
sv.add_chart(bc, f'A{T1+3}')
sv.freeze_panes = 'B8'

# =====================================================================================
# GATES
# =====================================================================================
gt = wb.create_sheet('Gates', index=wb.sheetnames.index('Sensitivity') + 1)
gt.column_dimensions['A'].width = 30; gt.column_dimensions['B'].width = 58; gt.column_dimensions['C'].width = 6
gt.column_dimensions['D'].width = 12; gt.column_dimensions['E'].width = 10
for c in 'FGHIJKLM':
    gt.column_dimensions[c].width = 13
gt.column_dimensions['N'].width = 70
W(gt, 'A1', 'Go / kill gates — post-launch gates from the scope report vs model projections', 'title')
W(gt, 'A2', 'Thresholds are inputs (blue). Projected values come from each scenario engine at the gate month. PASS/FAIL are formulas. Pre-build validation gates (V1–V5, Gate A) are on the Validation sheet.', 'note')
hdr = ['Gate', 'Test', 'Op', 'Threshold', 'Unit']
for j, s in enumerate(SCN):
    hdr += [s, '']
hdr += ['Basis']
for i, h in enumerate(hdr):
    W(gt, f'{CL(i+1)}4', h, 'hdr')
for j in range(4):
    W(gt, f'{CL(6+2*j)}5', 'Projected', 'hdr'); W(gt, f'{CL(7+2*j)}5', 'Result', 'hdr')
for c in 'ABCDEN':
    W(gt, f'{c}5', None, 'hdr')
GATES = [
    ('Gate B — launch + 60 days', lambda sh: f'={sh}!$B${PR["ty"]}+2', [
        ('Organic installs per month', '≥', 15, '#/mo', 'org', INT),
        ('Install-to-paid (effective that month)', '≥', 0.12, '%', 'conve', PCT)],
     'Scope report: below either → Pessimistic path; keep as side project, cut paid spend to zero.'),
    ('Gate C — month 6 from launch', lambda sh: f'={sh}!$B${PR["ty"]}+5', [
        ('Installs per month, all sources', '≥', 40, '#/mo', 'inst', INT),
        ('Install-to-paid (effective that month)', '≥', 0.15, '%', 'conve', PCT)],
     'Scope report: re-run the model with measured numbers.'),
    ('Gate D — month 9', None, [
        ('Paying merchants at the gate month', '≥', 60, '#', 'close', INT),
        ('…or clear path: paying merchants 3 months later', '≥', 60, '#', 'close+3', INT)],
     'Scope report: ≥60 paying (the v1 base trajectory) or a clear path within three months. Read as model month 9 (v1 base had 63 at m9). Overall = either.'),
    ('Gate E — month 12', None, [
        ('Monthly logo churn', '≤', 0.05, '%', 'churnr', PCT),
        ('Net revenue churn (negative = expansion)', '≤', 0.03, '%', 'nrc', PCT),
        ('Unresolved order-integrity incidents', '≤', 0, '#', None, INT)],
     'Scope report: pass → scale paid channels only where churn-adjusted payback < 6 months. Integrity incidents are operational, not modelled.'),
    ('Personal limits (set now)', None, [
        ('Peak cash outlay before founder pay (£)', '≤', 15000, '£', 'holeb', GBP),
        ('MRR at month 12 ($)', '≥', 2500, '$', 'mrr@12', USD),
        ('Month-18 profit before founder pay covers the £36k salary path ($/mo)', '≥', '=' + G["salary"] + '/12*' + G["fx"], '$/mo', 'pbf@18', USD)],
     'Scope report: stop if cash outlay > £15k, month-12 MRR < $2.5k, or 18 months pass without MRR covering a £36k salary path.'),
]
rr = 6
GATE_OVERALL = {}
for gname, monthf, tests, basis in GATES:
    W(gt, f'A{rr}', gname, 'sec'); W(gt, f'B{rr}', 'Measured at model month →', 'note')
    W(gt, f'N{rr}', basis, 'note', wrap=True)
    mrow = rr
    for j, sh in enumerate(SCN_SHEETS):
        col = CL(6 + 2 * j)
        if monthf:
            W(gt, f'{col}{rr}', monthf(sh), fmt=MON)
        elif gname.startswith('Gate D'):
            W(gt, f'{col}{rr}', 9, 'input', MON)
        elif gname.startswith('Gate E'):
            W(gt, f'{col}{rr}', 12, 'input', MON)
        else:
            W(gt, f'{col}{rr}', 'various', 'note')
    rr += 1
    first_t = rr
    for (tname, op, thr, unit, key, fmt) in tests:
        W(gt, f'B{rr}', tname); W(gt, f'C{rr}', op)
        W(gt, f'D{rr}', thr, 'input' if not str(thr).startswith('=') else 'link', fmt); W(gt, f'E{rr}', unit, 'note')
        for j, sh in enumerate(SCN_SHEETS):
            vc = CL(6 + 2 * j); rc = CL(7 + 2 * j)
            mref = f'{vc}${mrow}'
            if key is None:
                W(gt, f'{vc}{rr}', 'not modelled', 'note'); W(gt, f'{rc}{rr}', 'n/a', 'note')
                continue
            if key == 'holeb':
                f = f'=-{sh}!$B${M["m_holebg"]}'
            elif key == 'mrr@12':
                f = f'=INDEX({sh}!$C${R["mrr"]}:$Z${R["mrr"]},12)'
            elif key == 'pbf@18':
                f = f'=INDEX({sh}!$C${R["pbf"]}:$Z${R["pbf"]},18)'
            elif key == 'close+3':
                f = f'=IF({mref}+3>24,"after m24",INDEX({sh}!$C${R["close"]}:$Z${R["close"]},{mref}+3))'
            else:
                f = f'=IF({mref}>24,"after m24",INDEX({sh}!$C${R[key]}:$Z${R[key]},{mref}))'
            W(gt, f'{vc}{rr}', f, fmt=fmt)
            W(gt, f'{rc}{rr}', f'=IF(ISNUMBER({vc}{rr}),IF($C{rr}="≥",IF({vc}{rr}>=$D{rr},"PASS","FAIL"),IF({vc}{rr}<=$D{rr},"PASS","FAIL")),"n/a")')
        rr += 1
    W(gt, f'B{rr}', 'Gate result', 'bold')
    for j in range(4):
        rc = CL(7 + 2 * j)
        rngx = f'{rc}{first_t}:{rc}{rr-1}'
        if gname.startswith('Gate D'):
            f = f'=IF(COUNTIF({rngx},"PASS")>=1,"PASS","FAIL")'
        else:
            f = f'=IF(COUNTIF({rngx},"FAIL")=0,"PASS","FAIL")'
        W(gt, f'{rc}{rr}', f, bold=True)
    rr += 2
W(gt, f'A{rr}', 'Gate months for B and C follow each scenario\'s Thank-you launch month. Gate D/E months are inputs (blue) — change them if you read "month 9/12" as months from launch.', 'note'); rr += 1
W(gt, f'A{rr}', 'Pre-build gates → Validation sheet: V1 teardown (≥3 verification features absent), V3 recalibrated (≥1,500 UK/EU Ltd in-band stores on rival apps AND ≥5,000 core-country switcher targets; was ≥3,000 reachable), V4 ≥60% name billing/integrity pain and ≥8 prefer you to current app and Abakira, V5 ≥5 founding commitments → Gate A.', 'note')
green = PatternFill('solid', fgColor='FFC6EFCE'); red = PatternFill('solid', fgColor='FFFFC7CE')
gt.conditional_formatting.add(f'F6:M{rr}', CellIsRule(operator='equal', formula=['"PASS"'], fill=green, font=Font(name='Arial', color='FF006100', bold=True)))
gt.conditional_formatting.add(f'F6:M{rr}', CellIsRule(operator='equal', formula=['"FAIL"'], fill=red, font=Font(name='Arial', color='FF9C0006', bold=True)))
gt.freeze_panes = 'C6'

# =====================================================================================
# VALIDATION (30-day sprint → Gate A)
# =====================================================================================
vd = wb.create_sheet('Validation', index=wb.sheetnames.index('Gates') + 1)
for col, w in {'A': 8, 'B': 64, 'C': 14, 'D': 12, 'E': 5, 'F': 13, 'G': 13, 'H': 11, 'I': 58, 'J': 40, 'K': 14}.items():
    vd.column_dimensions[col].width = w
W(vd, 'A1', 'Validation — 30-day sprint results vs go thresholds → Gate A: BUILD / DON\'T BUILD', 'title')
W(vd, 'A2', "Enter sprint results in the yellow cells of column C (blue font). Thresholds (column F) are inputs taken from the scope report's V1–V5 and the market-size report's recalibrated V3/V4. Blank result = PENDING.", 'note')
W(vd, 'A3', "Gate A (scope report): build only if every test marked Required = Y passes. Defaults: V1, V3a, V3b, V4a–V4d and V5 required; V2, billing prototype, VAT view and insurance tracked but not required. Column K shows an illustrative entry format, not data.", 'note')
hdr = ['Test', 'Validation test (sprint week)', 'Your result', 'Unit', 'Op', 'Go threshold', 'Result', 'Required for BUILD? (Y/N)', 'Kill / pivot rule if it fails', 'Source', 'Example entry']
for i, h in enumerate(hdr):
    W(vd, f'{CL(i+1)}5', h, 'hdr')
vd.row_dimensions[5].height = 32
# (id, label, unit, op, thr, thr_fmt, res_fmt, required, kill, source, example, computed_formula)
VT = [
    ('V1', 'Verification features absent from ALL six rival apps on the dev-store teardown (per-charge ledger, auto fee reversal on refunds, published incident rate, eligibility report by payment method, one-click importers) — week 1',
     '# features', '≥', 3, INT, INT, 'Y', 'A funded rival already ships the trust bundle → pivot to a vertical (subscription / consumables) or geography (UK/EU).', 'Scope report V1; market-size report week 1', '4', None),
    ('V2', 'Post-purchase extension access request approved, or in review with a named path (Y/N) — week 1',
     'Y/N', '=', 'Y', None, None, 'N', 'Suspended or no path after 6 weeks → build Thank-you-only and halve ARPU (Inputs: post-purchase live month / Thank-you multipliers).', 'Scope report V2; market-size report week 1', 'Y', None),
    ('V2b', 'App Pricing prototype on a dev store: self-enforced cap AND refund reversal both work as designed (Y/N) — weeks 1–2',
     'Y/N', '=', 'Y', None, None, 'N', 'Cap or reversal cannot be made reliable → do not promise a cap / fee clawback on the listing; consider flat pricing (Inputs!B5).', 'Market-size report weeks 1–2', 'Y', None),
    ('V3a', 'UK/EU limited-company stores in band running rival post-purchase apps (StoreLeads export, checked against Companies House) — weeks 1–3',
     '# stores', '≥', 1500, INT, INT, 'Y', '<1,500 → outbound cannot carry the plan; App-Store-only side project.', "Market-size report (recalibrated V3; old '≥3,000 reachable' passed trivially)", '2,100', None),
    ('V3b', 'Core-country in-band switcher targets (stores on ReConvert, OCU, AfterSell, Essential, Selleasy) — weeks 1–3',
     '# stores', '≥', 5000, INT, INT, 'Y', 'As above.', 'Market-size report (recalibrated V3)', '7,400', None),
    ('V4a', 'Merchant interviews completed (merchants on declining apps, billing-complaint switchers first) — weeks 2–3',
     '# interviews', '≥', 15, INT, INT, 'Y', 'Fewer than 15 → sample too small to decide; extend the sprint.', 'Scope report V4 (15–20 interviews)', '18', None),
    ('V4b', '% of interviewees naming billing or integrity/eligibility as a top-3 pain',
     '%', '≥', 0.60, PCT, PCT, 'Y', "Interest only in 'more revenue' or 'AI offers' → the trust thesis is wrong.", 'Scope report V4; market-size report', '65%', None),
    ('V4c', "% who'd switch: prefer one of your three price pages (1.5% / $79 cap, 1.5% / $149 cap, flat $19.99) to their current app AND to Abakira",
     '%', 'info', None, None, PCT, 'N', 'Feeds V4d (count).', 'Market-size report week 2–3', '50%', None),
    ('V4d', "Implied switchers (= interviews × % who'd switch)",
     '# merchants', '≥', 8, INT, INT, 'Y', 'Fewer than 8 prefer you to both their app and Abakira → do not build on this positioning.', 'Market-size report: ≥8 prefer one of your pages to current app and Abakira', '(calculated)', 'calc'),
    ('V4e', 'Stated willingness to pay, median of interviewees who would switch ($/mo)',
     '$/mo', '≥', 20, USD2, USD2, 'Y', 'Below $20 → the model\'s ARPU is too high: lower Inputs ARPU / cap and re-run before deciding.', 'Market-size report: expect mature ARPU of about $20–22 (not $25)', '$22', None),
    ('V5', 'Written founding commitments (12-month price lock + concierge migration) from stores with ≥300 orders/month — weeks 3–4',
     '# commitments', '≥', 5, INT, INT, 'Y', 'Fewer than 3 → do not build (scope report). 3–4 → still below the go mark.', 'Scope report V5; market-size report', '6', None),
    ('Ops1', "Accountant's written VAT view obtained (who is the VAT customer; treatment of the 2% UK fee) (Y/N) — week 2",
     'Y/N', '=', 'Y', None, None, 'N', 'Get it before the first payout.', 'Market-size report week 2', 'Y', None),
    ('Ops2', 'PI + cyber insurance quote naming payment-path software and protected customer data (£/yr) — week 2',
     '£/yr', '≤', 1000, GBP, GBP, 'N', 'Above £1k/yr → raise Inputs ops/legal uplift.', 'Market-size report week 2 (budget £250–700/yr)', '£650', None),
]
VR = {}
rr = 6
for (tid, label, unit, op, thr, tfmt, rfmt, req, kill, src, ex, comp) in VT:
    VR[tid] = rr
    W(vd, f'A{rr}', tid, 'bold'); W(vd, f'B{rr}', label, wrap=True)
    if comp == 'calc':
        W(vd, f'C{rr}', f'=IF(OR(C{VR["V4a"]}="",C{VR["V4c"]}=""),"",ROUND(C{VR["V4a"]}*C{VR["V4c"]},0))', fmt=rfmt)
    else:
        W(vd, f'C{rr}', None, 'input', rfmt)
    W(vd, f'D{rr}', unit, 'note'); W(vd, f'E{rr}', op)
    if thr is not None:
        W(vd, f'F{rr}', thr, 'input', tfmt)
    if op == 'info':
        W(vd, f'G{rr}', f'=IF(C{rr}="","PENDING","info")')
    elif op == '=':
        W(vd, f'G{rr}', f'=IF(C{rr}="","PENDING",IF(UPPER(LEFT(C{rr},1))=UPPER($F{rr}),"PASS","FAIL"))')
    elif op == '≥':
        W(vd, f'G{rr}', f'=IF(C{rr}="","PENDING",IF(N(C{rr})>=$F{rr},"PASS","FAIL"))')
    else:
        W(vd, f'G{rr}', f'=IF(C{rr}="","PENDING",IF(N(C{rr})<=$F{rr},"PASS","FAIL"))')
    W(vd, f'H{rr}', req, 'input')
    W(vd, f'I{rr}', kill, 'note', wrap=True); W(vd, f'J{rr}', src, 'note', wrap=True); W(vd, f'K{rr}', ex, 'note')
    vd.row_dimensions[rr].height = 42
    rr += 1
V0, V1_ = 6, rr - 1
dv = DataValidation(type='list', formula1='"Y,N"', allow_blank=True)
vd.add_data_validation(dv)
dv.add(f'H{V0}:H{V1_}')
for tid in ('V2', 'V2b', 'Ops1'):
    dv.add(f'C{VR[tid]}')
rr += 1
W(vd, f'A{rr}', 'Gate A', 'sec'); W(vd, f'B{rr}', 'Overall decision (required tests)', 'sec')
for c in 'CDEFGHIJK':
    W(vd, f'{c}{rr}', None, 'sec')
rr += 1
reqr = f'$H${V0}:$H${V1_}'; resr = f'$G${V0}:$G${V1_}'
W(vd, f'B{rr}', 'Required tests: PASS'); W(vd, f'C{rr}', f'=COUNTIFS({reqr},"Y",{resr},"PASS")', fmt=INT); VR['npass'] = rr; rr += 1
W(vd, f'B{rr}', 'Required tests: FAIL'); W(vd, f'C{rr}', f'=COUNTIFS({reqr},"Y",{resr},"FAIL")', fmt=INT); VR['nfail'] = rr; rr += 1
W(vd, f'B{rr}', 'Required tests: PENDING (no result entered)'); W(vd, f'C{rr}', f'=COUNTIFS({reqr},"Y",{resr},"PENDING")', fmt=INT); VR['npend'] = rr; rr += 1
W(vd, f'B{rr}', 'BUILD / DON\'T BUILD', 'bold')
c = W(vd, f'C{rr}', f'=IF(AND(C{VR["nfail"]}=0,C{VR["npend"]}=0,C{VR["npass"]}>0),"BUILD","DON\'T BUILD")', bold=True)
VR['dec'] = rr
W(vd, f'D{rr}', f'=IF(C{VR["nfail"]}>0,C{VR["nfail"]}&" required test(s) failed — see kill / pivot rules",IF(C{VR["npend"]}>0,C{VR["npend"]}&" required test(s) still pending — sprint not finished","All required tests pass: build the MVP (8–10 weeks), founding merchants live before the public listing"))', 'calc')
rr += 1
W(vd, f'B{rr}', 'Caveat if V2 (post-purchase access) is not yet approved')
W(vd, f'C{rr}', f'=IF(G{VR["V2"]}="PASS","none",IF(G{VR["V2"]}="FAIL","Thank-you-only until access: halve ARPU","V2 pending"))')
rr += 2
W(vd, f'A{rr}', 'Model check', 'sec'); W(vd, f'B{rr}', 'Measured vs modelled (re-run the model with measured numbers — market-size report week 4)', 'sec')
for c in 'CDEFGHIJK':
    W(vd, f'{c}{rr}', None, 'sec')
rr += 1
W(vd, f'B{rr}', 'Modelled mature ARPU, Base (Scen_Base, $/mo)'); W(vd, f'C{rr}', f'=Scen_Base!$B${M["m_arpum"]}', fmt=USD2); mar = rr; rr += 1
W(vd, f'B{rr}', 'Stated WTP ÷ modelled ARPU (below 100% → lower ARPU inputs)'); W(vd, f'C{rr}', f'=IF(OR(C{VR["V4e"]}="",C{mar}=0),"",N(C{VR["V4e"]})/C{mar})', fmt=PCT); rr += 1
W(vd, f'B{rr}', 'Base install-to-paid assumed (Inputs) — compare with founding-commitment and switch rates'); W(vd, f'C{rr}', f'=Inputs!$C${IN["conv"]}', fmt=PCT); rr += 1
W(vd, f'B{rr}', "Base month-24 paying merchants / cumulative profit after founder pay and tax"); W(vd, f'C{rr}', f'=Scen_Base!$B${M["m_pay24"]}', fmt=INT); W(vd, f'D{rr}', f'=Scen_Base!$B${M["m_cumt"]}', fmt=USD); rr += 1
green = PatternFill('solid', fgColor='FFC6EFCE'); red = PatternFill('solid', fgColor='FFFFC7CE'); amber = PatternFill('solid', fgColor='FFFFEB9C')
for val, fill, fc in [('"PASS"', green, 'FF006100'), ('"BUILD"', green, 'FF006100'), ('"FAIL"', red, 'FF9C0006'), ('"DON\'T BUILD"', red, 'FF9C0006'), ('"PENDING"', amber, 'FF9C5700')]:
    vd.conditional_formatting.add(f'G{V0}:G{V1_}', CellIsRule(operator='equal', formula=[val], fill=fill, font=Font(name='Arial', color=fc, bold=True)))
    vd.conditional_formatting.add(f'C{VR["dec"]}', CellIsRule(operator='equal', formula=[val], fill=fill, font=Font(name='Arial', color=fc, bold=True)))
vd.freeze_panes = 'C6'

# =====================================================================================
# NOTES
# =====================================================================================
nt = wb.create_sheet('Notes', index=wb.sheetnames.index('Validation') + 1)
nt.column_dimensions['A'].width = 170
NOTES = [
    ('t', 'Notes — v3 changes (vs v2), v2 changes (vs v1), logic, sources and judgement calls'),
    ('', ''),
    ('h', 'HOW TO USE'),
    ('', f'1. Pick a scenario on Inputs!B4 (Pessimistic / Base (revised) / Stretch / Original plan). Pricing model on Inputs!B5 ({MOD_U} / {MOD_F} / {MOD_T}). Founder salary on Inputs!B6 (default Yes, £36k). Usage cap on Inputs!B7 (default $79). Flat price on Inputs!B8 (default $19.99).'),
    ('', '2. Edit only blue-font / yellow-fill cells (Inputs, Pricing, Channels, Gates thresholds, Sensitivity!B4, Validation results). Everything else is a formula.'),
    ('', '3. Summary shows all four scenarios side by side (Scen_* sheets) plus the selected one (Monthly Model). Sensitivity runs 20 one-at-a-time cases on hidden Sens_* sheets (incl. cap $149 / $79 / $49, flat pricing, UK-first). Gates compares projections with the scope-report thresholds.'),
    ('', '4. Validation: enter the 30-day sprint results in column C; each test shows PASS / FAIL / PENDING and C-column "BUILD / DON\'T BUILD" applies Gate A (all required tests pass).'),
    ('', '5. Excel recalculates automatically; a viewer that does not calculate may show stale values.'),
    ('', ''),
    ('h', 'CHANGES VS v2 (source: reports/Upsell app market size and open questions.md, "What the new facts should change in the inputs" and "Updated decision")'),
    ('', '1. UK Regulatory Operating Fee: new cost line = 2% × UK share of revenue (Inputs: fee 2%, UK share 10% default; Sensitivity runs a 25% UK-first case). Inside the year-2 gross margin.'),
    ('', '2. Usage cap relabelled "self-enforced (App Pricing has no native cap)" and moved to Inputs!B7 (Pricing!B7 now links to it). Default changed $149 → $79 per the report\'s decision. Each engine recomputes blended usage ARPU at its own cap, so Sensitivity has cap cases $149 / $79 / $49; Pricing shows ARPU by cap ($25.10 / $22.16 / $19.46, matching the report).'),
    ('', f'3. Flat pricing: third pricing-model value "{MOD_F}" at Inputs!B8 ($19.99, Abakira Pro). Flat ARPU ignores the store-mix factor and launch ramp; install-to-paid × a flat-pricing multiplier (Inputs, default 1.0). Abakira tiers (Free / $19.99 / $49.99 / $79.99) added as a comparison column on Pricing next to Essential; Essential above $2,500 marked UNVERIFIED. Price-point check now shows usage (selected cap and $149), Abakira and flat, plus the net-upsell levels where usage pricing equals Abakira Pro (~$1,483), Essential top tier (~$2,816), Abakira Scale (~$3,483) and the cap.'),
    ('', '4. Late refunds: new cost line = % of usage revenue not reversible because the refund arrives after the billing cycle closes (App Pricing PERIOD_CLOSED). Default 0.5% (report). Usage pricing only.'),
    ('', '5. UK corporation tax: annual (model years = months 1–12 and 13–24) on profit AFTER founder pay (salary is deductible; equals profit before pay when the salary toggle is off), losses carried forward. 19% up to £50k; between £50k and £250k: 25% × profit − 3/200 × (£250k − profit) (marginal relief); 25% from £250k; limits ÷ (1 + associated companies). New rows: profit after founder pay and tax, cumulative after tax (USD and £).'),
    ('', '6. "Optimistic" renamed "Stretch" everywhere (Scen_Stretch sheet, dropdowns, charts): at ~750 paying by month 24 it already sits inside the 3-year obtainable share of 650–2,000 stores.'),
    ('', '7. Support: hire threshold raised 75 → 120 paying merchants (revised scenarios). The $500 minimum retainer now applies only from 150 paying merchants; between 120 and 150 hired support is billed hourly with no minimum (report: "bill support hourly with no minimum below 150 merchants").'),
    ('', '8. Reachable-stores gate tightened: V3 is now ≥1,500 UK/EU limited-company in-band stores on rival apps AND ≥5,000 core-country in-band switcher targets (was ≥3,000 reachable stores, which passes trivially). Implemented on the new Validation sheet; Gates note updated.'),
    ('', '9. Default recommended pricing: usage 1.5% of net upsells above $150, cap $79, flat $19.99 available as a switch/test. Base mature ARPU ≈ $22 (report: expect ~$20–22, not $25).'),
    ('', '10. Switcher-outbound sub-line: "of which" line inside cold-email paid installs = MIN(cold-email installs, 1–3% × ~6,800 stores/yr leaving ReConvert and OCU ÷ 12). Neutral (does not add installs), as the report recommends; shows how much of outbound the switcher pool can supply.'),
    ('', '11. VAT: still not modelled ($0 for 24 months); Summary adds a check of trailing-12-month UK-merchant revenue against the £90k threshold. Insurance stays inside the £2,000/yr ops uplift (PI + cyber ≈ £250–700/yr). Pessimistic conversion kept at 5% and should be treated as at least as likely as before.'),
    ('', '12. New Validation sheet: 30-day sprint inputs (teardown, access request, billing prototype, StoreLeads counts, interviews, % top-3 pain, % who would switch, stated WTP, founding commitments, VAT view, insurance) with PASS / FAIL / PENDING and a Gate A BUILD / DON\'T BUILD cell.'),
    ('', '13. Original plan still reproduces v1 (v3 cost additions are switched off by a scenario flag; tax is shown for it below the pre-tax lines).'),
    ('', ''),
    ('h', 'CHANGES VS v1 (made in v2, still in place)'),
    ('', '1. Pricing switch: v1 tiers vs Option A usage pricing (first $150/mo of NET accepted upsells free, then 1.5% of the excess, capped). Pricing sheet band calculator → blended ARPU per paying merchant under each model, with Essential (and in v3 Abakira) at each band. Refund rate input (Inputs).'),
    ('', '2. Install engine: installs = organic ramp (Inputs) + paid installs (Channels spend ÷ CPI, launch-relative plan) + affiliate/agency referrals. Marketing spend drives installs.'),
    ('', '3. Scenarios: Pessimistic / Base (revised) / Stretch (v2 "Optimistic") with cautious defaults, plus "Original plan" (v1 Base re-run in this engine; reproduces v1 $63.6k before founder pay and the report\'s −$30.0k with the £36k salary).'),
    ('', '4. Conversion: one blended install-to-paid rate (5% / 12% / 20%; v1 22%), applied after a 1-month lag. Churn 8% / 6% / 4% plus a January bump (+5 / +3 / +2 pp).'),
    ('', '5. Founder salary ON by default at £36k; every engine shows profit before and after founder pay, founder hours and the implied £/hour.'),
    ('', '6. Founding offer: 12-month price lock at list price instead of 50% lifetime discount ($0 cost at defaults).'),
    ('', '7. Launch timing: Thank-you launch month and post-purchase live month per scenario; before post-purchase is live, ARPU and install-to-paid are × 50%.'),
    ('', '8. Support: hours per paying merchant + onboarding hours per install, BFCM multiplier; founder carries support below the hire threshold, then a contractor. BFCM retainer £1,000 each November once live.'),
    ('', '9. v2 cost additions (revised scenarios only): ops/legal/insurance uplift £2,000/yr, solicitor ToS/DPA £850 one-off, BFCM retainer, $0.10 infra per install.'),
    ('', '10. Exit value 2.0–3.5× trailing-12-month profit before founder pay (v1: 3–5×). Sheets: Sensitivity (tornado), Gates, Scen_* engines, hidden Sens_* engines, two Summary charts.'),
    ('', ''),
    ('h', 'RECONCILED CONTRADICTIONS (red team Q3 / scope report M5)'),
    ('', 'Cold-email tooling: $350/mo (StoreLeads Pro $250 + Instantly + inboxes), replacing v1 $150/mo.'),
    ('', 'Marketing budget: the ad-cost report plan is the single source. Year 1 = $8,200 committed (all tests fail) to $14,250 (all pass); Base releases 50% of gated spend (~$11.2k).'),
    ('', 'Month numbering: the Channels plan is launch-relative, so it moves with each scenario\'s launch month (v1 had a 3-month offset).'),
    ('', 'Install-to-paid: one rate per scenario for all sources; paid CACs rise when conversion falls.'),
    ('', 'Gross margin: LTV uses the modelled year-2 margin (fees, revenue share, UK fee, late refunds, commission, infra, hired support) rather than a typed 88%.'),
    ('', ''),
    ('h', 'MODEL LOGIC'),
    ('', 'Installs(m) = live × [organic ramp + scale/CPI-mult × (committed + gated share × gated + scale-up if prior-month paying ≥ 150, base churn ≤ 5% and scale-up CAC ≤ $155) installs + referral factor × referral installs] × sensitivity multiplier.'),
    ('', 'New paid(m) = installs(m − lag) × install-to-paid × (50% before post-purchase is live) × (flat-pricing multiplier if flat). Paying(m) = paying(m−1) × (1 − churn − Jan bump) + new paid(m).'),
    ('', 'ARPU(m) = mature ARPU × (launch % + (1 − launch %) × ramp) × (50% before post-purchase) × (1 + list-price change once effective). Mature ARPU: usage = band-mix blended ARPU at the engine\'s cap × mix factor; tiered = v1 tiers × mix factor; flat = flat price (launch % = 100%, no mix factor); or override.'),
    ('', 'Blended usage ARPU at cap C = Σ mix × MIN(C, 1.5% × MAX(0, net − $150)) ÷ Σ mix of paying bands (SUMPRODUCT form, so it works without array entry).'),
    ('', 'Costs: Shopify processing 2.9% + FX 0.5%; 15% revenue share only above $1M lifetime; UK Regulatory Operating Fee 2% × UK share; late-refund cost (usage only); commission % from the affiliate start month; infra, tooling, admin, support, marketing, one-off setup. Profit before founder pay = revenue − costs; after = minus salary (if on); after tax = minus corporation tax.'),
    ('', 'Corporation tax is accrued in model months 12 and 24 (in reality payable 9 months and a day after the year-end), so the after-tax cash line is conservative on timing.'),
    ('', 'Break-even month = first month cumulative cash turns ≥ 0 after a hole; if not reached, extrapolated from month-24 profit or "Not reached".'),
    ('', 'Effective hourly rate = 24-month profit before founder pay (£) ÷ founder hours (weekly hours × 52/12 × 24 + founder-handled support hours).'),
    ('', ''),
    ('h', 'SOURCED [S] vs ESTIMATED [E]'),
    ('', '[S] Shopify 2.9% processing, 0%/15% revenue share and $1M threshold; Hyperwallet 0.5%; Shopify 2% UK Regulatory Operating Fee (Shopify Help, partner sales taxes); App Pricing has no usage caps and only same-cycle refund reversal (shopify.dev); UK corporation tax 19% / 25% / £50k / £250k / 3/200 (gov.uk FY2026); £90k VAT threshold (secondary sources); Essential tiers to $2,500; Abakira $0 / $19.99 / $49.99 / $79.99 (listing); ad-cost report channel prices; setup fees (gov.uk, IPO).'),
    ('', '[E] Estimated: every scenario driver, band distribution, CPIs, year-2 channel plan, referral installs, support hours, refund rate, late-refund 0.5%, UK revenue share 10%, switcher capture 1–3%, flat-pricing conversion multiplier 1.0, Abakira revenue-band mapping, Essential above $2,500, ops uplift, founder hours, exit multiples.'),
    ('', ''),
    ('h', 'JUDGEMENT CALLS (v3)'),
    ('', 'Corporation tax is charged on profit AFTER founder pay (salary is a deductible company expense). The report wrote "19% on positive annual profit before founder pay" — that is the salary-off case (Inputs!B6 = No, or the Sensitivity "Founder salary OFF" row). Employer NIC and dividend tax are not modelled.'),
    ('', 'Tax years = model years (Dec–Nov); a first accounting period aligned to incorporation would differ slightly. Pre-trading costs are treated as year-1 losses carried forward.'),
    ('', 'Flat pricing keeps the scenario install-to-paid rate (multiplier 1.0) and the Thank-you-only 50% ARPU multiplier, but drops the mix factor and launch ramp; late-refund cost does not apply (flat bills are not usage-based).'),
    ('', 'Abakira\'s plans are feature tiers, not revenue tiers; the revenue bands used for the comparison column (Free ≤$150, Pro ≤$5k, Scale ≤$10k, Scale Plus above) are proxies.'),
    ('', 'UK fee and late refunds are gated by a v3 flag so the Original plan still reproduces v1; corporation tax applies to every scenario because it sits below the pre-tax lines.'),
    ('', 'Support fix: implemented both of the report\'s options together (threshold 120 AND hourly with no minimum below 150), since the report offers them as alternatives; set Inputs supminthr to 0 to test threshold-only.'),
    ('', 'Switcher-outbound is presentational (an "of which" line), as the report says it is neutral if it replaces part of the paid line; it does not change installs or profit.'),
    ('', 'Validation: stated WTP (≥ $20/mo) is marked Required because a switcher who will not pay ~$20 does not support the model\'s ARPU; V2 (access) and the billing prototype are tracked but not required, as in the scope report\'s Gate A (V1, V3, V4, V5). Flip column H to change.'),
    ('', ''),
    ('h', 'JUDGEMENT CALLS (v2, unchanged)'),
    ('', 'Base install-to-paid 12%: equals the Gate B threshold, so Base passes Gate B on conversion but fails Gate C (≥15%) — deliberately visible.'),
    ('', 'Base post-purchase live in month 6 (2 months after Thank-you launch); Pessimistic month 7; Stretch at launch.'),
    ('', 'Base organic installs 15 → 80/mo; usage 1.5% applies to net revenue ABOVE the $150 allowance; conversion stands in for P(net upsells > $150) × P(stays).'),
    ('', 'Founding merchants = the first 50 paying merchants; Gates D and E read as model months 9 and 12 (editable).'),
    ('', 'Not modelled: VAT, employer NIC / dividend tax, R&D relief (report: unlikely to qualify), FX sensitivity, tier contraction beyond the January bump, platform shock (use launch-delay and installs sensitivities as proxies).'),
    ('', ''),
    ('h', 'SOURCES'),
    ('', 'reports/Upsell app market size and open questions.md — v3 input changes (UK fee, App Pricing cap and refunds, Abakira, corporation tax, Stretch relabel, support threshold, recalibrated V3, pricing decision, 30-day sprint pass marks).'),
    ('', 'reports/Upsell app business scope and gaps.md — Option A pricing, V1–V5 / Gate A, financial-model critique, exit multiples, ops costs.'),
    ('', 'research_notes/Upsell app business scope and gaps/red_team_review.md — sensitivity cases, contradictions table (Q3), missing items (Q4).'),
    ('', 'reports/Shopify upsell app ad costs.md — channel CPIs/CACs, year-1 plan $8.2k–14.25k, year-2 rule.'),
    ('', 'reports/Upsell app 24 month model.xlsx (v1) and Upsell app 24 month model v2.xlsx — structure, inputs, v1 Base (Original plan).'),
]
for i, (kind, text) in enumerate(NOTES):
    c = nt[f'A{i+1}']
    c.value = text if text else None
    if kind == 't':
        c.font = Font(name='Arial', size=14, bold=True)
    elif kind == 'h':
        c.font = Font(name='Arial', size=11, bold=True)
    else:
        c.font = Font(name='Arial', size=11)
        c.alignment = Alignment(wrap_text=True, vertical='top')

# order: Inputs, Pricing, Channels, Monthly Model, Summary, Sensitivity, Gates, Notes, Scen_*, Sens_*
order = ['Inputs', 'Pricing', 'Channels', 'Monthly Model', 'Summary', 'Sensitivity', 'Gates', 'Validation', 'Notes'] + SCN_SHEETS + [f'Sens_{n:02d}' for n in range(len(CASES))]
wb._sheets = [wb[n] for n in order]
wb.active = wb.sheetnames.index('Summary')
for wsx in wb.worksheets:
    wsx.sheet_view.tabSelected = (wsx.title == 'Summary')
wb.calculation.fullCalcOnLoad = True
wb.save(OUT)
print('saved', OUT, 'HDR', HDR, 'MET0', MET0, 'rows', R['close'], R['mrr'], R['cum'])
import json
json.dump({'R': R, 'M': M, 'PR': PR, 'VR': VR, 'IN': IN, 'G': G}, open(OUT + '.rows.json', 'w'))
