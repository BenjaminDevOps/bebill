import { useState } from 'react'
import { Plus, Trash2, FileText, Mail, Download, X } from 'lucide-react'
import { generateInvoicePDF, downloadPDF } from '../utils/pdfGenerator'

const defaultItem = { description: '', quantity: 1, unitPrice: 0, vatRate: 20 }

export default function InvoiceForm({ company, onSave, onCancel, editInvoice }) {
  const [invoice, setInvoice] = useState(editInvoice || {
    number: generateInvoiceNumber(),
    date: new Date().toISOString().split('T')[0],
    dueDate: getDefaultDueDate(),
    client: {
      name: '',
      address: '',
      postalCode: '',
      city: '',
      email: ''
    },
    items: [{ ...defaultItem }],
    notes: ''
  })

  function generateInvoiceNumber() {
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const random = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
    return `FAC-${year}${month}-${random}`
  }

  function getDefaultDueDate() {
    const date = new Date()
    date.setDate(date.getDate() + 30)
    return date.toISOString().split('T')[0]
  }

  const updateClient = (field, value) => {
    setInvoice(prev => ({
      ...prev,
      client: { ...prev.client, [field]: value }
    }))
  }

  const updateItem = (index, field, value) => {
    setInvoice(prev => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index ? { ...item, [field]: field === 'quantity' || field === 'unitPrice' || field === 'vatRate' ? parseFloat(value) || 0 : value } : item
      )
    }))
  }

  const addItem = () => {
    setInvoice(prev => ({
      ...prev,
      items: [...prev.items, { ...defaultItem }]
    }))
  }

  const removeItem = (index) => {
    if (invoice.items.length > 1) {
      setInvoice(prev => ({
        ...prev,
        items: prev.items.filter((_, i) => i !== index)
      }))
    }
  }

  const calculateTotals = () => {
    const totalHT = invoice.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0)
    const totalTVA = invoice.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice * item.vatRate / 100), 0)
    const totalTTC = totalHT + totalTVA
    return { totalHT, totalTVA, totalTTC }
  }

  const handlePreview = () => {
    const doc = generateInvoicePDF(invoice, company)
    const blob = doc.output('blob')
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank')
  }

  const handleDownload = () => {
    const doc = generateInvoicePDF(invoice, company)
    downloadPDF(doc, `${invoice.number}.pdf`)
  }

  const handleSendEmail = () => {
    const { totalTTC } = calculateTotals()
    const subject = encodeURIComponent(`Facture ${invoice.number} - ${company.name}`)
    const body = encodeURIComponent(
      `Bonjour ${invoice.client.name},\n\n` +
      `Veuillez trouver ci-joint la facture ${invoice.number} d'un montant de ${totalTTC.toFixed(2)} € TTC.\n\n` +
      `Date d'émission: ${new Date(invoice.date).toLocaleDateString('fr-FR')}\n` +
      `Date d'échéance: ${new Date(invoice.dueDate).toLocaleDateString('fr-FR')}\n\n` +
      `Cordialement,\n${company.name}`
    )
    window.location.href = `mailto:${invoice.client.email}?subject=${subject}&body=${body}`

    // Télécharger le PDF pour l'attacher manuellement
    handleDownload()
  }

  const handleSave = () => {
    onSave({
      ...invoice,
      createdAt: editInvoice?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    })
  }

  const { totalHT, totalTVA, totalTTC } = calculateTotals()

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {editInvoice ? 'Modifier la facture' : 'Nouvelle facture'}
        </h2>
        {onCancel && (
          <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={24} className="text-gray-500" />
          </button>
        )}
      </div>

      {/* Informations de la facture */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">N° Facture</label>
          <input
            type="text"
            value={invoice.number}
            onChange={(e) => setInvoice(prev => ({ ...prev, number: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date d'émission</label>
          <input
            type="date"
            value={invoice.date}
            onChange={(e) => setInvoice(prev => ({ ...prev, date: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date d'échéance</label>
          <input
            type="date"
            value={invoice.dueDate}
            onChange={(e) => setInvoice(prev => ({ ...prev, dueDate: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Client */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Client</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom / Société *</label>
            <input
              type="text"
              value={invoice.client.name}
              onChange={(e) => updateClient('name', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Nom du client"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
            <input
              type="text"
              value={invoice.client.address}
              onChange={(e) => updateClient('address', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Adresse"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Code postal</label>
            <input
              type="text"
              value={invoice.client.postalCode}
              onChange={(e) => updateClient('postalCode', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="75001"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ville</label>
            <input
              type="text"
              value={invoice.client.city}
              onChange={(e) => updateClient('city', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Paris"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={invoice.client.email}
              onChange={(e) => updateClient('email', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="client@email.com"
            />
          </div>
        </div>
      </div>

      {/* Produits / Services */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Produits / Services</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Description</th>
                <th className="px-4 py-2 text-center text-sm font-medium text-gray-700 w-20">Qté</th>
                <th className="px-4 py-2 text-right text-sm font-medium text-gray-700 w-28">Prix HT</th>
                <th className="px-4 py-2 text-center text-sm font-medium text-gray-700 w-24">TVA %</th>
                <th className="px-4 py-2 text-right text-sm font-medium text-gray-700 w-28">Total HT</th>
                <th className="px-4 py-2 w-12"></th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, index) => (
                <tr key={index} className="border-b border-gray-100">
                  <td className="px-2 py-2">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => updateItem(index, 'description', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Description du produit/service"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(e) => updateItem(index, 'unitPrice', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 rounded text-right focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <select
                      value={item.vatRate}
                      onChange={(e) => updateItem(index, 'vatRate', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="0">0%</option>
                      <option value="5.5">5.5%</option>
                      <option value="10">10%</option>
                      <option value="20">20%</option>
                    </select>
                  </td>
                  <td className="px-2 py-2 text-right font-medium text-gray-700">
                    {(item.quantity * item.unitPrice).toFixed(2)} €
                  </td>
                  <td className="px-2 py-2">
                    <button
                      onClick={() => removeItem(index)}
                      disabled={invoice.items.length === 1}
                      className={`p-1 rounded ${invoice.items.length === 1 ? 'text-gray-300' : 'text-red-500 hover:bg-red-50'}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          onClick={addItem}
          className="mt-4 flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
        >
          <Plus size={20} />
          Ajouter une ligne
        </button>
      </div>

      {/* Totaux */}
      <div className="flex justify-end mb-8">
        <div className="w-64 space-y-2">
          <div className="flex justify-between text-gray-600">
            <span>Total HT</span>
            <span>{totalHT.toFixed(2)} €</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Total TVA</span>
            <span>{totalTVA.toFixed(2)} €</span>
          </div>
          <div className="flex justify-between text-xl font-bold text-gray-800 pt-2 border-t border-gray-200">
            <span>Total TTC</span>
            <span>{totalTTC.toFixed(2)} €</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optionnel)</label>
        <textarea
          value={invoice.notes}
          onChange={(e) => setInvoice(prev => ({ ...prev, notes: e.target.value }))}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Conditions de paiement, mentions légales..."
        />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 justify-end">
        <button
          onClick={handlePreview}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
        >
          <FileText size={20} />
          Aperçu
        </button>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
        >
          <Download size={20} />
          Télécharger PDF
        </button>
        <button
          onClick={handleSendEmail}
          disabled={!invoice.client.email}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            invoice.client.email
              ? 'bg-green-500 text-white hover:bg-green-600'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          <Mail size={20} />
          Envoyer par email
        </button>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
        >
          Enregistrer
        </button>
      </div>
    </div>
  )
}
