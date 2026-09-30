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
    <div>
      <h1>👩‍🍳 Min AI-kock</h1>

      <h2>Pasta Carbonara</h2>

      <p>
        Steg {currentStep + 1} av {steps.length}
      </p>

      <p>{steps[currentStep]}</p>

      <div>
  <button onClick={previousStep}>
    ← Tillbaka
  </button>

  <button onClick={nextStep}>
    Jag är klar →
  </button>

  <button onClick={restartRecipe}>
    Börja om
  </button>
</div>
    </div>
  )
}

export default App