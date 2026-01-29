import { useState } from 'react'
import { useLocalStorage } from './hooks/useLocalStorage'
import Onboarding from './components/Onboarding'
import Header from './components/Header'
import InvoiceForm from './components/InvoiceForm'
import InvoiceList from './components/InvoiceList'
import Settings from './components/Settings'

function App() {
  const [company, setCompany] = useLocalStorage('bebill_company', null)
  const [invoices, setInvoices] = useLocalStorage('bebill_invoices', [])
  const [activeTab, setActiveTab] = useState('invoices')
  const [showInvoiceForm, setShowInvoiceForm] = useState(false)
  const [editingInvoice, setEditingInvoice] = useState(null)
  const [showSettings, setShowSettings] = useState(false)

  // Afficher l'onboarding si pas de données entreprise
  if (!company) {
    return <Onboarding onComplete={setCompany} />
  }

  const handleSaveInvoice = (invoice) => {
    if (editingInvoice) {
      setInvoices(prev => prev.map(inv =>
        inv.number === invoice.number ? invoice : inv
      ))
    } else {
      setInvoices(prev => [invoice, ...prev])
    }
    setShowInvoiceForm(false)
    setEditingInvoice(null)
  }

  const handleEditInvoice = (invoice) => {
    setEditingInvoice(invoice)
    setShowInvoiceForm(true)
  }

  const handleDeleteInvoice = (invoiceNumber) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette facture ?')) {
      setInvoices(prev => prev.filter(inv => inv.number !== invoiceNumber))
    }
  }

  const handleNewInvoice = () => {
    setEditingInvoice(null)
    setShowInvoiceForm(true)
  }

  const handleCancelInvoice = () => {
    setShowInvoiceForm(false)
    setEditingInvoice(null)
  }

  const handleSaveSettings = (updatedCompany) => {
    setCompany(updatedCompany)
  }

  const handleReset = () => {
    localStorage.removeItem('bebill_company')
    localStorage.removeItem('bebill_invoices')
    window.location.reload()
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header
        company={company}
        onNewInvoice={handleNewInvoice}
        onSettings={() => setShowSettings(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {showInvoiceForm ? (
          <InvoiceForm
            company={company}
            onSave={handleSaveInvoice}
            onCancel={handleCancelInvoice}
            editInvoice={editingInvoice}
          />
        ) : (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl shadow p-6">
                <p className="text-sm text-gray-500">Total factures</p>
                <p className="text-3xl font-bold text-gray-800">{invoices.length}</p>
              </div>
              <div className="bg-white rounded-xl shadow p-6">
                <p className="text-sm text-gray-500">Chiffre d'affaires HT</p>
                <p className="text-3xl font-bold text-blue-600">
                  {invoices.reduce((sum, inv) =>
                    sum + inv.items.reduce((s, item) => s + item.quantity * item.unitPrice, 0), 0
                  ).toFixed(2)} €
                </p>
              </div>
              <div className="bg-white rounded-xl shadow p-6">
                <p className="text-sm text-gray-500">Ce mois</p>
                <p className="text-3xl font-bold text-green-600">
                  {invoices.filter(inv => {
                    const date = new Date(inv.date)
                    const now = new Date()
                    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
                  }).length} facture(s)
                </p>
              </div>
            </div>

            {/* Liste des factures */}
            <InvoiceList
              invoices={invoices}
              company={company}
              onEdit={handleEditInvoice}
              onDelete={handleDeleteInvoice}
            />
          </div>
        )}
      </main>

      {/* Modal Settings */}
      {showSettings && (
        <Settings
          company={company}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
          onReset={handleReset}
        />
      )}
    </div>
  )
}

export default App
