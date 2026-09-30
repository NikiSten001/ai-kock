import { useEffect, useRef, useState } from 'react'
import './App.css'

const steps = [
  'Sätt en stor kastrull med vatten på spisen och koka upp vattnet.',
  'Tillsätt 1 matsked salt i det kokande vattnet.',
  'Lägg ner 200 gram spaghetti och koka enligt tiden på paketet.',
  'Knäck 2 ägg i en skål och vispa ihop dem med 50 gram riven parmesan.',
  'Blanda den nykokta pastan med äggblandningen. Servera direkt.'
]

function App() {
  const [currentStep, setCurrentStep] = useState(0)
  const [isListening, setIsListening] = useState(false)
  const [voiceMessage, setVoiceMessage] = useState('')
  const recognitionRef = useRef(null)
  const commandActionsRef = useRef(null)
  const previousStepRef = useRef(currentStep)

  function speakInstruction(instruction) {
    const message = new SpeechSynthesisUtterance(instruction)
    message.lang = 'sv-SE'
    window.speechSynthesis.speak(message)
  }

  function nextStep() {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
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

  function repeatInstruction() {
    speakInstruction(steps[currentStep])
  }

  useEffect(() => {
    commandActionsRef.current = {
      nextStep,
      previousStep,
      restartRecipe,
      repeatInstruction,
    }
  })
  useEffect(() => {
    if (previousStepRef.current !== currentStep) {
      speakInstruction(steps[currentStep])
      previousStepRef.current = currentStep
    }
  }, [currentStep])
  useEffect(() => () => recognitionRef.current?.stop(), [])

  function toggleVoiceControl() {
    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
      setVoiceMessage('')
      return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setVoiceMessage('Röststyrning stöds inte i den här webbläsaren.')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'sv-SE'
    recognition.continuous = true
    recognition.interimResults = false
    recognition.onresult = (event) => {
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        if (!event.results[index].isFinal) continue

        const command = ` ${event.results[index][0].transcript
          .toLocaleLowerCase('sv-SE')
          .normalize('NFKC')
          .replace(/[^\p{L}\p{N}\s]/gu, ' ')
          .trim()
          .replace(/\s+/g, ' ')} `
        const containsAny = (phrases) => phrases.some((phrase) => command.includes(` ${phrase} `))
        const intents = [
          ['restartRecipe', ['börja om', 'börja från början', 'starta om']],
          ['repeatInstruction', ['säg igen', 'säg det igen', 'säga det igen', 'upprepa', 'vad sa du']],
          ['previousStep', ['gå tillbaka', 'förra steget', 'föregående', 'tillbaka']],
          ['nextStep', ['jag är klar', 'jag är färdig', 'nästa steg', 'nästa', 'klar', 'färdig']],
        ].filter(([, phrases]) => containsAny(phrases))

        if (intents.length === 1) {
          commandActionsRef.current[intents[0][0]]()
        }
      }
    }
    recognition.onerror = (event) => {
      setIsListening(false)
      setVoiceMessage(
        event.error === 'not-allowed'
          ? 'Mikrofonåtkomst nekades. Tillåt mikrofonen för att använda röststyrning.'
          : 'Röstigenkänningen kunde inte starta. Försök igen.',
      )
    }
    recognition.onend = () => setIsListening(false)

    try {
      recognitionRef.current = recognition
      recognition.start()
      setIsListening(true)
      setVoiceMessage('')
    } catch {
      setIsListening(false)
      setVoiceMessage('Röstigenkänningen kunde inte starta. Försök igen.')
    }
  }

  return (
    <main className="cooking-mode">
      <header className="cooking-header">
        <h1>Sous/Simmer</h1>
        <div className="header-controls">
          <span className="mode-label">MATLÄGE</span>
          <button
            className={`voice-button${isListening ? ' is-listening' : ''}`}
            onClick={toggleVoiceControl}
            aria-pressed={isListening}
          >
            <span className="microphone-indicator" aria-hidden="true" />
            {isListening ? 'Stoppa lyssning' : 'Röststyrning'}
          </button>
          {voiceMessage && <span className="voice-message" role="status">{voiceMessage}</span>}
        </div>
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