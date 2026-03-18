'use client';

import { useState, useEffect, useRef } from 'react';
import Tesseract from 'tesseract.js';
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip, CartesianGrid, YAxis } from 'recharts';
import { 
  Activity, ArrowRight, Trash2, AlertCircle, CheckCircle2, 
  MessageSquare, FileText, Search, ChevronRight, Stethoscope, 
  FileOutput, Printer, Sparkles, Hexagon, Plus, History, X, HeartPulse
} from 'lucide-react';

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [result, setResult] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  
  const [isMobileHistoryOpen, setIsMobileHistoryOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stagger = (delay: number) => ({ animationDelay: `${delay}ms`, animationFillMode: 'both' as const });

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('vw_onyx_mobile');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  if (!mounted) return <div className="min-h-screen bg-black" />;

  const processFile = async (file: File) => {
    setLoading(true);
    setResult(null);

    try {
      let extractedText = "";
      if (file.type === "application/pdf") {
        setLoadingStage('Scanning Vector Matrix...');
        const pdfjs = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
        for (let i = 1; i <= pdf.numPages; i++) {
          extractedText += (await (await pdf.getPage(i)).getTextContent()).items.map((it:any) => it.str).join(' ');
        }
      } else if (file.name.toLowerCase().endsWith(".docx")) {
        setLoadingStage('Decoding DOCX Structure...');
        const mammoth = (await import('mammoth')).default;
        extractedText = (await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value;
      } else {
        setLoadingStage('Initializing Neural OCR...');
        extractedText = (await Tesseract.recognize(file, 'eng')).data.text;
      }

      setLoadingStage('Synthesizing Bio-Data...');
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: extractedText }),
      });
      const data = await response.json();
      
      if (!data.isMedical) throw new Error(data.error || "Non-Clinical Document Detected.");

      setResult(data);
      const updated = [data, ...history.slice(0, 14)];
      setHistory(updated);
      localStorage.setItem('vw_onyx_mobile', JSON.stringify(updated));
    } catch (err: any) {
      alert(err.message || "Diagnostic Framework Error.");
    } finally {
      setLoading(false);
      setLoadingStage('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) processFile(e.dataTransfer.files[0]);
  };
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) processFile(e.target.files[0]);
  };

  const clearHistory = () => {
    if(confirm("Purge all clinical archives?")) {
      localStorage.removeItem('vw_onyx_mobile');
      setHistory([]);
      setResult(null);
      setIsMobileHistoryOpen(false);
    }
  };

  if (!hasEntered) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
        <div className="absolute top-0 left-[20%] w-[60vw] h-[60vw] bg-white/[0.015] blur-[150px] rounded-full pointer-events-none" />
        
        <div className="relative z-10 max-w-5xl text-center flex flex-col items-center animate-in fade-in slide-in-from-bottom-12 duration-[1500ms] ease-out">
          <div className="relative mb-10 group cursor-pointer active:scale-90 transition-transform duration-300">
            <div className="absolute inset-0 bg-white/5 rounded-[2rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-[2rem] border border-white/[0.08] bg-[#050505] shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_20px_40px_rgba(0,0,0,0.8)] flex items-center justify-center group-hover:scale-105 transition-transform duration-[800ms] ease-out">
               <Hexagon size={36} strokeWidth={1} className="text-zinc-300 drop-shadow-md group-hover:text-white transition-colors duration-700" />
            </div>
          </div>
          
          <h1 className="text-[clamp(3.5rem,10vw,10rem)] font-bold tracking-tighter mb-4 md:mb-6 leading-none">
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-200 to-zinc-600">
              VoxelWeave
            </span>
          </h1>
          <div className="mb-12 md:mb-16">
            <p className="text-base md:text-2xl text-zinc-500 font-light tracking-wide leading-relaxed px-4">
              The standard in computational diagnostics.
            </p>
            <span className="text-zinc-500 font-bold text-[10px] md:text-xs tracking-[0.4em] uppercase mt-6 flex justify-center items-center gap-2">
              Made by Taqy <HeartPulse size={14} className="text-emerald-500 animate-pulse opacity-80" />
            </span>
          </div>
          
          <button onClick={() => setHasEntered(true)} className="group relative px-10 md:px-14 py-5 md:py-6 rounded-full font-bold uppercase tracking-[0.25em] text-[10px] md:text-xs text-zinc-300 overflow-hidden shadow-[0_10px_40px_rgba(0,0,0,0.5)] hover:shadow-[0_15px_50px_rgba(255,255,255,0.05)] transition-all duration-700 active:scale-95 border border-white/[0.08] bg-[#050505] hover:text-white">
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-150%] group-hover:translate-x-[150%] transition-transform duration-[1200ms] ease-in-out" />
            <span className="relative z-10 flex items-center justify-center gap-3">
              <span>Initialize Suite</span>
              <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform duration-500 ease-out" />
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="h-screen print:h-auto bg-black print:bg-white text-zinc-400 print:text-black flex font-sans overflow-hidden print:overflow-visible selection:bg-zinc-800 selection:text-white relative">
      
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex print:hidden inset-y-0 left-0 z-40 w-72 bg-[#030303] border-r border-white/[0.05] flex-col relative">
        <div className="h-24 flex items-center px-8 border-b border-white/[0.05]">
          <Hexagon className="text-zinc-300 mr-4" size={20} strokeWidth={1.5}/>
          <span className="font-bold text-xl text-white tracking-tight">VoxelWeave</span>
        </div>
        
        <div className="flex-1 overflow-y-auto px-4 py-8 space-y-2 custom-scrollbar">
          <span className="text-[9px] font-bold text-zinc-600 px-4 block mb-5 uppercase tracking-[0.3em]">Patient Archives</span>
          {history.length === 0 && <p className="text-sm text-zinc-600 px-4 italic font-light">No clinical records.</p>}
          {history.map((item, i) => (
            <button key={i} onClick={() => setResult(item)} className={`w-full text-left px-5 py-4 rounded-2xl transition-all duration-500 border group ${result?.id === item.id ? 'bg-zinc-900/80 border-white/[0.08] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]' : 'border-transparent hover:bg-white/[0.02] text-zinc-500 hover:text-zinc-300'}`}>
              <p className="text-sm font-medium truncate mb-1.5">{item.title}</p>
              <div className="flex items-center gap-2">
                {result?.id === item.id && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest">ID:{item.id.slice(-6)}</p>
              </div>
            </button>
          ))}
        </div>
        <div className="p-6 border-t border-white/[0.05] bg-[#000] flex justify-between items-center">
           <div>
             <p className="text-[9px] text-zinc-600 uppercase tracking-[0.3em] font-bold mb-1">Made By</p>
             <p className="text-sm text-zinc-200 font-medium">Taqy</p>
           </div>
           <button onClick={clearHistory} className="p-3 bg-transparent hover:bg-red-500/10 hover:text-red-400 rounded-xl text-zinc-600 transition-all duration-500 active:scale-90"><Trash2 size={16}/></button>
        </div>
      </aside>

      {/* MOBILE BOTTOM NAVIGATION */}
      <div className="md:hidden print:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm bg-[#0a0a0a]/90 backdrop-blur-2xl border border-white/[0.08] rounded-full px-6 py-3.5 flex justify-between items-center shadow-[0_20px_40px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.05)]">
        <button onClick={() => setIsMobileHistoryOpen(true)} className="flex flex-col items-center gap-1 text-zinc-500 hover:text-white active:scale-90 transition-all">
          <History size={20} strokeWidth={1.5} />
          <span className="text-[9px] font-bold uppercase tracking-wider">Archive</span>
        </button>
        <button onClick={() => { setResult(null); setIsMobileHistoryOpen(false); }} className="relative -top-6 flex items-center justify-center w-14 h-14 rounded-full bg-zinc-100 border-4 border-black text-black shadow-[0_10px_20px_rgba(255,255,255,0.15)] active:scale-90 transition-all">
          <Plus size={24} strokeWidth={2} />
        </button>
        <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center gap-1 text-zinc-500 hover:text-white active:scale-90 transition-all">
          <FileOutput size={20} strokeWidth={1.5} />
          <span className="text-[9px] font-bold uppercase tracking-wider">Upload</span>
        </button>
      </div>

      {/* MOBILE BOTTOM SHEET */}
      <div className={`md:hidden print:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-500 ${isMobileHistoryOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsMobileHistoryOpen(false)} />
      <div className={`md:hidden print:hidden fixed inset-x-0 bottom-0 z-50 h-[75vh] bg-[#050505] border-t border-white/[0.08] rounded-t-[2.5rem] shadow-[0_-20px_60px_rgba(0,0,0,0.8)] transform transition-transform duration-[600ms] flex flex-col ${isMobileHistoryOpen ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="w-12 h-1.5 bg-zinc-800 rounded-full mx-auto mt-4 mb-2" />
        <div className="px-6 pb-4 pt-2 border-b border-white/[0.05] flex justify-between items-center">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.3em]">Patient Archives</span>
          <button onClick={() => setIsMobileHistoryOpen(false)} className="p-2 bg-white/5 rounded-full text-zinc-400 active:scale-90"><X size={16}/></button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2 custom-scrollbar">
          {history.length === 0 && <p className="text-sm text-zinc-600 px-4 italic font-light">No clinical records.</p>}
          {history.map((item, i) => (
            <button key={i} onClick={() => { setResult(item); setIsMobileHistoryOpen(false); }} className={`w-full text-left px-5 py-4 rounded-2xl transition-all border active:scale-95 ${result?.id === item.id ? 'bg-zinc-900/80 border-white/[0.08] text-white' : 'border-transparent bg-white/[0.02] text-zinc-500'}`}>
              <p className="text-sm font-medium truncate mb-1.5">{item.title}</p>
              <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest">ID:{item.id.slice(-6)}</p>
            </button>
          ))}
        </div>
      </div>

      {/* MAIN VIEWPORT */}
      <section className="flex-1 relative bg-[#000] print:bg-white overflow-hidden print:overflow-visible flex flex-col">
        
        <header className="md:hidden print:hidden absolute top-6 left-1/2 -translate-x-1/2 z-30 bg-[#050505]/90 backdrop-blur-xl border border-white/[0.08] rounded-full px-5 py-2.5 flex items-center gap-3">
           <Hexagon className="text-zinc-300" size={14} strokeWidth={1.5}/>
           <span className="font-bold text-xs text-white tracking-tight">VoxelWeave</span>
        </header>

        <header className="hidden md:flex print:hidden h-24 items-center justify-between px-10 border-b border-white/[0.05] relative z-10 bg-black/40 backdrop-blur-2xl">
           <div className="flex items-center gap-3 px-4 py-2 rounded-full border border-white/[0.05] bg-[#050505] text-[10px] font-bold uppercase tracking-widest text-zinc-400">
             <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]" /> SYSTEM.ONLINE
           </div>
           {result && (
             <button onClick={() => setResult(null)} className="px-8 py-3.5 text-[10px] font-bold text-black uppercase tracking-[0.2em] bg-zinc-100 hover:bg-white rounded-full transition-all duration-500 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] active:scale-95">
               New Diagnostic
             </button>
           )}
        </header>

        <div className="flex-1 overflow-y-auto print:overflow-visible p-4 sm:p-8 lg:p-10 relative z-10 custom-scrollbar scroll-smooth pt-24 md:pt-8 pb-32 md:pb-12 print:p-0 print:m-0">
          <div className="max-w-[1400px] mx-auto min-h-full flex flex-col">
            
            {!result ? (
              <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in slide-in-from-bottom-12 duration-[1200ms] ease-out print:hidden">
                <div className="text-center mb-10 md:mb-14">
                   <h2 className="text-3xl md:text-5xl lg:text-6xl font-medium text-white tracking-tight mb-4">Clinical Data Synthesis</h2>
                   <p className="text-zinc-500 font-light text-sm md:text-lg px-4">Securely transfer medical documentation for neural processing.</p>
                </div>

                <div onClick={() => fileInputRef.current?.click()} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} className={`group relative w-full max-w-2xl h-[300px] md:h-[380px] bg-[#030303] border rounded-[2.5rem] md:rounded-[3rem] cursor-pointer flex flex-col items-center justify-center transition-all duration-[800ms] ease-out shadow-[inset_0_1px_1px_rgba(255,255,255,0.02),0_20px_60px_rgba(0,0,0,0.8)] active:scale-[0.98] overflow-hidden ${isDragging ? 'border-white/40 bg-white/[0.02]' : 'border-white/[0.05] hover:border-white/[0.15]'}`}>
                  <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileSelect} accept="image/*,.pdf,.docx" />
                  {loading ? (
                    <div className="flex flex-col items-center z-10 animate-in fade-in zoom-in duration-700">
                      <div className="relative flex justify-center items-center mb-6 md:mb-8">
                        <div className="absolute w-20 h-20 md:w-24 md:h-24 border border-white/20 rounded-full animate-ping" style={{ animationDuration: '2s'}} />
                        <Activity className="text-white relative z-10" size={28} strokeWidth={1.5} />
                      </div>
                      <p className="text-[9px] md:text-[10px] font-bold text-zinc-400 uppercase tracking-[0.4em] animate-pulse">{loadingStage}</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center z-10 pointer-events-none">
                      <div className="w-20 h-20 md:w-24 md:h-24 rounded-[1.5rem] md:rounded-[2rem] bg-[#080808] border border-white/[0.05] flex items-center justify-center mb-6 md:mb-8 group-hover:scale-105 transition-transform duration-[800ms] ease-out shadow-inner">
                        <FileOutput className={`transition-colors duration-500 ${isDragging ? 'text-white' : 'text-zinc-600 group-hover:text-zinc-300'}`} size={32} strokeWidth={1.5} />
                      </div>
                      <p className="text-xl md:text-2xl font-medium text-zinc-200 mb-2 tracking-tight">Tap or Drop Document</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-6 md:space-y-8 print:space-y-4">
                
                <div className="hidden print:block border-b-2 border-black pb-4 mb-6">
                  <h1 className="text-2xl font-bold uppercase tracking-widest text-black">VoxelWeave Official Clinical Record</h1>
                  <p className="text-sm text-gray-600 font-mono">Generated by Taqy | ID: {result.id}</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-6 justify-between items-start lg:items-end animate-in fade-in slide-in-from-bottom-8 duration-[1000ms] ease-out" style={stagger(0)}>
                  <div>
                    <div className="flex items-center gap-4 mb-4 md:mb-6 print:mb-2">
                      <span className={`px-4 py-1.5 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] rounded-full border bg-[#050505] print:bg-transparent print:border-black print:text-black shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)] print:shadow-none flex items-center gap-2 ${result.riskLevel === 'High' ? 'border-red-500/30 text-red-500' : 'border-emerald-500/30 text-emerald-500'}`}>
                        <AlertCircle size={14} className="print:hidden"/> Risk: {result.riskLevel}
                      </span>
                    </div>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white print:text-black tracking-tighter leading-tight">{result.title}</h1>
                  </div>
                  
                  {/* --- PRINT BUTTON IS NOW VISIBLE ON MOBILE --- */}
                  <div className="flex items-center gap-3 w-full lg:w-auto print:hidden">
                     <button onClick={() => window.print()} className="p-4 md:p-5 bg-[#050505] border border-white/[0.05] rounded-xl md:rounded-[1.5rem] active:scale-95 transition-all duration-300 text-zinc-500 hover:text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)] flex-shrink-0"><Printer size={20}/></button>
                     <div className="flex-1 lg:flex-none bg-[#050505] border border-white/[0.05] px-6 py-4 md:px-8 md:py-5 rounded-xl md:rounded-[1.5rem] flex items-center justify-between lg:justify-start gap-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)]">
                       <div>
                         <p className="text-[8px] md:text-[9px] uppercase font-bold text-zinc-600 tracking-[0.3em] mb-1">Confidence</p>
                         <p className="text-2xl md:text-3xl font-light text-white">{result.confidence}<span className="text-zinc-600 text-lg font-medium ml-1">%</span></p>
                       </div>
                       <Sparkles className="text-zinc-600" size={24} strokeWidth={1} />
                     </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 print:gap-4 print:block">
                  
                  <div className="lg:col-span-8 bg-[#050505] print:bg-white border border-white/[0.04] print:border-gray-300 print:shadow-none rounded-2xl md:rounded-[2.5rem] p-6 md:p-14 shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)] print:mb-4 animate-in fade-in" style={stagger(150)}>
                    <div className="flex items-center gap-2 md:gap-3 text-zinc-500 print:text-black mb-6 md:mb-8">
                      <FileText size={16} strokeWidth={1.5} className="md:w-[18px] md:h-[18px]" />
                      <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em]">Executive Synthesis</h3>
                    </div>
                    <p className="text-xl md:text-3xl lg:text-[clamp(1.5rem,3vw,2.5rem)] text-zinc-100 print:text-black font-light leading-[1.35] tracking-tight">
                      {result.summary}
                    </p>
                  </div>

                  <div className="lg:col-span-4 bg-[#050505] print:bg-white border border-white/[0.04] print:border-gray-300 print:shadow-none rounded-2xl md:rounded-[2.5rem] p-6 md:p-10 flex flex-col h-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)] print:mb-4 animate-in fade-in" style={stagger(300)}>
                    <div className="flex items-center gap-2 md:gap-3 text-zinc-500 print:text-black mb-6 md:mb-10">
                      <Search size={16} strokeWidth={1.5} className="md:w-[18px] md:h-[18px]" />
                      <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em]">Identified Markers</h3>
                    </div>
                    <div className="space-y-4 md:space-y-6 overflow-y-auto print:overflow-visible pr-2 custom-scrollbar">
                      {result.findings?.map((f: any, i: number) => (
                        <div key={i} className="flex gap-3 md:gap-4 border-b border-white/[0.02] print:border-gray-200 pb-4 md:pb-6 last:border-0 last:pb-0">
                          <div className={`mt-1.5 w-1.5 h-1.5 md:w-2 md:h-2 rounded-full shrink-0 print:hidden ${f.status === 'critical' ? 'bg-red-500' : 'bg-zinc-400'}`} />
                          <div className="hidden print:block font-bold text-black mr-2">-</div>
                          <div>
                            <p className="text-xs md:text-sm font-medium text-zinc-200 print:text-black">{f.term}</p>
                            <p className="text-[10px] md:text-xs text-zinc-500 print:text-gray-700 leading-relaxed mt-1 font-light">{f.simple}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-6 bg-[#050505] print:bg-white border border-white/[0.04] print:border-gray-300 print:shadow-none rounded-2xl md:rounded-[2.5rem] p-6 md:p-12 shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)] print:mb-4 animate-in fade-in" style={stagger(600)}>
                     <div className="flex items-center gap-2 md:gap-3 text-zinc-500 print:text-black mb-6 md:mb-10">
                        <CheckCircle2 size={16} strokeWidth={1.5} className="md:w-[18px] md:h-[18px]" />
                        <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em]">Priority Protocol</h3>
                      </div>
                      <ul className="space-y-4 md:space-y-6">
                        {result.immediateActions?.map((a: string, i: number) => (
                          <li key={i} className="flex gap-3 md:gap-4 text-sm md:text-base text-zinc-300 print:text-black font-light"><ChevronRight size={16} className="text-zinc-600 print:hidden shrink-0 mt-0.5 md:w-[20px] md:h-[20px]"/> <span className="leading-relaxed">{a}</span></li>
                        ))}
                      </ul>
                  </div>
                  
                  <div className="lg:col-span-6 bg-[#050505] print:bg-white border border-white/[0.04] print:border-gray-300 print:shadow-none rounded-2xl md:rounded-[2.5rem] p-6 md:p-12 shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)] print:mb-4 animate-in fade-in" style={stagger(750)}>
                     <div className="flex items-center gap-2 md:gap-3 text-zinc-500 print:text-black mb-6 md:mb-10">
                        <Stethoscope size={16} strokeWidth={1.5} className="md:w-[18px] md:h-[18px]" />
                        <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em]">Wellness Strategy</h3>
                      </div>
                      <ul className="space-y-4 md:space-y-6">
                        {result.wellnessStrategy?.map((a: string, i: number) => (
                          <li key={i} className="flex gap-3 md:gap-4 text-sm md:text-base text-zinc-300 print:text-black font-light"><div className="w-1 h-1 md:w-1.5 md:h-1.5 bg-zinc-600 print:bg-black rounded-full mt-2 md:mt-2.5 shrink-0" /> <span className="leading-relaxed">{a}</span></li>
                        ))}
                      </ul>
                  </div>

                  <div className="lg:col-span-12 bg-[#030303] print:bg-white border border-white/[0.04] print:border-gray-300 print:shadow-none rounded-2xl md:rounded-[2.5rem] p-6 md:p-14 shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)] print:mb-4 animate-in fade-in" style={stagger(900)}>
                     <div className="flex items-center gap-2 md:gap-3 text-zinc-600 print:text-black mb-6 md:mb-10">
                        <MessageSquare size={16} strokeWidth={1.5} className="md:w-[18px] md:h-[18px]" />
                        <h3 className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em]">Physician Inquiry</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 print:block print:space-y-4">
                        {result.doctorQuestions?.map((q: string, i: number) => (
                          <div key={i} className="p-6 md:p-8 bg-[#080808] print:bg-transparent border border-white/[0.02] print:border-none rounded-xl md:rounded-[1.5rem] shadow-inner print:shadow-none">
                            <p className="text-xs md:text-sm text-zinc-400 print:text-black leading-relaxed font-light print:font-serif">"{q}"</p>
                          </div>
                        ))}
                      </div>
                  </div>

                </div>

                <footer className="pt-10 md:pt-16 pb-4 w-full text-center opacity-60 animate-in fade-in duration-1000 print:block" style={stagger(1000)}>
                  <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-600 print:text-black">
                    VoxelWeave Matrix System • <span className="text-zinc-500 print:text-gray-800">Made by Taqy</span>
                  </p>
                </footer>

              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}