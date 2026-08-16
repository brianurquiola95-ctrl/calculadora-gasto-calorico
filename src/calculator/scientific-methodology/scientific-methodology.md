# Metodología científica — Calculadora de gasto energético

**Consulta Abierta por Dr. Urquiola**

Este documento es la fuente única de verdad de las decisiones matemáticas y científicas
implementadas en `src/calculator/calculations/*` y en `src/calculator/config/energyConfig.ts`.
Ningún número clínico debe vivir hardcodeado en un componente de interfaz: todo parámetro
modificable está centralizado en `energyConfig.ts` y cada constante de ese archivo enlaza,
mediante un comentario, a la sección correspondiente de este documento.

Principio rector de todo el documento:

> Las fórmulas proporcionan una estimación inicial. Tus datos reales permiten comprobarla y
> ajustarla.

Y la regla editorial que gobierna cada mensaje mostrado al usuario (ver también
`src/calculator/content`):

> Nunca se presenta una fórmula como si fuera una medición. Todo resultado se comunica como
> un rango, nunca como una cifra puntual falsamente exacta.

---

## Índice

1. Metabolismo basal (BMR)
2. Masa libre de grasa y % de grasa corporal
3. Actividad cotidiana (pasos)
4. Actividad laboral
5. Ejercicio estructurado
6. Estimación del nivel de actividad (etiqueta)
7. Efecto térmico de los alimentos (TEF)
8. Gasto energético total (TDEE)
9. Intervalo de incertidumbre
10. Objetivo energético (mantenimiento, pérdida de grasa, recomposición, ganancia muscular)
11. Protecciones de seguridad
12. Calibración retrospectiva con datos reales
13. Limitaciones generales
14. Poblaciones con menor precisión esperada
15. Referencias
16. Registro de decisiones pendientes de revisión científica (TODO)

---

## 1. Metabolismo basal (BMR)

**Método principal: Mifflin-St Jeor (1990).**

```
Hombre:  BMR = 10 × peso(kg) + 6.25 × altura(cm) − 5 × edad(años) + 5
Mujer:   BMR = 10 × peso(kg) + 6.25 × altura(cm) − 5 × edad(años) − 161
```

Es la ecuación predictiva de gasto energético en reposo con mejor validación general en
población adulta sana, y por eso se usa como método **único y por defecto** para el valor
central de BMR mostrado al usuario. Implementada en `calculateBMR()`
(`src/calculator/calculations/calculateBMR.ts`).

### 1.1. Katch-McArdle como referencia secundaria (no como sustituto)

Cuando el usuario conoce su % de grasa corporal, se calcula también, de forma informativa,
la fórmula de Katch-McArdle:

```
BMR(Katch-McArdle) = 370 + 21.6 × masa libre de grasa (kg)
```

**Decisión de diseño explícita:** conocer el % de grasa corporal **no sustituye
automáticamente** Mifflin-St Jeor como estimación central. Katch-McArdle se calcula y se
expone únicamente en el acordeón "Ver metodología" como dato de contraste, porque:

- El % de grasa corporal introducido por el usuario es en sí mismo una estimación (báscula
  de bioimpedancia, plicómetro, DEXA, etc.), cada método con su propio margen de error.
- Sustituir la fórmula central por Katch-McArdle daría una falsa sensación de mayor precisión
  exactamente cuando el dato de entrada (grasa corporal) puede ser el menos fiable de todos
  los que aporta el usuario.
- Esto es coherente con el requisito de producto: "no asumir que conocer el % de grasa
  corporal significa automáticamente que la estimación será más precisa."

Si ambas fórmulas divergen de forma notable (> `BMR_DIVERGENCE_WARNING_THRESHOLD`, ver
`energyConfig.ts`), se informa al usuario de que existe mayor incertidumbre de la habitual,
en vez de elegir silenciosamente una de las dos cifras.

Implementado en `calculateBMR()` (devuelve `{ mifflinStJeor, katchMcArdle?, bmr }`, donde
`bmr` es siempre igual a `mifflinStJeor`).

---

## 2. Masa libre de grasa y % de grasa corporal

```
masa grasa (kg)        = peso(kg) × %grasa / 100
masa libre de grasa(kg) = peso(kg) − masa grasa(kg)
```

Cálculo puramente definicional (no es una ecuación predictiva, es aritmética directa a
partir del dato introducido). Implementado en `calculateLeanMass()`.

El % de grasa corporal introducido por el usuario se trata siempre como una estimación con
su propio error, nunca como una medición de referencia. Este aviso se muestra explícitamente
en la interfaz cuando el usuario indica que conoce su % de grasa corporal.

---

## 3. Actividad cotidiana (pasos)

No existe una "medición" de la energía gastada al caminar: se estima a partir de la
distancia recorrida y el peso corporal.

```
longitud de zancada (m) = altura(cm) × FACTOR_ZANCADA[sexo] / 100
distancia diaria (km)   = pasos × longitud de zancada(m) / 1000
actividad cotidiana (kcal) = distancia diaria(km) × peso(kg) × KCAL_POR_KG_POR_KM
```

- `FACTOR_ZANCADA`: aproximación antropométrica habitual en estudios de podometría, que
  relaciona la longitud de zancada con la altura (hombre ≈ 0.415, mujer ≈ 0.413). Es una
  convención de conversión ampliamente reutilizada en herramientas de recuento de pasos, no
  el resultado de una única medición directa del usuario.
- `KCAL_POR_KG_POR_KM` = 0.5: coste energético neto aproximado de caminar a paso ligero,
  expresado en kcal por kg de peso corporal y km recorrido. La fisiología del ejercicio sitúa
  el coste bruto de la marcha horizontal en un rango aproximado de 0.5–0.7 kcal/kg/km según
  velocidad y terreno; se elige el extremo conservador (más bajo) del rango para evitar
  sobreestimar el gasto. **Marcado como TODO — revisión científica** para afinar el valor
  exacto (ver §16).

Si el usuario introduce un número exacto de pasos, se usa tal cual. Si elige un rango rápido
("<3.000", "3.000–5.999", etc.), se usa el punto medio del rango como valor representativo
(el extremo superior del rango abierto ">12.000" usa un valor fijo conservador, ver
`energyConfig.ts`).

Implementado en `calculateDailyActivity()`.

### Por qué esto no es lo mismo que un "factor de actividad" clásico

A diferencia de multiplicar el BMR por un factor de actividad fijo (sedentario/ligero/...),
este cálculo escala de forma continua con los pasos reales, evitando que dos personas con el
mismo número de entrenamientos semanales reciban la misma estimación cuando una camina 3.000
pasos/día y otra 12.000.

---

## 4. Actividad laboral

El tipo de trabajo aporta energía **adicional** a la ya capturada por los pasos, no un
duplicado de ella. Esto es importante: si una persona trabaja "de pie / caminando", buena
parte de ese movimiento ya se refleja en su recuento de pasos. El componente de actividad
laboral modela específicamente el esfuerzo físico **no ambulatorio** (cargar peso, posturas
mantenidas, esfuerzo físico) que un contador de pasos no capta bien.

```
actividad laboral (kcal) = BMR × PORCENTAJE_TRABAJO[tipo_trabajo]
```

| Tipo de trabajo | % de BMR añadido | Justificación |
|---|---|---|
| Principalmente sentado/a | 0% | Sin aporte adicional relevante no capturado por pasos/BMR |
| De pie / caminando | +3% | Aporte pequeño: la mayor parte de este movimiento ya se refleja en los pasos diarios |
| Físicamente activo | +8% | Carga de objetos y esfuerzo intermitente no reflejado en pasos |
| Trabajo físico intenso | +15% | Esfuerzo físico sostenido, con componente de fuerza, no reflejado en pasos |

Estos porcentajes son heurísticos conservadores inspirados en el concepto general de
termogénesis por actividad no relacionada con el ejercicio (NEAT), cuya investigación (p. ej.
el trabajo de J. Levine sobre NEAT ocupacional) muestra que la actividad laboral puede generar
diferencias relevantes en el gasto diario entre individuos. Los porcentajes concretos de la
tabla **no proceden de una única fuente cuantitativa validada para esta herramienta** y se
marcan como TODO — revisión científica (ver §16).

Implementado en `calculateWorkActivity()`.

---

## 5. Ejercicio estructurado

Se usa el marco general de equivalentes metabólicos (MET), ampliamente documentado en la
literatura de fisiología del ejercicio (Compendio de Actividades Físicas de Ainsworth et al.,
y las clasificaciones de intensidad de ACSM/CDC/OMS), con la fórmula estándar:

```
kcal/min = MET efectivo × 3.5 × peso(kg) / 200
kcal por sesión = kcal/min × minutos por sesión
kcal semanales = kcal por sesión × días/semana
actividad física media diaria (kcal) = kcal semanales / 7
```

### MET base por intensidad

Se usa la clasificación general y ampliamente publicada (CDC/ACSM/OMS) de intensidad de
actividad física:

| Intensidad | MET base | Definición mostrada al usuario |
|---|---|---|
| Suave | 3.0 | Esfuerzo ligero, respiración apenas alterada, se podría mantener una conversación con normalidad |
| Moderada | 5.0 | Esfuerzo perceptible, respiración más profunda, conversar cuesta algo más |
| Intensa | 7.5 | Esfuerzo alto, respiración marcadamente acelerada, hablar resulta difícil |

Los umbrales conceptuales "ligera < 3 MET, moderada 3–6 MET, vigorosa > 6 MET" están
respaldados por guías de actividad física de uso general. Los valores puntuales concretos
elegidos dentro de cada banda (3.0 / 5.0 / 7.5) son una simplificación operativa para esta
herramienta y se marcan como TODO — revisión científica (ver §16).

### Modulador por tipo de entrenamiento

```
MET efectivo = MET base(intensidad) × MULTIPLICADOR_TIPO[tipo]
```

| Tipo | Multiplicador | Justificación |
|---|---|---|
| Fuerza | × 0.85 | El gasto medio por sesión de fuerza suele ser menor que el de cardio continuo a intensidad percibida equivalente, por los periodos de descanso entre series |
| Cardio | × 1.00 | Valor de referencia |
| Deporte | × 1.05 | Los deportes suelen combinar esfuerzo intermitente de alta intensidad con componente técnico |
| Mixto | × 0.95 | Punto intermedio entre fuerza y cardio |
| Otro | × 0.90 | Valor conservador por defecto ante actividad no clasificada |

**No se usan tablas MET específicas por actividad concreta** (p. ej. "pádel: 7.2 MET",
"CrossFit: 8.5 MET") porque esta herramienta no dispone de una tabla propia validada
actividad por actividad; usar cifras de terceros sin verificar su procedencia exacta sería
inventar precisión. En su lugar se usan bandas amplias por intensidad + tipo, explícitamente
conservadoras. Esta decisión de diseño está marcada como TODO — revisión científica para una
futura tabla MET por actividad, si se decide incorporarla con fuentes verificadas.

Implementado en `calculateExerciseEnergy()`, completamente separado de la UI para poder
sustituir esta lógica en el futuro sin tocar los componentes.

---

## 6. Estimación del nivel de actividad (etiqueta)

Este nivel (Sedentario / Ligero / Moderado / Alto / Muy alto) es **puramente informativo y
de interfaz**: no se usa como método de cálculo del TDEE (ver §8, que es aditivo por
componentes). Se deriva de la razón entre el total de energía de actividad (cotidiana +
ejercicio + laboral) y el BMR, replicando el concepto clásico de PAL (Physical Activity
Level) de 5 bandas, ampliamente reutilizado en calculadoras nutricionales y alineado con el
marco conceptual de informes FAO/OMS/UNU sobre necesidades energéticas:

```
razón ≈ 1 + (actividad cotidiana + ejercicio + actividad laboral) / BMR
```

A diferencia de la convención clásica de PAL (Physical Activity Level), esta razón **excluye
deliberadamente el TEF** (que en este modelo es un componente aditivo propio, ver §7), y su
línea base de "1" corresponde solo al BMR. Por eso los cortes clásicos de PAL (1.2 / 1.375 /
1.55 / 1.725 / 1.9, que sí incluyen TEF) no son directamente trasladables a esta razón: se
recalibran los puntos de corte simulando perfiles representativos con este mismo modelo:

| Razón | Etiqueta |
|---|---|
| < 1.08 | Sedentario |
| 1.08 – 1.19 | Ligero |
| 1.20 – 1.39 | Moderado |
| 1.40 – 1.64 | Alto |
| ≥ 1.65 | Muy alto |

Se presenta al usuario
siempre acompañada de la aclaración: "Es una interpretación de tus datos, no una categoría
médica."

Implementado en `estimateActivityLevel()`, en un módulo independiente y documentado según
pide el requisito de producto, para poder evolucionar sin tocar el resto del pipeline.

---

## 7. Efecto térmico de los alimentos (TEF)

El TEF no se mide de forma independiente en esta herramienta: se deriva como un porcentaje
del resto del gasto energético.

```
TEF (kcal) = PORCENTAJE_TEF × (BMR + actividad cotidiana + ejercicio + actividad laboral)
```

`PORCENTAJE_TEF = 0.10` (10%). La literatura de nutrición cita habitualmente que el TEF
representa aproximadamente un 8–10% del gasto/ingesta energética total en dietas mixtas
(varía con la composición de macronutrientes, siendo mayor cuanto mayor es la proporción de
proteína). Se elige 10% como valor redondo, conservador y ampliamente citado como orden de
magnitud razonable. El valor exacto es configurable centralmente
(`energyConfig.ts → TEF_PERCENTAGE`) y se marca como TODO — revisión científica si se desea
mayor granularidad (p. ej. ajustar por macronutrientes).

Implementado en `calculateTEF()`. No se reparte de forma arbitraria entre los otros
componentes: es un componente propio, explícitamente derivado, que se muestra como tal en el
desglose.

---

## 8. Gasto energético total (TDEE)

```
TDEE = BMR + actividad cotidiana + ejercicio + actividad laboral + TEF
```

Es un modelo **aditivo por componentes**, no `BMR × factor de actividad`. Esto es una
decisión de producto explícita: permite que la actividad cotidiana (pasos), el ejercicio y el
trabajo varíen de forma independiente entre dos personas, en vez de colapsarlos en una única
categoría genérica.

Implementado en `calculateTDEE()`, función pura que no redondea internamente (el redondeo se
aplica solo en la capa de presentación / `calculateEnergyRange()`).

---

## 9. Intervalo de incertidumbre

```
límite inferior = TDEE central × (1 − PORCENTAJE_INCERTIDUMBRE)
límite superior = TDEE central × (1 + PORCENTAJE_INCERTIDUMBRE)
```

`PORCENTAJE_INCERTIDUMBRE = 0.10` (±10%) por defecto.

Este intervalo **no representa la propagación estadística rigurosa** de cada fuente de error
(eso exigiría asumir independencia y distribuciones de error para cada componente, algo que
esta herramienta no puede validar con los datos disponibles). Es, de forma explícita, una
banda pragmática y conservadora que comunica al usuario que:

- Mifflin-St Jeor tiene un error de validación reportado en la literatura de en torno al
  ±10% para una parte relevante de la población adulta (no el 100%).
- La estimación de pasos, el modelo de ejercicio y la actividad laboral añaden incertidumbre
  adicional.
- La actividad espontánea (NEAT) varía día a día y persona a persona.
- El registro de pasos/entrenamiento del usuario no es perfecto.

El ancho del intervalo es configurable centralmente y se marca como TODO — revisión
científica para una eventual propagación de incertidumbre más formal (ver §16).

Implementado en `calculateEnergyRange()`, módulo independiente y testeable.

---

## 10. Objetivo energético

`calculateGoalCalories()` recibe el TDEE central + rango, el objetivo, peso, IMC, % de grasa
(si existe) y el nivel de actividad estimado, y devuelve un rango de calorías objetivo, nunca
una cifra única.

### 10.1. Mantenimiento

El objetivo energético es el propio rango de TDEE, sin ajuste porcentual.

### 10.2. Determinación de la "banda de adiposidad"

Para pérdida de grasa y recomposición se necesita saber si el algoritmo debe tender a un
ajuste mayor o menor. Se usa, por este orden de preferencia:

1. **% de grasa corporal**, si el usuario lo ha indicado, con bandas orientativas inspiradas
   en las categorías de composición corporal de uso general (tipo ACE):
   - Hombres: bajo < 14% · moderado 14–24% · alto ≥ 25%
   - Mujeres: bajo < 21% · moderado 21–31% · alto ≥ 32%
2. **IMC (OMS)** como sustituto si no hay % de grasa corporal:
   - IMC < 18.5 → banda especial "muy bajo" (ver protección de seguridad, §11)
   - IMC 18.5–22.9 → bajo
   - IMC 23–27.9 → moderado
   - IMC ≥ 28 → alto

Estas bandas son orientativas y **no constituyen una clasificación clínica**; se marcan como
TODO — revisión científica en cuanto a sus puntos de corte exactos (ver §16).

### 10.3. Pérdida de grasa

```
déficit base (%) = 10 (banda baja) | 15 (banda moderada) | 20 (banda alta)
```

Ajuste por actividad: si el nivel de actividad estimado es "Alto" o "Muy alto", el déficit se
limita a un máximo de 15% (banda alta) o 12% (banda moderada), priorizando preservar
rendimiento y masa muscular en personas muy activas, tal como pide el requisito de producto.
La banda baja permanece en 10% (ya es el mínimo del rango).

```
déficit final (%) = min(déficit base, tope según actividad) , acotado siempre a [10%, 20%]
```

El objetivo energético resultante es: `TDEE central × (1 − déficit final)`, con su propio
rango (ver §11 para los límites de seguridad que pueden bloquear este resultado).

### 10.4. Recomposición corporal

Se trata como un ajuste pequeño, no como una pérdida de peso:

```
déficit base (%) = 2 (banda baja) | 5 (banda moderada) | 8 (banda alta)
```

Siempre dentro del rango 0–10% que pide el requisito de producto. No se aplica el ajuste
adicional por actividad alta de §10.3 porque el rango ya es conservador por diseño.

### 10.5. Ganancia muscular

```
superávit base (%) = 5
```

Se sube a 8% (nunca al máximo de 10%) únicamente cuando el patrón de entrenamiento declarado
en el paso 2 no sugiere una persona entrenada en fuerza (menos de `UMBRAL_DIAS_FUERZA`
sesiones/semana de tipo fuerza o mixto). Esto instrumenta el requisito de producto "preferencia
por empezar cerca del +5%, especialmente en personas entrenadas" sin necesitar una pregunta
adicional sobre experiencia de entrenamiento. Se marca como TODO — revisión científica: sería
preferible preguntar directamente por la experiencia de entrenamiento en una futura iteración
en lugar de inferirla de la frecuencia (ver §16).

---

## 11. Protecciones de seguridad

Antes de mostrar cualquier objetivo energético, `validateEnergyRecommendation()` comprueba:

1. **Suelo absoluto por sexo**: `ABSOLUTE_MIN_KCAL = { hombre: 1500, mujer: 1200 }`. Son
   mínimos de uso general citados habitualmente en pautas dietéticas de divulgación como
   umbral por debajo del cual no debería recomendarse una ingesta sin supervisión profesional.
   Marcado como TODO — revisión científica para confirmación clínica formal (ver §16).
2. **Suelo relativo al BMR**: nunca se recomienda un objetivo por debajo del 90% del BMR
   estimado (`MIN_BMR_MULTIPLIER = 0.9`).
3. **Techo de déficit/superávit**: 20% máximo de déficit, 10% máximo de superávit (ya
   garantizado por el clamping de §10, se revalida aquí como segunda barrera independiente).
4. **Coherencia objetivo/IMC**: si el IMC estimado es < 18.5 (banda "muy bajo") y el objetivo
   elegido es "Perder grasa", no se calcula ni se muestra un déficit.

Si cualquiera de estas comprobaciones falla, la herramienta **no muestra un rango numérico
como recomendación**. Muestra en su lugar:

> "Este cálculo requiere una valoración individual. La herramienta no puede determinar de
> forma segura un objetivo energético adecuado con estos datos."

Sin intentar diagnosticar la causa. Implementado en `validateEnergyRecommendation()`, testeado
de forma independiente de `calculateGoalCalories()`.

---

## 12. Calibración retrospectiva con datos reales

`calculateRetrospectiveTDEE()` aplica el principio de balance energético:

```
desequilibrio diario (kcal) = (peso final − peso inicial)(kg) × KCAL_POR_KG_CAMBIO_PESO / días
TDEE estimado = ingesta media diaria − desequilibrio diario
```

`KCAL_POR_KG_CAMBIO_PESO = 7700` kcal/kg: cifra ampliamente citada en la literatura de manejo
de peso como equivalente energético aproximado de un kilogramo de cambio de peso corporal
(next to la conversión clásica de ~3500 kcal/lb ≈ 7700 kcal/kg). Es una aproximación: el
cambio de peso real no es 100% tejido graso (incluye agua, glucógeno, y en menor medida masa
magra), por lo que el resultado se presenta siempre con un intervalo más amplio que el de la
estimación por fórmulas
(`RETROSPECTIVE_UNCERTAINTY_PERCENTAGE`, por defecto ±15%, mayor que el ±10% de §9 porque se
añade el error de registro de ingesta autoreportada).

**Requisitos mínimos de la ventana temporal:** por debajo de `MIN_DAYS_RELIABLE` (14 días) el
resultado se muestra igualmente pero marcado con una advertencia de confianza baja, porque en
periodos cortos el cambio de peso está dominado por fluctuaciones de agua, glucógeno y
contenido intestinal, no por cambios reales de masa grasa. Por debajo de `MIN_DAYS_ABSOLUTE`
(7 días) se bloquea el cálculo por considerarse no informativo.

Limitaciones mostradas siempre junto al resultado (no solo en un acordeón):

- Retención/pérdida de agua corporal
- Variación de glucógeno
- Contenido intestinal
- Variaciones de sodio
- Ciclo menstrual
- Errores en el registro dietético (subestimación de ingesta es el sesgo más habitual y
  documentado en la literatura de autoinforme dietético)
- Errores de medición del peso (báscula, hora del día, hidratación)
- Cambios de actividad no capturados en el periodo

Implementado en `calculateRetrospectiveTDEE()`.

---

## 13. Limitaciones generales

- Todas las ecuaciones de esta herramienta son estimaciones poblacionales aplicadas a un
  individuo. Ningún individuo es "la población media" en todas sus características.
- Ningún componente del modelo (BMR, actividad cotidiana, ejercicio, actividad laboral, TEF)
  se mide de forma directa; todos son estimaciones derivadas de fórmulas y datos
  autoinformados.
- La herramienta no realiza ni sustituye un diagnóstico médico o nutricional individual.
- El resultado inicial es un punto de partida para observar la tendencia real del usuario a lo
  largo de varias semanas (ver `calculateRetrospectiveTDEE`), no una cifra definitiva.

---

## 14. Poblaciones con menor precisión esperada

Mifflin-St Jeor y el resto de aproximaciones de esta herramienta fueron desarrolladas y
validadas mayoritariamente en población adulta general. La precisión esperada es menor en:

- Menores de 18 años (la herramienta no está diseñada para uso pediátrico).
- Personas gestantes o en lactancia (necesidades energéticas específicas no modeladas aquí).
- Personas con composición corporal muy alejada de la media poblacional (atletas de alto nivel
  de fuerza, culturistas, personas con obesidad severa).
- Personas con condiciones médicas que alteran el metabolismo (patología tiroidea no
  controlada, algunos tratamientos farmacológicos, trastornos de la conducta alimentaria).
- Personas mayores de 80 años, por menor representación en las cohortes de validación
  originales de las ecuaciones predictivas de BMR más utilizadas.
- Personas con historial de dietas muy restrictivas prolongadas, donde el gasto energético en
  reposo puede estar reducido de forma adaptativa por debajo de lo que predicen las fórmulas.

En estos casos la herramienta debería recomendar explícitamente valoración profesional
individualizada en lugar de un rango genérico — ver §11.

---

## 15. Referencias

- Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. *A new predictive equation
  for resting energy expenditure in healthy individuals.* Am J Clin Nutr. 1990;51(2):241-247.
- Katch FI, McArdle WD. *Exercise Physiology: Energy, Nutrition, and Human Performance.*
  (Fórmula de estimación de BMR a partir de masa libre de grasa, de uso extendido en fisiología
  del ejercicio.)
- FAO/OMS/UNU. *Human energy requirements.* Report of a Joint FAO/WHO/UNU Expert Consultation.
  Roma, 2001. (Marco conceptual de niveles de actividad física / PAL.)
- Ainsworth BE, et al. *Compendium of Physical Activities* (marco general de equivalentes
  metabólicos / MET; esta herramienta no reproduce su tabla actividad por actividad, ver §5).
- Guías generales de actividad física de CDC/ACSM/OMS para la clasificación de intensidad
  ligera/moderada/vigorosa por MET.

Esta herramienta **no inventa referencias**: cualquier parámetro numérico para el que no
existe una cita concreta y verificable se declara explícitamente como heurístico y se marca
en la sección siguiente.

---

## 16. Registro de decisiones pendientes de revisión científica (TODO)

> Cada entrada indica: qué parámetro, dónde vive en el código, y qué falta por decidir.

- **TODO — REVISIÓN CIENTÍFICA**: `KCAL_POR_KG_POR_KM` (§3, `energyConfig.ts`). Valor actual
  0.5, dentro de un rango plausible de 0.5–0.7 según literatura general de biomecánica de la
  marcha. Pendiente de una revisión que fije el valor (o una función dependiente de la
  velocidad de marcha) con una fuente concreta.
- **TODO — REVISIÓN CIENTÍFICA**: `FACTOR_ZANCADA` por sexo (§3). Convención habitual en
  podometría, pendiente de cita concreta verificable si se desea citar una fuente primaria.
- **TODO — REVISIÓN CIENTÍFICA**: `PORCENTAJE_TRABAJO` por tipo de trabajo (§4). Heurístico
  conservador inspirado en el concepto de NEAT ocupacional, sin una única fuente cuantitativa
  que fije estos porcentajes concretos para esta herramienta.
- **TODO — REVISIÓN CIENTÍFICA**: MET base por intensidad y multiplicador por tipo de
  ejercicio (§5). Simplificación operativa dentro de bandas generales documentadas; no hay
  tabla MET actividad por actividad propia y validada.
- **TODO — REVISIÓN CIENTÍFICA**: `PORCENTAJE_TEF` = 10% (§7). Orden de magnitud razonable y
  ampliamente citado, pendiente de decidir si merece la pena modelar por composición de
  macronutrientes en una futura versión.
- **TODO — REVISIÓN CIENTÍFICA**: `PORCENTAJE_INCERTIDUMBRE` del intervalo TDEE = ±10% (§9).
  Banda pragmática, no propagación estadística formal.
- **TODO — REVISIÓN CIENTÍFICA**: puntos de corte de banda de adiposidad por % de grasa
  corporal e IMC (§10.2). Orientativos, inspirados en tablas de uso general, no clínicos.
- **TODO — REVISIÓN CIENTÍFICA**: umbrales de la razón de actividad (§6) = 1.08 / 1.20 / 1.40
  / 1.65. Recalibrados a partir de perfiles simulados propios, no de una fuente externa que
  use exactamente esta misma definición de razón (que excluye TEF).
- **TODO — REVISIÓN CIENTÍFICA**: `ABSOLUTE_MIN_KCAL` por sexo (§11). Confirmar con criterio
  clínico/dietético profesional antes de producción.
- **TODO — REVISIÓN CIENTÍFICA**: inferencia de "persona entrenada" a partir de frecuencia de
  fuerza semanal para el ajuste de superávit (§10.5). Preferible sustituir por una pregunta
  directa sobre experiencia de entrenamiento en una futura iteración.
- **TODO — REVISIÓN CIENTÍFICA**: `KCAL_POR_KG_CAMBIO_PESO` = 7700 (§12). Cifra ampliamente
  citada pero variable según composición del cambio de peso; considerar un rango en vez de un
  único valor.
- **TODO — REVISIÓN CIENTÍFICA**: `MIN_DAYS_RELIABLE` / `MIN_DAYS_ABSOLUTE` para la
  calibración retrospectiva (§12). Umbrales razonables de sentido clínico común, sin una
  fuente cuantitativa única que fije 14/7 días exactamente.

Ninguna de estas decisiones pendientes bloquea el uso educativo de la herramienta: todas están
implementadas con valores conservadores y centralizadas para que una revisión profesional
pueda ajustarlas sin tocar la interfaz.
