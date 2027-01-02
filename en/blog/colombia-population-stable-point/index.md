# Why Colombia may never reach 70 million people | BixAI Studio

Source: https://bixaistudio.com/en/blog/colombia-population-stable-point/ (language: en). Markdown copy of the page for agents; the HTML page is authoritative.

1.  [Home](https://bixaistudio.com/en/)
2.  [Blog](https://bixaistudio.com/en/blog/)
3.  Why Colombia may never reach 70 million people

Topic: [Cliodynamics](https://bixaistudio.com/en/blog/topic/cliodynamics/), Dynamical systems

# Why Colombia may never reach 70 million people

Published January 1, 2027 · 21 min read

_Series: dynamical systems applied to real cases, post 1._

A simple equation told me that, in the long run, Colombia would grow to 70 million people and stay there.

The official projection of DANE tells another story. The country reaches its maximum in 2043, with 56 million, and after that it gets smaller.

Between the two numbers there are 14 million people. They belong to different years, but I wanted to know where the difference came from.

I work in AI and machine learning, and I am passionate about dynamical systems, the math of things that change with time. I want to use it on social questions and other real cases, together with two more tools: **AI/ML and multi-agent models**. This is the first case, and I chose something close to me.

The search led me to three places. Two of them are in this post: **fewer births** and **migration**. The third one is **age**, and my model can’t see it.

These are the numbers you will meet on the way:

| Number | What it is | When |
| --- | --- | --- |
| **53 million** | The real population | Today (2025) |
| **56 million** | The maximum that DANE expects | 2043 |
| **70 million** | My model, if the past trend continues | Long run, after 2100 |
| **63 million** | My model, with the births, deaths and migration of 2025 | Long run, after 2100 |
| **59 million** | The same, without migration | Long run, after 2100 |

The last three are scenarios of a very simple model, not a forecast.

## An equation with a brake

I began with a different question from the usual one. Not how many we are, but how fast we are changing.

That is what a differential equation answers: how fast the number changes, depending on where you are now.

The simplest one is:

$$
\frac{dx}{dt} = r\,x
$$

Here $x$ is the population, $dx/dt$ is how many people are added per year, and $r$ is the growth rate.

More people, more babies, more growth. If I take only the first and the last point (15.6 million in 1960 and 53.4 million in 2025), the average rate is 1.9% per year.

But the average hides the story. In 1961 Colombia grew 3.1%. In 2025 it grew 1.0%. The rate is not constant, so the exponential model is wrong here. When I fit it to the 66 years of data, the typical error is 1.62 million people. (The details of the fit are in the [technical notes](https://bixaistudio.com/en/blog/colombia-population-stable-point/#technical-notes).)

The logistic model adds a brake:

$$
\frac{dx}{dt} = r\,x\left(1 - \frac{x}{K}\right)
$$

When $x$ is small, the part in parentheses is close to 1 and you have almost exponential growth. When $x$ gets close to $K$, it goes to zero and the population levels off. Fitted to the same data, it gives $r$ = 3.6% and $K$ = 70.2 million, and the typical error drops to 0.27 million.

One warning: $K$ is often called “carrying capacity”, like a physical limit of land or food. I don’t read it like that here. People in Colombia don’t have fewer kids because the land is full. For me, $K$ is only the level where the past trend would level off.

And it is not a solid number. If I fit the same model only with data up to 2000, I get 79 million. With data up to 2019, I get 67 million. So 70 is a good summary of the past, but a weak prediction.

## Every path ends in the same place

With that equation I could draw the future from any starting point, and see where each path ends.

Every start ends at the same level

Chart: Phase line. The speed of change is zero at 0 and at 70 million, and positive between them. The arrows go up between 0 and 70 million and down above 70 million, so 70 million is stable and 0 is unstable.

Chart: Direction field from 1960 to 2100. Lines that start at 5, 16, 30 and 88 million all approach 70 million. The real data of Colombia, from 16 million in 1960 to 53 million in 2025, follows the model.

Model: logistic fit to World Bank population data, 1960 to 2025. The thin blue lines are imaginary starting points.

There are two drawings here, and they say the same thing.

**First, the phase line.** The blue curve is the speed of change for each population size. Where the curve is positive, the population grows and the arrow goes up. Where it is negative, the arrow goes down. Where it crosses zero, nothing moves. Those are the equilibrium points.

**Then, the direction field.** At each year and each population, I draw a small arrow with the slope $dx/dt$. A solution is just a line that follows the arrows. The blue lines start in different places, and all of them end at the same level. The orange line is the real data.

## A ball and a bowl

Why does every path end at 70 million, and none at zero?

Think about a ball. On top of a hill, a small push sends it away. At the bottom of a bowl, it comes back. In this model, zero is the top of the hill and 70 million is the bottom of the bowl. That is what “stable” means.

But “stable” doesn’t mean fast. Near the bottom, half of a push takes about 19 years to disappear. In population, a shock stays with you for a generation.

And Colombia was about to receive one.

## Then came the push

The push was the migration from Venezuela. The numbers of [Migración Colombia](https://www.bloomberglinea.com/2021/10/26/migrantes-venezolanos-en-colombia-aumentaron-de-23573-a-18-millones-en-7-anos/) show how fast it was:

| Year | Venezuelans in Colombia |
| --- | --- |
| 2014 | 23,573 |
| 2016 | 53,747 |
| 2017 | 403,702 |
| 2018 | 1,174,743 |
| 2019 | 1,771,237 |
| 2023 | [2,875,743](https://www.eluniversal.com.co/colombia/mas-de-28-millones-de-venezolanos-residen-en-colombia-segun-el-gobierno-ID9656864) |
| January 2026 | [2,841,048](https://www.uniminutoradio.com.co/a-un-ano-de-la-salida-de-maduro-por-que-los-mas-de-28-millones-de-venezolanos-en-colombia-no-estan-regresando-en-masa-a-su-pais/) |

To see the effect, I fitted the logistic model again, but only with data up to 2014. This is what the trend expected before the migration. Then I compared it with what happened.

The years of Venezuelan arrival broke the slowdown

Chart: Population growth per year. The data falls from 1.4% in 2005 to 0.9% in 2015, jumps to 1.9% in 2018 and returns to 1.0% in 2025. The model that only saw data until 2014 falls slowly from 1.5% to 0.9%.

The orange line is the data, and it goes until 2025. The dashed line is a model that learned only from the years before the migration, until 2014. So the dashed line shows what we could expect without the migration.

In 2014, the population was 0.46 million _below_ that model. In 2019 it was 0.30 million _above_ it. That is a change of almost 0.8 million people in five years. I can’t say that all of it is migration, because births and deaths changed too. But the jump is in the same years as the arrival.

I don’t use the years after 2019 for this comparison, because the World Bank series is less reliable there. I explain why in [what the model leaves out](https://bixaistudio.com/en/blog/colombia-population-stable-point/#what-the-model-leaves-out).

Now we put migration in the equation, as a number of people $m$ that arrive each year:

$$
\frac{dx}{dt} = r\,x\left(1 - \frac{x}{K}\right) + m
$$

Here is the part that I find useful:

-   **If people arrive once and then no more**, $m$ goes back to zero. The ball moved, but the bowl is the same. The stable point doesn’t change.
-   **If people arrive every year**, the bowl itself moves, and the stable point goes up.

So, for long-term planning, the important question is not only how many people came. It is how many will keep coming, or leaving.

## The births that hid the fall

DANE published how many births were from mothers from Venezuela. I removed them from the total to see the rest:

Migration hid part of the fall, then added to it

Chart: Births by origin of the mother, in thousands. 2019: 37 from Venezuela and 605 others. 2020: 67 from Venezuela and 563 others. 2023: 30 from Venezuela and 485 others.

Data: DANE. Includes mothers who live in Venezuela. 2023 is computed from the published 5.9% share; the 2020 count is preliminary.

Two things happen here:

-   **From 2019 to 2020**, total births fell 2%. Without the mothers from Venezuela, they fell 7%. The migration was hiding the fall.
-   **From 2020 to 2023**, the births from Venezuelan mothers went down from around 67,000 to 30,000. That is 32% of the total fall in those years.

So first the migration softened the fall, and after that it made it look faster.

Be careful with this one. The 2020 number is preliminary, and the 2023 number is my calculation from the 5.9% that DANE published. Also, DANE identifies these mothers by the type of document (Venezuelan documents or the old PE permit). Many people later changed to the new PPT permit. My guess is that some mothers are now counted in the other group, so the real fall may be smaller.

There is also a good study about this. [Amuedo-Dorantes, Ibáñez, Rozo and Traettino](https://docs.iza.org/dp16170.pdf) found that Venezuelan families who got the PEP permit were less likely to have a small child, by 3.9 percentage points for children under one. Their explanation is that women could work legally, and that they had better access to health services. So migration is not a simple way to “fix” the birth rate.

## One child per woman

Migration explained only part of the fall. Is the birth rate really falling? Yes. And it is fast.

Births minus deaths fell 63% in nine years

Chart: Births and deaths in Colombia, in thousands per year. Births fall from 648 in 2016 to 442 in 2025. Deaths rise from 223 to 284, with a peak of 363 in 2021. The gap between them goes from 424 to 157.

Data: DANE, Estadísticas Vitales, final figures 2016 to 2025. Deaths exclude fetal deaths.

| Year | Births | Deaths | Births minus deaths | Children per woman |
| --- | --- | --- | --- | --- |
| 2016 | 647,521 | 223,078 | 424,443 | 1.7 |
| 2019 | 642,660 | 244,355 | 398,305 | 1.6 |
| 2021 | 616,914 | 363,089 | 253,825 | 1.5 |
| 2023 | 515,549 | 268,411 | 247,138 | 1.2 |
| 2024 | 453,901 | 275,778 | 178,123 | 1.1 |
| 2025 | 441,537 | 284,254 | 157,283 | 1.0 |

_Source: [DANE, Estadísticas Vitales, September 2026](https://www.dane.gov.co/files/operaciones/EEVV/2026/24-sep-2026/bol-EEVV-Isem2026pr.pdf). The subtraction is mine. 2021 has the deaths of the pandemic._

To compare, a population needs [about 2.1 children per woman](https://www.un.org/esa/sustdev/natlinfo/indicators/methodology_sheets/demographics/total_fertility_rate.pdf) to replace itself, if there is no migration. This is called the replacement level. Why not exactly 2? Two children replace their two parents. The extra 0.1 is there because a few more boys than girls are born, and because some children die before they can become parents. Colombia, with 1.0, is at less than half of that.

There is also good news here. Fewer teenagers are having children. For girls between 15 and 19, the rate went [from 63.6 to 27.8 births per 1,000](https://www.elpais.com.co/colombia/dane-confirma-minimo-historico-la-fecundidad-en-colombia-cae-a-10-hijo-por-mujer-de-las-mas-bajas-del-mundo-0509.html). So “fewer births” is not only a problem. Part of it is a success.

And in the first seven months of 2026, births went up 1.5%. Deaths went up 4.8%, so the difference between both is still getting smaller. I would wait for more data before saying that the trend changed.

## The bowl moves

So I went back to my 70 million, and I saw the problem. The model had learned from the past, from 1960 to 2025. In those years, families had more children than today.

That is why the model still expects a lot of growth. For 2025, it expects 462,000 more people in one year.

The births and deaths of 2025 tell a different story. There were 441,537 births and 284,254 deaths, so the country gained only 157,000 people.

Now I update the model with this number. **Only one thing changes inside it: the growth rate $r$.** I lower it until the model gives 157,000 people for 2025. It goes from 3.6% to 3.1% per year. (This is the rate with a lot of space, so it is higher than the real growth of today.)

**The brake stays the same.** In the model, growth gets slower when there are more people, and I don’t change that part. In the formula, the brake is $r/K$.

With a lower $r$ and the same brake, $K$ has to be lower too. The population still grows, but more slowly, and it levels off near **59 million**, not 70.

Now add migration. Here $r$ and the brake don’t change. I only add a fixed number of people every year. [The World Bank data for 2025](https://data.worldbank.org/indicator/SM.POP.NETM?locations=CO) says that 129,000 more people arrived than left. With births, deaths and migration together, the country gains 286,000 people. It is more than 157,000, but still less than 462,000. If the same number of migrants comes every year, the population levels off near **63 million**.

(The World Bank series says 539,000 people for 2025, not 286,000. I explain the difference in [what the model leaves out](https://bixaistudio.com/en/blog/colombia-population-stable-point/#what-the-model-leaves-out).)

Same country, same equation, different births and migration

Chart: Population of Colombia until 2025 and three possible futures. From 53 million today, the past trend levels off near 70 million, the births and migration of 2025 near 63 million, and the births of 2025 without migration near 59 million.

All the lines start today, with 53 million people. Only the births and the migration are different. The numbers on the right are the levels they approach after 2100. The line until 2025 is World Bank data. The rest are scenarios of a simple model, not a forecast. The vertical axis starts at 30 million.

That is the main idea of this post: **when births or migration change, the future level changes too.** In the picture with the arrows, the stable point was at 70. Now it is lower, at 59 or 63.

The change is slow. These are the same three lines, next to the projection of DANE:

| Year | Old trend | 2025 births and deaths, with migration | 2025 births and deaths, no migration | DANE |
| --- | --- | --- | --- | --- |
| 2043 | 60.3 million | 57.5 million | 55.7 million | 56.0 million (maximum) |
| 2070 | 66.1 million | 60.8 million | 57.6 million | around 50 million |
| 2100 | 68.8 million | 62.3 million | 58.5 million | (it ends in 2070) |
| Long run | 70.2 million | 63.1 million | 59.1 million | (it ends in 2070) |

In 2043, the line without migration is very close to DANE. After that they separate, because DANE expects a decrease and my model can’t show it.

And there is one number that doesn’t need a model. In 2025 there were 157,283 more births than deaths. So if, in one year, **157,000 more people leave than arrive**, growth would be around zero that year. For me this is the most practical number in the post, because it doesn’t depend on the brake or on any curve.

## What the model leaves out

This part is important, because a good fit can trick you.

**It can’t go up and then down.** DANE projects [a maximum of 56,048,194 people in 2043](https://www.semana.com/economia/articulo/colombia-tendra-su-poblacion-mas-alta-en-2043-pero-luego-se-reducira-asi-impactara-el-consumo-y-la-produccion/202500/), and around 50 million by 2070. A model with one variable and fixed parameters can never do that, because the arrows at each level always point in the same direction. To get a peak you need another variable, like age. Today there are many adults who had few kids. When they get old, deaths go up even if nothing else changes.

**The brake is an assumption.** I took it from the past, and it moves the result a lot: with a brake two times stronger, the 59 million becomes 56, and with one two times weaker, 65. (The full test is in the [technical notes](https://bixaistudio.com/en/blog/colombia-population-stable-point/#is-the-59-million-solid).) It also says that growth slows down _because_ there are more people, and that is not the real reason why families have fewer children.

**The World Bank and DANE don’t agree about births.** You can see it if you check my numbers. The World Bank series grows by 539,000 people in 2025, but births minus deaths plus migration gives only 286,000. The difference is around 253,000 people.

The reason is the births. The World Bank uses the estimates of the United Nations, and they don’t have the recent fall:

| 2024 | World Bank | DANE |
| --- | --- | --- |
| Births | around 701,000 ([13.25 per 1,000 people](https://data.worldbank.org/indicator/SP.DYN.CBRT.IN?locations=CO)) | [453,901](https://www.dane.gov.co/files/operaciones/EEVV/2026/24-sep-2026/bol-EEVV-Isem2026pr.pdf) |
| Children per woman | 1.6 | 1.1 |

That is 247,000 births of difference in 2024, almost the same as the 253,000 of 2025. For 2016 the two sources were close, and the distance grew every year from 2018.

I use DANE, because it counts the births that were registered, and the United Nations number is an estimate. Some births and deaths are not registered, but in 2018 the coverage of births was [between 90% and 99%](https://unstats.un.org/unsd/demographic-social/products/dyb/documents/metadata/2023/Colombia-2023-VT-Metadata.pdf). That is not enough to explain 250,000.

What does this mean for the results? The 59 and 63 million don’t change, because they already use DANE. But they depend on that choice. With the births behind the World Bank series, they would be around 68 and 72 million. It also means that the population of today could be a bit lower than 53.4 million.

**Nobody is sure about migration.** For 2022, the UN numbers used by the World Bank say that Colombia gained 183,000 people. [An estimate by CERAC, cited by the Banco de la República](https://www.banrep.gov.co/en/node/63415), says that it lost around 550,000, without counting irregular migration. Even the sign is different. And both numbers are bigger than the 157,000 that I mentioned before.

**A good fit is not proof.** Many curves with the form of an S can fit this data. The model describes the slowdown, but it doesn’t explain it.

## What I would tell the people who plan

If I had to sit down with the people who make long-term plans, this is what I would tell them. These are my conclusions from the model and the sources, not official recommendations.

1.  **Plan with scenarios.** Write down which births and which migration you are assuming, and review it each year. DANE itself moved the start of the decrease from [2052](https://www.banrep.gov.co/en/node/63415) to 2044 in its new projection.
2.  **Look at ages, not only at the total.** People over 60 go from 13.2% in 2018 to 24.6% in 2050, and children under 15 go from 25.2% to 13.6%, [according to DANE](https://www.dane.gov.co/files/censo2018/proyecciones-de-poblacion/Nacional/NotaTecnica-PPED-jul2025.pdf). Money, teachers and buildings have to move from one group to the other, and that takes years.
3.  **Use the time that migration gives.** About 65% of the Venezuelan migrants are between 12 and 45 years old. But 85.7% of the workers were informal in the UNDP study. In its faster inclusion scenario, the [yearly fiscal gap goes from 2.6 trillion pesos in 2023 to 0.6 in 2028](https://www.undp.org/sites/g/files/zskgke326/files/2024-10/undp_co_pub_costos_contribucion_inclusion_socioeconomica_migrantes_oct17_2024.pdf). Formal jobs make the difference.
4.  **Be realistic about paying people to have kids.** [A 2025 review](https://pmc.ncbi.nlm.nih.gov/articles/PMC12206145/) found that cash benefits were the most influential policy, but the results change a lot between countries. For Japan, its model gives a 29% chance of reversing the decline by 2035 with the current benefits. It can help, but I wouldn’t build the pension system on that.
5.  **Think by region.** Bogotá has 0.8 children per woman and Caldas 0.7. La Guajira has 1.8 and Vaupés 2.0. There is not one bowl in Colombia, there are many.
6.  **Measure who comes and who leaves.** Today the sources don’t even agree on who is ahead, the people who arrive or the people who leave.

## Where this story goes next

This way of looking at a country has a name: cliodynamics. It uses math and data to study how societies change. Population is one of its basic pieces. In [_Secular Cycles_](https://peterturchin.com/books/secular-cycles), for example, Peter Turchin and Sergey Nefedov connect population growth with the competition between elites and with political instability.

In this post I have only one variable, so I can talk about a level and its stability. This is the plan for the next ones:

-   **More variables.** With two, the phase line becomes a phase plane, and you can have cycles. That is where history starts to look interesting.
-   **Machine learning.** Use data to learn the parts of the equation that I had to assume here, like the brake.
-   **Multi-agent models.** In this post everybody is the same. With agents, each person or family can make their own decisions: to have a child, to move, to vote.

## The number I started with

I started with one equation and one number: 70 million. It looked like an answer. Then I looked at the births and deaths of 2025, and the number went down to 59. I added the people who arrive each year, and it went up to 63. The brake was the same. What changed were the births, the deaths and the migration I put in.

A plan for schools, pensions or hospitals needs a number like that one. Someone calculates it one day, with the families of that day. If nobody reviews it, the families keep changing and the number stands still.

So I don’t keep the 70 million. I keep the picture of the bowl: while we watch the ball, the bowl is moving too.

## Technical notes

For those who want to check the calculations, or repeat them.

### The fit

| Model | r | K | Typical error (RMSE) |
| --- | --- | --- | --- |
| Exponential | 0.0170 | none | 1.62 million |
| Logistic | 0.0362 | 70.2 million | 0.27 million |

### Draw the direction field

You can make it with a few lines:

```
import numpy as np
import matplotlib.pyplot as plt

r, K = 0.0362, 70.2
f = lambda x: r * x * (1 - x / K)

T, X = np.meshgrid(np.linspace(1960, 2100, 24), np.linspace(2, 90, 18))
plt.quiver(T, X, np.ones_like(X), f(X), angles="xy", color="gray")
plt.axhline(K, ls=":")
plt.xlabel("year"); plt.ylabel("millions")
plt.show()
```

### Why one point is stable and the other is not

Suppose you are at an equilibrium $x^*$ and something pushes you a little, a distance $u$. Near that point:

$$
\frac{du}{dt} \approx f'(x^*)\,u
$$

If $f'(x^*)$ is negative, the push gets smaller with time and you come back. If it is positive, the push grows and you leave. For the logistic model:

$$
f'(x) = r\left(1 - \frac{2x}{K}\right)
$$

| Equilibrium | $f'(x^*)$ | Result |
| --- | --- | --- |
| $x^* = 0$ | +0.0362 | unstable, like a ball on a hill |
| $x^*$ = 70.2 million | −0.0362 | stable, like a ball in a bowl |

The size of the number is useful too. Near the stable point, half of a push disappears in $\ln(2)/0.0362 \approx 19$ years.

### The equation with migration

The basic model mixes births, deaths and migration in only one $r$. Let’s separate them:

$$
\frac{dx}{dt} = a\,x - c\,x^2 + m
$$

-   $a$ is births minus deaths when there is a lot of space
-   $c$ is the brake. I keep it fixed from the first fit, $c = r/K = 0.000516$
-   $m$ is net migration, in millions per year

The stable point is where this is zero. It does the same job as $K$ in the first model:

$$
x^* = \frac{a + \sqrt{a^2 + 4cm}}{2c}
$$

When there is no migration, $a$ is the same as $r$ in the first model. Now I choose $a$ so that the model gives the real natural growth of 2025, which is 0.29% of the population. For $m$, I use the 129,139 people of 2025.

With the old trend, $a$ is 3.6% a year. With the births and deaths of 2025, it goes down to 3.1%. It looks like a small change, but it moves the stable point by 11 million people.

I also tried two more cases, where births fall even more:

| Scenario | Stable level, no migration | Stable level, +129,000 a year |
| --- | --- | --- |
| Old trend, 1960 to 2025 | 70.2 million | (already inside the trend) |
| Births and deaths of 2025 | 59.1 million | 63.1 million |
| Births equal to deaths today | 53.4 million | 57.8 million |
| Natural growth of −0.3% | 47.6 million | 52.4 million |

All these points are stable. The slope is negative in every case. What changes is _where_ they are. That is the lesson for me: **stable doesn’t mean fixed**.

You can see the same result in the next figure. It has no years. It shows how many people are added per year for each population size:

Less growth today means a lower final level

Chart: People added per year for each population size. Three lines start at today's 53.4 million, with 462, 286 and 157 thousand people added per year, and reach zero at 70, 63 and 59 million.

Across: population, in millions. Model scenarios, not a forecast or a hard limit. Data: World Bank, DANE. The brake is the same in the three curves.

Each line starts at the population of today. When there are more people, fewer are added. When the line touches zero, births, deaths and migration are in balance, and that is the stable point. A line that starts lower touches zero earlier.

### Is the 59 million solid?

I wanted to know how much this number depends on my choices, so I changed them:

| What I changed | No migration | +129,000 a year |
| --- | --- | --- |
| Fit with data up to 1990, 2000, 2010, 2014 or 2019 | 58.6 to 60.2 million | 62.3 to 64.8 million |
| Brake $c$ two times stronger | 56.3 million | 58.4 million |
| Brake $c$ two times weaker | 64.8 million | 71.8 million |

The years that I use for the fit almost don’t matter. The brake matters a lot. There is a simple reason. Without migration, the formula becomes:

$$
\begin{aligned} x^* = {} & \text{population today} \\ & + \frac{\begin{gathered} \text{natural growth} \\[-0.3em] \text{rate today} \end{gathered}}{c} \end{aligned}
$$

So the model says: “you are here, and this is the space that you have left”. When births fall, that space gets smaller.

### Code and data

The code and the data are in three notebooks [on GitHub](https://github.com/etechoptimist/cliodynamics/tree/main/01-colombia-population): Euler’s method, the direction field, and the migration and births analysis. The third one also has an extreme case that I left out of this post: a bifurcation, where the stable point disappears. The population data is the World Bank series `SP.POP.TOTL`, from 1960 to 2025.

### To learn more

-   Steven Strogatz, _Nonlinear Dynamics and Chaos_, chapters 1 and 2
-   Peter Turchin and Sergey Nefedov, _Secular Cycles_, Princeton University Press

## When did someone last check the assumptions in your plan?

We can review your data and the assumptions behind your long-term decisions, and show you where AI and a model can help.

[Talk to us](https://bixaistudio.com/en/contact/)[See the AI Value Assessment](https://bixaistudio.com/en/ai-assessment/)

Author: [Eduardo Toledo](https://www.linkedin.com/in/etechoptimist/), Chief AI Officer (CAIO) · AI Strategy, Governance & Maturity, BixAI Studio

## Sources

1.  World Bank, [Population, total: Colombia (SP.POP.TOTL)](https://data.worldbank.org/country/colombia) (2026). checked 2027-01-01
2.  World Bank, [Net migration: Colombia (SM.POP.NETM), based on UN World Population Prospects](https://data.worldbank.org/indicator/SM.POP.NETM?locations=CO) (2026). checked 2027-01-01
3.  World Bank, [Birth rate, crude: Colombia (SP.DYN.CBRT.IN)](https://data.worldbank.org/indicator/SP.DYN.CBRT.IN?locations=CO) (2026). checked 2027-01-01
4.  DANE, [Estadísticas Vitales, boletín de septiembre de 2026](https://www.dane.gov.co/files/operaciones/EEVV/2026/24-sep-2026/bol-EEVV-Isem2026pr.pdf) (2026). checked 2027-01-01
5.  DANE, [Caracterización de la fecundidad en mujeres procedentes de Venezuela](https://www.dane.gov.co/files/investigaciones/poblacion/informes-estadisticas-sociodemograficas/2021-12-22-caracterizacion-fecundidad-en-mujeres-procedentes-de-venezuela.pdf) (2021). checked 2027-01-01
6.  DANE, [Estadísticas Vitales, boletín de nacimientos de diciembre de 2024](https://www.dane.gov.co/files/operaciones/EEVV/2024/19-dic-2024/bol-EEVV-Nacimientos-2024pr.pdf) (2024). checked 2027-01-01
7.  DANE, [Proyecciones de población: nota técnica](https://www.dane.gov.co/files/censo2018/proyecciones-de-poblacion/Nacional/NotaTecnica-PPED-jul2025.pdf) (2025). checked 2027-01-01
8.  IZA, [More Benefits, Fewer Children: How Regularization Affects Immigrant Fertility](https://docs.iza.org/dp16170.pdf) (2023). checked 2027-01-01
9.  UNDP Colombia, [Costos y contribuciones de la inclusión socioeconómica de migrantes](https://www.undp.org/sites/g/files/zskgke326/files/2024-10/undp_co_pub_costos_contribucion_inclusion_socioeconomica_migrantes_oct17_2024.pdf) (2024). checked 2027-01-01
10.  The Lancet Regional Health, Western Pacific, [Reversing fertility decline in Japan with foreign pro-natalist policies, 1990–2035](https://pmc.ncbi.nlm.nih.gov/articles/PMC12206145/) (2025). checked 2027-01-01
11.  United Nations, [Total fertility rate: methodology sheet](https://www.un.org/esa/sustdev/natlinfo/indicators/methodology_sheets/demographics/total_fertility_rate.pdf).
12.  Banco de la República, [Recent Demographic Changes and Population Aging](https://www.banrep.gov.co/en/node/63415).
