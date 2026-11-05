import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import WhatsAppButton from '../components/WhatsAppButton'
import { allServices, serviceUrl } from '../lib/servicesCatalog'
import { api } from '../lib/api'

export default function ServicioCatalogo() {
  const { slug } = useParams()
  const service = allServices.find(item => item.slug === slug)
  const [existingContent, setExistingContent] = useState(null)
  const related = service ? allServices.filter(item => item.groupId === service.groupId && item.slug !== slug).slice(0, 3) : []

  useEffect(() => {
    setExistingContent(null)
    if (!service?.legacyEquipoId) return
    let active = true
    api.get(`/api/equipos/${service.legacyEquipoId}`)
      .then(item => { if (active) setExistingContent(item) })
      .catch(() => {})
    return () => { active = false }
  }, [service?.legacyEquipoId])

  return (
    <div>
      <Navbar />
      {service ? (
        <>
          <section className="service-catalog-hero">
            <div className="container service-catalog-hero__inner">
              <Link to="/#servicios-destacados" className="service-catalog-hero__back">
                <i className="fas fa-arrow-left" aria-hidden="true" /> Todos los servicios
              </Link>
              <p className="section-header__tag">{service.group}</p>
              <h1>{service.title}</h1>
              <p>{service.summary}</p>
            </div>
            <i className={`fas ${service.icon} service-catalog-hero__icon`} aria-hidden="true" />
          </section>
          <section className="service-catalog-body">
            <div className="container service-catalog-body__grid">
              <div>
                <p className="section-header__tag">Cómo te acompañamos</p>
                <h2>Una solución adaptada a tu institución</h2>
                {existingContent?.contenido ? (
                  <article className="equipo-detail__content" dangerouslySetInnerHTML={{ __html: existingContent.contenido }} />
                ) : (
                  <>
                    <p>{service.summary} Partimos de un diagnóstico de los circuitos actuales y trabajamos junto al equipo de cada organización para definir el alcance, los responsables y el seguimiento del servicio.</p>
                    <p>La propuesta se ajusta a las características de la institución y a sus objetivos de gestión. Contactanos para conocer el alcance específico y coordinar una conversación con Kadima.</p>
                  </>
                )}
              </div>
              <aside className="service-catalog-body__aside">
                <i className={`fas ${service.icon}`} aria-hidden="true" />
                <h3>Hablemos de lo que necesitás</h3>
                <p>Contanos sobre tu institución y el servicio que estás buscando.</p>
                <Link to={`/contacto?servicio=${encodeURIComponent(service.title)}`} className="btn btn--primary">Consultar por este servicio</Link>
              </aside>
            </div>
          </section>
          {related.length > 0 && (
            <section className="service-catalog-related">
              <div className="container">
                <h2>Otros servicios para {service.group.toLowerCase()}</h2>
                <div className="service-catalog-related__grid">
                  {related.map(item => <Link key={item.slug} to={serviceUrl(item)}>{item.title} <i className="fas fa-arrow-right" aria-hidden="true" /></Link>)}
                </div>
              </div>
            </section>
          )}
        </>
      ) : (
        <section className="service-catalog-body">
          <div className="container">
            <h1>Servicio no encontrado</h1>
            <Link to="/#servicios-destacados">Ver servicios de Kadima</Link>
          </div>
        </section>
      )}
      <Footer />
      <WhatsAppButton />
    </div>
  )
}
