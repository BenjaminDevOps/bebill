import { useState } from 'react'
import { Building2, MapPin, FileText, Receipt, Briefcase, ChevronRight, ChevronLeft, Check } from 'lucide-react'

const steps = [
  { id: 1, title: 'Mon Entreprise', icon: Building2, description: 'Informations de base' },
  { id: 2, title: 'Coordonnées', icon: MapPin, description: 'Adresse et contact' },
  { id: 3, title: 'SIRET', icon: FileText, description: 'Numéro d\'identification' },
  { id: 4, title: 'TVA', icon: Receipt, description: 'Numéro de TVA' },
  { id: 5, title: 'Activité', icon: Briefcase, description: 'Domaine d\'activité' },
]

export default function Onboarding({ onComplete, initialData }) {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState(initialData || {
    name: '',
    address: '',
    postalCode: '',
    city: '',
    phone: '',
    email: '',
    siret: '',
    tvaNumber: '',
    activity: '',
    logo: null
  })

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const nextStep = () => {
    if (currentStep < 5) {
      setCurrentStep(prev => prev + 1)
    } else {
      onComplete(formData)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800">Mon Entreprise</h2>
            <p className="text-gray-600">Commençons par le nom de votre entreprise</p>
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom de l'entreprise *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => updateField('name', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                placeholder="Ma Société SAS"
                autoFocus
              />
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800">Coordonnées</h2>
            <p className="text-gray-600">Ces informations apparaîtront sur vos factures</p>
            <div className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Adresse</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="123 Rue de la Paix"
                  autoFocus
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Code postal</label>
                  <input
                    type="text"
                    value={formData.postalCode}
                    onChange={(e) => updateField('postalCode', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="75001"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ville</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Paris"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="01 23 45 67 89"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="contact@masociete.fr"
                  />
                </div>
              </div>
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800">Numéro SIRET</h2>
            <p className="text-gray-600">Votre numéro d'identification à 14 chiffres</p>
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">SIRET</label>
              <input
                type="text"
                value={formData.siret}
                onChange={(e) => updateField('siret', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg tracking-wider"
                placeholder="123 456 789 00012"
                maxLength={17}
                autoFocus
              />
              <p className="mt-2 text-sm text-gray-500">Format: XXX XXX XXX XXXXX</p>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800">Numéro de TVA</h2>
            <p className="text-gray-600">Votre numéro de TVA intracommunautaire</p>
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">N° TVA Intracommunautaire</label>
              <input
                type="text"
                value={formData.tvaNumber}
                onChange={(e) => updateField('tvaNumber', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg tracking-wider"
                placeholder="FR 12 345678901"
                autoFocus
              />
              <p className="mt-2 text-sm text-gray-500">Format: FR XX XXXXXXXXX</p>
            </div>
          </div>
        )

      case 5:
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800">Domaine d'activité</h2>
            <p className="text-gray-600">Décrivez votre activité principale</p>
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Activité</label>
              <input
                type="text"
                value={formData.activity}
                onChange={(e) => updateField('activity', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Conseil en informatique"
                autoFocus
              />
            </div>
            <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
              <p className="text-green-800 font-medium">Vous êtes prêt !</p>
              <p className="text-green-700 text-sm mt-1">
                Cliquez sur "Terminer" pour commencer à créer vos factures.
              </p>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full overflow-hidden">
        {/* Progress bar */}
        <div className="bg-gray-50 px-8 py-4">
          <div className="flex items-center justify-between mb-2">
            {steps.map((step, index) => {
              const Icon = step.icon
              const isActive = step.id === currentStep
              const isCompleted = step.id < currentStep

              return (
                <div key={step.id} className="flex items-center">
                  <div className={`
                    w-10 h-10 rounded-full flex items-center justify-center transition-all
                    ${isActive ? 'bg-blue-500 text-white' : ''}
                    ${isCompleted ? 'bg-green-500 text-white' : ''}
                    ${!isActive && !isCompleted ? 'bg-gray-200 text-gray-400' : ''}
                  `}>
                    {isCompleted ? <Check size={20} /> : <Icon size={20} />}
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-12 h-1 mx-2 rounded ${
                      step.id < currentStep ? 'bg-green-500' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              )
            })}
          </div>
          <p className="text-center text-sm text-gray-500">
            Étape {currentStep} sur {steps.length}
          </p>
        </div>

        {/* Content */}
        <div className="p-8">
          {renderStepContent()}
        </div>

        {/* Navigation */}
        <div className="px-8 py-4 bg-gray-50 flex justify-between">
          <button
            onClick={prevStep}
            disabled={currentStep === 1}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg transition-all
              ${currentStep === 1
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-600 hover:bg-gray-200'
              }
            `}
          >
            <ChevronLeft size={20} />
            Précédent
          </button>

          <button
            onClick={nextStep}
            className="flex items-center gap-2 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
          >
            {currentStep === 5 ? 'Terminer' : 'Suivant'}
            {currentStep < 5 && <ChevronRight size={20} />}
          </button>
        </div>
      </div>
    </div>
  )
}
