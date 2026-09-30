import { useState } from 'react'
import './App.css'

function App() {
  const steps = [
    'Sätt en stor kastrull med vatten på spisen och koka upp vattnet.',
    'Tillsätt 1 matsked salt i det kokande vattnet.',
    'Lägg ner 200 gram spaghetti och koka enligt tiden på paketet.',
    'Knäck 2 ägg i en skål och vispa ihop dem med 50 gram riven parmesan.',
    'Blanda den nykokta pastan med äggblandningen. Servera direkt.'
  ]

  const [currentStep, setCurrentStep] = useState(0)

 function nextStep() {
  if (currentStep < steps.length - 1) {
    const newStep = currentStep + 1
    setCurrentStep(newStep)

    const message = new SpeechSynthesisUtterance(steps[newStep])
    message.lang = 'sv-SE'
    window.speechSynthesis.speak(message)
  }
}

function previousStep() {
  if (currentStep > 0) {
    setCurrentStep(currentStep - 1)
  }
}

function restartRecipe() {
  setCurrentStep(0)
}

  return (
    <main className="cooking-mode">
      <header className="cooking-header">
        <h1>Sous/Simmer</h1>
        <span className="mode-label">MATLÄGE</span>
      </header>

      <section className="recipe-step" aria-live="polite">
        <p className="recipe-name">Pasta Carbonara</p>
        <p className="step-count">
          Steg {currentStep + 1} av {steps.length}
        </p>
        <div className="step-progress" aria-hidden="true">
          <span style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }} />
        </div>
        <p className="step-instruction">{steps[currentStep]}</p>
      </section>

      <nav className="step-actions" aria-label="Stegnavigering">
        <button className="back-button" onClick={previousStep}>
          <span aria-hidden="true">←</span> Tillbaka
        </button>
        <button className="next-button" onClick={nextStep}>
          Jag är klar <span aria-hidden="true">→</span>
        </button>
        <button className="restart-button" onClick={restartRecipe}>
          Börja om
        </button>
      </nav>
    </main>
  )
}

export default App