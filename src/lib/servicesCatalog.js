// Un único catálogo alimenta la portada, el menú y las fichas de servicios.
export const serviceGroups = [
  {
    id: 'obras-sociales',
    title: 'Obras sociales y prepagas',
    intro: 'Acompañamiento clínico y administrativo para mejorar los circuitos de atención y gestión.',
    services: [
      { slug: 'auditoria-medica-en-terreno', title: 'Auditoría médica en terreno', icon: 'fa-stethoscope', summary: 'Seguimiento de prestaciones y procesos asistenciales en el ámbito donde se brinda la atención.' },
      { slug: 'auditoria-de-facturacion', title: 'Auditoría de facturación', icon: 'fa-file-invoice', summary: 'Revisión de facturas y prestaciones para identificar desvíos y ordenar la liquidación.' },
      { slug: 'derivaciones-y-traslados', title: 'Derivaciones y traslados', icon: 'fa-ambulance', summary: 'Coordinación de solicitudes y circuitos de derivación según las necesidades de cada institución.' },
      { slug: 'auditoria-de-prescripciones', title: 'Auditoría de prescripciones', icon: 'fa-prescription', summary: 'Análisis de indicaciones, medicamentos y prácticas con criterios clínicos y administrativos.' },
      { slug: 'mesa-de-ayuda', title: 'Mesa de ayuda', icon: 'fa-headset', summary: 'Un canal de consulta y acompañamiento para los equipos que intervienen en la gestión.' },
      { slug: 'autorizaciones', title: 'Autorizaciones', icon: 'fa-clipboard-check', summary: 'Gestión y seguimiento de solicitudes de prácticas y prestaciones.' },
      { slug: 'gestion-de-convenios', title: 'Gestión de convenios y asesoramiento técnico', icon: 'fa-file-signature', summary: 'Análisis de acuerdos y apoyo técnico para mejorar los procesos con prestadores.' },
      { slug: 'formacion-de-equipos', title: 'Formación y capacitación de equipos', icon: 'fa-people-group', summary: 'Capacitaciones adaptadas a los circuitos y objetivos de cada organización.' },
      { slug: 'internacion-domiciliaria', title: 'Internación domiciliaria', icon: 'fa-house-medical', summary: 'Articulación de la atención en domicilio y seguimiento de los equipos intervinientes.' },
      { slug: 'gestion-farmaceutica', title: 'Gestión farmacéutica nacional', icon: 'fa-pills', summary: 'Acompañamiento en los procesos de cobertura y gestión farmacéutica institucional.', legacyEquipoId: 20 },
      { slug: 'gerenciamiento-de-afiliados', title: 'Gerenciamiento de afiliados', icon: 'fa-id-card', summary: 'Apoyo a la organización de procesos y servicios destinados a la población afiliada.', legacyEquipoId: 21 },
    ],
  },
  {
    id: 'art',
    title: 'ART',
    intro: 'Revisión técnica de prestaciones y facturación en los circuitos de las aseguradoras de riesgos del trabajo.',
    services: [
      { slug: 'auditoria-para-art', title: 'Auditoría médica y administrativa para ART', icon: 'fa-briefcase-medical', summary: 'Análisis de prestaciones y documentación para acompañar el control médico y administrativo.' },
    ],
  },
  {
    id: 'instituciones',
    title: 'Clínicas, sanatorios y centros',
    intro: 'Soluciones para ordenar la facturación y los procesos de instituciones prestadoras.',
    services: [
      { slug: 'facturacion-institucional', title: 'Facturación y auditoría institucional', icon: 'fa-hospital', summary: 'Revisión de circuitos de facturación y auditoría de prestaciones para instituciones médicas.' },
    ],
  },
]

export const allServices = serviceGroups.flatMap(group =>
  group.services.map(service => ({ ...service, group: group.title, groupId: group.id }))
)

export function serviceUrl(service) {
  return `/servicios/${service.slug}`
}
