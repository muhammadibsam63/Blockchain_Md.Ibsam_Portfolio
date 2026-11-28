import CollectionEditor from '../../dashboard/CollectionEditor'

export default function AdminExperience() {
  return (
    <CollectionEditor
      collection="experience"
      title="Experience"
      subtitle="TIMELINE"
      itemNoun="Entry"
      description="Only real milestones belong here. The seed content is a self-directed learning timeline, not employment."
      searchKeys={['position', 'organization', 'description']}
      makeEmpty={() => ({
        position: '',
        organization: '',
        period: '',
        current: false,
        description: '',
        technologies: [],
        highlights: [],
      })}
      fields={[
        { name: 'position', label: 'Position / milestone', required: true },
        { name: 'organization', label: 'Organisation', placeholder: 'Self-directed study' },
        { name: 'period', label: 'Date range / period', placeholder: '2024 — Present' },
        { name: 'current', label: 'Current milestone', type: 'switch' },
        { name: 'description', label: 'Description', type: 'textarea' },
        {
          name: 'technologies',
          label: 'Technologies',
          type: 'tags',
          hint: 'Comma separated — they are stored as a list.',
        },
        {
          name: 'highlights',
          label: 'Highlights',
          type: 'lines',
          hint: 'One highlight per line.',
        },
      ]}
      columns={[
        { key: 'position', label: 'Position' },
        { key: 'organization', label: 'Organisation' },
        { key: 'period', label: 'Period' },
        {
          key: 'technologies',
          label: 'Technologies',
          render: (item) => (
            <span className="mono" style={{ textTransform: 'none', letterSpacing: '0.02em' }}>
              {(item.technologies || []).slice(0, 3).join(', ') || '—'}
            </span>
          ),
        },
      ]}
    />
  )
}
