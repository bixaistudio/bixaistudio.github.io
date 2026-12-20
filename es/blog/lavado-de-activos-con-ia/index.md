# Lavado de activos: cómo ver lo que ninguna regla te dice que busques | BixAI Studio

Source: https://bixaistudio.com/es/blog/lavado-de-activos-con-ia/ (language: es). Markdown copy of the page for agents; the HTML page is authoritative.

1.  [Inicio](https://bixaistudio.com/es/)
2.  [Blog](https://bixaistudio.com/es/blog/)
3.  Lavado de activos: cómo ver lo que ninguna regla te dice que busques

Tema: [Fraude y AML](https://bixaistudio.com/es/blog/tema/fraude-aml/)

# Lavado de activos: cómo ver lo que ninguna regla te dice que busques

Publicado 20 de diciembre de 2026 · 3 min de lectura

Una empresa de pagos nos hizo una pregunta antes de invertir en una herramienta: ¿bastan los datos que ya tenemos para detectar patrones de lavado de activos?

La pregunta tenía una trampa: quien lava activos no se queda quieto. Cuando una regla lo detecta, cambia la forma de hacerlo.

Así que no buscamos “el lavado”. Buscamos **lo que no se comporta como el resto**, y luego le explicamos a una persona por qué.

## 1\. Mirar comportamientos, no transacciones sueltas

Una transacción sola casi nunca dice nada. Un patrón sí. Agrupamos los movimientos por cliente y por día, y construimos señales para las formas conocidas de lavado:

-   **Fraccionamiento:** muchas operaciones justo por debajo del monto que obliga a reportar.
-   **Entrar y salir rápido:** dinero que entra, casi no se usa y sale enseguida.
-   **Cobro por terceros:** una persona deposita y otra cobra.

## 2\. Encontrar lo raro y ordenarlo

Un modelo de detección de anomalías marca los días que se salen de lo normal. Luego un segundo paso agrupa esas alertas por tipo, para que el analista sepa si está mirando un posible fraccionamiento o un cobro por terceros. Una alerta con nombre se investiga más rápido que una alerta sola.

## 3\. Explicar cada alerta

Un analista no puede llevarle a un regulador “el modelo dijo que sí”. Por eso cada alerta muestra qué señales pesaron más en la decisión, por ejemplo cuántas operaciones quedaron cerca del umbral. La persona decide; el modelo le muestra dónde mirar.

## 4\. Vigilar el modelo después de lanzarlo

Este es el paso que más se olvida. Un modelo antilavado no falla con un error en pantalla. Falla en silencio: los datos cambian, los delincuentes cambian, y las alertas dejan de significar lo mismo. Montamos monitoreo de deriva de datos y un registro de cada versión del modelo, para notar ese cambio a tiempo y volver a entrenar con orden.

## Lo que construimos

Un sistema que marca los comportamientos inusuales, los ordena por tipo, los explica y se vigila a sí mismo, orientado a detectar lo sospechoso más temprano.

Hoy las alertas llegan agrupadas por tipo y con su explicación, así el analista empieza por las más claras. Y cada versión del modelo queda registrada, de modo que el equipo puede ver cuándo los datos empiezan a cambiar.

## Notas técnicas

Si quieres el detalle técnico, lo escribimos en dos artículos en inglés: [deriva de datos](https://medium.com/@etechoptimist/detecting-data-drift-in-anti-money-laudering-with-nannyml-55c888c6b206) y [cuándo un modelo AML empieza a fallar](https://medium.com/@etechoptimist/mlops-in-action-when-an-aml-model-starts-to-fail-and-how-to-detect-it-065ded4939d4).

## Tu turno

Pregúntale a tu equipo de cumplimiento cuántas alertas de la semana pasada pudieron explicar en una frase. Si la respuesta es “pocas”, podemos ayudarte. Nuestro diagnóstico de IA revisa tus datos, tus alertas y por dónde empezar.

## ¿Tu equipo puede explicar sus alertas?

Podemos revisar tus datos y tus alertas, y mostrarte por dónde empezar a detectar patrones de fraude y lavado de activos con IA.

[Hablemos](https://bixaistudio.com/es/contacto/)[Ver el Diagnóstico de valor en IA](https://bixaistudio.com/es/diagnostico-ia/)

Autor: [Eduardo Toledo](https://www.linkedin.com/in/etechoptimist/), Chief AI Officer (CAIO) · Estrategia, gobernanza y madurez de IA, BixAI Studio
