
import { useState } from "react";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Package, ShoppingCart, TrendingUp, Wallet, RefreshCw, Save, ArrowRight, Trash2 } from "lucide-react";

export default function InventoryPage() {
  const { inventory, setInventory, resetInventoryToDefault, deleteInventoryItem } = useAppContext();
  const desiredOrder: string[] = [];
  const sortedInventory = [...inventory].sort((a, b) => {
    const indexA = desiredOrder.indexOf(a.type);
    const indexB = desiredOrder.indexOf(b.type);
    const safeA = indexA === -1 ? Number.POSITIVE_INFINITY : indexA;
    const safeB = indexB === -1 ? Number.POSITIVE_INFINITY : indexB;
    return safeA - safeB || a.type.localeCompare(b.type);
  });
  const [editedInventory, setEditedInventory] = useState(() => sortedInventory.map(item => ({ ...item })));

  const handleChange = (
    index: number,
    field: 'totalQuantity' | 'unitPrice' | 'taxRate',
    value: string
  ) => {
    const newInventory = [...editedInventory];
    const numValue = value === "" ? 0 : Number(value);
    
    if (value !== "" && (isNaN(numValue) || numValue < 0)) return;
    
    newInventory[index] = {
      ...newInventory[index],
      [field]: numValue,
    };
    
    if (field === 'totalQuantity') {
      newInventory[index].remainingQuantity = numValue - newInventory[index].distributedQuantity;
    }
    
    setEditedInventory(newInventory);
  };

  const saveChanges = () => {
    setInventory(editedInventory);
    toast.success("Inventaire mis à jour avec succès");
  };

  const handleDelete = (index: number) => {
    const item = editedInventory[index];
    deleteInventoryItem(item.id);
    setEditedInventory(prev => prev.filter((_, i) => i !== index));
    toast.success("Type supprimé de l'inventaire");
  };

  const handleResetInventory = () => {
    resetInventoryToDefault();
    setEditedInventory(prev => prev.map(item => ({
      ...item,
      totalQuantity: 0,
      distributedQuantity: 0,
      remainingQuantity: 0,
      unitPrice: 0,
    })));
    toast.success("Inventaire réinitialisé (stock vidé)");
  };

  const stats = [
    {
      title: "Stock Total",
      value: editedInventory.reduce((acc, curr) => acc + curr.totalQuantity, 0),
      icon: <Package className="text-blue-500" size={24} />,
      color: "bg-blue-500/10",
      borderColor: "border-blue-500/20"
    },
    {
      title: "Distribué",
      value: editedInventory.reduce((acc, curr) => acc + curr.distributedQuantity, 0),
      icon: <ShoppingCart className="text-orange-500" size={24} />,
      color: "bg-orange-500/10",
      borderColor: "border-orange-500/20"
    },
    {
      title: "En Stock",
      value: editedInventory.reduce((acc, curr) => acc + curr.remainingQuantity, 0),
      icon: <TrendingUp className="text-teal-500" size={24} />,
      color: "bg-teal-500/10",
      borderColor: "border-teal-500/20"
    },
    {
      title: "Valeur Totale",
      value: `${editedInventory.reduce((acc, curr) => acc + (curr.totalQuantity * curr.unitPrice * (1 + curr.taxRate / 100)), 0).toLocaleString('fr-FR', { maximumFractionDigits: 0 })} DH`,
      icon: <Wallet className="text-purple-500" size={24} />,
      color: "bg-purple-500/10",
      borderColor: "border-purple-500/20"
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-10">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-teal-400 to-blue-600 bg-clip-text text-transparent">
            Gestion du Stock
          </h1>
          <p className="text-slate-500 font-medium">
            Supervisez votre inventaire et configurez les paramètres financiers
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={handleResetInventory}
            variant="outline"
            className="border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 shadow-sm rounded-xl transition-all h-11 px-6 flex gap-2"
          >
            <RefreshCw size={18} />
            Réinitialiser
          </Button>
          <Button 
            onClick={saveChanges} 
            className="bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white shadow-xl shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-[0.98] rounded-xl h-11 px-8 flex gap-2 font-semibold"
          >
            <Save size={18} />
            Enregistrer
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <Card key={i} className={`border-none shadow-md ${stat.color} backdrop-blur-sm border ${stat.borderColor} transition-all hover:scale-105 duration-300`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">{stat.title}</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-2xl bg-white shadow-sm`}>
                  {stat.icon}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8">
        <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-xl overflow-hidden rounded-3xl">
          <div className="h-1.5 bg-gradient-to-r from-teal-400 via-blue-500 to-purple-600" />
          <CardHeader className="px-8 pt-8 pb-4">
            <CardTitle className="text-2xl font-bold flex items-center gap-3 text-slate-800">
              <div className="w-10 h-10 rounded-2xl bg-teal-500/10 flex items-center justify-center border border-teal-500/20">
                <Package className="text-teal-600" size={22} />
              </div>
              Détails de l'Inventaire
            </CardTitle>
          </CardHeader>
          <CardContent className="px-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50 hover:bg-transparent border-y border-slate-100">
                    <TableHead className="font-bold text-slate-600 py-5 pl-8 uppercase text-[11px] tracking-widest">Type</TableHead>
                    <TableHead className="font-bold text-slate-600 py-5 uppercase text-[11px] tracking-widest text-center">Quantité Totale</TableHead>
                    <TableHead className="font-bold text-slate-600 py-5 uppercase text-[11px] tracking-widest text-center">Distribuée</TableHead>
                    <TableHead className="font-bold text-slate-600 py-5 uppercase text-[11px] tracking-widest text-center">Restante</TableHead>
                    <TableHead className="font-bold text-slate-600 py-5 uppercase text-[11px] tracking-widest text-center">Prix Unitaire</TableHead>
                    <TableHead className="font-bold text-slate-600 py-5 uppercase text-[11px] tracking-widest pr-8 text-right">Taxe</TableHead>
                    <TableHead className="font-bold text-slate-600 py-5 uppercase text-[11px] tracking-widest text-right pr-8">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {editedInventory.map((item, index) => (
                    <TableRow key={item.type} className="hover:bg-slate-50/80 transition-all group border-b border-slate-50">
                      <TableCell className="font-bold text-slate-900 py-5 pl-8">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-8 rounded-full bg-teal-500/20 group-hover:bg-teal-500 transition-colors" />
                          {item.type}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-center">
                          <Input
                            type="number"
                            min="0"
                            value={item.totalQuantity === 0 ? "" : item.totalQuantity}
                            placeholder="0"
                            onChange={(e) => handleChange(index, "totalQuantity", e.target.value)}
                            className="w-28 h-10 text-center font-bold bg-white border-slate-200 focus:border-teal-500 focus:ring-teal-500/20 rounded-xl transition-all"
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="inline-flex items-center justify-center min-w-[3rem] px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-sm font-bold border border-slate-200 shadow-sm">
                          {item.distributedQuantity}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`inline-flex items-center justify-center min-w-[3rem] px-3 py-1.5 rounded-lg text-sm font-black border shadow-sm ${
                          item.remainingQuantity > 10 
                            ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                            : 'bg-rose-50 text-rose-600 border-rose-100'
                        }`}>
                          {item.remainingQuantity}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-center items-center gap-2">
                          <Input
                            type="number"
                            min="0"
                            value={item.unitPrice === 0 ? "" : item.unitPrice}
                            placeholder="0"
                            onChange={(e) => handleChange(index, "unitPrice", e.target.value)}
                            className="w-28 h-10 text-center font-bold bg-white border-slate-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl transition-all"
                          />
                          <span className="text-[10px] font-bold text-slate-400">DH</span>
                        </div>
                      </TableCell>
                      <TableCell className="pr-8">
                        <div className="flex justify-end items-center gap-2">
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            value={item.taxRate === 0 ? "" : item.taxRate}
                            placeholder="0"
                            onChange={(e) => handleChange(index, "taxRate", e.target.value)}
                            className="w-20 h-10 text-center font-bold bg-white border-slate-200 focus:border-purple-500 focus:ring-purple-500/20 rounded-xl transition-all"
                          />
                          <span className="text-[10px] font-bold text-slate-400">%</span>
                        </div>
                      </TableCell>
                      <TableCell className="pr-8 text-right">
                        <Button
                          variant="outline"
                          onClick={() => handleDelete(index)}
                          className="h-9 px-3 rounded-xl border-red-200 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                          <span className="ml-2 text-sm font-semibold">supprimer</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-2xl bg-[#1e293b] text-white overflow-hidden rounded-3xl">
          <CardHeader className="px-8 pt-8 pb-6 border-b border-slate-700/50">
            <CardTitle className="text-xl font-bold flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                <TrendingUp className="text-blue-400" size={22} />
              </div>
              Résumé Financier Global
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-b border-slate-700/50">
                    <TableHead className="font-bold text-slate-400 py-5 pl-8 uppercase text-[11px] tracking-widest">Type de Bouteille</TableHead>
                    <TableHead className="font-bold text-slate-400 py-5 uppercase text-[11px] tracking-widest">Valeur HT</TableHead>
                    <TableHead className="font-bold text-slate-400 py-5 uppercase text-[11px] tracking-widest">TVA (DH)</TableHead>
                    <TableHead className="font-bold text-slate-400 py-5 uppercase text-[11px] tracking-widest pr-8 text-right">Valeur TTC</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {editedInventory.map((item) => {
                    const valueHT = item.totalQuantity * item.unitPrice;
                    const taxAmount = valueHT * (item.taxRate / 100);
                    const valueTTC = valueHT + taxAmount;
                    
                    return (
                      <TableRow key={`summary-${item.type}`} className="hover:bg-slate-800/50 transition-colors border-b border-slate-800/50">
                        <TableCell className="font-semibold text-slate-200 py-5 pl-8">{item.type}</TableCell>
                        <TableCell className="text-slate-400 font-medium">{valueHT.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} DH</TableCell>
                        <TableCell className="text-slate-400 font-medium">{taxAmount.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} DH</TableCell>
                        <TableCell className="pr-8 text-right font-bold text-teal-400">
                          <div className="flex items-center justify-end gap-2">
                            {valueTTC.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}
                            <span className="text-[10px] text-teal-400/50">DH</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  <TableRow className="bg-slate-900/50">
                    <TableCell className="font-black text-white py-8 pl-8 text-lg">TOTAL GÉNÉRAL</TableCell>
                    <TableCell className="font-bold text-slate-300">
                      {editedInventory
                        .reduce((sum, item) => sum + item.totalQuantity * item.unitPrice, 0)
                        .toLocaleString('fr-FR', { minimumFractionDigits: 2 })} DH
                    </TableCell>
                    <TableCell className="font-bold text-slate-300">
                      {editedInventory
                        .reduce((sum, item) => sum + (item.totalQuantity * item.unitPrice * item.taxRate / 100), 0)
                        .toLocaleString('fr-FR', { minimumFractionDigits: 2 })} DH
                    </TableCell>
                    <TableCell className="pr-8 text-right">
                      <div className="flex flex-col items-end">
                        <span className="text-2xl font-black text-teal-400">
                          {editedInventory
                            .reduce((sum, item) => sum + (item.totalQuantity * item.unitPrice * (1 + item.taxRate / 100)), 0)
                            .toLocaleString('fr-FR', { minimumFractionDigits: 2 })}
                          <span className="text-sm ml-1">DH</span>
                        </span>
                        <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Valeur Totale du Stock</span>
                      </div>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
