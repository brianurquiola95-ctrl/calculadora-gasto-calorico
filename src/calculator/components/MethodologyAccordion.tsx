import { Accordion } from "@/calculator/components/ui/Accordion";
import type { CalculatorResult } from "@/calculator/calculations/orchestrateCalculation";

export function MethodologyAccordion({ result }: { result: CalculatorResult }) {
  return (
    <div className="divide-y divide-border-subtle">
      <Accordion title="¿Cómo hemos calculado esto?">
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <strong className="text-foreground">Metabolismo basal:</strong> la energía que tu cuerpo necesita en
            reposo absoluto, estimada a partir de tu sexo, edad, peso y altura.
          </li>
          <li>
            <strong className="text-foreground">Actividad cotidiana:</strong> la energía de tu movimiento diario
            (caminar, tareas, desplazamientos), estimada a partir de tus pasos y tu tipo de trabajo.
          </li>
          <li>
            <strong className="text-foreground">Ejercicio:</strong> la energía de tus entrenamientos
            estructurados, según su frecuencia, duración, tipo e intensidad.
          </li>
          <li>
            <strong className="text-foreground">Efecto térmico:</strong> la energía que tu cuerpo gasta en
            digerir y procesar los alimentos, estimada como un porcentaje del resto de tu gasto.
          </li>
          <li>
            <strong className="text-foreground">Variabilidad individual:</strong> por eso el resultado se muestra
            siempre como un rango, no como una cifra única.
          </li>
        </ol>
      </Accordion>

      <Accordion title="Ver metodología">
        <div className="space-y-3">
          <p>
            <strong className="text-foreground">Metabolismo basal:</strong> ecuación de Mifflin-St Jeor (1990),
            el método con mejor validación general para población adulta.
          </p>
          <p>
            <strong className="text-foreground">Actividad cotidiana:</strong> estimada a partir de la distancia
            recorrida (pasos × longitud de zancada estimada por tu altura) y tu peso corporal.
          </p>
          <p>
            <strong className="text-foreground">Ejercicio:</strong> equivalentes metabólicos (MET) por intensidad
            y tipo de entrenamiento, según la fórmula estándar kcal/min = MET × 3.5 × peso(kg) / 200.
          </p>
          <p>
            <strong className="text-foreground">Intervalo:</strong> banda de ±10% alrededor de la estimación
            central, que refleja la incertidumbre combinada de fórmulas, registro de pasos y variabilidad
            individual — no una propagación estadística exacta.
          </p>
          {result.bmr.katchMcArdle !== undefined && (
            <p>
              <strong className="text-foreground">Referencia secundaria (Katch-McArdle):</strong> con tu % de
              grasa corporal, la fórmula de Katch-McArdle estimaría un metabolismo basal de{" "}
              {Math.round(result.bmr.katchMcArdle)} kcal. No sustituye la estimación central porque el % de grasa
              corporal introducido es en sí mismo una estimación.
              {result.bmr.formulasDiverge && " Ambas fórmulas divergen más de lo habitual en tu caso."}
            </p>
          )}
          <p className="text-foreground-muted">
            Documento completo de metodología científica, decisiones y limitaciones disponible en{" "}
            <code className="rounded bg-primary-50 px-1 py-0.5 text-xs">
              scientific-methodology.md
            </code>
            .
          </p>
        </div>
      </Accordion>
    </div>
  );
}
