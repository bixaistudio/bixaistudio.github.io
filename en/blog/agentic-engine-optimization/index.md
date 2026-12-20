# Your next customer may not be human: why AEO matters now | BixAI Studio

Source: https://bixaistudio.com/en/blog/agentic-engine-optimization/ (language: en). Markdown copy of the page for agents; the HTML page is authoritative.

1.  [Home](https://bixaistudio.com/en/)
2.  [Blog](https://bixaistudio.com/en/blog/)
3.  Your next customer may not be human: why AEO matters now

Topic: [AI strategy](https://bixaistudio.com/en/blog/topic/ai-strategy/)

# Your next customer may not be human: why AEO matters now

Published December 12, 2026 · 8 min read

## A weekend, three hotels and one choice

Imagine Laura, on a Thursday night in Bogotá. She is tired, and she wants a quiet weekend away. Instead of opening a browser, she picks up her phone and says: “Find me a quiet hotel in Villa de Leyva for Saturday, with breakfast and parking, and book it.”

Her assistant gets to work. It finds three hotels that seem right.

The first one has a beautiful website: big photos, music, an elegant menu. But its rates, rules and breakfast details sit inside images and a PDF. The assistant cannot read them with confidence, so it cannot confirm breakfast.

The second hotel appears on two booking platforms with different details. One says parking is included; the other does not mention it. The assistant cannot tell which is true.

The third hotel has a plain page. It says, in words: “Breakfast included. Free parking. Quiet rooms facing the garden. Check-in from 3 p.m.” It describes itself with structured data, and it has a simple booking form. The assistant books it and tells Laura it is done.

Laura never visited any of the three websites. The first two hotels never knew they were considered, and never knew they lost a guest.

This is an imagined story. But every piece of it already exists, and it is the reason this article exists.

## The web has new visitors

**Short answer: more than half of web traffic is no longer made by people.** In 2025, automated traffic was 53% of all web traffic and people made the other 47%, according to the [2026 Bad Bot Report by Thales (Imperva)](https://bixaistudio.com/en/blog/agentic-engine-optimization/#source-imperva-2026). The report says 2024 was the first year bots beat humans.

Share of all web traffic made by automated clients (bots of every kind) and by people, by year.

2023

Automated 49.6%, human 50.4%. [Thales (Imperva), 2026 Bad Bot Report](https://bixaistudio.com/en/blog/agentic-engine-optimization/#source-imperva-2026)

2024

Automated 51%, human 49%. [Thales (Imperva), 2026 Bad Bot Report](https://bixaistudio.com/en/blog/agentic-engine-optimization/#source-imperva-2026)

2025

Automated 53%, human 47%. [Thales (Imperva), 2026 Bad Bot Report](https://bixaistudio.com/en/blog/agentic-engine-optimization/#source-imperva-2026)

What it measures

Automated traffic counts every bot, good and bad: search crawlers, scrapers, monitors and AI agents. It is not the same as AI agents.

It is worth being precise about what that number means. “Automated traffic” counts every bot: search engine crawlers, price scrapers, uptime monitors, attackers and AI assistants. Most of it is not an AI agent shopping for someone. The same report counts 40% of traffic as bad bots and 13% as good bots.

Cloudflare looks at a narrower slice. It found that AI bots other than Google’s crawler made about [4.2% of HTML requests in 2025](https://bixaistudio.com/en/blog/agentic-engine-optimization/#source-cloudflare-2025), and Google’s own crawler another 4.5%.

So the honest reading is this: machines already read the web more than people do, and AI agents are a small but fast-growing part of those machines. That growth is what matters for your business.

## From searching to asking

**Short answer: people are starting to ask an assistant for an answer, or for a task to be done, instead of searching and clicking through links.** Two numbers and one habit show the direction.

First, Cloudflare measured how often AI assistants visit a page because a person asked them something right then. It calls this “user action” crawling, and it [grew more than 15 times during 2025](https://bixaistudio.com/en/blog/agentic-engine-optimization/#source-cloudflare-2025). That is not a crawler building an index. That is an assistant reading your page on behalf of someone like Laura.

Second, Adobe looked at the 2025 holiday shopping season in the United States. Traffic to retail sites from generative AI tools, meaning shoppers who clicked a link from an AI assistant to a store, [rose 693.4% compared with the year before](https://bixaistudio.com/en/blog/agentic-engine-optimization/#source-adobe-holiday-2025). Growth from a small starting point always looks dramatic, so read this as a direction, not a size. But the direction is clear.

Third, think about your own habits. How often do you now ask a chatbot what you used to type into a search box? Your customers are doing the same.

The change is not that search disappears. It is that a new layer appears between your customer and your website. That layer reads, compares and decides what to show, or even what to buy.

## What is AEO, and how is it different from SEO?

**Short answer: Agentic Engine Optimization (AEO) is the practice of structuring your website, documentation and APIs so AI agents, not just human visitors or traditional search crawlers, can discover, parse and use your product or information.** SEO aims to rank a link on a results page. AEO aims to be the answer, or the provider the agent chooses.

|  | SEO | AEO |
| --- | --- | --- |
| Who reads your site | People, after a search engine sends them | Assistants and agents, often before any person does |
| The goal | Rank high and get the click | Be quoted correctly, recommended, or chosen to complete a task |
| What wins | Relevant pages, links, speed | Clear facts, structured data, permission and a way to act |
| How you lose | You appear on page two | The agent cannot confirm a fact, so it picks someone else |

The two are not rivals. Good SEO is a strong base for AEO: a fast site, clear pages and honest content help both. AEO adds one question to everything you publish: could a machine read this, trust it and use it without guessing?

## The same trip, two ways

**Short answer: when a person searches, your website has to persuade a human; when an agent searches, it has to inform a machine that will decide for that human.** Here is Laura’s booking, done the old way and the new way.

### A person, on their own

1.  Searches the web
2.  Opens many tabs
3.  Compares photos, reviews and rules
4.  Fills in a booking form
5.  Books and waits for the email

### An agent, for that person

1.  Hears one request: “a quiet hotel this weekend”
2.  Reads hotel sites and their data
3.  Compares the facts it can trust
4.  Books through a form or a tool
5.  Reports back with the confirmation

The same hotel booking, done by a person and by an agent acting for that person.

Look at the agent’s lane. Every step depends on reading. The agent does not admire your photos or feel your brand. It looks for facts it can verify, and for a way to finish the job. If either is missing, it moves on in seconds, and you never see it happen.

## What an agent needs from your business

**Short answer: five things — clear facts in text, structured data, a summary written for machines, permission to use your content, and a way to act.**

Your business's website

-   **Clear facts in text**Services, hours, location and policies written as text, not hidden in images.
-   **Structured data**JSON-LD that names your business, services, questions and articles in a format machines read.
-   **A summary for machines**llms.txt and Markdown copies of your pages: the short version an agent reads first.
-   **Permission**robots.txt and Content Signals say what AI may do with your content.
-   **A way to act**Forms, booking links or WebMCP tools an agent can use to finish the task.

What an agent reads on a business's site before it recommends it or acts on it.

**Clear facts in text.** Write your services, hours, location, policies and what is included as normal text on the page. Information locked inside images, PDFs or pop-ups is easy for people to miss and hard for machines to trust.

**Structured data.** JSON-LD is a small block of code that tells machines, in a standard vocabulary, who you are: your business, your services, your frequently asked questions, your articles. Search engines have used it for years, and it gives any machine reading your page the same clear facts.

**A summary for machines.** A file called `llms.txt` gives an assistant a short map of your site. Markdown copies of your pages give it clean text without menus and scripts. Both reduce the chance that an agent misreads you.

**Permission.** Your `robots.txt` file can now say not only which bots may visit, but what AI may do with your content: use it for search, for answers, or for training. Silence leaves the decision to others.

**A way to act.** An agent that has chosen you needs a clear next step: a simple form, a booking link, a WhatsApp number, or a tool built for agents. Proposed browser standards such as WebMCP would let a page offer tools that an agent can call directly.

## Five first steps

**Short answer: start with what you already have, and make it readable.** You do not need a new website.

1.  **Write down the facts customers ask about most.** Put them on your pages as plain text, and answer common questions in a short FAQ.
2.  **Add structured data** for your organization, your services and your FAQ. Check it with Google’s Rich Results Test.
3.  **Publish a summary for machines.** Start with an `llms.txt` file that lists your key pages in one or two lines each.
4.  **Decide what AI may do with your content,** and say it in your `robots.txt`.
5.  **Give agents a way to act.** Make sure your contact or booking path works without guesswork, and test it by asking an assistant to use it.

Then try it yourself. Ask two or three assistants about your business and your services. Note what they get right, what they get wrong and what they cannot find. That list is your roadmap.

## We did it on our own site

**Short answer: we applied every step above to bixaistudio.com before writing about it.** Our site has a `robots.txt` that states what AI may do with our content, an `llms.txt` summary, a Markdown copy of every page, structured data for our company, services and FAQs, agent skills that explain our offer and how to contact us, and browser tools that let an agent run our break-even calculation.

We did not do it to chase a score. We did it because the next person who asks an assistant “who can help me put AI to work in my company?” deserves an accurate answer, and we want the assistant to be able to give it.

The web is gaining a new kind of visitor. It does not scroll, it does not admire, and it does not forgive missing facts. It reads, it compares and it acts. The businesses it can understand will be the ones it recommends.

## Do agents understand your business?

We can check what AI assistants and agents read about you today and what to fix first.

[Talk to us](https://bixaistudio.com/en/contact/)[See the AI Value Assessment](https://bixaistudio.com/en/ai-assessment/)

Author: [Eduardo Toledo](https://www.linkedin.com/in/etechoptimist/), Chief AI Officer (CAIO) · AI Strategy, Governance & Maturity, BixAI Studio

## Sources

1.  Thales (Imperva), [2026 Bad Bot Report](https://www.imperva.com/bad-bot-report/) (2026). checked 2026-12-12
2.  Cloudflare, [Cloudflare Radar 2025 Year in Review](https://blog.cloudflare.com/radar-2025-year-in-review/) (2025). checked 2026-12-12
3.  Adobe, [Adobe: Holiday Shopping Season Drove a Record $257.8 Billion Online with Consumers Embracing Generative AI Tools](https://news.adobe.com/news/downloads/pdfs/2026/01/010726-2025-holiday-shopping-season.pdf) (2026). checked 2026-12-12
