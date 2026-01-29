import { Settings, Plus, FileText } from 'lucide-react'

export default function Header({ company, onNewInvoice, onSettings, activeTab, setActiveTab }) {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo et nom */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-xl">B</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">BeBill</h1>
              {company?.name && (
                <p className="text-xs text-gray-500">{company.name}</p>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="hidden sm:flex items-center gap-1">
            <button
              onClick={() => setActiveTab('invoices')}
              className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                activeTab === 'invoices'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <FileText size={18} />
              Mes factures
            </button>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={onNewInvoice}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
            >
              <Plus size={20} />
              <span className="hidden sm:inline">Nouvelle facture</span>
            </button>
            <button
              onClick={onSettings}
              className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-all"
              title="Paramètres"
            >
              <Settings size={22} />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
