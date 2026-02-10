
import { useState, useEffect } from "react";
import { useAppContext } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { generateDistributionDays, getCurrentInvoiceNumber } from "@/lib/utils";
import ManualInvoiceForm from "@/components/ManualInvoiceForm";

export default function ManualDistributionPage() {
  const { 
    clients, inventory, settings, setInvoices, setInventory, invoices,
    setInvoiceStartNumber 
  } = useAppContext();
  const { t } = useLanguage();
  const [distributionDay, setDistributionDay] = useState(new Date().getDate());
  const [distributionMonth, setDistributionMonth] = useState(new Date().getMonth() + 1);
  const [distributionYear, setDistributionYear] = useState(new Date().getFullYear());
  const [distributionDays, setDistributionDays] = useState<number[]>([]);
  const [excludedHolidays, setExcludedHolidays] = useState<number[]>([]);
  const [newHoliday, setNewHoliday] = useState<string>("");
  const [startingInvoiceNumber, setStartingInvoiceNumber] = useState<string>("");
  const [useCustomInvoiceNumber, setUseCustomInvoiceNumber] = useState<boolean>(false);
  const [hideDay, setHideDay] = useState<boolean>(false);

  // Calculate distribution days when month/year or holidays change
  useEffect(() => {
    const days = generateDistributionDays(distributionYear, distributionMonth, excludedHolidays);
    setDistributionDays(days);
  }, [distributionYear, distributionMonth, excludedHolidays]);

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

  const handleDayChange = (value: string) => {
    setDistributionDay(parseInt(value));
  };

  const handleMonthChange = (value: string) => {
    setDistributionMonth(parseInt(value));
    updateDistributionDays();
  };

  const handleYearChange = (value: string) => {
    setDistributionYear(parseInt(value));
    updateDistributionDays();
  };

  const days = Array.from({ length: 31 }, (_, i) => i + 1);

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

  // Get current invoice number for display
  const currentInvoiceNumber = getCurrentInvoiceNumber();
  const nextInvoiceNumber = currentInvoiceNumber + 1;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-teal to-blue-600 bg-clip-text text-transparent">
          Distribution Manuelle
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card border-white/20 shadow-xl overflow-hidden">
          <CardHeader className="bg-white/40 border-b border-white/20">
            <CardTitle className="text-brand-teal">Paramètres de la Facture</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="day" className="text-sm font-semibold text-gray-700">Jour</Label>
                <Select value={distributionDay.toString()} onValueChange={handleDayChange}>
                  <SelectTrigger id="day" className="bg-white/50 border-white/30">
                    <SelectValue placeholder="Jour" />
                  </SelectTrigger>
                  <SelectContent className="glass-card border-white/20">
                    {days.map((day) => (
                      <SelectItem key={day} value={day.toString()}>
                        {day}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="month" className="text-sm font-semibold text-gray-700">Mois</Label>
                <Select value={distributionMonth.toString()} onValueChange={handleMonthChange}>
                  <SelectTrigger id="month" className="bg-white/50 border-white/30">
                    <SelectValue placeholder="Mois" />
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
                    <SelectValue placeholder="Année" />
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

            <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-xl space-y-2">
              <div className="flex items-center text-blue-800 font-semibold text-sm">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                Dernier numéro généré
              </div>
              <p className="text-xs text-blue-700 font-mono">
                FAC/{new Date().getFullYear()}/{currentInvoiceNumber}
              </p>
              <p className="text-[10px] text-blue-500 italic">
                Prochain : FAC/{new Date().getFullYear()}/{nextInvoiceNumber}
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
                    placeholder="Ex: 100"
                    value={startingInvoiceNumber}
                    onChange={(e) => setStartingInvoiceNumber(e.target.value)}
                    className="bg-white/50 border-white/30 focus:border-brand-teal/50"
                  />
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="hide-day" className="text-sm font-semibold text-gray-700">
                    Masquer le jour
                  </Label>
                  <p className="text-[10px] text-gray-400">Afficher MM/YYYY</p>
                </div>
                <Switch
                  id="hide-day"
                  checked={hideDay}
                  onCheckedChange={setHideDay}
                  className="data-[state=checked]:bg-brand-teal"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/20 shadow-xl overflow-hidden">
          <CardHeader className="bg-white/40 border-b border-white/20">
            <CardTitle className="text-brand-teal">Calendrier de Référence</CardTitle>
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
                const isSelectedDay = day === distributionDay;
                const isValid = day <= new Date(distributionYear, distributionMonth, 0).getDate();

                if (!isValid) return null;

                let bgColor = "bg-white/50 border border-gray-100 text-gray-400";
                let ringColor = "";

                if (isSelectedDay) {
                  bgColor = "bg-brand-teal text-white shadow-lg scale-110 z-10";
                  ringColor = "ring-2 ring-brand-teal ring-offset-2 ring-offset-white";
                } else if (isHoliday) {
                  bgColor = "bg-red-50 border-red-200 text-red-500";
                } else if (isSunday) {
                  bgColor = "bg-gray-100/50 border-gray-200 text-gray-300";
                } else if (isSaturday) {
                  bgColor = "bg-orange-50 border-orange-200 text-orange-500";
                } else if (isDistributionDay) {
                  bgColor = "bg-brand-teal/20 text-brand-teal border-brand-teal/30";
                }

                return (
                  <div
                    key={day}
                    onClick={() => isValid && !isSunday && !isHoliday && setDistributionDay(day)}
                    className={`aspect-square flex items-center justify-center rounded-lg text-xs font-bold transition-all cursor-pointer hover:scale-105 ${bgColor} ${ringColor}`}
                  >
                    {day}
                  </div>
                );
              })}
            </div>
            
            <div className="space-y-2 bg-white/40 p-4 rounded-xl border border-white/20 shadow-inner text-[11px] text-gray-500">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-brand-teal rounded-full"></div>
                <span>Jour sélectionné</span>
                <div className="w-2 h-2 bg-brand-teal/20 border border-brand-teal/30 rounded-full ml-4"></div>
                <span>Distribution possible</span>
              </div>
              <p className="italic text-red-400">⚠️ La distribution est interdite le dimanche.</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card border-white/20 shadow-2xl overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-brand-teal/10 to-blue-600/10 border-b border-white/20">
          <CardTitle className="text-brand-teal">Créer une Facture Manuelle</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <ManualInvoiceForm 
            hideDay={hideDay}
            useCustomInvoiceNumber={useCustomInvoiceNumber}
            startingInvoiceNumber={startingInvoiceNumber}
            distributionDay={distributionDay}
            distributionMonth={distributionMonth}
            distributionYear={distributionYear}
          />
        </CardContent>
      </Card>
    </div>
  );
}
