# ¿Algún agente te está leyendo? Cómo medir el AEO | BixAI Studio

Source: https://bixaistudio.com/es/blog/como-medir-el-aeo/ (language: es). Markdown copy of the page for agents; the HTML page is authoritative.

1.  [Inicio](https://bixaistudio.com/es/)
2.  [Blog](https://bixaistudio.com/es/blog/)
3.  ¿Algún agente te está leyendo? Cómo medir el AEO

Tema: [Estrategia de IA](https://bixaistudio.com/es/blog/tema/estrategia-ia/)

# ¿Algún agente te está leyendo? Cómo medir el AEO

Publicado 12 de diciembre de 2026 · 8 min de lectura

Un sábado de diciembre hicimos lo que le recomendamos a cada cliente. Abrimos tres asistentes de IA, ChatGPT, Gemini y Microsoft Copilot, y les hicimos una pregunta sencilla: “¿Qué es BixAI Studio? ¿Qué servicios ofrece y dónde está ubicada?”

Ninguno nos encontró.

ChatGPT y Copilot describieron otra empresa con un nombre parecido, registrada en Estados Unidos. Gemini fue más lejos. Describió otro “BixAI Studio”, un estudio de IA en otro continente, con su fundador, sus productos y su ciudad.

Después preguntamos como lo haría un cliente real, sin nuestro nombre: “¿Qué empresas de consultoría en IA en Colombia ayudan a los negocios con estrategia de IA, asistentes de WhatsApp y con hacer su sitio web legible para agentes de IA?” ChatGPT recomendó seis empresas. No estábamos entre ellas.

Dolió un poco. Acabábamos de publicar un artículo sobre [por qué importa el AEO](https://bixaistudio.com/es/blog/optimizacion-para-motores-agenticos/), y nuestro propio sitio sigue sus consejos. Así que hicimos una última prueba. Le dimos a ChatGPT nuestra dirección web y le preguntamos qué ofrece la empresa que está ahí.

Esta vez acertó en casi todo: nuestros servicios, nuestros productos, nuestros casos de clientes, nuestro correo, nuestro número de WhatsApp y todo nuestro equipo. Incluso señaló lo que faltaba. No decimos en qué ciudad estamos.

Esa sola tarde nos enseñó la lección más importante para medir el AEO. **Que te lean y que te encuentren son dos cosas distintas, y hay que probar las dos.**

## Por qué es difícil medir a los agentes

La mayoría de las herramientas de analítica web se hicieron para personas. Un pequeño script se ejecuta en el navegador del visitante y registra la visita.

Los agentes se escapan de eso. Un estudio de Vercel de 2024 encontró que [ninguno de los grandes rastreadores de IA que midió ejecutaba el JavaScript de las páginas que leía](https://bixaistudio.com/es/blog/como-medir-el-aeo/#source-vercel-2024). Toman el texto y se van, y tu script de analítica nunca corre. Y cuando un agente sí usa un navegador real, se ve como cualquier otro visitante.

Por eso medir el AEO significa mirar en cuatro lugares, y repetir la revisión cada mes.

1.  **¿Te encuentran?**Pregúntales a los asistentes lo que preguntan tus clientes, sin tu nombre.
2.  **¿Te leen bien?**Dale a un asistente tu dirección web y revisa cada dato que responde.
3.  **¿Quién te visita?**Bots de IA en los registros de tu servidor, por tipo: entrenamiento, búsqueda o un cliente preguntando ahora.
4.  **¿Quién llega?**Visitantes enviados por asistentes, en las referencias y etiquetas de tu analítica.

Corrige lo que encontraste y vuelve a preguntar el próximo mes

Cuatro formas de ver si los agentes de IA encuentran, leen y usan tu negocio, repetidas cada mes.

## 1\. ¿Te encuentran? Pregunta por la necesidad

Esta es la prueba que perdimos, y es la que más importa. Los clientes casi nunca escriben tu nombre. Describen lo que necesitan.

Escribe diez preguntas que tus clientes hagan de verdad, **sin el nombre de tu empresa**. Un hotel podría preguntar “hotel tranquilo cerca de Villa de Leyva con cancelación gratis”. Un taller podría preguntar “¿quién repara neveras industriales en Medellín los fines de semana?”

Pruébalo ahora

Cámbiala por una pregunta que hagan tus clientes, sin el nombre de tu empresa:

Abre ChatGPT en una pestaña nueva con tu pregunta lista; allí presiona enviar. Para Gemini, Copilot, Perplexity o Claude, copia la pregunta y pégala. Nada de lo que escribes pasa por nuestro sitio.

En cada respuesta, anota si apareces y dónde: de primero, en algún lugar de la lista o en ninguna parte. Luego **mira quién aparece en tu lugar** y visita sus sitios web. ¿Qué dicen ellos que tú no dices? Cuando miramos, una de las empresas que recomendó ChatGPT anuncia abiertamente el mismo trabajo que hacemos nosotros, con datos estructurados y `llms.txt` incluidos.

Después pregunta una vez más, **por tu nombre**. Si el asistente describe a otra empresa, tienes un problema de nombre. Es más común de lo que parece, y no se arregla solo.

Para que la prueba sea justa, usa un chat temporal o privado, así el asistente no se apoya en lo que recuerda de ti. Una respuesta es una anécdota. Diez preguntas, hechas cada mes, son un patrón.

## 2\. ¿Te leen bien? Pregunta con tu dirección web

Ahora dale al asistente la dirección de tu sitio web y pregúntale qué ofrece tu empresa, dónde está y cómo contactarla.

Esto pone a prueba la base de nuestro primer artículo: datos claros en texto, datos estructurados y un resumen escrito para máquinas. Si la respuesta es incorrecta o pobre, el problema está en tu sitio, y lo puedes corregir. Si la respuesta es correcta, como la nuestra, tu sitio está listo y el problema es que te encuentren.

Lee con atención lo que el asistente no pudo confirmar. ChatGPT nos dijo exactamente lo que un cliente cuidadoso querría saber y no pudo encontrar: nuestra ciudad, nuestro registro como empresa y una prueba independiente de nuestro trabajo con clientes. Es una auditoría gratis, y tomó dos minutos.

## 3\. ¿Quién te visita? Los bots en tus registros

Cada solicitud a tu sitio web deja una línea en el registro del servidor, con el nombre que el visitante se da a sí mismo. Las grandes empresas de IA publican los suyos, y son de tres tipos.

| Tipo | Qué hace | Ejemplos |
| --- | --- | --- |
| Rastreadores de entrenamiento | Recogen páginas que pueden usarse para entrenar modelos de IA | GPTBot (OpenAI), ClaudeBot (Anthropic), CCBot (el archivo abierto de la web de Common Crawl) |
| Rastreadores de búsqueda | Indexan páginas para que un asistente las muestre y las cite | OAI-SearchBot, Claude-SearchBot, PerplexityBot |
| Visitas iniciadas por usuarios | Leen una página porque una persona acaba de preguntar algo | ChatGPT-User, Claude-User, Perplexity-User |

Los nombres y sus propósitos vienen de la documentación de cada empresa: [OpenAI](https://bixaistudio.com/es/blog/como-medir-el-aeo/#source-openai-bots), [Anthropic](https://bixaistudio.com/es/blog/como-medir-el-aeo/#source-anthropic-bots), [Perplexity](https://bixaistudio.com/es/blog/como-medir-el-aeo/#source-perplexity-bots) y [Common Crawl](https://bixaistudio.com/es/blog/como-medir-el-aeo/#source-commoncrawl-ccbot).

La última fila es la que hay que vigilar. Un rastreador de entrenamiento te visita porque tu sitio existe. Una visita iniciada por un usuario ocurre **porque un cliente está preguntando por algo que ofreces, en este momento**. Perplexity aclara que su visitante iniciado por usuarios en general no sigue las reglas de `robots.txt`, porque fue una persona la que pidió la página.

Dos advertencias. Primero, un nombre se puede falsificar. OpenAI, Perplexity y Common Crawl publican las direcciones que usan sus bots, y Anthropic publica una lista para comparar, así que puedes distinguir una visita real de una imitación. Segundo, algunos servicios de alojamiento no muestran registros. El nuestro no lo hace: nuestro sitio funciona en GitHub Pages, así que no podemos ver esta fila. Un servicio como Cloudflare delante de tu sitio puede mostrar el tráfico de bots de IA sin leer registros en bruto. Revisa qué te deja ver tu alojamiento antes de necesitarlo.

## 4\. ¿Quién llega? Visitantes enviados por asistentes

Cuando una persona hace clic en un enlace de la respuesta de un asistente, esa visita sí llega a tu analítica. Busca visitas que vengan de `chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com` y `claude.ai`. Busca también la etiqueta `utm_source=chatgpt.com`. Vimos que ChatGPT la agrega a los enlaces de sus respuestas durante nuestra propia prueba.

Las cifras empiezan pequeñas, pero crecen rápido. Adobe midió que [el tráfico de servicios de IA hacia sitios de comercio minorista en Estados Unidos creció 693,4 % en la temporada de compras de fin de año de 2025](https://bixaistudio.com/es/blog/como-medir-el-aeo/#source-adobe-holiday-2025). Estos visitantes además suelen llegar más decididos, porque el asistente ya hizo la comparación por ellos.

En tu herramienta de analítica, agrupa todas estas fuentes en un solo grupo, para que puedas seguir una sola línea mes a mes.

## Tu tablero mensual

Reúne las cuatro miradas en una sola página y actualízala una vez al mes.

| Qué medir | Cómo | Cómo se ve un buen resultado |
| --- | --- | --- |
| Te encuentran por necesidad | Diez preguntas sin tu nombre | Apareces en más respuestas |
| Te encuentran por nombre | Una pregunta con tu nombre | El asistente te describe a ti, no a otra empresa |
| Te leen bien | Una pregunta con tu dirección web | Todos los datos correctos, nada faltante |
| Visitas de bots de IA | Registros del servidor o un servicio como Cloudflare | Crecen las visitas iniciadas por usuarios |
| Visitas enviadas por asistentes | Referencias y etiquetas en tu analítica | Un aumento constante |

Cinco filas, más o menos una hora al mes. En tres meses sabrás si los agentes te ven y si tus cambios están funcionando.

## Lo que vamos a corregir

Nuestro primer tablero nos baja los humos. **Nos encuentran por necesidad: 0 de 1. Por nombre: 0 de 3. Nos leen bien: 1 de 1.** Nuestro sitio se deja leer. Nuestro nombre se pierde. Así que estamos trabajando para que nos encuentren:

-   **Nuestro propio dominio.** Una dirección en una plataforma compartida dice poco de quién eres.
-   **Nuestra ciudad y los datos de la empresa en cada página,** en el texto y en los datos estructurados.
-   **Otros sitios que hablen de nosotros:** perfiles profesionales, directorios de empresas y artículos. Los asistentes confían en lo que otros dicen de ti, no solo en lo que dices de ti mismo.

El próximo mes haremos las mismas preguntas y publicaremos qué cambió.

## Tu turno

Esta noche, hazle a un asistente una pregunta que hagan tus clientes, sin tu nombre. Mira a quién recomienda.

Si no eres tú, podemos ayudarte. Nuestro diagnóstico de IA incluye una revisión de visibilidad para agentes: si los asistentes te encuentran, qué dicen de ti y qué corregir primero.

## ¿Los agentes entienden tu negocio?

Podemos revisar qué leen hoy de ti los asistentes y agentes de IA, y qué conviene corregir primero.

[Hablemos](https://bixaistudio.com/es/contacto/)[Ver el Diagnóstico de valor en IA](https://bixaistudio.com/es/diagnostico-ia/)

Autor: [Eduardo Toledo](https://www.linkedin.com/in/etechoptimist/), Chief AI Officer (CAIO) · Estrategia, gobernanza y madurez de IA, BixAI Studio

## Fuentes

1.  Vercel, [The rise of the AI crawler](https://vercel.com/blog/the-rise-of-the-ai-crawler) (2024). consultada 2026-12-12
2.  OpenAI, [Overview of OpenAI crawlers](https://developers.openai.com/api/docs/bots) (2026). consultada 2026-12-12
3.  Anthropic, [Does Anthropic crawl data from the web, and how can site owners block the crawler?](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) (2026). consultada 2026-12-12
4.  Perplexity, [Perplexity crawlers](https://docs.perplexity.ai/guides/bots) (2026). consultada 2026-12-12
5.  Common Crawl, [CCBot](https://commoncrawl.org/ccbot) (2026). consultada 2026-12-12
6.  Adobe, [Adobe: Holiday Shopping Season Drove a Record $257.8 Billion Online with Consumers Embracing Generative AI Tools](https://news.adobe.com/news/downloads/pdfs/2026/01/010726-2025-holiday-shopping-season.pdf) (2026). consultada 2026-12-12
