import jsPDF from 'jspdf'
import 'jspdf-autotable'

export function generateInvoicePDF(invoice, company) {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.width

  // En-tête entreprise
  doc.setFontSize(20)
  doc.setTextColor(59, 130, 246)
  doc.text(company.name || 'Mon Entreprise', 20, 25)

  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  let yPos = 35

  if (company.address) {
    doc.text(company.address, 20, yPos)
    yPos += 5
  }
  if (company.postalCode || company.city) {
    doc.text(`${company.postalCode || ''} ${company.city || ''}`.trim(), 20, yPos)
    yPos += 5
  }
  if (company.phone) {
    doc.text(`Tél: ${company.phone}`, 20, yPos)
    yPos += 5
  }
  if (company.email) {
    doc.text(`Email: ${company.email}`, 20, yPos)
    yPos += 5
  }

  yPos += 5
  doc.setFontSize(9)
  if (company.siret) {
    doc.text(`SIRET: ${company.siret}`, 20, yPos)
    yPos += 4
  }
  if (company.tvaNumber) {
    doc.text(`N° TVA: ${company.tvaNumber}`, 20, yPos)
  }

  // Titre facture
  doc.setFontSize(24)
  doc.setTextColor(30, 30, 30)
  doc.text('FACTURE', pageWidth - 20, 25, { align: 'right' })

  doc.setFontSize(11)
  doc.setTextColor(100, 100, 100)
  doc.text(`N° ${invoice.number}`, pageWidth - 20, 35, { align: 'right' })
  doc.text(`Date: ${formatDate(invoice.date)}`, pageWidth - 20, 42, { align: 'right' })
  if (invoice.dueDate) {
    doc.text(`Échéance: ${formatDate(invoice.dueDate)}`, pageWidth - 20, 49, { align: 'right' })
  }

  // Client
  doc.setFillColor(245, 247, 250)
  doc.rect(pageWidth - 90, 60, 70, 40, 'F')

  doc.setFontSize(10)
  doc.setTextColor(59, 130, 246)
  doc.text('FACTURER À', pageWidth - 85, 68)

  doc.setTextColor(30, 30, 30)
  doc.setFontSize(11)
  doc.text(invoice.client.name || '', pageWidth - 85, 78)

  doc.setFontSize(9)
  doc.setTextColor(100, 100, 100)
  let clientY = 85
  if (invoice.client.address) {
    doc.text(invoice.client.address, pageWidth - 85, clientY)
    clientY += 5
  }
  if (invoice.client.postalCode || invoice.client.city) {
    doc.text(`${invoice.client.postalCode || ''} ${invoice.client.city || ''}`.trim(), pageWidth - 85, clientY)
    clientY += 5
  }
  if (invoice.client.email) {
    doc.text(invoice.client.email, pageWidth - 85, clientY)
  }

  // Tableau des produits
  const tableData = invoice.items.map(item => [
    item.description,
    item.quantity.toString(),
    `${item.unitPrice.toFixed(2)} €`,
    `${item.vatRate}%`,
    `${(item.quantity * item.unitPrice).toFixed(2)} €`
  ])

  doc.autoTable({
    startY: 115,
    head: [['Description', 'Qté', 'Prix unitaire', 'TVA', 'Total HT']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: 255,
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 10,
      cellPadding: 5
    },
    columnStyles: {
      0: { cellWidth: 70 },
      1: { cellWidth: 20, halign: 'center' },
      2: { cellWidth: 35, halign: 'right' },
      3: { cellWidth: 25, halign: 'center' },
      4: { cellWidth: 35, halign: 'right' }
    }
  })

  // Totaux
  const finalY = doc.lastAutoTable.finalY + 10

  const totalHT = invoice.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0)
  const totalTVA = invoice.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice * item.vatRate / 100), 0)
  const totalTTC = totalHT + totalTVA

  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)

  const totalsX = pageWidth - 70
  doc.text('Total HT:', totalsX, finalY)
  doc.text(`${totalHT.toFixed(2)} €`, pageWidth - 20, finalY, { align: 'right' })

  doc.text('Total TVA:', totalsX, finalY + 8)
  doc.text(`${totalTVA.toFixed(2)} €`, pageWidth - 20, finalY + 8, { align: 'right' })

  doc.setFillColor(59, 130, 246)
  doc.rect(totalsX - 5, finalY + 13, 75, 12, 'F')

  doc.setFontSize(12)
  doc.setTextColor(255, 255, 255)
  doc.text('Total TTC:', totalsX, finalY + 21)
  doc.text(`${totalTTC.toFixed(2)} €`, pageWidth - 20, finalY + 21, { align: 'right' })

  // Notes
  if (invoice.notes) {
    doc.setFontSize(9)
    doc.setTextColor(100, 100, 100)
    doc.text('Notes:', 20, finalY + 40)
    doc.text(invoice.notes, 20, finalY + 47)
  }

  // Pied de page
  const pageHeight = doc.internal.pageSize.height
  doc.setFontSize(8)
  doc.setTextColor(150, 150, 150)

  let footerText = company.name || ''
  if (company.siret) footerText += ` - SIRET: ${company.siret}`
  if (company.tvaNumber) footerText += ` - TVA: ${company.tvaNumber}`

  doc.text(footerText, pageWidth / 2, pageHeight - 10, { align: 'center' })

  return doc
}

function formatDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

export function downloadPDF(doc, filename) {
  doc.save(filename)
}

export function getPDFBlob(doc) {
  return doc.output('blob')
}
