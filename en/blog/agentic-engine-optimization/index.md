# Your next customer may not be human: why AEO matters now | BixAI Studio

Source: https://bixaistudio.com/en/blog/agentic-engine-optimization/ (language: en). Markdown copy of the page for agents; the HTML page is authoritative.

1.  [Home](https://bixaistudio.com/en/)
2.  [Blog](https://bixaistudio.com/en/blog/)
3.  Your next customer may not be human: why AEO matters now

Topic: [AI strategy](https://bixaistudio.com/en/blog/topic/ai-strategy/)

# Your next customer may not be human: why AEO matters now

Published December 12, 2026 · Updated December 23, 2026 · 9 min read

## A weekend, three hotels and one choice

Imagine Laura, on a Thursday night in Bogotá. She is tired, and she wants a quiet weekend away. Instead of opening a browser, she picks up her phone and says: “Find me a quiet hotel in Villa de Leyva for Saturday, with breakfast and parking, and book it.”

Her assistant gets to work. It finds three hotels that seem right.

The first one has a beautiful website: big photos, music, an elegant menu. But its rates, rules and breakfast details sit inside images and a PDF. The assistant cannot read them with confidence, so it cannot confirm breakfast.

The second hotel appears on two booking platforms with different details. One says parking is included; the other does not mention it. The assistant cannot tell which is true.

The third hotel has a plain page. It says, in words: “Breakfast included. Free parking. Quiet rooms facing the garden. Check-in from 3 p.m.” It describes itself with structured data, and it has a simple booking form. The assistant books it and tells Laura it is done.

Laura never visited any of the three websites. The first two hotels never knew they were considered, and never knew they lost a guest.

This is an imagined story, but every piece of it already exists. This article is about how to be the third hotel.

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

It is worth being precise about what that number means. “Automated traffic” counts every bot: search engine crawlers, price scrapers, uptime monitors, attackers and AI assistants. Most of it is not an AI agent shopping for someone.

Cloudflare looks at a narrower slice. It found that AI bots other than Google’s crawler made about [4.2% of HTML requests in 2025](https://bixaistudio.com/en/blog/agentic-engine-optimization/#source-cloudflare-2025), and Google’s own crawler another 4.5%.

So the honest reading is this: machines already read the web more than people do, and AI agents are a small but fast-growing part of those machines. That growth is what matters for your business.

## From searching to asking

**Short answer: people are starting to ask an assistant for an answer, or for a task to be done, instead of searching and clicking through links.** Two numbers and one habit show the direction.

First, Cloudflare measured how often AI assistants visit a page because a person asked them something right then. It calls this “user action” crawling, and it [grew more than 15 times during 2025](https://bixaistudio.com/en/blog/agentic-engine-optimization/#source-cloudflare-2025). That is not a crawler building an index. That is an assistant reading your page on behalf of someone like Laura.

Second, Adobe looked at the 2025 holiday shopping season in the United States. Traffic to retail sites from generative AI tools, meaning shoppers who clicked a link from an AI assistant to a store, [rose 693.4% compared with the year before](https://bixaistudio.com/en/blog/agentic-engine-optimization/#source-adobe-holiday-2025). Growth from a small starting point always looks dramatic, so read this as a direction, not a size. But the direction is clear.

Third, think about your own habits. How often do you now ask a chatbot what you used to type into a search box? Some of your customers probably do the same.

The change is not that search disappears. It is that a new layer appears between your customer and your website. That layer reads, compares and decides what to show, or even what to buy.

## What is AEO, and how is it different from SEO?

**Short answer: Agentic Engine Optimization (AEO) is the practice of structuring your website, documentation and APIs so AI agents, not just human visitors or traditional search crawlers, can discover, parse and use your product or information.** SEO aims to rank a link on a results page. AEO aims to be the answer, or the provider the agent chooses.

|  | SEO | AEO |
| --- | --- | --- |
| Who reads your site | People, after a search engine sends them | Assistants and agents, often before any person does |
| The goal | Rank high and get the click | Be quoted correctly, recommended, or chosen to complete a task |
| What wins | Relevant pages, links, speed | Clear facts, structured data, permission and a way to act |
| How you lose | You appear on page two | The agent cannot confirm a fact, so it picks someone else |

The two are not rivals. Good SEO is a strong base for AEO: a fast site, clear pages and honest content help both. AEO adds one question to everything you publish: could a machine read this, trust it and use it without guessing? The third hotel passed that test. The other two did not.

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

Look at the agent’s lane. Every step depends on reading. The first hotel’s music and photos mean nothing to the agent. It looks for facts it can verify, and for a way to finish the job. If either is missing, it moves on, and you never see it happen.

And it may not come back. Some agents already keep memory between sessions: [Hermes Agent, for example, remembers what it learned and builds skills from experience](https://bixaistudio.com/en/blog/agentic-engine-optimization/#source-hermes-docs). Ora explains that agents can also [keep a log of the sites where they failed and check it before the next task](https://bixaistudio.com/en/blog/agentic-engine-optimization/#source-ora-course). If Laura asks again next month for a hotel in Villa de Leyva, the first hotel may not even make the list.

1.  The agent tries your site
2.  The task fails
3.  It writes the failure to its memory
4.  Its next task routes around you

How one failed attempt can cost you the next visits, not just this one.

## What it’s worth to be readable by agents

**Short answer: when an agent can’t read your site, it doesn’t stop; it builds the answer from whatever it finds elsewhere, and recommends you less.** Laura’s story is imagined; these numbers are not. Ora measured what it calls the [agent experience (AX)](https://bixaistudio.com/en/blog/agentic-engine-optimization/#source-ora-2026) of 1,056 businesses with four AI agents. Just as UX is how people experience your product and DX how developers do, [AX is how an agent does: whether it can find you, read you, use you and pay you](https://bixaistudio.com/en/blog/agentic-engine-optimization/#source-ora-course). AEO is the work that improves your AX.

1.9×

more likely to be clearly recommended (up to 2.6× depending on the agent)

78%

of answers are built from your own pages when you’re ready, against 58% when you’re not

64%

higher cost per answer built from your site, for whoever runs the agent, when you’re not ready

3.7×

more likely the answer has none of the facts asked when it’s built from elsewhere on the web

≈99%

of journeys that hit a dead end on your site still end in an answer, built without you

2.1×

more often blocked when you’re not ready, with 23% more turns per journey

Source

[Ora research (2026)](https://bixaistudio.com/en/blog/agentic-engine-optimization/#source-ora-2026)

What changes for a business when an agent can read its site.

Ora sells agent-readiness assessments and uses its own score to decide which sites count as “ready”, so read these figures as a direction, not an exact measure. One note: its paper’s title uses “AEO” in another sense.

## What an agent needs from your business

**Short answer: five things — clear facts in text, structured data, a summary written for machines, permission to use your content, and a way to act.**

Your business's website

-   **Clear facts in text**What you offer, when, where and on what terms, in words.
-   **Structured data**The same facts, labelled so a machine knows what each one is.
-   **A summary for machines**A short map, so an agent knows where to look.
-   **Permission**What AI may and may not do with your content.
-   **A way to act**A path to book, write or pay that an agent can finish.

What an agent reads on a business's site before it recommends it or acts on it.

With that list in hand, go back to the three hotels.

**The first hotel had the information, but not as text.** Breakfast was there, inside an image and a PDF. All it has to do is write on the page what the PDF already says.

**The second hotel had details that did not match.** One platform said parking was included and the other said nothing. No technical file fixes that. Someone has to check every place where the hotel appears and correct it.

**The third hotel did nothing extraordinary.** It wrote its facts in words, described them for machines and offered a simple form. That is three of the five, and for this booking it was enough. With the summary and the permission, the agent would also have had a map of the site and clear rules of use.

## Five first steps

**Short answer: start with what you already have, and make it readable.** You do not need a new website.

1.  **Write down the facts customers ask about most.** Put them on your pages as text, not inside images or PDFs: services, hours, location, policies and what is included. Then check that your site, and the platforms and directories where you appear, all say the same.
2.  **Add structured data.** JSON-LD is a small block of code that tells machines, in a standard vocabulary, who you are and what you offer. Check it with Google’s Rich Results Test.
3.  **Publish a summary for machines.** An `llms.txt` file is a short map of your site: your key pages, in one or two lines each. If you can, add Markdown copies of your pages, clean text without menus or scripts.
4.  **Decide what AI may do with your content.** Your `robots.txt` file can say whether it may be used for search, for answers or for training. Silence leaves the decision to others.
5.  **Give agents a way to act.** A simple form, a booking link or a WhatsApp number. If you sell online, that step includes paying. Ask an assistant to walk the whole path and see where it stops. Proposed browser standards such as WebMCP would also let a page offer tools that an agent can call directly.

Then ask two or three assistants about your business and your services. Note what they get right, what they get wrong and what they cannot find. That list is your roadmap.

## We did it on our own site, and it was not enough

On paper, we are the third hotel. Before writing this article, we prepared our own site for agents: facts in text, structured data, an `llms.txt` summary, a Markdown copy of every page and a `robots.txt` that states what AI may do with our content. It even has experimental tools that a compatible agent can use to run our break-even calculation.

Then we ran the test we just recommended to you. We asked ChatGPT, Gemini and Copilot about BixAI Studio. **None of them found us.**

But when we gave ChatGPT our web address, it got almost everything right. That afternoon taught us that **being readable is half the work; the other half is being found.** Since then we have moved to our own domain and we now say which city we are in; we have yet to repeat the test. The full story, with our scorecard, is in [how to measure AEO](https://bixaistudio.com/en/blog/how-to-measure-aeo/).

Now go back to that Thursday night. Laura has her booking and starts to pack. In Villa de Leyva, the most beautiful of the three hotels still has a room free for Saturday and does not know why. It was missing one sentence on its page: “Breakfast included.”

Which sentence is missing from yours?

## Do agents understand your business?

We can check what AI assistants and agents read about you today and what to fix first.

[Talk to us](https://bixaistudio.com/en/contact/)[See the AI Value Assessment](https://bixaistudio.com/en/ai-assessment/)

Author: [Eduardo Toledo](https://www.linkedin.com/in/etechoptimist/), Chief AI Officer (CAIO) · AI Strategy, Governance & Maturity, BixAI Studio

## Sources

1.  Thales (Imperva), [2026 Bad Bot Report](https://www.imperva.com/bad-bot-report/) (2026). checked 2026-12-12
2.  Cloudflare, [Cloudflare Radar 2025 Year in Review](https://blog.cloudflare.com/radar-2025-year-in-review/) (2025). checked 2026-12-12
3.  Adobe, [Adobe: Holiday Shopping Season Drove a Record $257.8 Billion Online with Consumers Embracing Generative AI Tools](https://news.adobe.com/news/downloads/pdfs/2026/01/010726-2025-holiday-shopping-season.pdf) (2026). checked 2026-12-12
4.  Ora research (arXiv), [AX is the New AEO](https://arxiv.org/abs/2609.34951) (2026). checked 2026-12-23
5.  DeepLearning.AI and Ora, [Adapting Web Applications for AI Agents: Why Agents Fail on Your Site](https://www.deeplearning.ai/courses/adapting-web-applications-for-ai-agents/lesson/53f8u6/why-agents-fail-on-your-site) (2026). checked 2026-12-23
6.  Nous Research, [Hermes Agent documentation](https://hermesagent.com/docs) (2026). checked 2026-12-23
