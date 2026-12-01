import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

export default function AreaEncarregado() {
  const [filhos, setFilhos] = useState([])

  useEffect(() => {
    supabase
      .from('students')
      .select('id, full_name, classes(name)')
      .order('full_name')
      .then(({ data }) => setFilhos(data ?? []))
  }, [])

  if (filhos.length === 0) {
    return <p className="section-sub">Ainda não tem filhos associados. Peça à escola um código de convite.</p>
  }

  return (
    <div>
      {filhos.map((f) => (
        <Filho key={f.id} filho={f} />
      ))}
    </div>
  )
}

function Filho({ filho }) {
  const [notas, setNotas] = useState([])
  const [presencas, setPresencas] = useState([])
  const [propinas, setPropinas] = useState([])

  useEffect(() => {
    supabase
      .from('grades')
      .select('term, value, subjects(name)')
      .eq('student_id', filho.id)
      .then(({ data }) => setNotas(data ?? []))

    supabase
      .from('attendance')
      .select('attendance_date, status')
      .eq('student_id', filho.id)
      .order('attendance_date', { ascending: false })
      .limit(10)
      .then(({ data }) => setPresencas(data ?? []))

    supabase
      .from('invoices')
      .select('description, amount_kz, due_date, status')
      .eq('student_id', filho.id)
      .order('due_date')
      .then(({ data }) => setPropinas(data ?? []))
  }, [filho.id])

  return (
    <article className="painel-bloco">
      <h3>{filho.full_name}</h3>
      <p className="section-sub">{filho.classes?.name ?? 'Sem turma'}</p>

      <h4>Notas</h4>
      {notas.length === 0 ? <p className="section-sub">Sem notas.</p> : (
        <ul className="lista">
          {notas.map((n, i) => <li key={i}>{n.subjects?.name} · {n.term} · {n.value}/20</li>)}
        </ul>
      )}

      <h4>Presenças recentes</h4>
      {presencas.length === 0 ? <p className="section-sub">Sem registos.</p> : (
        <ul className="lista">
          {presencas.map((p, i) => <li key={i}>{p.attendance_date} · {p.status}</li>)}
        </ul>
      )}

      <h4>Propinas</h4>
      {propinas.length === 0 ? <p className="section-sub">Sem propinas registadas.</p> : (
        <ul className="lista">
          {propinas.map((p, i) => (
            <li key={i}>{p.description} · {Number(p.amount_kz).toLocaleString('pt-AO')} Kz · vence {p.due_date} · {p.status}</li>
          ))}
        </ul>
      )}
    </article>
  )
}
