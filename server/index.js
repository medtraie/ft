const express = require('express')
const cors = require('cors')
const fs = require('fs')
const path = require('path')

const app = express()
app.use(express.json())
app.use(cors())

const DATA_PATH = path.join(__dirname, 'data.json')

function readData() {
  try {
    const text = fs.readFileSync(DATA_PATH, 'utf8')
    return JSON.parse(text)
  } catch {
    return {
      clients: [],
      inventory: [],
      invoices: [],
      settings: {
        companyName: 'GAZ MAROC',
        companyAddress: '123 Avenue Mohammed V, Casablanca',
        companyPhone: '0522-123456',
        companyFax: '0522-123457',
        companyEmail: 'contact@gazmaroc.ma',
        taxRate: 20,
        currency: 'MAD',
        invoicePrefix: 'FAC',
        minInvoiceAmount: 1000,
        maxInvoiceAmount: 10000,
        defaultPaymentTerms: 'Net 30',
        companyRegistration: 'RC: 123456',
        companyCNSS: 'CNSS: 9876543',
        companyPatente: 'Patente: 45678912',
        companyICE: 'ICE: 001234567000023'
      }
    }
  }
}

app.get('/api/data', (req, res) => {
  const data = readData()
  res.json(data)
})

app.put('/api/data', (req, res) => {
  const data = req.body || {}
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2))
  res.json({ ok: true })
})

const port = process.env.PORT || 3000
app.listen(port, () => {})
