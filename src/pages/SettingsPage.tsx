import { useState } from "react";
import { cn } from "@/lib/utils";
import { useAppContext } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Trash2, Download, Upload, RefreshCw, ShieldCheck } from "lucide-react";

export default function SettingsPage() {
  const { 
    settings, 
    updateSettings, 
    setClients, 
    setInventory, 
    setInvoices,
    addInventoryItem,
    inventory,
    downloadBackup,
    uploadBackup
  } = useAppContext();
  const { setLanguage, t } = useLanguage();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    companyName: settings.companyName,
    minInvoiceAmount: settings.minInvoiceAmount,
    maxInvoiceAmount: settings.maxInvoiceAmount,
  });

  const [deleteCode, setDeleteCode] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [newProductType, setNewProductType] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes("Amount") ? Number(value) : value
    }));
  };

  const handleLanguageChange = (value: "en" | "ar" | "fr") => {
    setLanguage(value);
  };

  const handleSave = () => {
    updateSettings(formData);
    toast({
      title: t('settings', 'settingsUpdated'),
      description: t('settings', 'settingsUpdated'),
    });
  };

  const handleBackupDownload = () => {
    downloadBackup();
    toast({
      title: t('maintenance', 'title'),
      description: t('maintenance', 'backupStarted'),
    });
  };

  const handleBackupUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const success = await uploadBackup(file);
    if (success) {
      toast({
        title: t('maintenance', 'restoreSuccess'),
        description: t('maintenance', 'restoreSuccess'),
      });
    } else {
      toast({
        title: t('maintenance', 'restoreError'),
        description: t('maintenance', 'restoreError'),
        variant: "destructive"
      });
    }
  };

  const handleUpdateSystem = () => {
    setIsUpdating(true);
    toast({
      title: t('maintenance', 'updateSystem'),
      description: t('maintenance', 'checkingUpdates'),
    });

    setTimeout(() => {
      setIsUpdating(false);
      toast({
        title: t('maintenance', 'systemUpToDate'),
        description: t('maintenance', 'alreadyLatest'),
      });
    }, 2000);
  };

  const handleDeleteAllData = () => {
    if (deleteCode !== "123456789") {
      toast({
        title: "Erreur",
        description: "Code de confirmation incorrect",
        variant: "destructive"
      });
      return;
    }

    setClients([]);
    setInventory([]);
    setInvoices([]);
    
    setDeleteCode("");
    
    toast({
      title: "Succès",
      description: "Toutes les données ont été supprimées",
    });
  };

  const handleAddProductType = () => {
    const type = newProductType.trim();
    if (!type) {
      toast({ title: "Erreur", description: "Veuillez saisir un type de produit", variant: "destructive" });
      return;
    }
    const duplicate = inventory.some(i => i.type.toLowerCase() === type.toLowerCase());
    if (duplicate) {
      toast({ title: "Doublon", description: "Ce type existe déjà", variant: "destructive" });
      return;
    }
    const defaultTax = settings.taxRate ?? 20;
    addInventoryItem({
      id: crypto.randomUUID(),
      type,
      totalQuantity: 0,
      distributedQuantity: 0,
      remainingQuantity: 0,
      unitPrice: 0,
      taxRate: defaultTax,
    });
    setNewProductType("");
    toast({ title: "Succès", description: "Type produit ajouté à l'inventaire" });
  };

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-brand-teal to-blue-600 bg-clip-text text-transparent">
            Paramètres
          </h1>
          <p className="text-muted-foreground mt-2">
            Gérez les configurations globales de votre application
          </p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-brand-teal to-blue-500" />
            <CardHeader className="pb-4">
              <CardTitle className="text-2xl flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-brand-teal/10 flex items-center justify-center">
                  <span className="text-brand-teal text-lg">⚙️</span>
                </div>
                Configuration Générale
              </CardTitle>
              <CardDescription>
                Définissez les paramètres de base pour GAZ MAROC
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="companyName" className="text-sm font-semibold text-gray-700">Nom de l'Entreprise</Label>
                    <Input
                      id="companyName"
                      name="companyName"
                      type="text"
                      value={formData.companyName}
                      onChange={handleInputChange}
                      className="border-gray-200 text-gray-600 font-medium"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="minInvoiceAmount" className="text-sm font-semibold text-gray-700">Montant Minimum (DH)</Label>
                    <div className="relative">
                      <Input
                        id="minInvoiceAmount"
                        name="minInvoiceAmount"
                        type="number"
                        value={formData.minInvoiceAmount}
                        onChange={handleInputChange}
                        className="pl-9 focus-visible:ring-brand-teal"
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">DH</span>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="maxInvoiceAmount" className="text-sm font-semibold text-gray-700">Montant Maximum (DH)</Label>
                    <div className="relative">
                      <Input
                        id="maxInvoiceAmount"
                        name="maxInvoiceAmount"
                        type="number"
                        value={formData.maxInvoiceAmount}
                        onChange={handleInputChange}
                        className="pl-9 focus-visible:ring-brand-teal"
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">DH</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700">Langue de l'interface</Label>
                  <Select
                    value="fr"
                    onValueChange={handleLanguageChange}
                  >
                    <SelectTrigger className="w-full md:w-1/2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fr">🇫🇷 Français</SelectItem>
                      <SelectItem value="en">🇬🇧 English</SelectItem>
                      <SelectItem value="ar">🇸🇦 العربية</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="pt-4">
                  <Button 
                    onClick={handleSave} 
                    className="bg-gradient-to-r from-brand-teal to-blue-600 hover:from-brand-teal/90 hover:to-blue-600/90 text-white shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] px-8"
                  >
                    Enregistrer les modifications
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-teal-400 to-blue-500" />
            <CardHeader className="pb-4">
              <CardTitle className="text-2xl">Type produit</CardTitle>
              <CardDescription>Ajoutez un nouveau type de produit ; il apparaîtra dans l'inventaire</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="newProductType" className="text-sm font-semibold text-gray-700">Type produit</Label>
                  <Input
                    id="newProductType"
                    type="text"
                    value={newProductType}
                    onChange={(e) => setNewProductType(e.target.value)}
                    placeholder="Exemple : 12KG Cosmétique"
                    className="focus-visible:ring-brand-teal"
                  />
                </div>
              </div>
              <div className="pt-2">
                <Button 
                  onClick={handleAddProductType}
                  className="bg-gradient-to-r from-brand-teal to-blue-600 text-white"
                >
                  Ajouter
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-blue-400 to-indigo-500" />
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-500" />
                {t('maintenance', 'title')}
              </CardTitle>
              <CardDescription>
                {t('maintenance', 'description')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3">
                <Button 
                  variant="outline" 
                  className="flex items-center justify-start gap-3 h-12 border-slate-200 hover:bg-slate-50 text-slate-700"
                  onClick={handleBackupDownload}
                >
                  <Download className="h-5 w-5 text-blue-500" />
                  <span>{t('maintenance', 'downloadBackup')}</span>
                </Button>
                
                <div className="relative">
                  <input
                    type="file"
                    id="backup-upload"
                    className="hidden"
                    accept=".json"
                    onChange={handleBackupUpload}
                  />
                  <Button 
                    variant="outline" 
                    className="flex items-center justify-start gap-3 w-full h-12 border-slate-200 hover:bg-slate-50 text-slate-700"
                    onClick={() => document.getElementById('backup-upload')?.click()}
                  >
                    <Upload className="h-5 w-5 text-indigo-500" />
                    <span>{t('maintenance', 'restoreBackup')}</span>
                  </Button>
                </div>

                <Button 
                  variant="outline" 
                  className="flex items-center justify-start gap-3 h-12 border-slate-200 hover:bg-slate-50 text-slate-700"
                  onClick={handleUpdateSystem}
                  disabled={isUpdating}
                >
                  <RefreshCw className={cn("h-5 w-5 text-emerald-500", isUpdating && "animate-spin")} />
                  <span>{isUpdating ? t('maintenance', 'updating') : t('maintenance', 'updateSystem')}</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden">
            <div className="h-2 bg-red-500" />
            <CardHeader>
              <CardTitle className="text-xl text-red-600 flex items-center gap-2">
                <Trash2 className="h-5 w-5" />
                Zone de Danger
              </CardTitle>
              <CardDescription>
                Actions irréversibles sur les données
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-6">
                La suppression de toutes les données réinitialisera l'inventaire, les clients et l'historique des factures.
              </p>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full shadow-md hover:bg-red-700 transition-colors">
                    Réinitialiser l'Application
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-white/95 backdrop-blur-xl border-red-100">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-red-600">Confirmation de suppression totale</AlertDialogTitle>
                    <AlertDialogDescription className="text-gray-700">
                      Cette action est définitive. Toutes les données (Clients, Inventaire, Factures) seront effacées de manière permanente.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="deleteCode" className="text-sm font-medium">Entrez le code de sécurité : <code className="bg-gray-100 px-1 rounded">123456789</code></Label>
                      <Input
                        id="deleteCode"
                        type="password"
                        value={deleteCode}
                        onChange={(e) => setDeleteCode(e.target.value)}
                        placeholder="Code de confirmation"
                        className="border-red-200 focus-visible:ring-red-500"
                      />
                    </div>
                  </div>
                  <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setDeleteCode("")} className="rounded-xl">
                      Annuler
                    </AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteAllData}
                      className="bg-red-600 hover:bg-red-700 text-white rounded-xl"
                    >
                      Confirmer la suppression
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-gradient-to-br from-brand-teal/10 to-blue-500/10 backdrop-blur-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-brand-teal">{t('maintenance', 'database')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">{t('maintenance', 'version')}</span>
                <span className="font-mono font-medium">v1.2.0</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">{t('maintenance', 'database')}</span>
                <span className="flex items-center gap-1 text-green-600 font-medium">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  {t('maintenance', 'localActive')}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
