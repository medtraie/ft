import { useState, useRef } from "react";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Upload, Trash2 } from "lucide-react";
import * as XLSX from "xlsx";

export default function ClientsPage() {
  const { clients, setClients } = useAppContext();
  const [newClient, setNewClient] = useState({
    name: "",
    code: "",
    ice: "",
    address: ""
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddClient = () => {
    if (!newClient.name || !newClient.code) {
      toast.error("Le nom du client et le code sont obligatoires");
      return;
    }

    const clientData = {
      id: crypto.randomUUID(),
      name: newClient.name,
      code: newClient.code,
      ...(newClient.ice && { ice: newClient.ice }),
      ...(newClient.address && { address: newClient.address })
    };

    setClients([...clients, clientData]);
    setNewClient({ name: "", code: "", ice: "", address: "" });
    toast.success("Client ajouté avec succès");
  };

  const handleDeleteClient = (id: string) => {
    setClients(clients.filter((client) => client.id !== id));
    toast.success("Client supprimé");
  };

  const handleClearAllClients = () => {
    setClients([]);
    toast.success("Tous les clients ont été supprimés");
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        if (jsonData.length > 0) {
          const firstRow = jsonData[0] as any;
          if (!("Nom" in firstRow) || !("Patente" in firstRow)) {
            toast.error("Le fichier Excel doit contenir les colonnes 'Nom' et 'Patente'");
            return;
          }

          const importedClients = jsonData.map((row: any) => ({
            id: crypto.randomUUID(),
            name: row.Nom,
            code: String(row.Patente),
            ...(row.ICE && { ice: String(row.ICE) }),
            ...(row.Adresse && { address: String(row.Adresse) })
          }));

          setClients([...clients, ...importedClients]);
          toast.success(`${importedClients.length} clients importés avec succès`);
        } else {
          toast.error("Aucune donnée trouvée dans le fichier Excel");
        }
      } catch (error) {
        console.error("Erreur lors de la lecture du fichier Excel:", error);
        toast.error("Échec de la lecture du fichier Excel");
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-brand-teal to-blue-600 bg-clip-text text-transparent">
            Gestion des Clients
          </h1>
          <p className="text-muted-foreground mt-2">
            Centralisez vos clients et facilitez l'importation de masse
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button 
            onClick={handleImportClick} 
            className="bg-white text-brand-teal border-2 border-brand-teal/20 hover:bg-brand-teal/5 shadow-md rounded-xl transition-all"
          >
            <Upload className="mr-2 h-4 w-4" /> Importer Excel
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                disabled={clients.length === 0}
                className="shadow-md rounded-xl"
              >
                <Trash2 className="mr-2 h-4 w-4" /> Effacer Tout
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-white/95 backdrop-blur-xl">
              <AlertDialogHeader>
                <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
                <AlertDialogDescription>
                  Êtes-vous sûr de vouloir supprimer tous les clients ? Cette action est irréversible et supprimera définitivement {clients.length} client(s).
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-xl">Annuler</AlertDialogCancel>
                <AlertDialogAction onClick={handleClearAllClients} className="bg-destructive hover:bg-destructive/90 rounded-xl">
                  Supprimer Tout
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".xlsx, .xls"
            style={{ display: "none" }}
          />
        </div>
      </div>

      <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-brand-teal to-blue-500" />
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-teal/10 flex items-center justify-center">
              <span className="text-brand-teal text-lg">👤</span>
            </div>
            Nouveau Client
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Nom *</label>
              <Input
                placeholder="Ex: Client XYZ"
                value={newClient.name}
                onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                className="focus-visible:ring-brand-teal"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Code/Patente *</label>
              <Input
                placeholder="Ex: 12345678"
                value={newClient.code}
                onChange={(e) => setNewClient({ ...newClient, code: e.target.value })}
                className="focus-visible:ring-brand-teal"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">ICE</label>
              <Input
                placeholder="Optionnel"
                value={newClient.ice}
                onChange={(e) => setNewClient({ ...newClient, ice: e.target.value })}
                className="focus-visible:ring-brand-teal"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Adresse</label>
              <Input
                placeholder="Optionnel"
                value={newClient.address}
                onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                className="focus-visible:ring-brand-teal"
              />
            </div>
          </div>
          <Button 
            onClick={handleAddClient} 
            className="bg-gradient-to-r from-brand-teal to-blue-600 hover:from-brand-teal/90 hover:to-blue-600/90 text-white shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] w-full md:w-auto px-10"
          >
            Ajouter le Client
          </Button>
        </CardContent>
      </Card>

      <Card className="border-none shadow-xl bg-white/70 backdrop-blur-md overflow-hidden">
        <CardHeader className="border-b border-gray-100 bg-gray-50/50">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">Base de données clients</CardTitle>
            <span className="px-3 py-1 bg-brand-teal/10 text-brand-teal text-xs font-bold rounded-full">
              {clients.length} Clients
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {clients.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Upload className="h-10 w-10 text-gray-300" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">Aucun client</h3>
              <p className="text-gray-500 max-w-xs mx-auto mt-1">
                Commencez par ajouter un client manuellement ou importez un fichier Excel.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50/50 hover:bg-transparent">
                    <TableHead className="font-bold text-gray-700">Nom</TableHead>
                    <TableHead className="font-bold text-gray-700">Code/Patente</TableHead>
                    <TableHead className="font-bold text-gray-700">ICE</TableHead>
                    <TableHead className="font-bold text-gray-700">Adresse</TableHead>
                    <TableHead className="text-right font-bold text-gray-700">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {clients.map((client) => (
                    <TableRow key={client.id} className="hover:bg-brand-teal/5 transition-colors group">
                      <TableCell className="font-medium text-gray-900">{client.name}</TableCell>
                      <TableCell>
                        <code className="bg-gray-100 px-2 py-1 rounded text-xs text-gray-600 font-mono">
                          {client.code}
                        </code>
                      </TableCell>
                      <TableCell className="text-gray-600">{client.ice || "-"}</TableCell>
                      <TableCell className="text-gray-600 max-w-[200px] truncate">{client.address || "-"}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteClient(client.id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
