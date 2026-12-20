# Is any agent reading you? How to measure AEO | BixAI Studio

Source: https://bixaistudio.com/en/blog/how-to-measure-aeo/ (language: en). Markdown copy of the page for agents; the HTML page is authoritative.

1.  [Home](https://bixaistudio.com/en/)
2.  [Blog](https://bixaistudio.com/en/blog/)
3.  Is any agent reading you? How to measure AEO

Topic: [AI strategy](https://bixaistudio.com/en/blog/topic/ai-strategy/)

# Is any agent reading you? How to measure AEO

Published December 12, 2026 · 7 min read

On a Saturday in December, we did what we tell every client to do. We opened three AI assistants, ChatGPT, Gemini and Microsoft Copilot, and asked a simple question: “What is BixAI Studio? What services does it offer, and where is it based?”

None of them found us.

ChatGPT and Copilot described a different company with a similar name, registered in the United States. Gemini went further. It described another “BixAI Studio”, an AI studio on another continent, complete with its founder, its products and its city.

Then we asked the way a real customer would, without our name: “Which AI consulting companies in Colombia help businesses with AI strategy, WhatsApp assistants and making their website readable by AI agents?” ChatGPT recommended six companies. We were not one of them.

That stung a little. We had just published an article on [why AEO matters](https://bixaistudio.com/en/blog/agentic-engine-optimization/), and our own site follows its advice. So we ran one last test. We gave ChatGPT our address and asked what the company there offers.

This time it got almost everything right: our services, our products, our client examples, our email, our WhatsApp number and our whole team. It even pointed out what was missing. We do not say which city we are in.

That one afternoon taught us the most important lesson about measuring AEO. **Being read and being found are two different things, and you have to test both.**

## Why agents are hard to measure

Most website analytics were built for people. A small script runs in the visitor’s browser and records the visit.

Agents slip past that. A 2024 study by Vercel found that [none of the major AI crawlers it measured ran the JavaScript on the pages they read](https://bixaistudio.com/en/blog/how-to-measure-aeo/#source-vercel-2024). They take the text and leave, and your analytics script never runs. And when an agent does use a real browser, it looks like any other visitor.

So measuring AEO means looking in four places, and repeating the check every month.

1.  **Can they find you?**Ask assistants what your customers ask, without your name.
2.  **Can they read you?**Give an assistant your address and check every fact it returns.
3.  **Who visits?**AI bots in your server logs, by kind: training, search, or a customer asking now.
4.  **Who arrives?**Visitors sent by assistants, in your analytics referrals and tags.

Fix what you found, then ask again next month

Four ways to see whether AI agents find, read and use your business, repeated every month.

## 1\. Can they find you? Ask by need

This is the test we failed, and it matters most. Customers rarely type your name. They describe what they need.

Write ten questions your customers really ask, **without your business name in them**. A hotel might ask “quiet hotel near Villa de Leyva with free cancellation”. A repair shop might ask “who repairs industrial refrigerators in Medellín on weekends?”

Try it now

Change this to a question your own customers ask, without your business name:

Opens ChatGPT in a new tab with your question ready; press send there. For Gemini, Copilot, Perplexity or Claude, copy the question and paste it. Nothing you type passes through our site.

For each answer, note whether you appear, and where: first, somewhere in the list, or missing. Then **look at who appears instead of you**, and visit their websites. What do they say that you do not? When we looked, one of the companies ChatGPT recommended openly advertises the same work we do, structured data and `llms.txt` included.

Then ask once more, **by name**. If the assistant describes someone else, you have a name problem. It is more common than you might think, and it does not fix itself.

To keep the test fair, use a temporary or private chat, so the assistant cannot lean on what it remembers about you. One answer is an anecdote. Ten questions, asked every month, are a pattern.

## 2\. Can they read you? Ask with your address

Now give the assistant your website address and ask what your business offers, where it is and how to contact it.

This tests the groundwork from our first article: clear facts in text, structured data and a summary written for machines. If the answer is wrong or thin, the problem is on your site, and you can fix it. If the answer is right, as ours was, your site is ready and the problem is being found.

Read the answer closely for what it could not confirm. ChatGPT told us exactly what a careful customer would want to know and could not find: our city, our company registration and independent proof of our client work. That is a free audit, and it took two minutes.

## 3\. Who visits: the bots in your logs

Every request to your website leaves a line in the server log, with a name the visitor gives itself. The large AI companies publish theirs, and they come in three kinds.

| Kind | What it does | Examples |
| --- | --- | --- |
| Training crawlers | Collect pages that may be used to train AI models | GPTBot (OpenAI), ClaudeBot (Anthropic), CCBot (Common Crawl’s open web archive) |
| Search crawlers | Index pages so an assistant can show and cite them | OAI-SearchBot, Claude-SearchBot, PerplexityBot |
| User-triggered visits | Read a page because a person just asked something | ChatGPT-User, Claude-User, Perplexity-User |

The names and their purposes come from each company’s own documentation: [OpenAI](https://bixaistudio.com/en/blog/how-to-measure-aeo/#source-openai-bots), [Anthropic](https://bixaistudio.com/en/blog/how-to-measure-aeo/#source-anthropic-bots), [Perplexity](https://bixaistudio.com/en/blog/how-to-measure-aeo/#source-perplexity-bots) and [Common Crawl](https://bixaistudio.com/en/blog/how-to-measure-aeo/#source-commoncrawl-ccbot).

The last row is the one to watch. A training crawler visits because your site exists. A user-triggered visit happens **because a customer is asking about something you offer, right now**. Perplexity notes that its user-triggered fetcher generally ignores `robots.txt`, because a person asked for the page.

Two cautions. First, a name can be faked. OpenAI, Perplexity and Common Crawl publish the addresses their bots use, and Anthropic publishes a list to check against, so you can tell a real visit from an impostor. Second, some hosting shows no logs at all. Ours does not: our site runs on GitHub Pages, so we cannot see this row ourselves. A service such as Cloudflare in front of your site can show AI bot traffic without reading raw logs. Check what your hosting lets you see before you need it.

## 4\. Who arrives: visitors sent by assistants

When a person clicks a link in an assistant’s answer, that visit does reach your analytics. Look for visits from `chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com` and `claude.ai`. Look for the tag `utm_source=chatgpt.com` as well. We saw ChatGPT add it to the links in its answers during our own test.

The numbers start small, but they grow fast. Adobe measured that [traffic from AI services to US retail sites rose 693.4% in the 2025 holiday season](https://bixaistudio.com/en/blog/how-to-measure-aeo/#source-adobe-holiday-2025). These visitors also tend to arrive further along, because the assistant has already done the comparing for them.

In your analytics tool, put all of these sources into one group, so you can follow a single line from month to month.

## Your monthly scorecard

Bring the four views together on one page, and update it once a month.

| What to track | How | What good looks like |
| --- | --- | --- |
| Found by need | Ten questions without your name | You appear in more answers |
| Found by name | One question with your name | The assistant describes you, not someone else |
| Read correctly | One question with your address | Every fact right, nothing missing |
| AI bot visits | Server logs or a service such as Cloudflare | User-triggered visits growing |
| Visits from assistants | Analytics referrals and tags | A steady rise |

Five rows, about an hour a month. After three months you will know whether agents see you, and whether your changes are working.

## What we are fixing next

Our first scorecard is humbling. **Found by need: 0 of 1. Found by name: 0 of 3. Read correctly: 1 of 1.** Our site is readable. Our name is lost. So we are working on being found:

-   **Our own domain.** An address on a shared platform says little about who you are.
-   **Our city and company details on every page,** in the text and in the structured data.
-   **Other sites that mention us:** professional profiles, business directories and articles. Assistants trust what others say about you, not only what you say about yourself.

We will ask the same questions again next month and publish what changed.

## Your turn

Tonight, ask one assistant one question your customers ask, without your name. See who it recommends.

If it is not you, we can help. Our AI assessment includes an agent-visibility review: whether assistants find you, what they say about you and what to fix first.

## Do agents understand your business?

We can check what AI assistants and agents read about you today and what to fix first.

[Talk to us](https://bixaistudio.com/en/contact/)[See the AI Value Assessment](https://bixaistudio.com/en/ai-assessment/)

Author: [Eduardo Toledo](https://www.linkedin.com/in/etechoptimist/), Chief AI Officer (CAIO) · AI Strategy, Governance & Maturity, BixAI Studio

## Sources

1.  Vercel, [The rise of the AI crawler](https://vercel.com/blog/the-rise-of-the-ai-crawler) (2024). checked 2026-12-12
2.  OpenAI, [Overview of OpenAI crawlers](https://developers.openai.com/api/docs/bots) (2026). checked 2026-12-12
3.  Anthropic, [Does Anthropic crawl data from the web, and how can site owners block the crawler?](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) (2026). checked 2026-12-12
4.  Perplexity, [Perplexity crawlers](https://docs.perplexity.ai/guides/bots) (2026). checked 2026-12-12
5.  Common Crawl, [CCBot](https://commoncrawl.org/ccbot) (2026). checked 2026-12-12
6.  Adobe, [Adobe: Holiday Shopping Season Drove a Record $257.8 Billion Online with Consumers Embracing Generative AI Tools](https://news.adobe.com/news/downloads/pdfs/2026/01/010726-2025-holiday-shopping-season.pdf) (2026). checked 2026-12-12
