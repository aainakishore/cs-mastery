export async function isLocalAIAvailable(): Promise<boolean> {
  try {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 600)
    const response = await fetch('http://127.0.0.1:11434/api/tags', { signal: controller.signal })
    window.clearTimeout(timeout)
    return response.ok
  } catch {
    return false
  }
}

export async function explainWrongAnswer(
  question: string,
  correctAnswer: string,
  userAnswer: string,
  explanation: string,
): Promise<string> {
  try {
    const response = await fetch('http://127.0.0.1:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3.2',
        stream: false,
        prompt: [
          'Explain this missed quiz answer in two short paragraphs.',
          `Question: ${question}`,
          `Student answer: ${userAnswer}`,
          `Correct answer: ${correctAnswer}`,
          `Existing explanation: ${explanation}`,
        ].join('\n'),
      }),
    })
    if (!response.ok) throw new Error('local AI unavailable')
    const data = await response.json() as { response?: string }
    return data.response?.trim() || explanation
  } catch {
    return explanation
  }
}
