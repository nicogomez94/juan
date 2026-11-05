import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { serviceGroups, serviceUrl } from '../lib/servicesCatalog'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const [portalsOpen, setPortalsOpen] = useState(false)
  const servicesRef = useRef(null)
  const portalsRef = useRef(null)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
    setServicesOpen(false)
    setPortalsOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    const closeServices = event => {
      if (event.key === 'Escape') {
        setServicesOpen(false)
        setPortalsOpen(false)
        return
      }

      if (!servicesRef.current?.contains(event.target)) setServicesOpen(false)
      if (!portalsRef.current?.contains(event.target)) setPortalsOpen(false)
    }

    document.addEventListener('click', closeServices)
    document.addEventListener('keydown', closeServices)
    return () => {
      document.removeEventListener('click', closeServices)
      document.removeEventListener('keydown', closeServices)
    }
  }, [])

  const isActive = path => location.pathname === path ? 'active' : ''
  const isServiceActive = ['/capacitaciones', '/equipos', '/surge'].includes(location.pathname) || location.pathname.startsWith('/servicios/')
  const isPortalActive = ['/portal-estudiantes', '/portal-clientes', '/portal-historias-clinicas'].includes(location.pathname)

  const className = `navbar navbar--home${scrolled ? ' scrolled' : ''}`

  return (
    <header className="site-header">
      <nav className={className} id="navbar">
        <div className="container navbar__inner">
          <Link to="/" className="navbar__logo" aria-label="Kadima Salud, ir al inicio">
            <i className="fas fa-shield-heart" aria-hidden="true" />
            <span>Kadima <strong>Salud</strong></span>
          </Link>
          <button
            className="navbar__toggle"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
            aria-controls="main-navigation"
            onClick={() => setOpen(o => !o)}
          >
            <i className={`fas ${open ? 'fa-xmark' : 'fa-bars'}`} />
          </button>
          <ul id="main-navigation" className={`navbar__links${open ? ' open' : ''}`}>
            <li><Link to="/nosotros" className={isActive('/nosotros')}>Nosotros</Link></li>
            <li ref={servicesRef} className={`navbar__services navbar__services--catalog${servicesOpen ? ' open' : ''}`}>
              <button
                type="button"
                className={`navbar__services-toggle${isServiceActive ? ' active' : ''}`}
                aria-expanded={servicesOpen}
                aria-haspopup="true"
                aria-controls="services-navigation"
                onClick={event => {
                  event.stopPropagation()
                  setServicesOpen(value => !value)
                }}
              >
                Servicios
                <i className="fas fa-chevron-down" aria-hidden="true" />
              </button>
              <div id="services-navigation" className="navbar__dropdown navbar__dropdown--catalog">
                {serviceGroups.map((group, index) => (
                  <div className="navbar__dropdown-group" key={group.id}>
                    <strong>{group.title}</strong>
                    {index === 0 ? (
                      <div className="navbar__dropdown-group-links">
                        {[group.services.slice(0, 6), group.services.slice(6)].map((column, columnIndex) => (
                          <div key={columnIndex}>
                            {column.map(service => (
                              <Link key={service.slug} to={serviceUrl(service)}>{service.title}</Link>
                            ))}
                          </div>
                        ))}
                      </div>
                    ) : group.services.map(service => (
                      <Link key={service.slug} to={serviceUrl(service)}>{service.title}</Link>
                    ))}
                  </div>
                ))}
                <div className="navbar__dropdown-group navbar__dropdown-group--more">
                  <strong>También en Kadima</strong>
                  <Link to="/equipos">Equipos médicos</Link>
                  <Link to="/surge">Presentaciones SURGE</Link>
                  <Link to="/capacitaciones">Capacitaciones</Link>
                </div>
              </div>
            </li>
            <li><Link to="/cursos" className={isActive('/cursos')}>Cursos</Link></li>
            <li ref={portalsRef} className={`navbar__services${portalsOpen ? ' open' : ''}`}>
              <button
                type="button"
                className={`navbar__services-toggle${isPortalActive ? ' active' : ''}`}
                aria-expanded={portalsOpen}
                aria-controls="portals-navigation"
                onClick={event => {
                  event.stopPropagation()
                  setPortalsOpen(value => !value)
                }}
              >
                Portales <i className="fas fa-chevron-down" aria-hidden="true" />
              </button>
              <ul id="portals-navigation" className="navbar__dropdown">
                <li><Link to="/portal-estudiantes">Estudiantes</Link></li>
                <li><Link to="/portal-clientes">Clientes</Link></li>
              </ul>
            </li>
            <li><Link to="/blog" className={isActive('/blog')}>Blog</Link></li>
            <li><Link to="/trabaja-con-nosotros" className={isActive('/trabaja-con-nosotros')}>Trabajá con nosotros</Link></li>
            <li><Link to="/contacto" className={isActive('/contacto')}>Contacto</Link></li>
            <li className="navbar__cta-mobile-item">
              <Link to="/contacto" className="btn btn--primary">Consultar</Link>
            </li>
          </ul>
          <Link to="/contacto" className="btn btn--primary navbar__cta">Consultar</Link>
        </div>
      </nav>
    </header>
  )
}
