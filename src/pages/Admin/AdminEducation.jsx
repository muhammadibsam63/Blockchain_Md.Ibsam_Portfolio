import CollectionEditor from '../../dashboard/CollectionEditor'
import { formatDate } from '../../utils/format'

export default function AdminEducation() {
  return (
    <CollectionEditor
      collection="education"
      title="Education"
      subtitle="ACADEMIC RECORD"
      itemNoun="Qualification"
      description="Add only qualifications that exist. The public page stays empty until an entry is supplied."
      searchKeys={['institution', 'program', 'qualification', 'description']}
      makeEmpty={() => ({
        institution: '',
        program: '',
        qualification: '',
        startDate: '',
        endDate: '',
        description: '',
      })}
      fields={[
        { name: 'institution', label: 'Institution', required: true },
        { name: 'program', label: 'Programme', required: true },
        { name: 'qualification', label: 'Qualification', placeholder: 'Bachelor of Science' },
        { name: 'startDate', label: 'Start date', type: 'date' },
        { name: 'endDate', label: 'End date', type: 'date' },
        { name: 'description', label: 'Description', type: 'textarea' },
      ]}
      columns={[
        { key: 'program', label: 'Programme' },
        { key: 'institution', label: 'Institution' },
        { key: 'qualification', label: 'Qualification' },
        {
          key: 'startDate',
          label: 'Period',
          render: (item) =>
            [formatDate(item.startDate), formatDate(item.endDate) || 'Present']
              .filter(Boolean)
              .join(' — ') || '—',
        },
      ]}
    />
  )
}
