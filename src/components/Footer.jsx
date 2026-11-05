import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'

export default function Footer() {
  const [contact, setContact] = useState({
    email: 'contacto@kadimasalud.com.ar',
    whatsapp: '5491100000000',
    instagram: 'KadimaSalud',
    facebook: 'KadimaSalud',
    linkedin: '',
    direccion: '',
    telefono: '',
  })

  useEffect(() => {
    api.get('/api/contact-info')
      .then(d => { if (d.map) setContact(prev => ({ ...prev, ...d.map })) })
      .catch(() => {})
  }, [])

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Link to="/" className="navbar__logo">
            <i className="fas fa-shield-heart" />
            <span>Kadima <strong>Salud</strong></span>
          </Link>
          <p>Sobre nosotros: acompañamos a organizaciones de salud con asesoramiento, gestión y formación especializados.</p>
          <div className="footer__social">
            <a href={`https://facebook.com/${contact.facebook}`} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><i className="fab fa-facebook" /></a>
            {contact.linkedin && <a href={contact.linkedin.startsWith('http') ? contact.linkedin : `https://linkedin.com/company/${contact.linkedin}`} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><i className="fab fa-linkedin-in" /></a>}
            <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><i className="fab fa-whatsapp" /></a>
            <a href={`mailto:${contact.email}`} aria-label="Email"><i className="fas fa-envelope" /></a>
          </div>
        </div>
        <div className="footer__links">
          <div className="footer__col">
            <h4>Explorá Kadima</h4>
            <ul>
              <li><Link to="/nosotros">Nosotros</Link></li>
              <li><Link to="/cursos">Cursos</Link></li>
              <li><Link to="/trabaja-con-nosotros">Trabajá con nosotros</Link></li>
              <li><Link to="/contacto">Contacto</Link></li>
            </ul>
          </div>
          <div className="footer__col">
            <h4>Contacto</h4>
            <ul>
              <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
              {contact.telefono && <li><a href={`tel:${contact.telefono.replace(/[^+\d]/g, '')}`}>{contact.telefono}</a></li>}
              {contact.direccion && contact.direccion !== 'Buenos Aires, Argentina' && <li>{contact.direccion}</li>}
            </ul>
          </div>
        </div>
      </div>
      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>&copy; {new Date().getFullYear()} Kadima Salud. Todos los derechos reservados.</p>
        </div>
        <p className="footer__credit">Hecho por <a href="https://zigodev.com.ar" target="_blank" rel="noopener noreferrer">zigodev</a></p>
      </div>
    </footer>
  )
}
