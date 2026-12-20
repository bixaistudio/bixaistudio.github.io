# Money laundering: how to see what no rule tells you to look for | BixAI Studio

Source: https://bixaistudio.com/en/blog/money-laundering-with-ai/ (language: en). Markdown copy of the page for agents; the HTML page is authoritative.

1.  [Home](https://bixaistudio.com/en/)
2.  [Blog](https://bixaistudio.com/en/blog/)
3.  Money laundering: how to see what no rule tells you to look for

Topic: [Fraud & AML](https://bixaistudio.com/en/blog/topic/fraud-aml/)

# Money laundering: how to see what no rule tells you to look for

Published December 20, 2026 · 3 min read

A payments company asked us a question before investing in a tool: is the data we already have enough to spot money-laundering patterns?

The question had a catch: launderers don’t sit still. When a rule catches them, they change how they do it.

So we didn’t look for “laundering”. We looked for **what doesn’t behave like everything else**, and then explained to a person why.

## 1\. Look at behaviour, not single transactions

One transaction rarely says anything. A pattern does. We grouped activity by customer and by day, and built signals for the known forms of laundering:

-   **Structuring:** many transactions just under the amount that must be reported.
-   **Quick in and out:** money comes in, is barely used and leaves straight away.
-   **Third-party cash-out:** one person pays in and another takes the money out.

## 2\. Find what’s unusual and sort it

An anomaly-detection model flags the days that stand out. A second step groups those alerts by type, so the analyst knows whether they are looking at possible structuring or a third-party cash-out. A named alert gets investigated faster than a bare one.

## 3\. Explain every alert

An analyst can’t take “the model said so” to a regulator. So every alert shows which signals weighed most, such as how many transactions sat close to the threshold. The person decides; the model shows where to look.

## 4\. Watch the model after launch

This is the step most teams forget. An anti-money-laundering model doesn’t fail with an error on screen. It fails quietly: the data changes, the criminals change, and the alerts stop meaning what they used to. We set up data-drift monitoring and a record of every model version, to notice that change in time and retrain in an orderly way.

## What we built

A system that flags unusual behaviour, sorts it by type, explains it and keeps an eye on itself, aimed at spotting what’s suspicious earlier.

Alerts now arrive grouped by type with their explanation, so analysts start with the clearest ones. And every model version is recorded, so the team can see when the data starts to shift.

## Technical notes

For the technical detail, we wrote two articles: [data drift](https://medium.com/@etechoptimist/detecting-data-drift-in-anti-money-laudering-with-nannyml-55c888c6b206) and [when an AML model starts to fail](https://medium.com/@etechoptimist/mlops-in-action-when-an-aml-model-starts-to-fail-and-how-to-detect-it-065ded4939d4).

## Your turn

Ask your compliance team how many of last week’s alerts they could explain in one sentence. If the answer is “few”, we can help. Our AI assessment reviews your data, your alerts and where to start.

## Can your team explain its alerts?

We can review your data and your alerts, and show you where to start spotting fraud and money-laundering patterns with AI.

[Talk to us](https://bixaistudio.com/en/contact/)[See the AI Value Assessment](https://bixaistudio.com/en/ai-assessment/)

Author: [Eduardo Toledo](https://www.linkedin.com/in/etechoptimist/), Chief AI Officer (CAIO) · AI Strategy, Governance & Maturity, BixAI Studio
