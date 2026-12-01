import { useState } from 'react'

const OPERACOES = [
  { id: 'adicao', nome: 'Adição', simbolo: '+' },
  { id: 'subtracao', nome: 'Subtração', simbolo: '−' },
  { id: 'multiplicacao', nome: 'Multiplicação', simbolo: '×' },
  { id: 'divisao', nome: 'Divisão', simbolo: '÷' },
]

const LIMITES = { facil: 10, medio: 50, dificil: 100 }
const TABUADA = { facil: 5, medio: 10, dificil: 12 }

function aleatorio(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function gerar(op, nivel) {
  let a, b, resultado
  if (op === 'adicao') {
    a = aleatorio(0, LIMITES[nivel])
    b = aleatorio(0, LIMITES[nivel])
    resultado = a + b
  } else if (op === 'subtracao') {
    a = aleatorio(0, LIMITES[nivel])
    b = aleatorio(0, LIMITES[nivel])
    if (b > a) [a, b] = [b, a]
    resultado = a - b
  } else if (op === 'multiplicacao') {
    a = aleatorio(1, TABUADA[nivel])
    b = aleatorio(1, TABUADA[nivel])
    resultado = a * b
  } else {
    b = aleatorio(1, TABUADA[nivel])
    resultado = aleatorio(1, TABUADA[nivel])
    a = b * resultado
  }
  return { a, b, resultado, op }
}

export default function Academia() {
  const [op, setOp] = useState('adicao')
  const [nivel, setNivel] = useState('facil')
  const [exercicio, setExercicio] = useState(() => gerar('adicao', 'facil'))
  const [resposta, setResposta] = useState('')
  const [respondido, setRespondido] = useState(false)
  const [feedback, setFeedback] = useState({ texto: '', tipo: '' })
  const [acertos, setAcertos] = useState(0)
  const [total, setTotal] = useState(0)

  const simbolo = OPERACOES.find((o) => o.id === exercicio.op)?.simbolo

  function novo(novaOp = op, novoNivel = nivel) {
    setExercicio(gerar(novaOp, novoNivel))
    setResposta('')
    setRespondido(false)
    setFeedback({ texto: '', tipo: '' })
  }

  function verificar() {
    if (respondido) {
      setFeedback({ texto: 'Clique em "Próximo" para outro exercício.', tipo: 'aviso' })
      return
    }
    const valor = parseInt(resposta, 10)
    if (Number.isNaN(valor)) {
      setFeedback({ texto: 'Escreva a sua resposta.', tipo: 'aviso' })
      return
    }
    setRespondido(true)
    setTotal((t) => t + 1)
    if (valor === exercicio.resultado) {
      setAcertos((n) => n + 1)
      setFeedback({ texto: 'Muito bem! Resposta certa.', tipo: 'certo' })
    } else {
      setFeedback({ texto: `Quase. A resposta certa é ${exercicio.resultado}.`, tipo: 'errado' })
    }
  }

  return (
    <div>
      <div className="controles">
        <label>
          Operação
          <select value={op} onChange={(e) => { setOp(e.target.value); novo(e.target.value, nivel) }}>
            {OPERACOES.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}
          </select>
        </label>
        <label>
          Nível
          <select value={nivel} onChange={(e) => { setNivel(e.target.value); novo(op, e.target.value) }}>
            <option value="facil">Fácil</option>
            <option value="medio">Médio</option>
            <option value="dificil">Difícil</option>
          </select>
        </label>
      </div>

      <div className="exercicio">
        <p className="enunciado">{exercicio.a} {simbolo} {exercicio.b} = ?</p>
        <div className="resposta-linha">
          <input
            className="campo resposta"
            type="number"
            inputMode="numeric"
            placeholder="Resposta"
            value={resposta}
            onChange={(e) => setResposta(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') verificar() }}
          />
          <button className="btn btn-primary" onClick={verificar}>Verificar</button>
          <button className="btn btn-outline" onClick={() => novo()}>Próximo</button>
        </div>
        <p className={`feedback ${feedback.tipo}`}>{feedback.texto}</p>
        <p className="placar">Acertos: {acertos} de {total}</p>
      </div>
    </div>
  )
}
