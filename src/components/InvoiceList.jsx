import { FileText, Download, Mail, Edit, Trash2, Eye } from 'lucide-react'
import { generateInvoicePDF, downloadPDF } from '../utils/pdfGenerator'

export default function InvoiceList({ invoices, company, onEdit, onDelete }) {
  const handleDownload = (invoice) => {
    const doc = generateInvoicePDF(invoice, company)
    downloadPDF(doc, `${invoice.number}.pdf`)
  }

  const handlePreview = (invoice) => {
    const doc = generateInvoicePDF(invoice, company)
    const blob = doc.output('blob')
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
  }

  const handleEmail = (invoice) => {
    const totalTTC = invoice.items.reduce((sum, item) => {
      const ht = item.quantity * item.unitPrice
      return sum + ht + (ht * item.vatRate / 100)
    }, 0)

    const subject = encodeURIComponent(`Facture ${invoice.number} - ${company.name}`)
    const body = encodeURIComponent(
      `Bonjour ${invoice.client.name},\n\n` +
      `Veuillez trouver ci-joint la facture ${invoice.number} d'un montant de ${totalTTC.toFixed(2)} € TTC.\n\n` +
      `Cordialement,\n${company.name}`
    )
    window.location.href = `mailto:${invoice.client.email}?subject=${subject}&body=${body}`
    handleDownload(invoice)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  const calculateTotal = (items) => {
    return items.reduce((sum, item) => {
      const ht = item.quantity * item.unitPrice
      return sum + ht + (ht * item.vatRate / 100)
    }, 0)
  }

  if (invoices.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-12 text-center">
        <FileText size={64} className="mx-auto text-gray-300 mb-4" />
        <h3 className="text-xl font-semibold text-gray-600">Aucune facture</h3>
        <p className="text-gray-500 mt-2">Créez votre première facture pour commencer</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">N° Facture</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Client</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Date</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">Montant TTC</th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice, index) => (
              <tr
                key={invoice.number}
                className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                  index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                }`}
              >
                <td className="px-6 py-4">
                  <span className="font-medium text-blue-600">{invoice.number}</span>
                </td>
                <td className="px-6 py-4">
                  <div>
                    <p className="font-medium text-gray-800">{invoice.client.name}</p>
                    {invoice.client.email && (
                      <p className="text-sm text-gray-500">{invoice.client.email}</p>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600">
                  {formatDate(invoice.date)}
                </td>
                <td className="px-6 py-4 text-right font-semibold text-gray-800">
                  {calculateTotal(invoice.items).toFixed(2)} €
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => handlePreview(invoice)}
                      className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      title="Aperçu"
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      onClick={() => handleDownload(invoice)}
                      className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all"
                      title="Télécharger"
                    >
                      <Download size={18} />
                    </button>
                    {invoice.client.email && (
                      <button
                        onClick={() => handleEmail(invoice)}
                        className="p-2 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-all"
                        title="Envoyer par email"
                      >
                        <Mail size={18} />
                      </button>
                    )}
                    <button
                      onClick={() => onEdit(invoice)}
                      className="p-2 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all"
                      title="Modifier"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => onDelete(invoice.number)}
                      className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      title="Supprimer"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
