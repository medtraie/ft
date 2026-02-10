
// Client type
export interface Client {
  id: string;
  name: string;
  code: string; // This represents the Patente number
  ice?: string; // Optional ICE number
  address?: string; // Optional address
}

// Product type
export interface GasCylinder {
  id: string; // Add missing id field
  type: string;
  totalQuantity: number;
  distributedQuantity: number;
  remainingQuantity: number;
  unitPrice: number;
  taxRate: number;
}

// Invoice type
export interface Invoice {
  id: string;
  number: string;
  date: string;
  client: Client;
  items: InvoiceItem[];
  subtotal: number;
  taxAmount: number;
  total: number;
  companyName: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  amount: number;
}

export interface Settings {
  companyName: string;
  companyAddress: string;
  companyPhone: string;
  companyFax: string;
  companyEmail: string;
  taxRate: number;
  currency: string;
  invoicePrefix: string;
  minInvoiceAmount: number;
  maxInvoiceAmount: number;
  defaultPaymentTerms: string;
  companyRegistration: string;
  companyCNSS: string;
  companyPatente: string;
  companyICE: string;
}
