import CollectionEditor from '../../dashboard/CollectionEditor'
import { formatDate } from '../../utils/format'

export default function AdminCertifications() {
  return (
    <CollectionEditor
      collection="certifications"
      title="Certifications"
      subtitle="CREDENTIALS"
      itemNoun="Certificate"
      description="Upload a certificate image or PDF, its issuer, issue date and a credential URL. Only real credentials should be added."
      searchKeys={['name', 'issuer', 'credentialUrl']}
      makeEmpty={() => ({ name: '', issuer: '', issueDate: '', credentialUrl: '', image: '' })}
      fields={[
        { name: 'name', label: 'Certificate name', required: true },
        { name: 'issuer', label: 'Issuing organisation', required: true },
        { name: 'issueDate', label: 'Issue date', type: 'date' },
        { name: 'credentialUrl', label: 'Credential URL', type: 'url', placeholder: 'https://…' },
        { name: 'image', label: 'Certificate image or PDF', type: 'image', allowPdf: true },
      ]}
      columns={[
        { key: 'name', label: 'Certificate' },
        { key: 'issuer', label: 'Issuer' },
        { key: 'issueDate', label: 'Issued', render: (item) => formatDate(item.issueDate) || '—' },
        {
          key: 'image',
          label: 'File',
          render: (item) => (
            <span className="mono" style={{ textTransform: 'none' }}>
              {item.image ? 'Stored' : 'None'}
            </span>
          ),
        },
      ]}
    />
  )
}
