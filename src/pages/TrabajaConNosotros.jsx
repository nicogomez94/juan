import { useState } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import WhatsAppButton from '../components/WhatsAppButton'
import { sendContactForm, CONTACT_EMAIL_REGEX } from '../lib/contactForm'
import { DEBUG, debugDefaults } from '../lib/debugDefaults'

export default function TrabajaConNosotros() {
  const sample = DEBUG ? debugDefaults.contactForm : {}
  const [form, setForm] = useState({
    nombre: DEBUG ? `${sample.nombre} ${sample.apellido}` : '',
    email: sample.email || '',
    telefono: sample.celular || '',
    especialidad: '',
    mensaje: '',
  })
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (!form.nombre.trim() || !CONTACT_EMAIL_REGEX.test(form.email.trim()) || !form.telefono.trim() || !form.especialidad.trim() || !form.mensaje.trim()) {
      setError('Completá todos los campos con un email válido.')
      return
    }
    setStatus('sending')
    setError('')
    try {
      await sendContactForm({
        name: form.nombre,
        phone: form.telefono,
        source: 'careers',
        email: form.email,
        message: `Postulación para trabajar con Kadima\nTeléfono: ${form.telefono}\nÁrea o especialidad: ${form.especialidad}\n\n${form.mensaje}`,
      })
      setStatus('sent')
    } catch (err) {
      setError(err.message || 'No se pudo enviar tu mensaje.')
      setStatus('idle')
    }
  }

  return (
    <div>
      <Navbar />
      <section className="page-hero">
        <div className="container page-hero__inner">
          <p className="section-header__tag section-header__tag--light">Sumate a Kadima</p>
          <h1>Trabajá con nosotros</h1>
          <p>Conectamos profesionales y equipos comprometidos con una mejor gestión de la salud.</p>
        </div>
      </section>
      <section className="careers-section">
        <div className="container careers-section__grid">
          <div>
            <p className="section-header__tag">Tu experiencia importa</p>
            <h2>Contanos sobre tu perfil</h2>
            <p>Si trabajás en salud, auditoría, administración o formación, compartí tu experiencia y el área en la que te gustaría colaborar.</p>
          </div>
          <div className="careers-section__form">
            {status === 'sent' ? (
              <p role="status" className="form__success">Recibimos tu mensaje. Gracias por contactar a Kadima.</p>
            ) : (
              <form onSubmit={submit} className="contact-form">
                <div className="form__group"><label htmlFor="career-name">Nombre y apellido</label><input id="career-name" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} required /></div>
                <div className="form__row form__row--two">
                  <div className="form__group"><label htmlFor="career-email">Email</label><input id="career-email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
                  <div className="form__group"><label htmlFor="career-phone">Teléfono</label><input id="career-phone" type="tel" value={form.telefono} onChange={e => setForm({ ...form, telefono: e.target.value })} required /></div>
                </div>
                <div className="form__group"><label htmlFor="career-area">Área o especialidad</label><input id="career-area" value={form.especialidad} onChange={e => setForm({ ...form, especialidad: e.target.value })} required /></div>
                <div className="form__group"><label htmlFor="career-message">Experiencia y propuesta</label><textarea id="career-message" rows="5" value={form.mensaje} onChange={e => setForm({ ...form, mensaje: e.target.value })} required /></div>
                {error && <p role="alert" className="form__error">{error}</p>}
                <button className="btn btn--primary btn--full" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Enviando...' : 'Enviar presentación'}</button>
              </form>
            )}
          </div>
        </div>
      </section>
      <Footer />
      <WhatsAppButton />
    </div>
  )
}
