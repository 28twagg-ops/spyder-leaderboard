# Funding map sized by disclosed money

> **Archived, rejected on December 6, 2026.** Tyler closed the funding visualization direction, including the map, bubbles and sizing demo. Preserve this file as audit history. The design criteria below document the old prototype.

Tyler corrected the sizing rule on December 6. Circle area represents attributable funding amounts only. The previous equal-circle map is a dated research prototype. Leave the approved Home and app routes intact. The replacement is [a standalone HTML prototype](funding-map-by-amount.html) on the review branch.

## Original sample exact amount audit

The denominator remains the six selected diaper-area skin care publications (2012–2025) in the [original funding-map pilot](FUNDING_MAP_PILOT.md). Rechecked the primary disclosures, original publication records and targeted grant and registry references. **Zero of the six have a verified study-specific monetary amount.** The four named funders below have an undisclosed amount in the reviewed sources. That result is a disclosure gap and provides no estimate of their spending. This purposive sample cannot estimate any industry share.

| Original paper | What is verified | Amount and basis |
| --- | --- | --- |
| O’Connor 2019 | Procter & Gamble named as research funder. Company product support and paid writing support are disclosed separately. | Undisclosed. Product arms, including Pampers Pure Protection, have no funding amounts attached. [Primary paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC6515712/) |
| Lavender 2012 | Johnson & Johnson named as funder. The paper describes author support and honoraria separately. | Undisclosed. Article funding and competing-interest sections give no attributable amount. [Primary paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC3418152/) · [Trial registration](https://www.isrctn.com/ISRCTN86207019) |
| Sukhneewat 2019 | Khon Kaen University Faculty of Medicine grant IN58332. | Grant amount not disclosed in the paper, and no attributable primary award amount was verified. [Publisher funding statement](https://link.springer.com/article/10.1186/s12895-019-0089-1) |
| Price 2021 | Irish Breeze named as funder. Writing participation payment disclosed separately. Products supplied to families were separately recorded without a valuation. | Undisclosed. The authors’ original indexed disclosure provides no exact study amount. [Original study disclosure](https://pubmed.ncbi.nlm.nih.gov/33221203/#conflict-of-interest) |
| Başkale and Çelik 2024 | Authors report no specific grant. | No specific grant, no attributable numeric total. [Publisher funding statement](https://www.sciencedirect.com/science/article/pii/S0882596324000095) |
| Stoltman 2025 | Original article record inspected. Full-text funding disclosure remains unresolved. | Funding and amount unverified. Author affiliations are insufficient. [Original article record](https://pubmed.ncbi.nlm.nih.gov/40938668/) |

The direct ISRCTN record required JavaScript/cookies in this check. The published Lavender article was the primary source for its disclosure. The Stoltman entry remains unknown pending the full funding statement.

### Separate real grant

Aksoy et al. (2026) explicitly disclose **₺53,414.38 TRY** from the **Karadeniz Technical University Scientific Research Coordination Unit**, Graduate Thesis Support Program award **TDK-2023-10881**. This amount belongs to a later, separate diaper-dermatitis trial (NCT06134505), outside the original six. It is nominal project support as reported in the paper. Actual payment, the cost of the entire study, a common currency comparison and a second comparable award were not verified. The single amount is shown as a record rather than a relative bubble. [Primary funding statement](https://www.sciencedirect.com/science/article/pii/S0882596326000242) · [Trial record](https://clinicaltrials.gov/study/NCT06134505)

## Data and presentation rules

- Exclude missing amounts and separate monetary research awards from in-kind support, writing fees, affiliations, brands and other categories. Use only disclosed work-linked values. Exclude overlapping awards and broader budgets unless an attributable amount is verified.
- Sum matching amounts in integer minor units by funder. Each stable award ID counts once. Conflicting duplicates are excluded. Group by sample, original currency and funding basis. Adopt a common documented conversion or comparison year only if separately justified before mixing amounts. Do not imply a project amount is a cash disbursement, a full budget, leverage or sponsor influence.
- When there are comparable amounts, diameter is proportional to the square root of the amount. Accordingly area is proportional to the amount. The visibly separate fictional USD example uses $25,000, $100,000 and $225,000, so areas are 1:4:9. Preserve numbers in the text list and avoid invisible minimum circle sizes that misrepresent area. Minimum touch size is a property of the button, not the circle.
- Maintain source links, a keyboard-operable disclosure, explicit unavailable amounts, and a text list. No application routes or clinical advice change. Do not deploy this prototype. Broader sampling, human comprehension, physical iPhone and VoiceOver checks remain open.
