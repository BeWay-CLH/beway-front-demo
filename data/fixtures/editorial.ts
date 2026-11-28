import type { CompanyModuleVM } from '@/lib/models/company';
import type { EditorialStatus } from '@/lib/models/editorial';

/* Estado editorial y envíos de ejemplo (F-01..F-04). Todo es ficticio y la demo lo rotula como "Datos de ejemplo".
   El estado vive aquí, por id de empresa: el catálogo público no lo ve.
   Estados que cubre: borrador (Brisa Salud), en revisión (Metrovía y Cargo Norte, con envío), cambios pedidos (Datalia),
   archivada (Sunbeam, que el fixture de empresas sigue mostrando como publicada: BE-016) y publicadas (el resto).
   TODO(seed): quién edita y quién envía son cargos ficticios hasta que existan las cuentas de empresa (bloque G). */

export type EditorialRecord = {
  status: EditorialStatus;
  lastEditor: string;
  changesRequest?: { at: string; comment: string };
};

export const editorialByCompany: Record<string, EditorialRecord> = {
  'cmp-metrovia': { status: 'in-review', lastEditor: 'Representante de Metrovía' },
  'cmp-datalia': {
    status: 'changes-requested',
    lastEditor: 'Equipo CLH',
    changesRequest: { at: '2026-11-20', comment: 'Aclarad el plazo de inscripción de la mentoría y citad la fuente de la cifra de tamaño.' },
  },
  'cmp-cargo-norte': { status: 'in-review', lastEditor: 'Representante de Cargo Norte' },
  'cmp-nexora': { status: 'published', lastEditor: 'Equipo CLH' },
  'cmp-orbital': { status: 'published', lastEditor: 'Equipo CLH' },
  'cmp-kairos': { status: 'published', lastEditor: 'Equipo CLH' },
  'cmp-vialink': { status: 'published', lastEditor: 'Equipo CLH' },
  'cmp-sunbeam': { status: 'archived', lastEditor: 'Equipo CLH' },
  'cmp-trazo': { status: 'published', lastEditor: 'Equipo CLH' },
  'cmp-clh': { status: 'published', lastEditor: 'Equipo CLH' },
  'cmp-brisa-salud': { status: 'draft', lastEditor: 'Equipo CLH' },
};

/* Envíos pendientes. `modules` solo trae los módulos que cambian; "antes" sale de la ficha publicada. */
export type ReviewRecord = {
  id: string;
  companyId: string;
  sentBy: string;
  sentAt: string;
  modules: CompanyModuleVM[];
};

export const reviewRecords: ReviewRecord[] = [
  {
    id: 'rev-metrovia-1',
    companyId: 'cmp-metrovia',
    sentBy: 'Representante de Metrovía',
    sentAt: '2026-11-24',
    modules: [
      {
        kind: 'summary',
        title: 'Resumen',
        body: 'Operador de transporte urbano e interurbano. Trabaja con ayuntamientos y universidades para probar nuevas formas de moverse por la ciudad, y abre retos para que equipos jóvenes propongan mejoras sobre datos reales de sus líneas y de su red de estaciones.',
        items: [
          { label: 'Sector', value: 'Transporte público' },
          { label: 'Tamaño', value: '260 personas' },
          { label: 'Sede central', value: 'Madrid' },
        ],
        sourceIds: ['met-web', 'met-informe'],
      },
      {
        kind: 'openings',
        title: 'Vacantes destacadas',
        items: [
          { label: 'Analista de datos junior', value: 'Madrid, híbrido', icon: 'briefcase' },
          { label: 'Técnico de planificación de servicio', value: 'Zaragoza, presencial', icon: 'briefcase' },
          { label: 'Especialista en datos de viajeros', value: 'Madrid, presencial', icon: 'briefcase' },
        ],
        sourceIds: ['met-web'],
      },
    ],
  },
  {
    id: 'rev-cargo-norte-1',
    companyId: 'cmp-cargo-norte',
    sentBy: 'Representante de Cargo Norte',
    sentAt: '2026-11-25',
    modules: [
      {
        kind: 'programs',
        title: 'Programas',
        items: [
          { label: 'Open innovation en logística', value: 'Startups y universidades proponen soluciones; el mejor prototipo pasa a piloto. Empieza el 15 de diciembre.', icon: 'lightbulb' },
          { label: 'Programa de operaciones junior', value: 'Rotación de seis meses entre almacén, transporte y planificación.', icon: 'graduation-cap' },
        ],
        sourceIds: ['car-web'],
      },
    ],
  },
];
