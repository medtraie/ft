import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Client, GasCylinder, Invoice, Settings } from '../types';
import { initInvoiceNumberSystem, setCurrentInvoiceNumber } from '../lib/utils';

interface AppContextType {
  clients: Client[];
  setClients: (clients: Client[]) => void;
  addClient: (client: Client) => void;
  updateClient: (id: string, client: Client) => void;
  deleteClient: (id: string) => void;
  inventory: GasCylinder[];
  setInventory: (inventory: GasCylinder[]) => void;
  addInventoryItem: (item: GasCylinder) => void;
  updateInventoryItem: (id: string, item: GasCylinder) => void;
  deleteInventoryItem: (id: string) => void;
  resetInventoryToDefault: () => void;
  invoices: Invoice[];
  setInvoices: (invoices: Invoice[]) => void;
  addInvoice: (invoice: Invoice) => void;
  updateInvoice: (id: string, invoice: Invoice) => void;
  deleteInvoice: (id: string) => void;
  selectedInvoices: string[];
  toggleInvoiceSelection: (id: string) => void;
  selectAllInvoices: () => void;
  deselectAllInvoices: () => void;
  settings: Settings;
  setSettings: (settings: Settings) => void;
  updateSettings: (newSettings: Partial<Settings>) => void;
  setInvoiceStartNumber: (startNumber: number) => void;
  downloadBackup: () => void;
  uploadBackup: (file: File) => Promise<boolean>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

const defaultInventory: GasCylinder[] = [];
const API_BASE = '';

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [inventory, setInventory] = useState<GasCylinder[]>(defaultInventory);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedInvoices, setSelectedInvoices] = useState<string[]>([]);
  const [settings, setSettings] = useState<Settings>({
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
  });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/data`);
        if (res.ok) {
          const data = await res.json();
          if (data.clients) setClients(data.clients);
          if (data.inventory) setInventory(data.inventory);
          else setInventory(defaultInventory);
          if (data.invoices) setInvoices(data.invoices);
          if (data.settings) setSettings(data.settings);
        } else {
          setInventory(defaultInventory);
        }
      } catch {
        setInventory(defaultInventory);
      }
      initInvoiceNumberSystem();
    };
    load();
  }, []);

  useEffect(() => {
    const save = async () => {
      try {
        await fetch(`${API_BASE}/api/data`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clients, inventory, invoices, settings })
        });
      } catch {
        // Server-only storage requested; skip local fallback
      }
    };
    save();
  }, [clients, inventory, invoices, settings]);

  const addClient = (client: Client) => {
    setClients([...clients, client]);
  };

  const updateClient = (id: string, updatedClient: Client) => {
    setClients(clients.map(client => client.id === id ? updatedClient : client));
  };

  const deleteClient = (id: string) => {
    setClients(clients.filter(client => client.id !== id));
  };

  const addInventoryItem = (item: GasCylinder) => {
    setInventory([...inventory, item]);
  };

  const updateInventoryItem = (id: string, updatedItem: GasCylinder) => {
    setInventory(inventory.map(item => item.id === id ? updatedItem : item));
  };

  const deleteInventoryItem = (id: string) => {
    setInventory(inventory.filter(item => item.id !== id));
  };

  const resetInventoryToDefault = () => {
    // Clear stock while preserving existing product types
    setInventory(prev => prev.map(item => ({
      ...item,
      totalQuantity: 0,
      distributedQuantity: 0,
      remainingQuantity: 0,
      unitPrice: 0,
    })));
  };

  const addInvoice = (invoice: Invoice) => {
    setInvoices([...invoices, invoice]);
  };

  const updateInvoice = (id: string, updatedInvoice: Invoice) => {
    setInvoices(invoices.map(invoice => invoice.id === id ? updatedInvoice : invoice));
  };

  const deleteInvoice = (id: string) => {
    setInvoices(invoices.filter(invoice => invoice.id !== id));
  };

  const toggleInvoiceSelection = (id: string) => {
    setSelectedInvoices(prev => 
      prev.includes(id) 
        ? prev.filter(invoiceId => invoiceId !== id)
        : [...prev, id]
    );
  };

  const selectAllInvoices = () => {
    setSelectedInvoices(invoices.map(invoice => invoice.id));
  };

  const deselectAllInvoices = () => {
    setSelectedInvoices([]);
  };

  const updateSettings = (newSettings: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const setInvoiceStartNumber = (startNumber: number) => {
    setCurrentInvoiceNumber(startNumber);
  };

  const downloadBackup = () => {
    const backupData = {
      clients,
      inventory,
      invoices,
      settings,
      version: '1.0.0',
      timestamp: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gaz-maroc-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const uploadBackup = async (file: File): Promise<boolean> => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      
      if (data.clients) setClients(data.clients);
      if (data.inventory) setInventory(data.inventory);
      if (data.invoices) setInvoices(data.invoices);
      if (data.settings) setSettings(data.settings);
      
      return true;
    } catch (error) {
      console.error('Error uploading backup:', error);
      return false;
    }
  };

  const value: AppContextType = {
    clients,
    setClients,
    addClient,
    updateClient,
    deleteClient,
    inventory,
    setInventory,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    resetInventoryToDefault,
    invoices,
    setInvoices,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    selectedInvoices,
    toggleInvoiceSelection,
    selectAllInvoices,
    deselectAllInvoices,
    settings,
    setSettings,
    updateSettings,
    setInvoiceStartNumber,
    downloadBackup,
    uploadBackup,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
