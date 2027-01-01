# Prove and Undo

**A plain way to work with AI.**

Before you give a task to AI, ask two questions.

1. **Can I prove the result is right?**
2. **Can I undo it if it is wrong?**

If both answers are yes, try it. If one is no, a person keeps the task, or the AI only prepares a draft.

## The five steps

1. **[Pick](playbook/01-pick.md)** one weekly task that passes both questions.
2. **[Brief](playbook/02-brief.md)** it in four lines: only what the AI can't guess.
3. **[Limit](playbook/03-limit.md)** it. Decide what it may never send, spend, delete or promise.
4. **[Prove](playbook/04-prove.md)** the result against something the AI didn't write.
5. **[Learn](playbook/05-learn.md)** for half an hour a week, then keep it, narrow it or take it back.

Setting up one task takes about an hour. That's an estimate, and so is the half hour. You can [read the whole playbook](playbook/README.md) in one sitting. There's a page for [people who work alone](playbook/if-you-work-alone.md) and one for [developers](playbook/for-developers.md).

## Make your plan

![The planner: three tasks go in, and one to hand over and one to keep come out](docs/media/planner.gif)

**[Open the planner](https://rehan-decodes.github.io/prove-and-undo/)**. List a few weekly tasks and answer six yes or no questions about each. You leave with one task to hand over, one to keep and a brief to fill in. It uses no AI, asks for no email and saves nothing, so copy or print your plan before you close it.

## The tools

| Step | Tool | What it does |
|---|---|---|
| Pick | [The planner](https://rehan-decodes.github.io/prove-and-undo/) | Sorts your own tasks |
| Brief | [Brief](templates/brief.md) | Four lines to copy, and a filled example |
| Brief | [Automation Handover Pack](https://github.com/rehan-decodes/automation-handover-pack) | Turns a workflow file for n8n into a page your client can read |
| Limit | [Limits](templates/limits.md) and [approval rule](templates/approval-rule.md) | What it may do alone, and what counts as a yes |
| Limit | [Site Keys Sheet](https://github.com/rehan-decodes/site-keys-sheet) | One sheet of who holds each key to a website, with no passwords in it |
| Prove | [Planted Mistakes](https://github.com/rehan-decodes/planted-mistakes) | Hides mistakes in your own text and shows which ones you missed |
| Prove | [Plugin PHP Check](https://github.com/rehan-decodes/plugin-php-check) | Shows which WordPress plugins to update or replace before a PHP change |
| Learn | [Weekly log](templates/weekly-log.csv) | A sheet with room for the four numbers |
| Learn | [Search Drop Split](https://github.com/rehan-decodes/search-drop-split) | Shows where lost Google clicks went, from a Search Console export |

## If you have five minutes

Take the last thing AI wrote for you that somebody else has seen. Find one fact in it and look that fact up somewhere the AI didn't write: your price list, the order, the original email.

If you can't find such a place, that task isn't ready to hand over. Start with [step 4](playbook/04-prove.md).

## Where these ideas come from

The method isn't new. Three sources shaped it most:

- **Sagnik Bhattacharya** on [review levels and planted mistakes](https://sagnikbhattacharya.com/blog/human-review-for-ai-work), [quality checks](https://sagnikbhattacharya.com/blog/check-ai-quality-not-just-speed) and [error logs](https://sagnikbhattacharya.com/blog/ai-error-log-track-mistakes-stop-happening-again)
- **Digital Applied** on [which task to hand over first](https://www.digitalapplied.com/blog/what-to-delegate-first-ai-teammate-ops-triage-2026)
- **Accounting Today** on [the AI fire drill](https://www.accountingtoday.com/opinion/run-an-ai-fire-drill-plant-a-mistake-before-a-client-finds-one)

What I added is one open page in plain words, a version for people who work alone, a written take-back rule and free tools for the steps where people get stuck. [Every source is listed with its limits](sources.md).

## What it doesn't promise

It doesn't promise saved hours, more money or legal safety, and it won't catch everything. The research supports single steps. The routine as a whole hasn't been tested.

## Use it, change it, share it

The text and templates are under [CC BY 4.0](LICENSE), so you can reuse them, also at work, if you give credit. The planner's code is under [MIT](LICENSE-CODE). The two fonts, Inter and Bricolage Grotesque, are under the SIL Open Font License, and their licences are in `planner/fonts`.

Made by [Rehan Ur Rashid](https://rehanurrashid.com). The playbook also has [a page on my site](https://rehanurrashid.com/ai-playbook-for-small-business/).
