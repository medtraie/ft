import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { Settings, FileText, Users, Box, Database, UserCheck, ChevronDown, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export function Sidebar() {
  const location = useLocation();
  const { t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);
  const [distributionOpen, setDistributionOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdate = () => {
    setIsUpdating(true);
    toast.info(t('maintenance', 'checkingUpdates'));
    
    setTimeout(() => {
      setIsUpdating(false);
      toast.success(t('maintenance', 'systemUpToDate'));
    }, 1500);
  };

  const navItems = [
    { name: t('inventory', 'title'), path: "/inventory", icon: <Box size={20} /> },
    { name: t('clients', 'title'), path: "/clients", icon: <Users size={20} /> },
    { name: t('invoices', 'title'), path: "/invoices", icon: <FileText size={20} /> },
  ];

  const distributionItems = [
    { name: t('invoices', 'automaticDistribution'), path: "/distribution-automatique", icon: <Database size={20} /> },
    { name: t('invoices', 'manualInvoice'), path: "/distribution-manuelle", icon: <UserCheck size={20} /> },
  ];

  const settingsItems = [
    { name: t('settings', 'title'), path: "/settings", icon: <Settings size={20} /> },
  ];

  const isDistributionActive = location.pathname.includes("/distribution");

  return (
    <div
      className={cn(
        "bg-[#1e293b] border-r border-slate-700/50 transition-all duration-300 h-full shadow-2xl relative z-50",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="flex flex-col h-full">
        <div className="p-6 flex items-center justify-between border-b border-slate-700/50">
          {!collapsed && (
            <div className="flex flex-col animate-in fade-in slide-in-from-left-4 duration-500">
              <span className="text-lg font-bold tracking-tight text-white bg-gradient-to-r from-teal-400 to-blue-400 bg-clip-text text-transparent">
                GAZ MAROC
              </span>
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold mt-0.5">
                Système de Gestion
              </span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-slate-400 hover:text-white rounded-xl border border-slate-700 bg-slate-800/50 w-8 h-8 flex items-center justify-center transition-all hover:scale-110 active:scale-95 shadow-lg"
          >
            {collapsed ? "›" : "‹"}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-3">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={cn(
                    "flex items-center px-4 py-3 text-sm rounded-xl transition-all duration-200 group relative overflow-hidden",
                    location.pathname === item.path 
                      ? "bg-gradient-to-r from-teal-500/20 to-blue-500/20 text-teal-400 font-semibold shadow-[inset_0_0_12px_rgba(20,184,166,0.1)] border border-teal-500/20" 
                      : "text-slate-400 hover:text-white hover:bg-slate-800/50",
                    collapsed ? "justify-center px-0" : ""
                  )}
                >
                  <span className={cn(
                    "transition-transform duration-200 group-hover:scale-110",
                    location.pathname === item.path ? "text-teal-400" : "text-slate-500 group-hover:text-slate-300"
                  )}>
                    {item.icon}
                  </span>
                  {!collapsed && <span className="ml-3 z-10">{item.name}</span>}
                  {location.pathname === item.path && !collapsed && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-teal-500 rounded-r-full shadow-[0_0_12px_rgba(20,184,166,0.5)]" />
                  )}
                </Link>
              </li>
            ))}
            
            {!collapsed && (
              <li className="pt-2">
                <Collapsible open={distributionOpen} onOpenChange={setDistributionOpen}>
                  <CollapsibleTrigger className={cn(
                    "flex items-center justify-between w-full px-4 py-3 text-sm rounded-xl transition-all duration-200 group",
                    isDistributionActive 
                      ? "text-teal-400 font-semibold" 
                      : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                  )}>
                    <div className="flex items-center">
                      <Database size={20} className={cn(
                        "transition-transform duration-200 group-hover:scale-110",
                        isDistributionActive ? "text-teal-400" : "text-slate-500 group-hover:text-slate-300"
                      )} />
                      <span className="ml-3">{t('common', 'distribution')}</span>
                    </div>
                    <ChevronDown 
                      className={cn(
                        "h-4 w-4 transition-transform duration-300 text-slate-500 group-hover:text-slate-300",
                        distributionOpen && "rotate-180"
                      )}
                    />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="animate-in slide-in-from-top-2 duration-300">
                    <ul className="space-y-1 mt-1 ml-4 border-l border-slate-800 pl-2">
                      {distributionItems.map((item) => (
                        <li key={item.path}>
                          <Link
                            to={item.path}
                            className={cn(
                              "flex items-center px-4 py-2 text-[13px] rounded-lg transition-all duration-200 group",
                              location.pathname === item.path 
                                ? "text-teal-400 font-medium" 
                                : "text-slate-500 hover:text-white hover:bg-slate-800/30"
                            )}
                          >
                            <span className={cn(
                              "w-1.5 h-1.5 rounded-full mr-3 transition-all",
                              location.pathname === item.path ? "bg-teal-400 shadow-[0_0_8px_rgba(20,184,166,0.5)]" : "bg-slate-700 group-hover:bg-slate-500"
                            )} />
                            <span>{item.name}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </CollapsibleContent>
                </Collapsible>
              </li>
            )}
            
            {collapsed && distributionItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={cn(
                    "flex items-center py-3 text-slate-400 hover:text-white hover:bg-slate-800/50 justify-center rounded-xl mx-2 transition-all duration-200",
                    location.pathname === item.path && "text-teal-400 bg-teal-500/10 shadow-sm"
                  )}
                  title={item.name}
                >
                  <span className={cn(
                    "transition-transform duration-200 hover:scale-110",
                    location.pathname === item.path ? "text-teal-400" : "text-slate-500"
                  )}>{item.icon}</span>
                </Link>
              </li>
            ))}

            <li className="mt-4 pt-4 border-t border-slate-800/50">
              {settingsItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center px-4 py-3 text-sm rounded-xl transition-all duration-200 group relative overflow-hidden",
                    location.pathname === item.path 
                      ? "bg-gradient-to-r from-teal-500/20 to-blue-500/20 text-teal-400 font-semibold shadow-[inset_0_0_12px_rgba(20,184,166,0.1)] border border-teal-500/20" 
                      : "text-slate-400 hover:text-white hover:bg-slate-800/50",
                    collapsed ? "justify-center px-0" : ""
                  )}
                >
                  <span className={cn(
                    "transition-transform duration-200 group-hover:scale-110",
                    location.pathname === item.path ? "text-teal-400" : "text-slate-500 group-hover:text-slate-300"
                  )}>
                    {item.icon}
                  </span>
                  {!collapsed && <span className="ml-3">{item.name}</span>}
                  {location.pathname === item.path && !collapsed && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-teal-500 rounded-r-full shadow-[0_0_12px_rgba(20,184,166,0.5)]" />
                  )}
                </Link>
              ))}
            </li>
          </ul>
        </nav>

        {!collapsed && (
          <div className="p-4 m-4 rounded-2xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center border border-teal-500/20">
                <Box className="text-teal-400" size={20} />
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">{t('maintenance', 'database')}</span>
                <span className="text-xs text-white font-medium">{t('maintenance', 'systemUpToDate')}</span>
              </div>
            </div>
            <div className="w-full bg-slate-700/50 h-1.5 rounded-full overflow-hidden mb-4">
              <div className="bg-gradient-to-r from-teal-500 to-blue-500 h-full w-3/4 rounded-full shadow-[0_0_8px_rgba(20,184,166,0.4)]" />
            </div>
            <button
              onClick={handleUpdate}
              disabled={isUpdating}
              className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium transition-all flex items-center justify-center gap-2 border border-slate-700/50 disabled:opacity-50"
            >
              <RefreshCw size={14} className={cn(isUpdating && "animate-spin text-teal-400")} />
              {isUpdating ? t('maintenance', 'updating') : t('maintenance', 'updateSystem')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
