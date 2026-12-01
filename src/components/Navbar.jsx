import Logo from './Logo.jsx'

const links = [
  { href: '#pais', label: 'Pais' },
  { href: '#professores', label: 'Professores' },
  { href: '#alunos', label: 'Alunos' },
  { href: '#administracao', label: 'Administração' },
  { href: '#saude', label: 'Crescer' },
]

export default function Navbar({ sessao, onIr, onSair }) {
  return (
    <header className="navbar">
      <div className="container nav-inner">
        <a href="#inicio" onClick={() => onIr('home')} aria-label="KANDENGUE SCHOOL, início">
          <Logo />
        </a>
        <nav className="nav-links" aria-label="Áreas da plataforma">
          {links.map((link) => (
            <a key={link.href} href={link.href} onClick={() => onIr('home')}>
              {link.label}
            </a>
          ))}
        </nav>
        {sessao ? (
          <div className="acoes">
            <button className="btn btn-primary btn-small" onClick={() => onIr('painel')}>Painel</button>
            <button className="btn btn-outline btn-small" onClick={onSair}>Sair</button>
          </div>
        ) : (
          <button className="btn btn-primary btn-small" onClick={() => onIr('entrar')}>Entrar</button>
        )}
      </div>
    </header>
  )
}
