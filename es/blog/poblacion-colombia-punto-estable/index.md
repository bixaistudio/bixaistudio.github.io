# Por qué Colombia quizá nunca llegue a 70 millones de personas | BixAI Studio

Source: https://bixaistudio.com/es/blog/poblacion-colombia-punto-estable/ (language: es). Markdown copy of the page for agents; the HTML page is authoritative.

1.  [Inicio](https://bixaistudio.com/es/)
2.  [Blog](https://bixaistudio.com/es/blog/)
3.  Por qué Colombia quizá nunca llegue a 70 millones de personas

Tema: [Cliodinámica](https://bixaistudio.com/es/blog/tema/cliodinamica/), Sistemas dinámicos

# Por qué Colombia quizá nunca llegue a 70 millones de personas

Publicado 1 de enero de 2027 · 21 min de lectura

_Serie: sistemas dinámicos aplicados a casos reales, entrega 1._

Una ecuación simple me dijo que, a largo plazo, Colombia crecería hasta 70 millones de personas y se quedaría ahí.

La proyección oficial del DANE cuenta otra historia. El país llega a su máximo en 2043, con 56 millones, y después empieza a reducirse.

Entre los dos números hay 14 millones de personas. Son de años distintos, pero quise saber de dónde salía la diferencia.

Trabajo en IA y machine learning, y me apasionan los sistemas dinámicos, las matemáticas de lo que cambia con el tiempo. Quiero usarlos en preguntas sociales y en otros casos reales, junto con dos herramientas más: **IA/ML y modelos multiagente**. Este es el primer caso, y elegí algo cercano.

La búsqueda me llevó a tres lugares. Dos están en este artículo: **menos nacimientos** y **la migración**. El tercero es **la edad**, y mi modelo no puede verla.

Estos son los números que vas a encontrar en el camino:

| Número | Qué es | Cuándo |
| --- | --- | --- |
| **53 millones** | La población real | Hoy (2025) |
| **56 millones** | El máximo que espera el DANE | 2043 |
| **70 millones** | Mi modelo, si sigue la tendencia pasada | Largo plazo, después de 2100 |
| **63 millones** | Mi modelo, con los nacimientos, las muertes y la migración de 2025 | Largo plazo, después de 2100 |
| **59 millones** | Lo mismo, sin migración | Largo plazo, después de 2100 |

Los tres últimos son escenarios de un modelo muy simple, no un pronóstico.

## Una ecuación con freno

Empecé con una pregunta distinta de la habitual. No cuántos somos, sino qué tan rápido estamos cambiando.

Eso es lo que responde una ecuación diferencial: qué tan rápido cambia el número, según dónde estás ahora.

La más simple es esta:

$$
\frac{dx}{dt} = r\,x
$$

Aquí $x$ es la población, $dx/dt$ es cuántas personas se suman por año y $r$ es la tasa de crecimiento.

Más personas, más bebés, más crecimiento. Si tomo solo el primer punto y el último (15,6 millones en 1960 y 53,4 millones en 2025), la tasa promedio es 1,9 % por año.

Pero el promedio esconde la historia. En 1961 Colombia creció 3,1 %. En 2025 creció 1,0 %. La tasa no es constante, así que el modelo exponencial no sirve aquí. Cuando lo ajusto a los 66 años de datos, el error típico es de 1,62 millones de personas. (Los detalles del ajuste están en las [notas técnicas](https://bixaistudio.com/es/blog/poblacion-colombia-punto-estable/#notas-t%C3%A9cnicas).)

El modelo logístico agrega un freno:

$$
\frac{dx}{dt} = r\,x\left(1 - \frac{x}{K}\right)
$$

Cuando $x$ es pequeño, la parte entre paréntesis está cerca de 1 y el crecimiento es casi exponencial. Cuando $x$ se acerca a $K$, esa parte se acerca a cero y la población se estabiliza. Ajustado a los mismos datos, da $r$ = 3,6 % y $K$ = 70,2 millones, y el error típico baja a 0,27 millones.

Una advertencia: a $K$ se le suele llamar “capacidad de carga”, como si fuera un límite físico de tierra o de comida. Aquí no la leo así. En Colombia la gente no tiene menos hijos porque la tierra esté llena. Para mí, $K$ es solo el nivel en el que se estabilizaría la tendencia pasada.

Y no es un número sólido. Si ajusto el mismo modelo solo con datos hasta 2000, obtengo 79 millones. Con datos hasta 2019, obtengo 67 millones. Así que 70 es un buen resumen del pasado, pero una predicción débil.

## Todos los caminos terminan en el mismo lugar

Con esa ecuación pude dibujar el futuro desde cualquier punto de partida y ver dónde termina cada camino.

Todos los comienzos terminan en el mismo nivel

Gráfico: Línea de fase. La velocidad de cambio es cero en 0 y en 70 millones, y positiva entre los dos. Las flechas suben entre 0 y 70 millones y bajan por encima de 70 millones, así que 70 millones es estable y 0 es inestable.

Gráfico: Campo de direcciones de 1960 a 2100. Las líneas que empiezan en 5, 16, 30 y 88 millones se acercan todas a 70 millones. Los datos reales de Colombia, de 16 millones en 1960 a 53 millones en 2025, siguen al modelo.

Modelo: ajuste logístico a los datos de población del Banco Mundial, de 1960 a 2025. Las líneas azules delgadas son puntos de partida imaginarios.

Aquí hay dos dibujos, y dicen lo mismo.

**Primero, la línea de fase.** La curva azul es la velocidad de cambio para cada tamaño de población. Donde la curva es positiva, la población crece y la flecha sube. Donde es negativa, la flecha baja. Donde cruza el cero, nada se mueve. Esos son los puntos de equilibrio.

**Después, el campo de direcciones.** En cada año y para cada población, dibujo una flecha pequeña con la pendiente $dx/dt$. Una solución es solo una línea que sigue las flechas. Las líneas azules empiezan en lugares distintos, y todas terminan en el mismo nivel. La línea naranja son los datos reales.

## Una pelota y un tazón

¿Por qué todos los caminos terminan en 70 millones y ninguno en cero?

Piensa en una pelota. En la cima de una colina, un empujón pequeño la aleja. En el fondo de un tazón, vuelve. En este modelo, el cero es la cima de la colina y los 70 millones son el fondo del tazón. Eso es lo que significa “estable”.

Pero “estable” no significa rápido. Cerca del fondo, la mitad de un empujón tarda unos 19 años en desaparecer. En población, un choque te acompaña durante una generación.

Y Colombia estaba a punto de recibir uno.

## Entonces llegó el empujón

El empujón fue la migración desde Venezuela. Los números de [Migración Colombia](https://www.bloomberglinea.com/2021/10/26/migrantes-venezolanos-en-colombia-aumentaron-de-23573-a-18-millones-en-7-anos/) muestran lo rápido que fue:

| Año | Venezolanos en Colombia |
| --- | --- |
| 2014 | 23.573 |
| 2016 | 53.747 |
| 2017 | 403.702 |
| 2018 | 1.174.743 |
| 2019 | 1.771.237 |
| 2023 | [2.875.743](https://www.eluniversal.com.co/colombia/mas-de-28-millones-de-venezolanos-residen-en-colombia-segun-el-gobierno-ID9656864) |
| Enero de 2026 | [2.841.048](https://www.uniminutoradio.com.co/a-un-ano-de-la-salida-de-maduro-por-que-los-mas-de-28-millones-de-venezolanos-en-colombia-no-estan-regresando-en-masa-a-su-pais/) |

Para ver el efecto, ajusté otra vez el modelo logístico, pero solo con datos hasta 2014. Eso es lo que esperaba la tendencia antes de la migración. Luego lo comparé con lo que pasó.

Los años de la llegada de venezolanos rompieron la desaceleración

Gráfico: Crecimiento de la población por año. Los datos bajan de 1,4 % en 2005 a 0,9 % en 2015, saltan a 1,9 % en 2018 y vuelven a 1,0 % en 2025. El modelo que solo vio datos hasta 2014 baja despacio de 1,5 % a 0,9 %.

La línea naranja son los datos, y llega hasta 2025. La línea discontinua es un modelo que aprendió solo de los años anteriores a la migración, hasta 2014. Por eso muestra lo que podíamos esperar sin la migración.

En 2014, la población estaba 0,46 millones _por debajo_ de ese modelo. En 2019 estaba 0,30 millones _por encima_. Es un cambio de casi 0,8 millones de personas en cinco años. No puedo decir que todo sea migración, porque los nacimientos y las muertes también cambiaron. Pero el salto ocurre en los mismos años de la llegada.

No uso los años posteriores a 2019 para esta comparación, porque ahí la serie del Banco Mundial es menos confiable. Explico por qué en [lo que el modelo deja fuera](https://bixaistudio.com/es/blog/poblacion-colombia-punto-estable/#lo-que-el-modelo-deja-fuera).

Ahora ponemos la migración en la ecuación, como un número de personas $m$ que llegan cada año:

$$
\frac{dx}{dt} = r\,x\left(1 - \frac{x}{K}\right) + m
$$

Esta es la parte que me parece útil:

-   **Si llegan personas una vez y luego no llegan más**, $m$ vuelve a cero. La pelota se movió, pero el tazón es el mismo. El punto estable no cambia.
-   **Si llegan personas todos los años**, se mueve el tazón, y el punto estable sube.

Por eso, para planear a largo plazo, la pregunta importante no es solo cuántas personas llegaron. Es cuántas seguirán llegando, o yéndose.

## Los nacimientos que ocultaron la caída

El DANE publicó cuántos nacimientos fueron de madres de Venezuela. Los quité del total para ver el resto:

La migración ocultó parte de la caída y luego la aumentó

Gráfico: Nacimientos según el origen de la madre, en miles. 2019: 37 de Venezuela y 605 de otras madres. 2020: 67 de Venezuela y 563 de otras madres. 2023: 30 de Venezuela y 485 de otras madres.

Datos: DANE. Incluye a madres que viven en Venezuela. El dato de 2023 se calcula con la proporción publicada de 5,9 %; el de 2020 es preliminar.

Aquí pasan dos cosas:

-   **De 2019 a 2020**, el total de nacimientos cayó 2 %. Sin las madres de Venezuela, cayó 7 %. La migración estaba ocultando la caída.
-   **De 2020 a 2023**, los nacimientos de madres venezolanas bajaron de unos 67.000 a 30.000. Eso es el 32 % de la caída total en esos años.

Así que primero la migración suavizó la caída, y después la hizo parecer más rápida.

Cuidado con este dato. El número de 2020 es preliminar, y el de 2023 es un cálculo mío a partir del 5,9 % que publicó el DANE. Además, el DANE identifica a estas madres por el tipo de documento (documentos venezolanos o el antiguo permiso PE). Muchas personas cambiaron después al nuevo permiso PPT. Mi sospecha es que algunas madres ahora se cuentan en el otro grupo, así que la caída real puede ser menor.

También hay un buen estudio sobre esto. [Amuedo-Dorantes, Ibáñez, Rozo y Traettino](https://docs.iza.org/dp16170.pdf) encontraron que las familias venezolanas que recibieron el permiso PEP tenían menos probabilidad de tener un hijo pequeño: 3,9 puntos porcentuales menos en el caso de niños menores de un año. Su explicación es que las mujeres podían trabajar legalmente y tenían mejor acceso a servicios de salud. Así que la migración no es una forma simple de “arreglar” la natalidad.

## Un hijo por mujer

La migración explicaba solo una parte de la caída. ¿De verdad está cayendo la natalidad? Sí. Y va rápido.

Los nacimientos menos las muertes cayeron 63 % en nueve años

Gráfico: Nacimientos y muertes en Colombia, en miles por año. Los nacimientos bajan de 648 en 2016 a 442 en 2025. Las muertes suben de 223 a 284, con un pico de 363 en 2021. La diferencia pasa de 424 a 157.

Datos: DANE, Estadísticas Vitales, cifras definitivas de 2016 a 2025. Las muertes no incluyen las fetales.

| Año | Nacimientos | Muertes | Nacimientos menos muertes | Hijos por mujer |
| --- | --- | --- | --- | --- |
| 2016 | 647.521 | 223.078 | 424.443 | 1,7 |
| 2019 | 642.660 | 244.355 | 398.305 | 1,6 |
| 2021 | 616.914 | 363.089 | 253.825 | 1,5 |
| 2023 | 515.549 | 268.411 | 247.138 | 1,2 |
| 2024 | 453.901 | 275.778 | 178.123 | 1,1 |
| 2025 | 441.537 | 284.254 | 157.283 | 1,0 |

_Fuente: [DANE, Estadísticas Vitales, septiembre de 2026](https://www.dane.gov.co/files/operaciones/EEVV/2026/24-sep-2026/bol-EEVV-Isem2026pr.pdf). La resta es mía. 2021 incluye las muertes de la pandemia._

Para comparar, una población necesita [cerca de 2,1 hijos por mujer](https://www.un.org/esa/sustdev/natlinfo/indicators/methodology_sheets/demographics/total_fertility_rate.pdf) para reemplazarse, si no hay migración. A eso se le llama nivel de reemplazo. ¿Por qué no exactamente 2? Dos hijos reemplazan a sus dos padres. El 0,1 adicional está ahí porque nacen un poco más de niños que de niñas, y porque algunos mueren antes de poder ser padres. Colombia, con 1,0, está en menos de la mitad.

Aquí también hay una buena noticia. Menos adolescentes están teniendo hijos. Entre las jóvenes de 15 a 19 años, la tasa pasó [de 63,6 a 27,8 nacimientos por cada 1.000](https://www.elpais.com.co/colombia/dane-confirma-minimo-historico-la-fecundidad-en-colombia-cae-a-10-hijo-por-mujer-de-las-mas-bajas-del-mundo-0509.html). Así que “menos nacimientos” no es solo un problema. Una parte es un logro.

Y en los primeros siete meses de 2026, los nacimientos subieron 1,5 %. Las muertes subieron 4,8 %, así que la diferencia entre los dos se sigue cerrando. Yo esperaría más datos antes de decir que la tendencia cambió.

## El tazón se mueve

Entonces volví a mis 70 millones y vi el problema. El modelo había aprendido del pasado, de 1960 a 2025. En esos años, las familias tenían más hijos que hoy.

Por eso el modelo todavía espera mucho crecimiento. Para 2025, espera 462.000 personas más en un año.

Los nacimientos y las muertes de 2025 cuentan otra historia. Hubo 441.537 nacimientos y 284.254 muertes, así que el país ganó solo 157.000 personas.

Ahora actualizo el modelo con ese número. **Dentro de él cambia una sola cosa: la tasa de crecimiento $r$.** La bajo hasta que el modelo da 157.000 personas para 2025. Pasa de 3,6 % a 3,1 % por año. (Esta es la tasa cuando sobra espacio, por eso es más alta que el crecimiento real de hoy.)

**El freno sigue igual.** En el modelo, el crecimiento se hace más lento cuando hay más personas, y esa parte no la cambio. En la fórmula, el freno es $r/K$.

Con un $r$ menor y el mismo freno, $K$ también tiene que ser menor. La población sigue creciendo, pero más despacio, y se estabiliza cerca de **59 millones**, no de 70.

Ahora agrego la migración. Aquí $r$ y el freno no cambian. Solo sumo un número fijo de personas cada año. [Los datos del Banco Mundial para 2025](https://data.worldbank.org/indicator/SM.POP.NETM?locations=CO) dicen que llegaron 129.000 personas más de las que se fueron. Con nacimientos, muertes y migración juntos, el país gana 286.000 personas. Es más que 157.000, pero menos que 462.000. Si cada año llega el mismo número de migrantes, la población se estabiliza cerca de **63 millones**.

(La serie del Banco Mundial dice 539.000 personas para 2025, no 286.000. Explico la diferencia en [lo que el modelo deja fuera](https://bixaistudio.com/es/blog/poblacion-colombia-punto-estable/#lo-que-el-modelo-deja-fuera).)

El mismo país y la misma ecuación, con otros nacimientos y otra migración

Gráfico: Población de Colombia hasta 2025 y tres futuros posibles. Desde los 53 millones de hoy, la tendencia pasada se estabiliza cerca de 70 millones, los nacimientos y la migración de 2025 cerca de 63 millones, y los nacimientos de 2025 sin migración cerca de 59 millones.

Todas las líneas empiezan hoy, con 53 millones de personas. Solo cambian los nacimientos y la migración. Los números de la derecha son los niveles a los que se acercan después de 2100. La línea hasta 2025 son datos del Banco Mundial. El resto son escenarios de un modelo simple, no un pronóstico. El eje vertical empieza en 30 millones.

Esa es la idea principal de este artículo: **cuando cambian los nacimientos o la migración, también cambia el nivel futuro.** En el dibujo de las flechas, el punto estable estaba en 70. Ahora está más abajo, en 59 o en 63.

El cambio es lento. Estas son las mismas tres líneas, junto a la proyección del DANE:

| Año | Tendencia anterior | Nacimientos y muertes de 2025, con migración | Nacimientos y muertes de 2025, sin migración | DANE |
| --- | --- | --- | --- | --- |
| 2043 | 60,3 millones | 57,5 millones | 55,7 millones | 56,0 millones (máximo) |
| 2070 | 66,1 millones | 60,8 millones | 57,6 millones | cerca de 50 millones |
| 2100 | 68,8 millones | 62,3 millones | 58,5 millones | (termina en 2070) |
| Largo plazo | 70,2 millones | 63,1 millones | 59,1 millones | (termina en 2070) |

En 2043, la línea sin migración está muy cerca del DANE. Después se separan, porque el DANE espera un descenso y mi modelo no puede mostrarlo.

Y hay un número que no necesita un modelo. En 2025 hubo 157.283 más nacimientos que muertes. Por eso, si en un año **se van 157.000 personas más de las que llegan**, el crecimiento de ese año sería cercano a cero. Para mí este es el número más práctico del artículo, porque no depende del freno ni de ninguna curva.

## Lo que el modelo deja fuera

Esta parte es importante, porque un buen ajuste puede engañarte.

**No puede subir y luego bajar.** El DANE proyecta [un máximo de 56.048.194 personas en 2043](https://www.semana.com/economia/articulo/colombia-tendra-su-poblacion-mas-alta-en-2043-pero-luego-se-reducira-asi-impactara-el-consumo-y-la-produccion/202500/), y cerca de 50 millones para 2070. Un modelo con una sola variable y parámetros fijos nunca puede hacer eso, porque las flechas de cada nivel siempre apuntan en la misma dirección. Para tener un pico necesitas otra variable, como la edad. Hoy hay muchos adultos que tuvieron pocos hijos. Cuando envejezcan, las muertes subirán aunque no cambie nada más.

**El freno es un supuesto.** Lo tomé del pasado, y mueve mucho el resultado: con un freno dos veces más fuerte, los 59 millones pasan a 56, y con uno dos veces más débil, a 65. (La prueba completa está en las [notas técnicas](https://bixaistudio.com/es/blog/poblacion-colombia-punto-estable/#son-s%C3%B3lidos-los-59-millones).) También dice que el crecimiento se frena _porque_ hay más personas, y esa no es la razón real por la que las familias tienen menos hijos.

**El Banco Mundial y el DANE no coinciden en los nacimientos.** Lo puedes ver si revisas mis números. La serie del Banco Mundial crece 539.000 personas en 2025, pero los nacimientos menos las muertes más la migración dan solo 286.000. La diferencia es de unas 253.000 personas.

La razón son los nacimientos. El Banco Mundial usa las estimaciones de las Naciones Unidas, y estas no incluyen la caída reciente:

| 2024 | Banco Mundial | DANE |
| --- | --- | --- |
| Nacimientos | cerca de 701.000 ([13,25 por cada 1.000 personas](https://data.worldbank.org/indicator/SP.DYN.CBRT.IN?locations=CO)) | [453.901](https://www.dane.gov.co/files/operaciones/EEVV/2026/24-sep-2026/bol-EEVV-Isem2026pr.pdf) |
| Hijos por mujer | 1,6 | 1,1 |

Son 247.000 nacimientos de diferencia en 2024, casi lo mismo que los 253.000 de 2025. En 2016 las dos fuentes estaban cerca, y la distancia creció cada año desde 2018.

Uso el DANE porque cuenta los nacimientos registrados, mientras que el número de las Naciones Unidas es una estimación. Algunos nacimientos y muertes no se registran, pero en 2018 la cobertura de los nacimientos estaba [entre 90 % y 99 %](https://unstats.un.org/unsd/demographic-social/products/dyb/documents/metadata/2023/Colombia-2023-VT-Metadata.pdf). Eso no alcanza para explicar 250.000.

¿Qué significa esto para los resultados? Los 59 y los 63 millones no cambian, porque ya usan el DANE. Pero dependen de esa decisión. Con los nacimientos que hay detrás de la serie del Banco Mundial, serían cerca de 68 y 72 millones. También significa que la población de hoy podría ser un poco menor que 53,4 millones.

**Nadie está seguro sobre la migración.** Para 2022, los números de la ONU que usa el Banco Mundial dicen que Colombia ganó 183.000 personas. [Una estimación de CERAC, citada por el Banco de la República](https://www.banrep.gov.co/en/node/63415), dice que perdió cerca de 550.000, sin contar la migración irregular. Hasta el signo es distinto. Y los dos números son más grandes que los 157.000 que mencioné antes.

**Un buen ajuste no es una prueba.** Muchas curvas con forma de S se pueden ajustar a estos datos. El modelo describe la desaceleración, pero no la explica.

## Lo que les diría a quienes planean

Si tuviera que sentarme con quienes hacen planes de largo plazo, esto es lo que les diría. Son mis conclusiones a partir del modelo y de las fuentes, no recomendaciones oficiales.

1.  **Planea con escenarios.** Escribe qué nacimientos y qué migración estás suponiendo, y revísalo cada año. El propio DANE movió el inicio del descenso de [2052](https://www.banrep.gov.co/en/node/63415) a 2044 en su nueva proyección.
2.  **Mira las edades, no solo el total.** Las personas mayores de 60 años pasan de 13,2 % en 2018 a 24,6 % en 2050, y los menores de 15 años pasan de 25,2 % a 13,6 %, [según el DANE](https://www.dane.gov.co/files/censo2018/proyecciones-de-poblacion/Nacional/NotaTecnica-PPED-jul2025.pdf). El dinero, los docentes y los edificios tienen que pasar de un grupo al otro, y eso toma años.
3.  **Aprovecha el tiempo que da la migración.** Cerca del 65 % de los migrantes venezolanos tiene entre 12 y 45 años. Pero el 85,7 % de los trabajadores era informal en el estudio del PNUD. En su escenario de inclusión acelerada, la [brecha fiscal anual pasa de 2,6 billones de pesos en 2023 a 0,6 billones en 2028](https://www.undp.org/sites/g/files/zskgke326/files/2024-10/undp_co_pub_costos_contribucion_inclusion_socioeconomica_migrantes_oct17_2024.pdf). Los empleos formales hacen la diferencia.
4.  **Sé realista con los pagos por tener hijos.** [Una revisión de 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12206145/) encontró que las ayudas en dinero fueron la política más influyente, pero los resultados cambian mucho entre países. Para Japón, su modelo da una probabilidad de 29 % de revertir el descenso para 2035 con las ayudas actuales. Puede ayudar, pero yo no construiría el sistema de pensiones sobre eso.
5.  **Piensa por región.** Bogotá tiene 0,8 hijos por mujer y Caldas 0,7. La Guajira tiene 1,8 y Vaupés 2,0. En Colombia no hay un solo tazón, hay muchos.
6.  **Mide quién llega y quién se va.** Hoy las fuentes ni siquiera coinciden en quiénes son más, los que llegan o los que se van.

## Hacia dónde sigue esta historia

Esta forma de mirar un país tiene nombre: cliodinámica. Usa matemáticas y datos para estudiar cómo cambian las sociedades. La población es una de sus piezas básicas. En [_Secular Cycles_](https://peterturchin.com/books/secular-cycles), por ejemplo, Peter Turchin y Sergey Nefedov conectan el crecimiento de la población con la competencia entre élites y con la inestabilidad política.

En este artículo tengo una sola variable, así que puedo hablar de un nivel y de su estabilidad. Este es el plan para los siguientes:

-   **Más variables.** Con dos, la línea de fase se convierte en un plano de fase, y pueden aparecer ciclos. Ahí es donde la historia empieza a verse interesante.
-   **Machine learning.** Usar datos para aprender las partes de la ecuación que aquí tuve que suponer, como el freno.
-   **Modelos multiagente.** En este artículo todos son iguales. Con agentes, cada persona o familia puede tomar sus propias decisiones: tener un hijo, mudarse, votar.

## El número con el que empecé

Empecé con una ecuación y un número: 70 millones. Parecía una respuesta. Luego miré los nacimientos y las muertes de 2025, y el número bajó a 59. Sumé a las personas que llegan cada año, y subió a 63. El freno era el mismo. Lo que cambió fueron los nacimientos, las muertes y la migración que puse.

Un plan de colegios, pensiones u hospitales necesita un número como ese. Alguien lo calcula un día, con las familias de ese día. Si nadie lo revisa, las familias siguen cambiando y el número se queda quieto.

Por eso no me quedo con los 70 millones. Me quedo con la imagen del tazón: mientras miramos la pelota, el tazón también se mueve.

## Notas técnicas

Para quien quiera revisar los cálculos, o repetirlos.

### El ajuste

| Modelo | r | K | Error típico (RMSE) |
| --- | --- | --- | --- |
| Exponencial | 0,0170 | no tiene | 1,62 millones |
| Logístico | 0,0362 | 70,2 millones | 0,27 millones |

### Dibuja el campo de direcciones

Puedes hacerlo con pocas líneas:

```
import numpy as np
import matplotlib.pyplot as plt

r, K = 0.0362, 70.2
f = lambda x: r * x * (1 - x / K)

T, X = np.meshgrid(np.linspace(1960, 2100, 24), np.linspace(2, 90, 18))
plt.quiver(T, X, np.ones_like(X), f(X), angles="xy", color="gray")
plt.axhline(K, ls=":")
plt.xlabel("año"); plt.ylabel("millones")
plt.show()
```

### Por qué un punto es estable y el otro no

Supón que estás en un equilibrio $x^*$ y algo te empuja un poco, una distancia $u$. Cerca de ese punto:

$$
\frac{du}{dt} \approx f'(x^*)\,u
$$

Si $f'(x^*)$ es negativo, el empujón se hace más pequeño con el tiempo y vuelves. Si es positivo, el empujón crece y te alejas. Para el modelo logístico:

$$
f'(x) = r\left(1 - \frac{2x}{K}\right)
$$

| Equilibrio | $f'(x^*)$ | Resultado |
| --- | --- | --- |
| $x^* = 0$ | +0,0362 | inestable, como una pelota en una colina |
| $x^*$ = 70,2 millones | −0,0362 | estable, como una pelota en un tazón |

El tamaño del número también es útil. Cerca del punto estable, la mitad de un empujón desaparece en $\ln(2)/0{,}0362 \approx 19$ años.

### La ecuación con la migración

El modelo básico mezcla nacimientos, muertes y migración en un solo $r$. Vamos a separarlos:

$$
\frac{dx}{dt} = a\,x - c\,x^2 + m
$$

-   $a$ son los nacimientos menos las muertes cuando sobra espacio
-   $c$ es el freno. Lo dejo fijo desde el primer ajuste, $c = r/K = 0{,}000516$
-   $m$ es la migración neta, en millones por año

El punto estable es donde esto da cero. Hace el mismo trabajo que $K$ en el primer modelo:

$$
x^* = \frac{a + \sqrt{a^2 + 4cm}}{2c}
$$

Cuando no hay migración, $a$ es lo mismo que $r$ en el primer modelo. Ahora elijo $a$ para que el modelo dé el crecimiento natural real de 2025, que es 0,29 % de la población. Para $m$, uso las 129.139 personas de 2025.

Con la tendencia anterior, $a$ es 3,6 % al año. Con los nacimientos y las muertes de 2025, baja a 3,1 %. Parece un cambio pequeño, pero mueve el punto estable 11 millones de personas.

También probé dos casos más, en los que los nacimientos caen todavía más:

| Escenario | Nivel estable, sin migración | Nivel estable, +129.000 al año |
| --- | --- | --- |
| Tendencia anterior, de 1960 a 2025 | 70,2 millones | (ya está dentro de la tendencia) |
| Nacimientos y muertes de 2025 | 59,1 millones | 63,1 millones |
| Nacimientos iguales a las muertes hoy | 53,4 millones | 57,8 millones |
| Crecimiento natural de −0,3 % | 47,6 millones | 52,4 millones |

Todos estos puntos son estables. La pendiente es negativa en todos los casos. Lo que cambia es _dónde_ están. Esa es la lección para mí: **estable no significa fijo**.

El mismo resultado se ve en la siguiente figura. No tiene años. Muestra cuántas personas se suman por año para cada tamaño de población:

Menos crecimiento hoy significa un nivel final más bajo

Gráfico: Personas que se suman por año para cada tamaño de población. Tres líneas empiezan en los 53,4 millones de hoy, con 462, 286 y 157 mil personas más por año, y llegan a cero en 70, 63 y 59 millones.

En horizontal: población, en millones. Son escenarios de un modelo, no un pronóstico ni un límite fijo. Datos: Banco Mundial y DANE. El freno es el mismo en las tres curvas.

Cada línea empieza en la población de hoy. Cuando hay más personas, se suman menos. Cuando la línea toca el cero, los nacimientos, las muertes y la migración están en equilibrio, y ese es el punto estable. Una línea que empieza más abajo toca el cero antes.

### ¿Son sólidos los 59 millones?

Quise saber cuánto depende este número de mis decisiones, así que las cambié:

| Qué cambié | Sin migración | +129.000 al año |
| --- | --- | --- |
| Ajuste con datos hasta 1990, 2000, 2010, 2014 o 2019 | de 58,6 a 60,2 millones | de 62,3 a 64,8 millones |
| Freno $c$ dos veces más fuerte | 56,3 millones | 58,4 millones |
| Freno $c$ dos veces más débil | 64,8 millones | 71,8 millones |

Los años que uso para el ajuste casi no importan. El freno importa mucho. Hay una razón simple. Sin migración, la fórmula queda así:

$$
\begin{aligned} x^* = {} & \text{población de hoy} \\ & + \frac{\begin{gathered} \text{tasa de crecimiento} \\[-0.3em] \text{natural de hoy} \end{gathered}}{c} \end{aligned}
$$

Es decir, el modelo te dice: “estás aquí, y este es el espacio que te queda”. Cuando los nacimientos caen, ese espacio se hace más pequeño.

### Código y datos

El código y los datos están en tres notebooks [en GitHub](https://github.com/etechoptimist/cliodynamics/tree/main/01-colombia-population): el método de Euler, el campo de direcciones y el análisis de migración y nacimientos. El tercero también tiene un caso extremo que dejé fuera de este artículo: una bifurcación, en la que el punto estable desaparece. Los datos de población son la serie `SP.POP.TOTL` del Banco Mundial, de 1960 a 2025.

### Para aprender más

-   Steven Strogatz, _Nonlinear Dynamics and Chaos_, capítulos 1 y 2
-   Peter Turchin y Sergey Nefedov, _Secular Cycles_, Princeton University Press

## ¿Cuándo fue la última vez que alguien revisó los supuestos de tu plan?

Podemos revisar tus datos y los supuestos detrás de tus decisiones de largo plazo, y mostrarte dónde pueden ayudar la IA y un modelo.

[Hablemos](https://bixaistudio.com/es/contacto/)[Ver el Diagnóstico de valor en IA](https://bixaistudio.com/es/diagnostico-ia/)

Autor: [Eduardo Toledo](https://www.linkedin.com/in/etechoptimist/), Chief AI Officer (CAIO) · Estrategia, gobernanza y madurez de IA, BixAI Studio

## Fuentes

1.  Banco Mundial, [Population, total: Colombia (SP.POP.TOTL)](https://data.worldbank.org/country/colombia) (2026). consultada 2027-01-01
2.  Banco Mundial, [Net migration: Colombia (SM.POP.NETM), based on UN World Population Prospects](https://data.worldbank.org/indicator/SM.POP.NETM?locations=CO) (2026). consultada 2027-01-01
3.  Banco Mundial, [Birth rate, crude: Colombia (SP.DYN.CBRT.IN)](https://data.worldbank.org/indicator/SP.DYN.CBRT.IN?locations=CO) (2026). consultada 2027-01-01
4.  DANE, [Estadísticas Vitales, boletín de septiembre de 2026](https://www.dane.gov.co/files/operaciones/EEVV/2026/24-sep-2026/bol-EEVV-Isem2026pr.pdf) (2026). consultada 2027-01-01
5.  DANE, [Caracterización de la fecundidad en mujeres procedentes de Venezuela](https://www.dane.gov.co/files/investigaciones/poblacion/informes-estadisticas-sociodemograficas/2021-12-22-caracterizacion-fecundidad-en-mujeres-procedentes-de-venezuela.pdf) (2021). consultada 2027-01-01
6.  DANE, [Estadísticas Vitales, boletín de nacimientos de diciembre de 2024](https://www.dane.gov.co/files/operaciones/EEVV/2024/19-dic-2024/bol-EEVV-Nacimientos-2024pr.pdf) (2024). consultada 2027-01-01
7.  DANE, [Proyecciones de población: nota técnica](https://www.dane.gov.co/files/censo2018/proyecciones-de-poblacion/Nacional/NotaTecnica-PPED-jul2025.pdf) (2025). consultada 2027-01-01
8.  IZA, [More Benefits, Fewer Children: How Regularization Affects Immigrant Fertility](https://docs.iza.org/dp16170.pdf) (2023). consultada 2027-01-01
9.  PNUD Colombia, [Costos y contribuciones de la inclusión socioeconómica de migrantes](https://www.undp.org/sites/g/files/zskgke326/files/2024-10/undp_co_pub_costos_contribucion_inclusion_socioeconomica_migrantes_oct17_2024.pdf) (2024). consultada 2027-01-01
10.  The Lancet Regional Health, Western Pacific, [Reversing fertility decline in Japan with foreign pro-natalist policies, 1990–2035](https://pmc.ncbi.nlm.nih.gov/articles/PMC12206145/) (2025). consultada 2027-01-01
11.  Naciones Unidas, [Total fertility rate: methodology sheet](https://www.un.org/esa/sustdev/natlinfo/indicators/methodology_sheets/demographics/total_fertility_rate.pdf).
12.  Banco de la República, [Recent Demographic Changes and Population Aging](https://www.banrep.gov.co/en/node/63415).
