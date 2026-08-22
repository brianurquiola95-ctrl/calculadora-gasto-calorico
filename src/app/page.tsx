import { CalculatorWizard } from "@/calculator/components/CalculatorWizard";
import { RecalibrationSection } from "@/calculator/components/RecalibrationSection";
import { SeoContent } from "@/calculator/content/SeoContent";
import { MEDICAL_DISCLAIMER, PHILOSOPHY_QUOTE } from "@/calculator/content/copy";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border-subtle">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
          <a href="#" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-700 text-sm font-semibold text-white">
              CA
            </span>
            <span className="text-sm font-medium text-primary-800">
              Consulta Abierta <span className="text-foreground-muted">por Dr. Urquiola</span>
            </span>
          </a>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-2xl px-4 pt-12 pb-8 text-center sm:px-6 sm:pt-16">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Calculadora de gasto energético
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-foreground-muted">
            Estima tu metabolismo basal, tu actividad cotidiana, tu ejercicio y tu gasto energético total — con un
            rango, no con una cifra falsamente exacta — y un punto de partida razonable para tu objetivo.
          </p>
          <p className="mx-auto mt-5 max-w-md text-sm italic text-primary-700">&ldquo;{PHILOSOPHY_QUOTE}&rdquo;</p>
        </section>

        <section className="px-4 pb-12 sm:px-6">
          <CalculatorWizard />
        </section>

        <section className="border-t border-border-subtle px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl">
            <RecalibrationSection />
          </div>
        </section>

        <section
          id="consulta-abierta"
          className="border-t border-border-subtle bg-primary-50/50 px-4 py-16 sm:px-6 scroll-mt-24"
        >
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-xl font-semibold text-foreground">¿Quieres entender mejor tu salud metabólica?</h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
              Esta calculadora es una primera herramienta del ecosistema de salud de Consulta Abierta por Dr.
              Urquiola. Si quieres una valoración individualizada de tu metabolismo, composición corporal o
              nutrición, una consulta profesional es el siguiente paso adecuado.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
          <h2 className="mb-6 text-2xl font-semibold text-foreground">Para entender mejor tu resultado</h2>
          <SeoContent />
        </section>
      </main>

      <footer className="border-t border-border-subtle px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-2xl space-y-2 text-center text-xs text-foreground-muted">
          <p>{MEDICAL_DISCLAIMER}</p>
          <p>Consulta Abierta por Dr. Urquiola</p>
        </div>
      </footer>
    </div>
  );
}
