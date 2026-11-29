# Merchant validation kit: post-purchase upsell app

This kit runs the merchant part of the 30-day sprint (V4 interviews and V5 pre-sale). It tests one question before any code is written: **will merchants switch their single post-purchase slot to an app that proves it is reliable, and will they commit in writing?**

It draws on three earlier documents:

- "Upsell app market size and open questions" (the market report). Where the two reports conflict, this one wins.
- "Upsell app business scope and gaps" (the scope report).
- The research note "merchant_demand_and_pain.md" (the pain note).

All numbers below come from those documents and are labelled with their source. Placeholders are in [square brackets]. Copy aimed at merchants is in British English. Where US wording differs, a "US:" line follows it.

**What is being tested (the concept, not yet built):**

- a per-charge billing ledger that ties every fee to one accepted upsell and matches Shopify's usage records;
- automatic fee reversal when an upsold item is refunded;
- an eligibility report showing which orders could never see the offer, and why (by payment method);
- one-click importers from ReConvert, Zipify OCU and AfterSell;
- a price of 1.5% of net upsell revenue, first $150 a month free, capped at $79 a month, tested against a flat $19.99 a month.

**Pass marks you must hit (set in advance, from the reports):**

| Gate | Pass | Fail | Source |
|---|---|---|---|
| Interviews held | 15–20 qualified merchants | Fewer than 15 by day 24: extend once by 7 days, then decide on what you have | Market report, sprint table |
| Pain | ≥60% name billing, order integrity or eligibility as a top-3 pain | Interest only in "more revenue" or "AI offers" means the trust thesis is wrong | Scope report V4; market report |
| Preference | ≥8 prefer one of your price pages to their current app *and* to a flat $19.99 rival (Abakira) | Fewer than 8 | Market report, sprint table |
| Commitment | **≥5 written founding commitments** from stores with ≥300 orders a month | Fewer than 5: do not build | Market report ("≥5 commitments, or do not build"). The scope report's softer "<3" kill line is superseded. |

Gate A (build or not) also needs the dev-store teardown (V1) and the StoreLeads count (V3) to pass. Both are outside this kit.

---

## 1. Screener

Use the screener before you book a call, either as a 5-question form or as the first two minutes of a reply thread. Only qualified merchants count towards the 15–20.

| # | Question | Qualifies if | Notes |
|---|---|---|---|
| S1 | Is your store on Shopify? | Yes | Shopify Plus is fine. Mark it on the sheet, because Plus stores have extra checkout options. |
| S2 | Roughly what is your monthly revenue? (Under £8k / £8–40k / £40–400k / over £400k. US: under $10k / $10–50k / $50–500k / over $500k) | ≥$10k a month (about £8k) | Bands avoid asking for exact figures. |
| S3 | Roughly how many orders a month? (Under 100 / 100–299 / 300–999 / 1,000+) | Any band for the interview. **≥300 for a commitment to count** | The commitment gate needs ≥300 orders a month (scope and market reports). |
| S4 | Do you use, or have you used in the last 18 months, a post-purchase or thank-you-page upsell app? Which one? | Yes, any app | ReConvert, Zipify OCU, AfterSell, Selleasy, Essential, BOGOS and Kaching are priorities. ReConvert and OCU are losing installs (market report). |
| S5 | Do you decide, or jointly decide, which apps the store pays for? | Yes | If no, ask who does, and interview them instead. |
| S6 | Is the business a limited company, LLP, sole trader or partnership? Which country? | Any, for interviews | Needed for cold-email compliance (section 4), not for qualifying. Check Companies House for UK stores before the first cold email. |

Disqualify agencies and freelancers who answer for a client store; you can interview them separately as context, but they do not count. Disqualify anyone who has worked for a rival upsell app. Disqualify stores that mostly sell through wallets on mobile, such as dropshipping stores. The scope report names wallet-heavy mobile dropshipping stores as a segment to avoid.

Priority order (scope report, "Segments"):

1. Switchers in pain: stores on order-volume billing (AfterSell, ReConvert, Selleasy, BOGOS) or paying high Zipify fees.
2. UK and EU limited companies.
3. Consumable and replenishment stores: supplements, beauty, coffee and pet.

---

## 2. Outreach messages

Rules for every message:

- Identify yourself and your company.
- Make opting out easy.
- Don't pitch.
- Don't use the Shopify logo.
- Don't promise a reward for a review.
- Offer the thank-you whatever the merchant says on the call, and never make it conditional on a commitment.

**Thank-you options (pick one per merchant):**

- A £50 gift card (US: a $75 gift card; benchmark for 30-min B2B interviews is $75–125, see "Upsell app validation and technical architecture.md"). Tell them to check whether their employer allows gifts.
- Or a free written audit of their post-purchase setup. This covers which payment methods and order types skip their offer today, and how their current app bills them.

The audit costs nothing in cash. The sprint budget is now about £1,100–1,600 in cash ("Upsell app validation and technical architecture.md"), and gift cards are the largest part of it. Prefer the audit wherever it fits.

### 2a. Cold email: first touch

**Subject:** Quick question about your post-purchase upsells
**Alternative subject:** Research call: how [Store name] handles upsells after checkout

> Hi [First name],
>
> I'm [Your name], a developer in [City], UK. I'm researching how stores handle upsells after checkout, before I decide whether to build anything.
>
> I noticed [Store name] uses [post-purchase upsells / Rival app]. Would you give me 30 minutes on a call to talk about how it works for you, what's gone wrong and how you judge whether it's worth it? I'm not selling anything on the call.
>
> To thank you for your time, I'll send a £50 gift card or a short written audit of your post-purchase setup, whichever you prefer.
> US: …I'll send a $75 gift card or a short written audit…
>
> Here's my calendar if you're open to it: [Booking link]
>
> Thanks,
> [Your name]
> [Company name] Ltd · Company no. [Number] · [Registered office address]
> How I handle your data: [Privacy notice link]
> Not interested? Reply "no thanks" and I won't contact you again.

### 2b. Follow-up 1 (send 4 working days later)

**Subject:** Re: Quick question about your post-purchase upsells

> Hi [First name], just bumping this in case it got buried. I'm talking to 15–20 store owners about upsells after checkout: what works, what's gone wrong with billing or orders, and how you decide whether to switch apps. 30 minutes, no pitch, and a £50 gift card or a free setup audit as thanks.
> US: …a $75 gift card…
>
> [Booking link]
>
> [Your name] · [Company name] Ltd · Reply "no thanks" to opt out.

### 2c. Follow-up 2, the last one (send 7 working days after follow-up 1)

**Subject:** Last note from me

> Hi [First name], I'll leave it after this one. If upsells after checkout aren't a priority right now, no problem at all. If you'd rather answer three questions by email than take a call, that helps too:
>
> 1. Which upsell app do you use now, and what made you choose it?
> 2. When did it last do something you didn't expect, like a charge or an order problem?
> 3. How do you tell whether it's earning its fee?
>
> Thanks either way.
> [Your name] · [Company name] Ltd · [Privacy notice link] · Reply "no thanks" to opt out.

After follow-up 2, stop. Mark the contact "closed – no reply" and don't re-add them to later campaigns.

### 2d. LinkedIn or direct message (under 300 characters)

> Hi [First name], I'm a UK developer researching upsells after checkout on Shopify stores before I build anything. Could I have 30 minutes on how yours works and what's gone wrong? No pitch. £50 gift card or a free setup audit as thanks. [Booking link]
> US: …$75 gift card…

If they accept the connection but don't reply, send one follow-up after a week, then stop.

### 2e. Community post (r/shopify, Facebook groups, Shopify Community)

Before you post, read each community's rules on self-promotion and research requests. Where rules are unclear or the group is private, **message a moderator first** and ask whether a research request is allowed. Do not:

- name or link an app, waitlist or landing page;
- reply to other threads with your offer;
- post the same text in many groups on the same day.

**Title:** Research request: what's gone wrong with your post-purchase / thank-you page upsell app?

> I'm a solo developer in the UK, and I'm researching upsells shown after checkout (on the post-purchase page or the thank-you page) before deciding whether to build anything. Nothing to sell, no link to an app.
>
> I'd love to hear in the comments, or on a 30-minute call:
>
> - Which app you use, or used, and why you picked it
> - Anything unexpected it did: a charge, a plan change, an order or 3PL problem
> - How you decide whether it's worth what you pay
>
> If you do a call, I'll send a £50 gift card or a free written audit of your post-purchase setup as thanks. The booking link is in my profile. (Shopify Community bans unsolicited DMs and asking for contact details in replies; post research requests on its "Ask and Offer" board.) Mods, happy to remove this if it's not allowed.
> US: …a $75 gift card…

Reply to every comment with a follow-up question, not a pitch. Thank-yous for calls go through DMs only, never in public comments.

### 2f. Merchants who left a negative review of a rival app

The scope report and pain note list low-star reviewers by store name and country (for example, UK stores that reviewed AfterSell, ReConvert, Zipify OCU and Essential). These are the warmest leads, and the most sensitive.

- **Never reply to their review on the App Store**, and never mention your project in a public reply. App Store review replies belong to the app developer, and using someone else's review page to recruit is inappropriate.
- Contact them **only through the store's own public contact channel**: the contact page, the published business email or the contact form. Don't hunt down personal emails, and don't message staff on personal social accounts.
- Apply the same compliance checks as cold email (section 4): limited company, country rules, opt-out.
- Say honestly how you found them, because the GDPR transparency duty requires it. Don't quote their review back in full or tell them they were wrong to post it. Don't criticise the rival app.

**Subject:** Your experience with [Rival app]

> Hi [First name / the team at Store name],
>
> I'm [Your name], a UK developer researching post-purchase upsell apps before I decide whether to build one. I found [Store name] through your public review of [Rival app], where you mentioned [billing / an order problem / support, in a few neutral words].
>
> I'd really value 30 minutes to understand what happened and what you'd need from an app to trust it. It's research only, with no pitch. As thanks, I'll send a £50 gift card or a free written audit of your current post-purchase setup.
> US: …a $75 gift card…
>
> [Booking link]
>
> [Your name] · [Company name] Ltd · Company no. [Number] · [Registered office address]
> [Privacy notice link] · Reply "no thanks" and I won't contact you again.

Send one follow-up at most to this group, then stop.

---

## 3. Interview script (30 minutes)

**Mom Test rules:** ask about their past, not your idea. Get specifics ("the last time…"), not opinions ("would you…"). Compliments and "I'd definitely use that" count for nothing. Commitments of time, money or reputation count. Don't mention the concept until minute 18.

**Stimuli to prepare before the first call** (as static images or a one-page PDF; nothing has to work):

- Price card A: 1.5% of net upsell revenue, first $150 a month free, **capped at $79 a month**.
- Price card B: flat **$19.99 a month**.
- Optional card A2 with a $149 cap, if you want to repeat the market report's three-page test.
- A mock billing ledger: each fee row tied to an order number and an accepted upsell, with a refund reversal row.
- A mock eligibility report with the categories eligible / saw / accepted / declined / never eligible, plus a reason such as Apple Pay, PayPal, BNPL or local pickup. This mirrors what a merchant asked for in the August 2026 Community thread quoted in the pain note.

### 0–3 min: Opening and consent

> "Thanks for making the time. I'm researching upsells after checkout before I decide whether to build anything, so there are no right answers, and nothing you say will hurt my feelings. Is it OK if I [record / take notes]? I'll use them only for this research and delete them within [90] days. I won't share anything that identifies your store without asking."

Confirm the screener answers in one line ("You're on [App], around [band] orders a month, and you decide on apps — still right?").

### 3–18 min: Past behaviour (most of the call)

Ask these in roughly this order. Follow the energy, and you don't need all of them. Use "tell me about the last time…" and "what happened next?" as follow-ups.

**Current setup**
1. Walk me through what a customer sees right after they pay on your store today.
2. How did you end up with [App]? What were you using before?
3. Who set it up, and who looks after it now? How much time does it take in a typical month?

**Billing**
4. Roughly what do you pay for it a month? How is that worked out?
5. Tell me about the last time an app — any app — billed you something you didn't expect. What happened? What did you do about it?
6. How do you check what an app charges you? When did you last do that?

**Orders, 3PL and refunds**
7. Has an upsell ever caused a problem with an order? For example, the wrong quantity, a $0 line, a payment not taken or a split parcel. What happened, and what did it cost you?
8. Do you use a 3PL or warehouse? Has anything gone wrong between an upsell and fulfilment?
9. How often are upsold items refunded or returned, compared with the main order? When an upsold item is refunded, does the app's fee change?

**Judging whether it works**
10. How do you know whether upsells are worth it? What number do you look at?
11. Do you know what share of your orders actually see the offer? (If they don't: "Have you ever wondered about that?" Then listen; don't explain wallets yet.)
12. If you had to cut one app tomorrow, would it be this one? Why or why not?

**Switching history**
13. Have you switched upsell apps before, or seriously looked? What triggered it? What stopped you, or what made it painful?
14. Have you looked at any newer apps recently? Which ones, and what put you off or drew you in? (Note whether they mention Abakira, Intelligems or Essential unprompted.)
15. What are your top three headaches with your upsell setup right now? **Write these down in their own words, in order.**

### 18–23 min: Concept reaction

> "Thanks, that's really useful. Can I show you something rough I'm considering? It doesn't exist yet. I'd like your honest reaction, especially anything that's unclear or that you wouldn't trust."

Show the ledger and eligibility mock-ups. Describe the concept in two sentences:

> "It's a post-purchase and thank-you-page upsell app that shows its working. Every fee links to a specific accepted upsell, fees come off automatically when an upsold item is refunded, and it shows you which orders could never see the offer and why. It would import your offers from [their app]."

Then ask:

16. What, if anything, here would you actually use? What would you ignore?
17. What would you need to see before you trusted it with your checkout?
18. What would make switching from [App] not worth the hassle?

Stay quiet after each question. Don't defend the idea.

### 23–28 min: Price test

**Van Westendorp (monthly price, for an app doing this at your store's volume).** Ask all four, in this order:

19. At what monthly price would this be so **cheap** that you'd doubt it works properly?
20. At what price would it be a **bargain**, a great buy for the money?
21. At what price would it start to feel **expensive**, but you'd still consider it?
22. At what price would it be **too expensive** to consider at all?

With 15–20 interviews this is a range-finder, not a valid price curve. Record the four numbers and compare medians; don't plot curves and quote "optimal price points" from them.

**Model choice.** Show cards A and B side by side:

> "Two ways this could be charged. A: 1.5% of the upsell revenue it actually collects for you, net of refunds. The first $150 a month is free, and it never costs more than $79 a month. B: a flat $19.99 a month, whatever happens. Which would you pick for your store, and why?"

Have the worked numbers to hand from the market report, in case they ask:

| Net upsell revenue in a month | Card A (1.5% above $150, $79 cap) | Card B (flat) |
|---|---|---|
| $300 | $2.25 | $19.99 |
| $800 | $9.75 | $19.99 |
| $2,000 | $27.75 | $19.99 |
| $8,000 | $79 (cap; $117.75 uncapped) | $19.99 |

Card A is cheaper below about $1,480 a month of net upsell revenue, and card B is cheaper above it (market report). Prices are in US dollars, and Shopify converts them for merchants billed in pounds, with a small fee (market report). Say so if they ask.

23. Compared with what you pay [App] now, is that better, worse or about the same? Would it be enough on its own to make you switch?
24. If another app offered B at $19.99 flat with no commission (some already do), would you still pick A? Why? *Record whether they prefer your page to their current app and to the flat rival. This feeds the "≥8 prefer" gate.*

### 28–30 min: The ask (founding merchant)

> "I'm only going to build this if enough stores commit to trying it. I'm asking a small group to be founding merchants. You'd install it at launch, and I'd do the migration from [App] for you. Your price stays locked for 12 months at the launch list price, whichever model you choose, and you'd give me a 30-minute feedback call after a month. It's not tied to reviews in any way. It's a non-binding letter of intent, one page. Would you be willing to sign one?"

- **Yes:** send the letter of intent (section 6) within 24 hours, then chase it once.
- **"Maybe" or "send me info":** ask what would need to be true for them to say yes, and write that down. Send the LOI anyway.
- **No:** ask "What would stop you?" Thank them, and confirm how they'd like the gift card or audit.

Close: "Is there anyone else running a store who'd be worth talking to?" (Referrals are a commitment of reputation; note them.)

### What not to do

- Don't say "Would you use…?" or "Wouldn't it be great if…?"
- Don't explain wallet or PayPal ineligibility before question 11.
- Don't criticise named rival apps. Merchants can; you can't.
- Don't offer discounts or perks for reviews, ratings or testimonials. Since July 2026, any review incentive can get a large share of an app's reviews removed (scope report).
- Don't say spaces are "limited" unless you have actually set a limit and will keep to it.

---

## 3a. Note-taking template (one per interview)

Copy this block into a file per interview, named `[ID]_[date].md`. Fill it in within an hour of the call.

```
Interview ID:            Date:            Length:
Store (internal only):   Country:         Company type (Ltd/LLP/sole trader/other):
Revenue band:            Orders/month band:   Plus? Y/N
Current app (and price): Previous apps:
Recording consent: Y/N   Delete-by date:
Thank-you chosen: gift card / audit   Sent (date):

TOP 3 HEADACHES (their words, in order):
1.
2.
3.

PAST EVENTS (specific, dated where possible):
- Unexpected billing (what, when, amount, what they did):
- Order / 3PL / $0-line / duplicate problem (what, when, cost):
- Refunds on upsold items (rate or anecdote; fee reversed?):
- Switching (from → to, trigger, pain):
- How they judge ROI (metric they actually look at):
- Knows % of orders that see the offer? Y/N
- Mentioned unprompted: Abakira / Intelligems / Essential / other:

CONCEPT REACTION:
- Would use:
- Would ignore:
- Trust requirements:
- Switching blockers:

PRICE:
- VW too cheap / bargain / expensive / too expensive: $__ / $__ / $__ / $__
- Pick: A (1.5%, $79 cap) / B (flat $19.99) / neither   Why:
- Prefers our page to current app? Y/N   To flat $19.99 rival? Y/N

ASK:
- Outcome: LOI signed / LOI sent, pending / maybe (condition: ___) / no (reason: ___)
- Referrals given:

STRONGEST QUOTE (verbatim):
SURPRISE (anything that contradicts the thesis):
SCORE (from rubric):  Pain __/3  Recency __/2  Spend __/2  Switch __/2  Pref __/2  Commit __/4
```

## 3b. Scoring rubric

Score each interview the same day. Scores help you compare interviews. **The go/kill decision uses the gate counts, not the total score.**

| Dimension | 0 | 1 | 2 | 3–4 |
|---|---|---|---|---|
| **Pain** (top-3 list) | None of billing, integrity or eligibility in the top 3 | One of them, mentioned only when prompted | One of them unprompted in the top 3 | 3: two or more unprompted, or ranked #1 |
| **Recency** (of a real event) | No specific event | Event over 12 months ago | Specific event in the last 12 months | n/a |
| **Spend** (on their current app) | Free plan or nothing | Pays something | Pays and can state the amount; has checked a bill in the last 6 months | n/a |
| **Switching** | Never switched or looked | Has looked, didn't switch | Has switched before, or is actively looking now | n/a |
| **Preference** | Prefers current app | Prefers our page to the current app only | Prefers our page to the current app **and** to flat $19.99 | n/a |
| **Commitment** | No | "Maybe" or "send info" | Agreed on the call, LOI sent | 3: LOI signed (orders <300/month). 4: LOI signed **and** ≥300 orders/month |

**How answers map to the gates:**

| Gate | Counts towards it | Pass mark |
|---|---|---|
| Pain | Interviews scoring Pain ≥2 (unprompted, top 3) | ≥60% of qualified interviews (for example, 9 of 15 or 12 of 20) |
| Preference | Interviews scoring Preference = 2 | ≥8 |
| Commitment | Interviews scoring Commitment = 4 (signed, ≥300 orders) | ≥5 |
| Kill signal | Interviews where the top 3 is only "more revenue", "better offers" or "AI" | If most interviews look like this, the trust thesis is wrong (scope report V4), whatever the other counts |

Treat "Pain = 1" (prompted only) as a **no** for the 60% count. Prompted pain is the main way polite interviews produce false positives.

**Decision on day 28:**

- **All three pass:** report Gate A as passed on the merchant side (V4 and V5). Combine with V1 and V3.
- **Pain and preference pass, but fewer than 5 commitments:** do not build (market report). Record the blockers merchants gave you; they may point to a different offer.
- **Pain fails:** stop. The trust wedge is not what merchants care about.

---

## 4. Compliance notes

This is general guidance taken from the reports and widely published regulator guidance. It is not legal advice. Check the current ICO guidance before the first send.

### UK PECR (electronic marketing)

- Treat recruitment emails as marketing. Pure market research is not marketing under ICO guidance. Your emails offer a gift card and lead to a founding-merchant ask, though, so treat them as marketing and follow the rules below.
- **Corporate subscribers** (limited companies, LLPs and similar bodies) can be emailed without prior consent, provided you identify yourself and give a simple opt-out (ICO, cited in both reports).
- **Sole traders and ordinary partnerships need consent or a soft opt-in.** You will rarely have either, so don't cold email them. Reach them through communities (2e) or inbound replies instead.
- Check every UK store on Companies House before the first email. Record the company number on the tracking sheet. If you can't find a company, treat the business as a sole trader.
- Honour an opt-out at once, keep a suppression list, and never email a suppressed address again, even from a new list.
- The scope report notes that the Data (Use and Access) Act 2025 reportedly raised PECR fines. This is unverified, but it is a reason to keep a clean record.
- UK business emails from a limited company must show the company name, registration number and registered office (Companies Act trading disclosures). The templates include these.

### UK GDPR (personal data)

- A named person's work email (firstname@store.com) is personal data, even at a limited company.
- **Lawful basis: legitimate interests.** Write a one-page legitimate interests assessment before sending, with three parts:
  - Purpose: market research and recruiting pilot customers for a B2B tool.
  - Necessity: contacting the decision-maker is the only way to test demand.
  - Balance: business context, low volume, no more than three messages, easy opt-out, no sensitive data.
- **Data minimisation:** collect store name, contact name, business email, country, company type, company number, app used and revenue/order bands. Nothing more. Don't scrape personal social profiles or personal phone numbers.
- **Privacy notice:** link it in every message. It should cover who you are, the data you hold, where you got it (for example StoreLeads, the store's website or a public App Store review), why, how long you keep it, and their rights, including the absolute right to object to direct marketing. Where you got the data from someone other than the merchant, you must give this information at first contact.
- **Recordings and notes:** get verbal consent at the start of each call. Store files on an encrypted drive. Delete recordings and identifying notes within [90] days of the sprint ending, unless the merchant signs an LOI. Keep anonymised scores.
- **Deletion requests:** delete within one month and keep only the email on the suppression list, so that you don't contact them again.
- Register with the ICO if required. The scope report puts the fee at about £52 a year (unverified).

### US (CAN-SPAM basics)

- CAN-SPAM covers business-to-business commercial email. Prior consent isn't required, but you must:
  - use accurate "From" details and subject lines that aren't misleading;
  - include your physical postal address;
  - include a clear opt-out, keep it working for at least 30 days after sending, and honour requests within 10 business days;
  - not sell or pass on opted-out addresses.
- The templates meet these rules once you add a postal address to the signature for US recipients.
- Canada is a core market in the market report, but CASL is stricter than CAN-SPAM. Don't cold email Canadian stores without checking CASL's implied-consent rules first.

### EU (be cautious)

- Rules for B2B email vary by country because each implements the ePrivacy Directive separately.
- **Germany is the strictest.** Under UWG §7, advertising by email generally needs prior express consent, even when the recipient is a business. The "presumed consent" standard you may have read about applies to B2B *phone calls*, not email.
  - Recommendation: don't cold email German stores. Recruit them only through communities (2e) or inbound replies.
  - Treat Austria with similar caution.
- Some other countries (for example France, Ireland and the Netherlands) are generally more permissive towards relevant B2B email to corporate addresses with an opt-out. Check each country's current rules before including it. Start with UK limited companies, where the position is clear (both reports).
- GDPR applies throughout the EU just as UK GDPR does: use the same legitimate interests assessment, privacy notice and deletion process.

### Shopify Partner Program and App Store rules

- **Trademarks (Partner Program Agreement Part A §5.3, per the scope report):**
  - don't use "Shopify" in your company name, domain, app name, logo or ad keywords;
  - don't use the Shopify bag logo in outreach;
  - descriptive phrases like "for stores on Shopify" are fine;
  - if you ever buy ads, add "Shopify" as a phrase-match negative keyword.
- **Endorsement:** don't imply Shopify endorses, partners with or has approved the app. Don't write "Shopify-approved" or "official". You may say you're a Shopify Partner only if you are one.
- **Reviews:** the founding perk (price lock and migration) must not be tied to reviews, ratings or testimonials. Since July 2026, review incentives can get a large share of an app's reviews removed (scope report). Ask for reviews only later, neutrally and after real use.
- **Community rules:** follow each forum's self-promotion rules (2e). Shopify Community and most subreddits remove promotional posts.

### Honest marketing (no fake scarcity)

- Don't invent deadlines, "only 3 spots left" or waitlist counts.
- If you cap founding merchants at a number (for example 20), state it once and keep to it.
- Don't describe features as built. Everything in this kit is a concept, and the LOI says so.
- Use rival apps' names only factually, as in "imports from [Rival app]". Never quote low-star reviews in your outreach. UK rules on misleading business-to-business marketing (the Business Protection from Misleading Marketing Regulations 2008) still apply.

---

## 5. Tracking sheet and 30-day schedule

### Tracking sheet layout

Use one spreadsheet with three tabs.

**Tab 1: Prospects** (one row per store)

| Column | Example / allowed values |
|---|---|
| ID | P-001 |
| Store name | |
| Store URL | |
| Country | UK / IE / DE / US / … |
| Company type | Ltd / LLP / sole trader / partnership / unknown |
| Company number (UK) | From Companies House |
| Cold email allowed? | Yes / No (consent needed) / No (DE, AT) / Check |
| Source | StoreLeads / public review / community / referral |
| Current app | ReConvert / OCU / AfterSell / Selleasy / Essential / BOGOS / Kaching / other |
| Revenue band (estimated) | <$10k / $10–50k / $50–500k / >$500k |
| Orders band (estimated) | <100 / 100–299 / 300–999 / 1,000+ |
| Contact name | |
| Contact channel | Business email / contact form / LinkedIn / DM |
| Contact address | Business address only |
| Message variant | 2a / 2d / 2e / 2f |
| First touch date | |
| Follow-up 1 date | |
| Follow-up 2 date | |
| Status | Not contacted / Sent / Replied / Booked / Interviewed / Declined / No reply-closed / Opted out |
| Opted out? (date) | Copy to the suppression tab at once |
| Notes | |

**Tab 2: Interviews** (one row per completed call)

| Column | Values |
|---|---|
| Interview ID | I-01 |
| Prospect ID | P-001 |
| Date | |
| Qualified? | Y/N (S1–S5) |
| Orders ≥300? | Y/N |
| Current app and monthly price | |
| Top headache #1 / #2 / #3 | Their words |
| Billing, integrity or eligibility unprompted in top 3? | Y/N |
| Pain / Recency / Spend / Switch / Pref / Commit scores | Rubric |
| VW too cheap / bargain / expensive / too expensive | $ |
| Price pick | A / B / neither |
| Prefers ours to current? | Y/N |
| Prefers ours to flat $19.99? | Y/N |
| Upsold-item refund rate (if known) | |
| Mentioned Abakira / Intelligems unprompted? | Y/N |
| LOI status | Signed / Sent / Maybe / No |
| LOI signed date | |
| Thank-you type and sent date | |
| Recording delete-by date | |
| Key quote | |

**Tab 3: Gate dashboard and suppression list**

| Metric | Formula | Target |
|---|---|---|
| Qualified interviews | count of Qualified = Y | 15–20 |
| Pain share | Pain ≥2 ÷ qualified | ≥60% |
| Preference count | Pref = 2 | ≥8 |
| Commitments that count | LOI signed and orders ≥300 | ≥5 |
| "Revenue/AI only" interviews | count | Watch: majority = kill |
| Reply rate by variant | Replied ÷ Sent | Track only; the reports give no benchmark for booking interviews |
| Suppression list | email, date opted out, source | Check before every send |

The scope report cites one cold-email case of 31 paying merchants from 500 emails (Moderninbound). That was a sales campaign, not interview booking, so don't plan reply volumes on it.

### 30-day schedule

The schedule fits the market report's sprint: interviews in weeks 2–3, pre-sale in weeks 3–4 and the Gate A decision in week 4.

| Days | Tasks |
|---|---|
| 1–2 | Write the privacy notice, the legitimate interests assessment and the suppression list. Set up the booking link, the tracking sheet and email signature disclosures. Make the four stimuli (price cards, ledger mock-up, eligibility mock-up). |
| 2–5 | Build the prospect list from the StoreLeads export (sprint V3). Prioritise UK limited companies on ReConvert, OCU, AfterSell, Selleasy and BOGOS. Check each UK store on Companies House. Add named low-star reviewers from the pain note (2f), using contact pages only. Target 500–1,000 prospects (at a 2–4% booked-call rate that yields 15–20 interviews). Use Store Leads Pro ($250/mo) for CSV export; export again in 4–8 weeks and compare the two lists to find stores that left an app. Message moderators of 3–5 communities. |
| 3 | Pilot the script with 1–2 friendly merchants or contacts (these don't count). Cut questions that don't produce stories. |
| 4–6 | Send the first wave of first-touch emails, about 30–40 a day and spread out. Post in the communities moderators have cleared. Send LinkedIn messages. |
| 7–10 | Send follow-up 1 to the first wave and first touches to the second wave. Run the first interviews. Score each one the same day and send the thank-you within 48 hours. |
| 11–14 | Interviews continue (aim for 8–10 done by day 14). Send follow-up 2 to the first wave. **Mid-point check:** if pain share is under 40% after 8 interviews, review whether you're recruiting the right segment before you continue. Don't change the gates. |
| 15–21 | Interviews continue towards 15–20. Send LOIs within 24 hours of each "yes" and chase unsigned ones once after 3 working days. Deliver the promised audits. |
| 22–24 | Final interviews. If you have fewer than 15 qualified interviews, extend recruitment once to day 31 and say so in the decision note. |
| 25–27 | Chase outstanding LOIs a final time (one message). Close all prospects. Fill in the gate dashboard. |
| 28 | **Decision note** (one page): gate counts, the five strongest quotes, the three biggest surprises, the price picks and VW medians, and Go / Do not build. Feed the measured numbers into the v2 model re-run (market report, week 4). |
| 29–30 | Data hygiene. Delete recordings past their dates and anonymise notes for non-signers. Thank every interviewee, including the no's, and tell them the outcome if they asked to hear it. |

---

## 6. Founding merchant letter of intent (template)

> **Founding Merchant Letter of Intent — [App name]**
>
> **Between:** [Company name] Ltd, company no. [Number], registered office [Address] ("we")
> **And:** [Merchant legal name], [company no. if any], trading as [Store name] at [Store URL] ("you")
> **Date:** [Date]
>
> **1. What this is.** This letter records your intention to try [App name], a post-purchase and thank-you-page upsell app, when it launches. **It is not binding**: neither of us is obliged to do anything, and you can withdraw at any time by email. [App name] is not built yet, and the description below is what we intend to build, not a guarantee.
>
> **2. What [App name] is intended to do.**
> - A billing ledger linking every fee to a specific accepted upsell.
> - Automatic fee reversal when an upsold item is refunded within the same billing cycle. Usage recorded before you uninstall may still be billed.
> - An eligibility report showing which orders could not see the offer, and why.
> - Import of your existing offers from [Current app].
>
> **3. What you get as a founding merchant.**
> - **A 12-month price lock** at the launch list price, under whichever plan you choose at install. Launch pricing is expected to be [1.5% of net upsell revenue above $150 a month, capped at $79 a month / a flat $19.99 a month], billed in US dollars through Shopify's app billing. If the final list price is lower, you pay the lower price.
> - Hands-on migration and setup by [Your name], including moving your offers from [Current app].
> - A direct line to the founder for issues during your first 90 days.
> - The right to leave at any time. Uninstalling stops billing.
>
> **4. What we ask of you.**
> - Install [App name] within [30] days of launch, if it meets the description above.
> - Join one 30-minute feedback call about a month after installing.
>
> **5. What we do not ask.** None of the above depends on you leaving a review, rating or testimonial on the App Store or anywhere else. If we ever ask for a review, it will be a separate, neutral request after you have used the app, and declining will not affect your price lock or support.
>
> **6. Timing.** We expect to decide whether to build by [Date] and to launch around [Month Year]. If we decide not to build, we will tell you by email and this letter lapses. If we haven't launched by [Date + 9 months], it lapses automatically.
>
> **7. Your information.** We will use your details only to contact you about [App name]'s launch and your founding-merchant terms, as set out in [Privacy notice link]. Reply to ask us to delete them at any time.
>
> Signed for [Merchant legal name]: ______________________  Name: __________  Role: __________  Date: ______
> Approximate orders a month: ______  Current post-purchase app: ______
>
> Signed for [Company name] Ltd: ______________________  [Your name], Director  Date: ______

An email reply saying "I agree to the attached letter of intent" from the decision-maker's business address also counts as a written commitment. Save it as a PDF.

---

## Notes and limits

- **Founding terms.** The 12-month price lock at list price replaces the earlier 50% lifetime discount. At the earlier plan's mix, that discount forgave about $975 a month of MRR (scope report). Don't reintroduce a discount during interviews.
- **Pricing.** The $79 cap must be enforced by your own code, because Shopify App Pricing does not support usage caps (market report). Fee reversal works natively only within the same billing cycle. Promise "automatic reversal" in the LOI only once the week 1–2 dev-store billing test passes; until then, keep the "intended" wording.
- **Sample size.** 15–20 interviews can kill an idea, but they can't confirm one. A pass sends you into a gated build with Gates B–E (scope report), not into confident scaling.
