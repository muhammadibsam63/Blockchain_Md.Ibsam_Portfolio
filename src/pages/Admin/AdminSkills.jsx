import CollectionEditor from '../../dashboard/CollectionEditor'
import { SKILL_CATEGORIES } from '../../data/skills'

export default function AdminSkills() {
  return (
    <CollectionEditor
      collection="skills"
      title="Skills"
      subtitle="CAPABILITY MATRIX"
      itemNoun="Skill"
      description="No proficiency percentages are stored or displayed. A skill is a named tool the owner uses, grouped by domain."
      searchKeys={['name', 'category', 'note']}
      makeEmpty={() => ({ name: '', category: SKILL_CATEGORIES[0], note: '' })}
      fields={[
        { name: 'name', label: 'Skill name', required: true, placeholder: 'Solidity' },
        { name: 'category', label: 'Category', type: 'select', options: SKILL_CATEGORIES },
        { name: 'note', label: 'Short note', placeholder: 'Smart contract development' },
      ]}
      columns={[
        { key: 'name', label: 'Skill' },
        { key: 'category', label: 'Category' },
        {
          key: 'note',
          label: 'Note',
          render: (item) => (
            <span className="muted" style={{ fontSize: '0.82rem' }}>
              {item.note || '—'}
            </span>
          ),
        },
      ]}
    />
  )
}
