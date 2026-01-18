
import React, { useRef, useState, useEffect } from 'react';
import { SavedFile } from './core/types';
import { STYLE_PRESETS, FONT_OPTIONS } from './core/constants';
import { parseAgendaText, extractDateFromText } from './utils/parser';
import { extractTextFromPdf } from './utils/pdfProcessor';
import { storageService } from './services/storage';
import { calculateSummary } from './utils/calculators';
import { exportData } from './utils/exporter';
import { Header } from './features/Layout/Header';
import { AgendaTable } from './components/AgendaTable';
import { ComparisonView } from './components/ComparisonView';
import { RelationshipMap } from './features/Analysis/RelationshipMap';
import { SummaryModal } from './components/SummaryModal';
import { SettingsModal } from './features/Settings/SettingsModal';
import { ArchiveSidebar } from './features/Archive/ArchiveSidebar';
import { NotificationToast } from './components/NotificationToast';
import { SaveModal } from './components/SaveModal';
import { ConfirmModal } from './components/ConfirmModal';
import { useAgendaState } from './hooks/useAgendaState';

const LandingPage: React.FC<{ onStart: () => void }> = ({ onStart }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setDeferredPrompt(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[500] bg-indigo-950 flex flex-col items-center justify-center text-white p-6 overflow-hidden">
      <div className="absolute inset-0 overflow-hidden opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-800 rounded-full blur-[120px]" />
      </div>
      
      <div className="max-w-4xl w-full text-center relative z-10 animate-in fade-in zoom-in-95 duration-1000">
        <div className="w-24 h-24 bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl flex items-center justify-center mx-auto mb-10 shadow-2xl">
          <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-6 leading-none">
          İBB MECLİS GÜNDEM <br/><span className="text-indigo-400">AYRIŞTIRICI</span>
        </h1>
        
        <p className="text-lg md:text-xl font-medium text-indigo-200/60 max-w-2xl mx-auto mb-12 uppercase tracking-widest leading-relaxed">
          PDF formatındaki belediye meclis gündemlerini saniyeler içinde analiz edilebilir dijital tablolara dönüştürün.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {[
            { t: "PDF AYRIŞTIRMA", d: "Optik metin tanıma ve akıllı ayrıştırma" },
            { t: "YEREL ARŞİV", d: "Verileriniz sadece sizin tarayıcınızda" },
            { t: "ANALİZ VE KIYAS", d: "İlçeler ve kurumlar arası ilişki haritası" }
          ].map(card => (
            <div key={card.t} className="bg-white/5 backdrop-blur-lg border border-white/10 p-6 rounded-[2rem] text-left">
              <h3 className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-2">{card.t}</h3>
              <p className="text-sm text-indigo-100/60 font-medium leading-relaxed">{card.d}</p>
            </div>
          ))}
        </div>
        
        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          <button 
            onClick={onStart}
            className="group relative px-12 py-5 bg-white text-indigo-950 rounded-[2.5rem] font-black uppercase tracking-widest text-sm shadow-[0_20px_50px_rgba(255,255,255,0.1)] hover:scale-105 active:scale-95 transition-all"
          >
            Sisteme Giriş Yap
            <svg className="w-4 h-4 inline-block ml-3 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
              <path d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>

          {deferredPrompt && (
            <button 
              onClick={handleInstall}
              className="px-10 py-5 bg-indigo-600 border border-indigo-400 text-white rounded-[2.5rem] font-black uppercase tracking-widest text-sm hover:bg-indigo-700 transition-all flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Uygulamayı Yükle
            </button>
          )}
        </div>
        
        <p className="mt-12 text-[10px] font-black text-indigo-400/40 uppercase tracking-[0.3em]">
          İSTANBUL BÜYÜKŞEHİR BELEDİYESİ MECLİS VERİ ANALİZ ARACI v2.5
        </p>
      </div>
    </div>
  );
};

const ExportDropdown: React.FC<{ onExport: (format: 'excel' | 'csv' | 'pdf' | 'word' | 'json') => void }> = ({ onExport }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => { if (containerRef.current && !containerRef.current.contains(e.target as Node)) setIsOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const formats = [
    { id: 'excel', label: 'EXCEL (.xls)', icon: 'M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z', color: 'text-emerald-600' },
    { id: 'csv', label: 'CSV (.csv)', icon: 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zM7 18h10v-2H7v2zm0-4h10v-2H7v2zm0-4h5V8H7v2z', color: 'text-blue-600' },
    { id: 'pdf', label: 'PDF (.pdf)', icon: 'M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8.5 7.5c0 .83-.67 1.5-1.5 1.5H9v2H7.5V7H10c.83 0 1.5.67 1.5 1.5v1zm5 2c0 .83-.67 1.5-1.5 1.5h-2.5V7H15c.83 0 1.5.67 1.5 1.5v3zm4-3H19v1h1.5V11H19v2h-1.5V7h3v1.5z', color: 'text-rose-600' },
    { id: 'word', label: 'WORD (.doc)', icon: 'M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zM8 18h2v-2H8v2zm10-7h-5V3l5 5v3zm-4 4h-4v2h4v-2z', color: 'text-indigo-600' },
    { id: 'json', label: 'JSON (.json)', icon: 'M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm1 14.5h-2v-2h2v2zm1.07-7.75l-.9.92C12.45 9.9 12 10.5 12 12h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z', color: 'text-amber-600' }
  ];

  return (
    <div className="relative" ref={containerRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="px-6 py-3 bg-emerald-600 text-white border-2 border-emerald-700 rounded-2xl font-black uppercase text-[10px] shadow-lg hover:bg-emerald-700 transition-all flex items-center gap-2 group"
      >
        <svg className="w-4 h-4 transition-transform group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
        Dışa Aktar
        <svg className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4"><path d="M19 9l-7 7-7-7" /></svg>
      </button>
      
      {isOpen && (
        <div className="absolute top-full right-0 mt-3 w-56 bg-white/95 backdrop-blur-2xl border-2 border-slate-200 shadow-2xl rounded-[2rem] overflow-hidden py-3 z-[110] animate-in zoom-in-95 origin-top-right">
          <div className="px-5 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 mb-2">Format Seçiniz</div>
          {formats.map(f => (
            <button 
              key={f.id} 
              onClick={() => { onExport(f.id as any); setIsOpen(false); }} 
              className="w-full text-left px-5 py-3 hover:bg-slate-50 transition-colors flex items-center gap-3 group"
            >
              <svg className={`w-5 h-5 ${f.color} opacity-70 group-hover:opacity-100 transition-opacity`} fill="currentColor" viewBox="0 0 24 24">
                <path d={f.icon} />
              </svg>
              <span className="text-[11px] font-black text-slate-700 uppercase tracking-tight">{f.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const BulkActionsBar: React.FC<{
  count: number;
  onDelete: () => void;
  onClear: () => void;
  onAssignCategory: (cat: string) => void;
  categories: string[];
}> = ({ count, onDelete, onClear, onAssignCategory, categories }) => {
  const [showCatMenu, setShowCatMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setShowCatMenu(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[150] animate-in slide-in-from-bottom-10 duration-500">
      <div className="glass-effect bg-slate-900/90 text-white px-8 py-4 rounded-[2.5rem] shadow-2xl border border-white/20 flex items-center gap-6">
        <div className="flex items-center gap-3 pr-6 border-r border-white/10">
          <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center font-black text-sm">
            {count}
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-indigo-200">Seçili Madde</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative" ref={menuRef}>
            <button onClick={() => setShowCatMenu(!showCatMenu)} className="px-5 py-2.5 bg-white/10 hover:bg-white/20 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
              Kategori Ata
            </button>
            {showCatMenu && (
              <div className="absolute bottom-full mb-4 left-0 w-64 bg-slate-800 border border-white/10 rounded-2xl shadow-2xl overflow-hidden py-2 animate-in zoom-in-95 origin-bottom">
                <div className="px-4 py-2 text-[9px] font-black text-slate-500 uppercase border-b border-white/5 mb-1">Kategori Seçin</div>
                <div className="max-h-60 overflow-y-auto scrollbar-thin">
                  {categories.map(cat => (
                    <button key={cat} onClick={() => { onAssignCategory(cat); setShowCatMenu(false); }} className="w-full text-left px-4 py-2.5 text-[11px] font-bold hover:bg-indigo-600 transition-colors">
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <button onClick={onDelete} className="px-5 py-2.5 bg-red-500/20 hover:bg-red-500 text-red-200 hover:text-white rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            Sil
          </button>
        </div>
        <div className="pl-6 border-l border-white/10">
          <button onClick={onClear} className="p-2.5 text-slate-400 hover:text-white transition-all" title="Seçimi Temizle">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const state = useAgendaState();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const compareInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [showLanding, setShowLanding] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [isTableFullScreen, setIsTableFullScreen] = useState(false);
  
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<string | null>(null);

  const currentTheme = STYLE_PRESETS.find(s => s.id === state.selectedStyleId) || STYLE_PRESETS[0];
  const currentFont = FONT_OPTIONS.find(f => f.id === state.selectedFontId) || FONT_OPTIONS[0];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    state.setIsLoading(true); state.setLoadingProgress(0);
    try {
      const { text, suggestedThemeId } = await extractTextFromPdf(file, p => state.setLoadingProgress(p));
      const date = extractDateFromText(text.substring(0, 2000)) || new Date().toLocaleDateString('tr-TR');
      state.setTarih(date);
      const parsed = parseAgendaText(text, { birlesimNo: '1', tarih: date });
      state.setParsedData(parsed);
      state.setCurrentFileBlob(file); 
      state.setOriginalFileName(file.name);
      state.setSelectedStyleId(suggestedThemeId);
      state.addNotification("Dosya başarıyla ayrıştırıldı", "success");
    } catch (err) { 
      state.addNotification("PDF okuma hatası: " + (err instanceof Error ? err.message : "Bilinmeyen hata"), "error"); 
    } finally { 
      state.setIsLoading(false); 
      if(fileInputRef.current) fileInputRef.current.value = ""; 
    }
  };

  const triggerSave = () => {
    if (state.parsedData.length === 0) {
      return state.addNotification("Kaydedilecek veri bulunamadı. Lütfen önce bir dosya yükleyin.", "error");
    }
    setIsSaveModalOpen(true);
  };

  const handleFinalSave = async (name: string, includePdf: boolean) => {
    try {
      setIsSaveModalOpen(false);
      const newFile: SavedFile = { 
        id: 'ag-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5), 
        name: name.trim(), 
        timestamp: Date.now(), 
        data: [...state.parsedData], 
        docDate: state.tarih, 
        themeId: state.selectedStyleId,
        pdfBlob: (includePdf && state.currentFileBlob instanceof Blob) ? state.currentFileBlob : undefined,
        customColors: state.customTextColors
      };
      const updatedArchive = await storageService.saveFile(newFile);
      state.setSavedFiles(updatedArchive);
      state.addNotification(`"${name}" başarıyla yerel arşive eklendi.`, "success");
      setIsSidebarOpen(true);
    } catch (error) { 
      state.addNotification("Kaydetme işlemi sırasında bir hata oluştu.", "error"); 
    }
  };

  const handleExportWithFormat = (format: 'excel' | 'csv' | 'pdf' | 'word' | 'json') => {
    if (state.filteredData.length === 0) return state.addNotification("Dışa aktarılacak veri bulunamadı", "error");
    const filename = `IBB_Meclis_Gundem_${state.tarih.replace(/\./g, '_')}`;
    exportData(state.filteredData, filename, format);
    state.addNotification(`${format.toUpperCase()} dosyası indiriliyor...`, "success");
  };

  const handleCopyTable = async () => {
    if (state.filteredData.length === 0) return state.addNotification("Kopyalanacak veri bulunamadı", "error");
    const text = state.filteredData.map(item => `${item.siraNo}\t${item.gundemSayiNo}\t${item.ilce}\t${item.gundemKategori}\t${item.gundemMaddesi}\t${item.teklifVerenKurum}\t${item.aciklama}`).join('\n');
    try {
      await navigator.clipboard.writeText(`SIRA\tSAYI NO\tİLÇE\tKATEGORİ\tGÜNDEM\tKURUM\tAÇIKLAMA\n${text}`);
      state.addNotification("Tablo verisi panoya kopyalandı", "success");
    } catch (err) {
      state.addNotification("Kopyalama başarısız", "error");
    }
  };

  const handleToggleAll = () => {
    const allVisibleSelected = state.filteredData.every(item => state.selectedRowIds.has(item.id));
    const next = new Set(state.selectedRowIds);
    if (allVisibleSelected) {
      state.filteredData.forEach(item => next.delete(item.id));
    } else {
      state.filteredData.forEach(item => next.add(item.id));
    }
    state.setSelectedRowIds(next);
  };

  const requestDeleteFile = (id: string) => {
    setFileToDelete(id);
    setIsConfirmOpen(true);
  };

  const handleConfirmedDelete = async () => {
    if (!fileToDelete) return;
    try {
      const updatedArchive = await storageService.deleteFile(fileToDelete);
      state.setSavedFiles(updatedArchive);
      state.addNotification("Dosya arşivden kalıcı olarak silindi", "info");
    } catch (error) {
      state.addNotification("Silme işlemi başarısız.", "error");
    } finally {
      setIsConfirmOpen(false);
      setFileToDelete(null);
    }
  };

  if (showLanding) return <LandingPage onStart={() => setShowLanding(false)} />;

  return (
    <div className="min-h-screen flex h-screen overflow-hidden bg-slate-100" style={{ fontFamily: currentFont.family }}>
      <NotificationToast notifications={state.notifications} onRemove={state.removeNotification} />
      <ArchiveSidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        files={state.savedFiles}
        onFileSelect={(file) => {
          state.setParsedData(file.data);
          state.setTarih(file.docDate);
          state.setSelectedStyleId(file.themeId);
          setIsSidebarOpen(false);
          state.setCurrentView('main');
          state.addNotification(`${file.name} arşivlendi geri yüklendi`, "success");
        }}
        onFileDelete={requestDeleteFile}
      />
      <div className="flex-1 flex flex-col min-w-0">
        {!isTableFullScreen && (
          <Header 
            title="İBB MECLİS GÜNDEM" 
            subtitle="Ayrıştırma ve Yerel Analiz Sistemi" 
            onLogoClick={() => state.setCurrentView('main')}
            leftAction={
              <button onClick={() => setIsSidebarOpen(true)} className="p-3 bg-slate-800 text-white rounded-2xl shadow-lg hover:scale-105 transition-all border border-slate-900 group" title="Arşivi Aç">
                <svg className="w-5 h-5 group-hover:rotate-12 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
              </button>
            }
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-white/40 p-1 rounded-2xl border border-white/60 shadow-sm">
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".pdf" className="hidden" />
                <button onClick={() => fileInputRef.current?.click()} className="px-5 py-2.5 bg-indigo-600 text-white rounded-[1.25rem] font-black uppercase text-[10px] shadow-lg hover:bg-indigo-700 transition-all flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path d="M12 4v16m8-8H4" /></svg>
                  PDF Yükle
                </button>
                <button onClick={triggerSave} disabled={state.parsedData.length === 0} className={`px-5 py-2.5 rounded-[1.25rem] font-black uppercase text-[10px] shadow-sm transition-all border ${state.parsedData.length === 0 ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed' : 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700 shadow-emerald-500/20 shadow-lg'}`} title="Tarayıcı Hafızasına Kaydet">Arşive Kaydet</button>
              </div>
              <div className="h-8 w-px bg-slate-300 mx-1" />
              <div className="flex bg-white/50 p-1 rounded-2xl border border-white/60 shadow-inner">
                <button onClick={() => state.setCurrentView('main')} className={`px-4 py-2 rounded-xl font-black uppercase text-[9px] transition-all ${state.currentView === 'main' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-white'}`}>Liste</button>
                <button onClick={() => state.setCurrentView('map')} className={`px-4 py-2 rounded-xl font-black uppercase text-[9px] transition-all ${state.currentView === 'map' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-white'}`}>Ağ Haritası</button>
                <button onClick={() => state.setCurrentView('compare')} className={`px-4 py-2 rounded-xl font-black uppercase text-[9px] transition-all ${state.currentView === 'compare' ? 'bg-amber-500 text-white shadow-md' : 'text-slate-500 hover:bg-white'}`}>Kıyas</button>
              </div>
              <button onClick={() => setIsSettingsOpen(true)} className="p-2.5 bg-white text-slate-500 border border-slate-200 rounded-xl hover:text-slate-800 hover:border-slate-300 transition-all shadow-sm" title="Görünüm Ayarları">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><circle cx="12" cy="12" r="3" /></svg>
              </button>
            </div>
          </Header>
        )}
        <main className={`flex-1 relative overflow-hidden flex flex-col bg-slate-50/50 ${isTableFullScreen ? 'fixed inset-0 z-[1000] bg-white' : ''}`}>
          {state.isLoading && (
            <div className="absolute inset-0 z-[110] bg-white/70 backdrop-blur-md flex flex-col items-center justify-center">
              <div className="w-80 h-3 bg-slate-200 rounded-full overflow-hidden border border-slate-300 shadow-inner">
                <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${state.loadingProgress}%` }} />
              </div>
              <p className="mt-6 text-xs font-black text-slate-600 uppercase tracking-[0.2em] animate-pulse">PDF Verileri Ayrıştırılıyor... %{state.loadingProgress}</p>
            </div>
          )}
          {state.currentView === 'main' && (
            <div className="flex flex-col h-full relative">
              {!isTableFullScreen && (
                <div className="px-10 py-6 flex items-center justify-between shrink-0 border-b-2 border-slate-200 bg-white/30">
                  <div className="flex items-center gap-6">
                    <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Gündem Verileri</h2>
                    <div className="flex items-center gap-2">
                      <div className="px-4 py-1.5 bg-indigo-600 text-white rounded-full text-[10px] font-black uppercase shadow-md">{state.filteredData.length} MADDE</div>
                      <div className="px-4 py-1.5 bg-white text-slate-500 border-2 border-slate-200 rounded-full text-[10px] font-black uppercase shadow-sm tracking-widest">{state.tarih}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                      </div>
                      <input 
                        type="text" 
                        placeholder="Gündem maddesi veya kurum ara..." 
                        className="w-80 pl-10 pr-5 py-3 bg-white border-2 border-slate-200 rounded-2xl text-[11px] font-bold focus:ring-4 focus:ring-indigo-50 focus:border-indigo-400 outline-none transition-all shadow-sm"
                        value={state.searchTerm}
                        onChange={(e) => state.setSearchTerm(e.target.value)}
                      />
                    </div>
                    <button onClick={() => setShowFilters(!showFilters)} className={`p-3 rounded-2xl transition-all border-2 ${showFilters ? 'bg-indigo-600 text-white border-indigo-700 shadow-lg' : 'bg-white text-slate-400 border-slate-200 shadow-sm hover:border-slate-300'}`} title="Filtreler">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
                    </button>
                    <ExportDropdown onExport={handleExportWithFormat} />
                    <button onClick={() => setIsSummaryOpen(true)} className="px-6 py-3 bg-slate-800 text-white rounded-2xl font-black uppercase text-[10px] shadow-lg hover:bg-black transition-all border-2 border-black">Hızlı Özet</button>
                  </div>
                </div>
              )}
              <AgendaTable 
                data={state.filteredData}
                style={currentTheme}
                selectedIds={state.selectedRowIds}
                onToggleRow={(id) => {
                  const next = new Set(state.selectedRowIds);
                  if (next.has(id)) next.delete(id); else next.add(id);
                  state.setSelectedRowIds(next);
                }}
                onToggleAll={handleToggleAll}
                textScale={100}
                isBold={false}
                fontFamily={currentFont.family}
                showColumnFilters={showFilters}
                districtOptions={state.districtOptions}
                categoryOptions={state.categoryOptions}
                institutionOptions={state.institutionOptions}
                selectedDistricts={state.selectedDistricts}
                selectedCategories={state.selectedCategories}
                selectedInstitutions={state.selectedInstitutions}
                onToggleDistrict={(val) => {
                  const next = new Set(state.selectedDistricts);
                  if (next.has(val)) next.delete(val); else next.add(val);
                  state.setSelectedDistricts(next);
                }}
                onToggleCategory={(val) => {
                  const next = new Set(state.selectedCategories);
                  if (next.has(val)) next.delete(val); else next.add(val);
                  state.setSelectedCategories(next);
                }}
                onToggleInstitution={(val) => {
                  const next = new Set(state.selectedInstitutions);
                  if (next.has(val)) next.delete(val); else next.add(val);
                  state.setSelectedInstitutions(next);
                }}
                sortConfig={state.sortConfig}
                onSort={state.handleSort}
                onCopyTable={handleCopyTable}
                onToggleFullScreen={() => setIsTableFullScreen(!isTableFullScreen)}
                isFullScreen={isTableFullScreen}
                onUpdateAciklama={state.updateItemAciklama}
                customTextColors={state.customTextColors}
              />
              {state.selectedRowIds.size > 0 && (
                <BulkActionsBar 
                  count={state.selectedRowIds.size}
                  onDelete={state.deleteSelectedRows}
                  onClear={() => state.setSelectedRowIds(new Set())}
                  onAssignCategory={state.updateCategoryForSelected}
                  categories={state.categoryOptions}
                />
              )}
            </div>
          )}
          {state.currentView === 'map' && <RelationshipMap data={state.parsedData} style={currentTheme} />}
          {state.currentView === 'compare' && (
            <ComparisonView 
              slots={state.comparisonSlots} 
              onUpload={async (e, id) => {
                const file = e.target.files?.[0]; if (!file) return;
                state.setComparisonSlots(prev => prev.map(s => s.id === id ? { ...s, isLoading: true } : s));
                try {
                  const { text } = await extractTextFromPdf(file);
                  const date = extractDateFromText(text.substring(0, 1000)) || 'Bilinmiyor';
                  const parsed = parseAgendaText(text, { birlesimNo: '-', tarih: date });
                  const summary = calculateSummary(parsed);
                  state.setComparisonSlots(prev => prev.map(s => s.id === id ? { ...s, fileName: file.name, date, summary, isLoading: false } : s));
                } catch (err) {
                  state.addNotification("PDF okuma hatası", "error");
                  state.setComparisonSlots(prev => prev.map(s => s.id === id ? { ...s, isLoading: false } : s));
                }
              }}
              onRemove={(id) => state.setComparisonSlots(prev => prev.map(s => s.id === id ? { ...s, fileName: '', date: '', summary: null } : s))}
              showResults={state.showComparisonResults}
              onStartAnalysis={() => state.setShowComparisonResults(true)}
              inputRefs={compareInputRefs}
            />
          )}
        </main>
      </div>
      <SummaryModal isOpen={isSummaryOpen} onClose={() => setIsSummaryOpen(false)} data={calculateSummary(state.parsedData)} period={state.tarih} addNotification={state.addNotification} />
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        selectedStyleId={state.selectedStyleId} 
        onStyleSelect={state.setSelectedStyleId} 
        selectedFontId={state.selectedFontId} 
        onFontSelect={state.setSelectedFontId} 
        customTextColors={state.customTextColors}
        onColorUpdate={state.updateTextColor}
      />
      <SaveModal isOpen={isSaveModalOpen} onClose={() => setIsSaveModalOpen(false)} onSave={(name, pdf) => handleFinalSave(name, pdf)} defaultName={state.originalFileName || `Gündem ${state.tarih}`} hasPdf={!!state.currentFileBlob} />
      <ConfirmModal isOpen={isConfirmOpen} onClose={() => setIsConfirmOpen(false)} onConfirm={handleConfirmedDelete} title="Kaydı Sil" message="Bu gündem kaydı yerel hafızadan kalıcı olarak silinecektir. Bu işlemi geri alamazsınız." />
    </div>
  );
};

export default App;
