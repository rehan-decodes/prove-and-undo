# Sources

Every page below was opened on 2026-12-30 and compared with what the playbook says. Where a source is weak, old or selling something, that's written next to it.

The people and firms in these stories didn't use this playbook. They show why a step matters. None of it proves that the playbook as a whole works.

## Step 1. Pick

| Source | What it says | Its limits |
|---|---|---|
| [Dell'Acqua and others](https://mitsloan.mit.edu/sites/default/files/2023-10/SSRN-id4573321.pdf), 2023 | 758 consultants took part. On a task just outside the AI's ability, those using AI were 19 percentage points less likely to be right | A 2023 model. Newer ones fail in other places |
| [Otis and others](https://www.hks.harvard.edu/centers/cid/publications/uneven-impact-generative-ai-entrepreneurial-performance), December 2023 | Small business owners in Kenya got an AI adviser. Strong performers gained just over 15%, and weak ones did about 8% worse | A working paper. On average there was no clear effect, and the split comes from looking at the two groups separately |
| [Small Business Development Corporation, Western Australia](https://www.smallbusiness.wa.gov.au/blog/risks-ai-advice-small-business-owners), 2026-08-04 | A tenant used AI advice to claim new lease terms. The landlord found another tenant | Told by an adviser, without names |

## Step 2. Brief

| Source | What it says | Its limits |
|---|---|---|
| [A study of coding sessions](https://arxiv.org/abs/2612.36092), December 2026 | When developers refused a step and told the agent to do something else, 88% of those messages held a need they hadn't stated before. That's 64% of 437 typed messages, so about 280 | A working paper about one coding tool |
| [MIT Technology Review](https://www.technologyreview.com/2026/04/06/1135118/ai-online-seller-alibaba-accio/), 2026-04-06 | A one-person outdoor brand gave an AI sourcing tool its design, cost and margin. Contacting suppliers and settling details stays with the person | One seller's story |

## Step 3. Limit

| Source | What it says | Its limits |
|---|---|---|
| [Anthropic](https://www.anthropic.com/research/claude-code-auto-mode), 2026-03-25 | People accept 93% of the permission prompts in its coding tool | The maker's own figure, used to present a new feature |
| [The Drive](https://www.thedrive.com/news/bmw-dealer-forced-to-pay-5000-extra-for-used-x3-over-ai-chatbot-error), 2026-06-20 | A Canadian car dealer's chatbot offered about CAD 7,000 more for a used car than the dealer wanted to pay | The dealer honoured the offer after a news channel called |
| [Tom's Hardware](https://www.tomshardware.com/tech-industry/artificial-intelligence/claude-powered-ai-coding-agent-deletes-entire-company-database-in-9-seconds-backups-zapped-after-cursor-tool-powered-by-anthropics-claude-goes-rogue), 2026-04-27 | A coding agent deleted a company's live database and the backups stored with it. The founder says it took 9 seconds | The founder's account, and he put more of the blame on the hosting company. **The host got the data back within days**, apparently all of it, and added a 48-hour delay to such deletions ([follow-up](https://www.tomshardware.com/tech-industry/artificial-intelligence/victim-of-ai-agent-that-deleted-companys-entire-database-gets-their-data-back-cloud-provider-recovers-critical-files-and-broadens-its-48-hour-delayed-delete-policy), 2026-04-30) |
| [CBS News](https://www.cbsnews.com/news/aircanada-chatbot-discount-customer/), 2024-02-19 | A Canadian tribunal held an airline responsible for wrong advice from its chatbot | One small claim in one country. Not legal advice |

## Step 4. Prove

| Source | What it says | Its limits |
|---|---|---|
| [Goddard and others](https://pmc.ncbi.nlm.nih.gov/articles/PMC3240751/), 2012 | Wrong advice from decision software raised the risk of a wrong decision by 26% | Four health studies pooled, long before today's AI. The range is 11% to 44% |
| [NPR](https://www.npr.org/2025/05/20/nx-s1-5405022/fake-summer-reading-list-ai), 2025-05-20 | Newspapers printed a summer reading list of 15 books. Five were real | A news story about one list. It doesn't say how often this happens |
| [A study of repeated AI review](https://arxiv.org/abs/2603.16244), March 2026 | One fresh AI review beat several rounds. More rounds found a few more errors and raised 62% more false alarms | 30 documents with planted errors. Even the best setup missed a lot |
| [Harvard Business School AI Institute](https://aiinstitute.hbs.edu/staying-in-the-drivers-seat-designing-better-human-oversight-for-ai/), 2026-10-15 | 17 pharmacy students checked AI summaries for 12 weeks. With no planted errors they caught about 24% of the real ones. With one planted in every three summaries they caught fewer, about 20%. With three in each they caught about 31% | A small study, read here through the school's summary because [the paper](https://doi.org/10.2139/ssrn.7108438) couldn't be opened |

That last study is why the monthly drill uses a separate practice text and never your live work. It measures your eye, and nothing here says it trains it. The size of about ten and the monthly rhythm are choices.

**The sample numbers** are arithmetic. If you check *n* results and all are fine, the highest error rate that still fits, at 95% confidence, is 1 - 0.05^(1/n). For 10 that's about 26%, and for 60 about 5%.

## Step 5. Learn

| Source | What it says | Its limits |
|---|---|---|
| [METR](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/), 2025-07-10 | Experienced developers took 19% longer with AI and still believed it had made them 20% faster | METR says the result no longer describes current tools. The wrong guess is the lesson |
| [Lilach Bullock](https://www.lilachbullock.com/ai-employee-real-cost-small-business/) | A consultant's bot handled 214 enquiries and 38 needed fixing. She narrowed it to sorting, and her time spent on fixes fell from about 5 hours a month to about 1 | Her own account of her own business |

## For developers

| Source | What it says | Its limits |
|---|---|---|
| [Veracode](https://www.veracode.com/blog/2026-genai-code-security-report-ai-risk), 2026-07-28 | About 44% of AI code tasks brought in a known type of weakness | It sells code scanning |
| [Center for AI Safety](https://safe.ai/blog/significant-increase-in-digital-labor-automation), 2026-07-01 | An automatic judge scored the two newest models 2.3 and 2.9 times higher than people did | One index. The judge still ranked the models in the right order |

## Whose ideas these are

- **Sagnik Bhattacharya**, September 2026: [review levels and planted mistakes](https://sagnikbhattacharya.com/blog/human-review-for-ai-work), [a weekly quality check](https://sagnikbhattacharya.com/blog/check-ai-quality-not-just-speed) and [an error log](https://sagnikbhattacharya.com/blog/ai-error-log-track-mistakes-stop-happening-again), all for small businesses.
- **Digital Applied**, 2026-08-11: [choosing first tasks](https://www.digitalapplied.com/blog/what-to-delegate-first-ai-teammate-ops-triage-2026) that come back, have clear edges, can be reversed and can be verified.
- **Accounting Today**, 2026-12-03: [the "AI fire drill"](https://www.accountingtoday.com/opinion/run-an-ai-fire-drill-plant-a-mistake-before-a-client-finds-one), a planted mistake that tests the reviewer.

Found a mistake, or a better study? [Open an issue](https://github.com/rehan-decodes/prove-and-undo/issues/new?template=source.yml) with the link.
