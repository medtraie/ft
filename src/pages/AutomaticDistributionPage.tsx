import { useState, useEffect } from "react";
import { useAppContext } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { generateInvoices, generateDistributionDays, generateInvoiceNumber, getCurrentInvoiceNumber, initInvoiceNumberSystem } from "@/lib/utils";
import { Client, GasCylinder, Invoice, InvoiceItem } from "@/types";

export default function AutomaticDistributionPage() {
  const { 
    clients, inventory, settings, setInvoices, setInventory, invoices,
    setInvoiceStartNumber 
  } = useAppContext();
  const { t } = useLanguage();
  const [includeRemaining, setIncludeRemaining] = useState(false);
  const [distributionMonth, setDistributionMonth] = useState(new Date().getMonth() + 1);
  const [distributionYear, setDistributionYear] = useState(new Date().getFullYear());
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedInvoices, setGeneratedInvoices] = useState<Invoice[]>([]);
  const [remainingInventory, setRemainingInventory] = useState<GasCylinder[]>([]);
  const [distributionDays, setDistributionDays] = useState<number[]>([]);
  const [excludedHolidays, setExcludedHolidays] = useState<number[]>([]);
  const [newHoliday, setNewHoliday] = useState<string>("");
  const [startingInvoiceNumber, setStartingInvoiceNumber] = useState<string>("");
  const [useCustomInvoiceNumber, setUseCustomInvoiceNumber] = useState<boolean>(false);
  const [hideDay, setHideDay] = useState<boolean>(true);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);

  // Calculate distribution days when month/year or holidays change
  useEffect(() => {
    const days = generateDistributionDays(distributionYear, distributionMonth, excludedHolidays);
    setDistributionDays(days);
  }, [distributionYear, distributionMonth, excludedHolidays]);

  // Helper function to format date based on hideDay setting and selected month/year
  const formatInvoiceDate = (date: Date): string => {
    if (hideDay) {
      return `${distributionMonth.toString().padStart(2, '0')}/${distributionYear}`;
    }
    const selectedDate = new Date(distributionYear, distributionMonth - 1, date.getDate());
    return selectedDate.toLocaleDateString('fr-FR');
  };

  const updateDistributionDays = () => {
    const days = generateDistributionDays(distributionYear, distributionMonth, excludedHolidays);
    setDistributionDays(days);
  };

  const handleAddHoliday = () => {
    const day = parseInt(newHoliday);
    if (!isNaN(day) && day >= 1 && day <= 31) {
      if (!excludedHolidays.includes(day)) {
        setExcludedHolidays([...excludedHolidays, day]);
        setNewHoliday("");
        toast.success("Jour férié ajouté avec succès");
      } else {
        toast.error("Ce jour est déjà ajouté comme jour férié");
      }
    } else {
      toast.error("Veuillez entrer un numéro de jour valide entre 1 et 31");
    }
  };

  const handleRemoveHoliday = (day: number) => {
    setExcludedHolidays(excludedHolidays.filter(d => d !== day));
    toast.success("Jour férié supprimé");
  };

  const handleGenerateInvoices = () => {
    if (clients.length === 0) {
      toast.error("Veuillez d'abord ajouter des clients");
      return;
    }

    const inventoryToUse = selectedTypes.length > 0 
      ? inventory.filter(item => selectedTypes.includes(item.type))
      : inventory;

    if (inventoryToUse.length === 0 || inventoryToUse.every(item => item.remainingQuantity === 0)) {
      toast.error("Aucun inventaire disponible pour les types sélectionnés");
      return;
    }

    // Set custom starting invoice number if specified
    if (useCustomInvoiceNumber && startingInvoiceNumber) {
      const startNumber = parseInt(startingInvoiceNumber);
      if (!isNaN(startNumber) && startNumber > 0) {
        initInvoiceNumberSystem(startNumber);
        setInvoiceStartNumber(startNumber);
      } else {
        toast.error("Numéro de facture de départ invalide");
        return;
      }
    }

    setIsGenerating(true);

    try {
      const { invoices: newInvoices, remainingInventory: remaining } = generateInvoices(
        inventoryToUse,
        clients,
        settings,
        excludedHolidays,
        hideDay, // Pass user-controlled hideDay setting
        distributionMonth,
        distributionYear
      );

      if (newInvoices.length === 0) {
        toast.warning("Aucune facture n'a été générée avec les paramètres actuels");
      } else {
        setGeneratedInvoices(newInvoices);
        setRemainingInventory(remaining);
        toast.success(`${newInvoices.length} factures générées avec succès`);
      }
    } catch (error) {
      console.error("Error generating invoices:", error);
      toast.error("Erreur lors de la génération des factures");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleConfirmDistribution = () => {
    const remainingValue = remainingInventory.reduce((sum, item) => {
      const itemValue = item.remainingQuantity * item.unitPrice;
      const tax = itemValue * (item.taxRate / 100);
      return sum + itemValue + tax;
    }, 0);

    let allInvoices = [...generatedInvoices];

    if (includeRemaining && remainingValue > 0 && clients.length > 0) {
      const items: InvoiceItem[] = remainingInventory
        .filter(item => item.remainingQuantity > 0)
        .map(item => ({
          description: item.type,
          quantity: item.remainingQuantity,
          unitPrice: item.unitPrice,
          taxRate: item.taxRate,
          amount: item.remainingQuantity * item.unitPrice
        }));

      if (items.length > 0) {
        const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
        const taxAmount = items.reduce((sum, item) => sum + (item.amount * item.taxRate / 100), 0);
        const total = subtotal + taxAmount;

        // Create final invoice date using selected month/year
        const finalInvoiceDate = new Date(distributionYear, distributionMonth - 1, 1);

        const finalInvoice: Invoice = {
          id: crypto.randomUUID(),
          number: generateInvoiceNumber(finalInvoiceDate), // Fixed: removed hideDay parameter
          date: formatInvoiceDate(finalInvoiceDate),
          client: clients[0],
          items,
          subtotal,
          taxAmount,
          total,
          companyName: settings.companyName
        };

        allInvoices.push(finalInvoice);
      }
    }

    // Update the inventory in the main context
    const updatedInventory = inventory.map(item => {
      const match = remainingInventory.find(ri => ri.type === item.type);
      if (match) {
        return {
          ...item,
          remainingQuantity: includeRemaining ? 0 : match.remainingQuantity,
          distributedQuantity: item.totalQuantity - (includeRemaining ? 0 : match.remainingQuantity)
        };
      }
      return item;
    });

    // Distribute invoices across available business days using the selected month/year
    if (distributionDays.length > 0) {
      const sortedDays = [...distributionDays].sort((a, b) => a - b);
      const invoicesPerDay = Math.ceil(allInvoices.length / sortedDays.length);
      
      const scheduledInvoices = allInvoices.map((invoice, index) => {
        const dayIndex = Math.min(Math.floor(index / invoicesPerDay), sortedDays.length - 1);
        const day = sortedDays[dayIndex];
        
        // Create date using the SELECTED month and year, not current date
        const date = new Date(distributionYear, distributionMonth - 1, day);
        return {
          ...invoice,
          date: formatInvoiceDate(date)
        };
      });
      
      setInvoices([...invoices, ...scheduledInvoices]);
    } else {
      // Use the selected month/year even if no distribution days
      const invoicesWithSelectedDate = allInvoices.map(invoice => {
        const date = new Date(distributionYear, distributionMonth - 1, 1);
        return {
          ...invoice,
          date: formatInvoiceDate(date)
        };
      });
      setInvoices([...invoices, ...invoicesWithSelectedDate]);
      toast.warning("Aucun jour de distribution disponible. Utilisation du premier jour du mois sélectionné.");
    }
    
    setInventory(updatedInventory);

    // Clear the local state
    setGeneratedInvoices([]);
    setRemainingInventory([]);
    setStartingInvoiceNumber("");
    setUseCustomInvoiceNumber(false);

    toast.success(`Distribution confirmée pour ${allInvoices.length} factures`);
  };

  const handleMonthChange = (value: string) => {
    setDistributionMonth(parseInt(value));
    updateDistributionDays();
  };

  const handleYearChange = (value: string) => {
    setDistributionYear(parseInt(value));
    updateDistributionDays();
  };

  const months = [
    { value: 1, label: "Janvier" },
    { value: 2, label: "Février" },
    { value: 3, label: "Mars" },
    { value: 4, label: "Avril" },
    { value: 5, label: "Mai" },
    { value: 6, label: "Juin" },
    { value: 7, label: "Juillet" },
    { value: 8, label: "Août" },
    { value: 9, label: "Septembre" },
    { value: 10, label: "Octobre" },
    { value: 11, label: "Novembre" },
    { value: 12, label: "Décembre" },
  ];

  const years = Array.from(
    { length: 5 },
    (_, i) => new Date().getFullYear() + i
  );

  // Get current invoice number for display - use selected distribution date
  const currentInvoiceNumber = getCurrentInvoiceNumber();
  const nextInvoiceNumber = currentInvoiceNumber + 1;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-teal to-blue-600 bg-clip-text text-transparent">
          Distribution Automatique
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card border-white/20 shadow-xl overflow-hidden">
          <CardHeader className="bg-white/40 border-b border-white/20">
            <CardTitle className="text-brand-teal">Paramètres de Distribution</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="month" className="text-sm font-semibold text-gray-700">Mois</Label>
                <Select value={distributionMonth.toString()} onValueChange={handleMonthChange}>
                  <SelectTrigger id="month" className="bg-white/50 border-white/30">
                    <SelectValue placeholder="Sélectionner un mois" />
                  </SelectTrigger>
                  <SelectContent className="glass-card border-white/20">
                    {months.map((month) => (
                      <SelectItem key={month.value} value={month.value.toString()}>
                        {month.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="year" className="text-sm font-semibold text-gray-700">Année</Label>
                <Select value={distributionYear.toString()} onValueChange={handleYearChange}>
                  <SelectTrigger id="year" className="bg-white/50 border-white/30">
                    <SelectValue placeholder="Sélectionner une année" />
                  </SelectTrigger>
                  <SelectContent className="glass-card border-white/20">
                    {years.map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-gray-100">
              <Label className="text-sm font-semibold text-gray-700">Types de produit</Label>
              <div className="flex flex-wrap gap-3">
                {Array.from(new Set(inventory.map(i => i.type))).map(type => {
                  const checked = selectedTypes.includes(type);
                  return (
                    <label key={type} className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${checked ? 'border-brand-teal bg-brand-teal/10' : 'border-gray-200 bg-white/50'} text-sm`}>
                      <Checkbox 
                        checked={checked}
                        onCheckedChange={(val) => {
                          setSelectedTypes(prev => {
                            const isChecked = Boolean(val);
                            if (isChecked && !prev.includes(type)) return [...prev, type];
                            if (!isChecked) return prev.filter(t => t !== type);
                            return prev;
                          });
                        }}
                      />
                      <span className="font-medium">{type}</span>
                    </label>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="border-slate-200"
                  onClick={() => setSelectedTypes(Array.from(new Set(inventory.map(i => i.type))))}
                >
                  Sélectionner tout
                </Button>
                <Button
                  variant="outline"
                  className="border-slate-200"
                  onClick={() => setSelectedTypes([])}
                >
                  Effacer
                </Button>
              </div>
            </div>
            
            <div className="bg-brand-teal/5 border border-brand-teal/20 p-4 rounded-xl shadow-inner">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="hide-day" className="text-sm font-bold text-brand-teal">
                    Masquer le jour de la date
                  </Label>
                  <p className="text-xs text-gray-500">
                    Afficher uniquement le mois et l'année (MM/YYYY)
                  </p>
                </div>
                <Switch
                  id="hide-day"
                  checked={hideDay}
                  onCheckedChange={setHideDay}
                  className="data-[state=checked]:bg-brand-teal"
                />
              </div>
            </div>

            <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-xl space-y-2">
              <div className="flex items-center text-blue-800 font-semibold text-sm">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                Statut du numérotage
              </div>
              <p className="text-xs text-blue-700">
                <strong>Dernier généré :</strong> FA/{distributionYear.toString().slice(-2)}/{distributionMonth.toString().padStart(2, '0')}/{currentInvoiceNumber.toString().padStart(5, '0')}
              </p>
              <p className="text-[10px] text-blue-500 italic">
                Le prochain numéro sera : FA/{distributionYear.toString().slice(-2)}/{distributionMonth.toString().padStart(2, '0')}/{nextInvoiceNumber.toString().padStart(5, '0')}
              </p>
            </div>

            <div className="space-y-4 pt-2 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <Label htmlFor="use-custom-invoice-number" className="text-sm font-semibold text-gray-700">
                  Numéro de départ personnalisé
                </Label>
                <Switch
                  id="use-custom-invoice-number"
                  checked={useCustomInvoiceNumber}
                  onCheckedChange={setUseCustomInvoiceNumber}
                  className="data-[state=checked]:bg-brand-teal"
                />
              </div>
              
              {useCustomInvoiceNumber && (
                <div className="animate-in slide-in-from-top-2 duration-200">
                  <Input
                    type="number"
                    min="1"
                    placeholder="Entrez le numéro de départ"
                    value={startingInvoiceNumber}
                    onChange={(e) => setStartingInvoiceNumber(e.target.value)}
                    className="bg-white/50 border-white/30 focus:border-brand-teal/50"
                  />
                </div>
              )}

              <div className="flex items-center justify-between">
                <Label htmlFor="include-remaining" className="text-sm font-semibold text-gray-700">
                  Inclure l'inventaire restant
                </Label>
                <Switch
                  id="include-remaining"
                  checked={includeRemaining}
                  onCheckedChange={setIncludeRemaining}
                  className="data-[state=checked]:bg-brand-teal"
                />
              </div>
            </div>
            
            <div className="pt-4">
              <Button
                onClick={handleGenerateInvoices}
                className="w-full bg-gradient-to-r from-brand-teal to-blue-600 hover:from-brand-teal/90 hover:to-blue-600/90 text-white font-bold py-6 rounded-xl shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
                disabled={isGenerating || clients.length === 0}
              >
                {isGenerating ? (
                  <div className="flex items-center">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                    Génération en cours...
                  </div>
                ) : "Générer les factures"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/20 shadow-xl overflow-hidden">
          <CardHeader className="bg-white/40 border-b border-white/20">
            <CardTitle className="text-brand-teal">Calendrier de Distribution</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="mb-6">
              <div className="flex gap-2">
                <Input
                  type="number"
                  min="1"
                  max="31"
                  placeholder="Jour férié (Ex: 18)"
                  value={newHoliday}
                  onChange={(e) => setNewHoliday(e.target.value)}
                  className="bg-white/50 border-white/30 focus:border-brand-teal/50"
                />
                <Button 
                  onClick={handleAddHoliday}
                  className="bg-brand-teal hover:bg-opacity-90 shadow-md"
                >
                  Ajouter
                </Button>
              </div>
            </div>
            
            {excludedHolidays.length > 0 && (
              <div className="mb-6 p-3 bg-red-50/50 border border-red-100 rounded-xl">
                <h3 className="text-xs font-bold text-red-800 mb-2 uppercase tracking-wider">Jours fériés exclus</h3>
                <div className="flex flex-wrap gap-2">
                  {excludedHolidays.sort((a, b) => a - b).map((day) => (
                    <div key={day} className="bg-white border border-red-200 text-red-600 px-3 py-1 rounded-full text-xs font-bold flex items-center shadow-sm">
                      <span>{day}</span>
                      <button 
                        onClick={() => handleRemoveHoliday(day)}
                        className="ml-2 hover:text-red-800 transition-colors"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="grid grid-cols-7 gap-2 mb-6">
              {['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map(d => (
                <div key={d} className="text-[10px] font-bold text-center text-gray-400 uppercase">{d}</div>
              ))}
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                const date = new Date(distributionYear, distributionMonth - 1, day);
                const dayOfWeek = date.getDay();
                const isSunday = dayOfWeek === 0;
                const isSaturday = dayOfWeek === 6;
                const isHoliday = excludedHolidays.includes(day);
                const isDistributionDay = distributionDays.includes(day);
                const isValid = day <= new Date(distributionYear, distributionMonth, 0).getDate();

                if (!isValid) return null;

                let bgColor = "bg-white/50 border border-gray-100 text-gray-400";
                let ringColor = "";

                if (isHoliday) {
                  bgColor = "bg-red-50 border-red-200 text-red-500";
                } else if (isSunday) {
                  bgColor = "bg-gray-100/50 border-gray-200 text-gray-300";
                } else if (isSaturday) {
                  bgColor = "bg-orange-50 border-orange-200 text-orange-500";
                } else if (isDistributionDay) {
                  bgColor = "bg-brand-teal text-white shadow-md shadow-brand-teal/20";
                  ringColor = "ring-2 ring-brand-teal ring-offset-2 ring-offset-white";
                }

                return (
                  <div
                    key={day}
                    className={`aspect-square flex items-center justify-center rounded-lg text-xs font-bold transition-all ${bgColor} ${ringColor}`}
                  >
                    {day}
                  </div>
                );
              })}
            </div>
            
            <div className="space-y-3 bg-white/40 p-4 rounded-xl border border-white/20 shadow-inner">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Jours de distribution :</span>
                <span className="font-bold text-brand-teal">{distributionDays.length}</span>
              </div>
              <div className="flex items-center text-[11px] text-gray-500">
                <div className="w-2 h-2 bg-brand-teal rounded-full mr-2"></div>
                <span>Distribution active</span>
                <div className="w-2 h-2 bg-red-100 border border-red-200 rounded-full ml-4 mr-2"></div>
                <span>Exclu (Férié/Dimanche)</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {generatedInvoices.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Factures Générées ({generatedInvoices.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Facture</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Articles</TableHead>
                  <TableHead>Total (TTC)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {generatedInvoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell>{invoice.number}</TableCell>
                    <TableCell>{invoice.client.name}</TableCell>
                    <TableCell>
                      {invoice.items.map((item) => (
                        <div key={`${invoice.id}-${item.description}`}>
                          {item.quantity} x {item.description}
                        </div>
                      ))}
                    </TableCell>
                    <TableCell>{invoice.total.toFixed(2)} DH</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="mt-6 flex justify-end">
              <Button
                onClick={handleConfirmDistribution}
                className="bg-brand-teal hover:bg-opacity-90"
              >
                Confirmer la Distribution
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {remainingInventory.some((item) => item.remainingQuantity > 0) && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Inventaire Restant</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type de Cylindre</TableHead>
                  <TableHead>Quantité Restante</TableHead>
                  <TableHead>Valeur (TTC)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {remainingInventory
                  .filter((item) => item.remainingQuantity > 0)
                  .map((item) => {
                    const itemValue = item.remainingQuantity * item.unitPrice;
                    const tax = itemValue * (item.taxRate / 100);
                    const total = itemValue + tax;

                    return (
                      <TableRow key={item.type}>
                        <TableCell>{item.type}</TableCell>
                        <TableCell>{item.remainingQuantity}</TableCell>
                        <TableCell>{total.toFixed(2)} DH</TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
