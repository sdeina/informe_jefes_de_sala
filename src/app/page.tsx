"use client";

import { useState, useEffect } from "react";
import { 
  Building2, 
  Send, 
  Loader2, 
  ArrowLeft,
  User,
  Calendar,
  MessageSquare,
  Lightbulb,
  Search,
  SmilePlus,
  Check,
  Circle
} from "lucide-react";
import SalaSelector from "@/components/SalaSelector";
import Modal from "@/components/Modal";

// Opciones fijas para las preguntas
const NIVEL_VISITAS_OPTIONS = ["Muy bajo", "Bajo", "Normal", "Bueno", "Muy bueno"];
const PERFIL_OPTIONS = ["Habitual", "Ocasional", "VIP", "Nuevos jugadores", "Adultos mayores", "Público joven"];
const RAZONES_OPTIONS = ["Falta de promociones", "Poco atractivo del salón", "Competencia"];

export default function JefesPage() {
  const [sala, setSala] = useState<"PASTEKO" | "STEPAKO" | null>(null);
  const [jefe, setJefe] = useState("");
  const [fecha, setFecha] = useState("");
  
  // State for Section 1 (Structured)
  const [nivelVisitas, setNivelVisitas] = useState("");
  const [horariosBajos, setHorariosBajos] = useState("");
  const [perfiles, setPerfiles] = useState<string[]>([]);
  const [perfilOtro, setPerfilOtro] = useState("");
  const [perfilesPerdidos, setPerfilesPerdidos] = useState("");
  const [razonesBajas, setRazonesBajas] = useState<string[]>([]);

  // State for Sections 2, 3, 4 (Textareas)
  const [analisis, setAnalisis] = useState("");
  const [promos, setPromos] = useState({ promo1: "", promo2: "", promo3: "" });
  const [experiencia, setExperiencia] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [showExitModal, setShowExitModal] = useState(false);

  useEffect(() => {
    setFecha(new Date().toISOString().split("T")[0]);
  }, []);

  const toggleSelection = (list: string[], setList: (val: string[]) => void, item: string) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const isSection1Complete = () => {
    return nivelVisitas && horariosBajos && (perfiles.length > 0 || perfilOtro) && perfilesPerdidos && razonesBajas.length > 0;
  };

  const isComplete = () => {
    return (
      jefe.trim() !== "" &&
      isSection1Complete() &&
      analisis.trim() !== "" &&
      promos.promo1.trim() !== "" &&
      promos.promo2.trim() !== "" &&
      promos.promo3.trim() !== "" &&
      experiencia.trim() !== ""
    );
  };

  const handleBack = () => {
    const hasData = jefe || nivelVisitas || horariosBajos || analisis || experiencia; // Corrected variable name
    if (hasData) {
      setShowExitModal(true);
    } else {
      setSala(null);
    }
  };

  const confirmExit = () => {
    setSala(null);
    setJefe("");
    setNivelVisitas("");
    setHorariosBajos("");
    setPerfiles([]);
    setPerfilOtro("");
    setPerfilesPerdidos("");
    setRazonesBajas([]);
    setAnalisis("");
    setPromos({ promo1: "", promo2: "", promo3: "" });
    setExperiencia("");
    setShowExitModal(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isComplete()) return;

    setSubmitting(true);
    setStatus(null);

    const payload = {
      type: "jefe_sala",
      sala,
      jefe,
      fecha,
      nivelVisitas,
      horariosBajos,
      perfiles: [...perfiles, ...(perfilOtro ? [`Otro: ${perfilOtro}`] : [])].join(", "),
      perfilesPerdidos,
      razonesBajas: razonesBajas.join(", "),
      analisis,
      promo1: promos.promo1,
      promo2: promos.promo2,
      promo3: promos.promo3,
      experiencia
    };

    try {
      const response = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      if (result.ok) {
        setStatus({ type: "success", message: "¡Cuestionario enviado con éxito!" });
        setTimeout(() => confirmExit(), 2000);
      } else {
        throw new Error(result.error || "Error al enviar");
      }
    } catch (error: any) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  if (!sala) {
    return (
      <SalaSelector 
        onSelect={setSala} 
        title="CUESTIONARIO JEFES" 
        subtitle="Seleccioná la sala para comenzar el reporte"
      />
    );
  }

  return (
    <div className="min-h-screen pb-24 bg-[#f8f9fa]">
      <Modal 
        isOpen={showExitModal}
        onClose={() => setShowExitModal(false)}
        onConfirm={confirmExit}
        title="¿Salir ahora?"
        message="Se perderán las respuestas que no hayas enviado."
      />

      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white border-b-[3px] border-black">
        <div className="flex justify-between items-center px-4 py-3">
          <button type="button" onClick={handleBack} className="flex items-center gap-1 text-xs font-black uppercase">
            <ArrowLeft size={14} strokeWidth={3} />
            <span>Volver</span>
          </button>
          <span className="pill text-[10px] py-1 px-3 shadow-none border-2">{sala}</span>
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 pt-20">
        <header className="mb-10 text-center">
          <div className="inline-block p-4 neo-card bg-[#ffb703] mb-6">
            <img src="/logo.png" alt="Logo" className="w-12 h-12 object-contain" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter mb-2 uppercase">CUESTIONARIO JEFES</h1>
          <p className="text-gray-500 font-bold uppercase text-xs tracking-[0.2em]">Análisis y Propuestas Semanales</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Datos Generales */}
          <div className="neo-card p-6 bg-white space-y-6">
            <h2 className="text-xl font-black uppercase flex items-center gap-3">
              <User size={20} /> Datos Generales
            </h2>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-gray-400">Jefe de Sala</label>
                <input type="text" value={jefe} onChange={e => setJefe(e.target.value)} className="neo-input w-full" placeholder="Tu nombre" required />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-gray-400">Fecha</label>
                <input type="date" value={fecha} onChange={e => setFecha(e.target.value)} className="neo-input w-full" required />
              </div>
            </div>
          </div>

          {/* Sección 1: Situación Actual */}
          <div className="neo-card overflow-hidden">
            <div className="bg-black text-white p-4">
              <h2 className="text-lg font-black uppercase">1. SITUACIÓN ACTUAL DE LA SALA</h2>
            </div>
            <div className="p-6 bg-white space-y-8">
              
              {/* Q1: Radio buttons */}
              <div className="space-y-4">
                <p className="font-bold text-sm">1. ¿Cómo describiría hoy el nivel de visitas de jugadores en su sala?</p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {NIVEL_VISITAS_OPTIONS.map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setNivelVisitas(opt)}
                      className={`p-2 text-[10px] font-black uppercase border-2 border-black transition-all ${
                        nivelVisitas === opt ? "bg-[#0047b3] text-white shadow-none translate-x-1 translate-y-1" : "bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Q2: Text */}
              <div className="space-y-3">
                <p className="font-bold text-sm">2. ¿En qué días y horarios observa menor concurrencia?</p>
                <input 
                  type="text" 
                  value={horariosBajos} 
                  onChange={e => setHorariosBajos(e.target.value)} 
                  placeholder="Ej: Lunes y Martes de 10 a 14hs" 
                  className="neo-input w-full"
                />
              </div>

              {/* Q3: Checkboxes */}
              <div className="space-y-4">
                <p className="font-bold text-sm">3. ¿Qué perfil de cliente visita más la sala hoy?</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PERFIL_OPTIONS.map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleSelection(perfiles, setPerfiles, opt)}
                      className={`flex items-center gap-3 p-3 text-xs font-bold border-2 border-black transition-all ${
                        perfiles.includes(opt) ? "bg-gray-100" : "bg-white"
                      }`}
                    >
                      <div className={`w-5 h-5 border-2 border-black flex items-center justify-center ${perfiles.includes(opt) ? "bg-black" : ""}`}>
                        {perfiles.includes(opt) && <Check size={12} color="white" strokeWidth={4} />}
                      </div>
                      {opt}
                    </button>
                  ))}
                  <div className="flex items-center gap-3 p-3 border-2 border-dashed border-gray-300">
                    <span className="text-xs font-bold text-gray-400">Otro:</span>
                    <input 
                      type="text" 
                      value={perfilOtro} 
                      onChange={e => setPerfilOtro(e.target.value)} 
                      className="border-b-2 border-black bg-transparent outline-none flex-1 text-xs px-1"
                    />
                  </div>
                </div>
              </div>

              {/* Q4: Textarea */}
              <div className="space-y-3">
                <p className="font-bold text-sm">4. ¿Qué perfil de cliente cree que estamos perdiendo o no logrando captar?</p>
                <textarea 
                  value={perfilesPerdidos} 
                  onChange={e => setPerfilesPerdidos(e.target.value)} 
                  className="neo-input w-full min-h-[100px] resize-none" 
                  placeholder="Describí los perfiles que faltan..."
                />
              </div>

              {/* Q5: Multi-select */}
              <div className="space-y-4">
                <p className="font-bold text-sm">5. ¿Cuáles cree que son las principales razones por las que bajan o no crecen las visitas?</p>
                <div className="space-y-3">
                  {RAZONES_OPTIONS.map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleSelection(razonesBajas, setRazonesBajas, opt)}
                      className={`flex items-center gap-3 p-3 w-full text-xs font-bold border-2 border-black transition-all ${
                        razonesBajas.includes(opt) ? "bg-gray-100" : "bg-white"
                      }`}
                    >
                      <div className={`w-5 h-5 border-2 border-black flex items-center justify-center ${razonesBajas.includes(opt) ? "bg-black" : ""}`}>
                        {razonesBajas.includes(opt) && <Check size={12} color="white" strokeWidth={4} />}
                      </div>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Secciones 2, 3, 4: Mantener como texto libre por ahora */}
          <div className="space-y-8">
            <div className="neo-card overflow-hidden">
               <div className="p-4 border-b-[3px] border-black bg-white flex items-center gap-3">
                 <MessageSquare size={20} />
                 <h2 className="text-lg font-black uppercase">2. ANÁLISIS DEL CLIENTE</h2>
               </div>
               <div className="p-6 bg-white">
                 <textarea value={analisis} onChange={e => setAnalisis(e.target.value)} className="neo-input w-full min-h-[150px] resize-none" placeholder="Observaciones sobre comportamiento..." />
               </div>
            </div>

            <div className="neo-card overflow-hidden">
               <div className="p-4 border-b-[3px] border-black bg-white flex items-center gap-3">
                 <Lightbulb size={20} />
                 <h2 className="text-lg font-black uppercase">3. PROPUESTAS COMERCIALES</h2>
               </div>
               <div className="p-6 bg-white space-y-4">
                 {["promo1", "promo2", "promo3"].map((p, idx) => (
                   <div key={p}>
                     <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">Propuesta {idx + 1}</label>
                     <textarea value={(promos as any)[p]} onChange={e => setPromos({ ...promos, [p]: e.target.value })} className="neo-input w-full min-h-[80px] resize-none text-sm" placeholder="Detalle de la promoción..." />
                   </div>
                 ))}
               </div>
            </div>

            <div className="neo-card overflow-hidden">
               <div className="p-4 border-b-[3px] border-black bg-white flex items-center gap-3">
                 <SmilePlus size={20} />
                 <h2 className="text-lg font-black uppercase">4. EXPERIENCIA EN SALA</h2>
               </div>
               <div className="p-6 bg-white">
                 <textarea value={experiencia} onChange={e => setExperiencia(e.target.value)} className="neo-input w-full min-h-[150px] resize-none" placeholder="Mejoras inmediatas..." />
               </div>
            </div>
          </div>

          {/* Submit */}
          <div className="sticky bottom-6 left-0 right-0 z-40">
            {status && (
              <div className={`neo-card p-4 mb-4 bg-white flex items-center gap-3`}>
                <div className="w-8 h-8 shrink-0">
                  <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
                </div>
                <p className={`font-black uppercase text-[10px] ${status.type === "success" ? "text-green-700" : "text-red-700"}`}>
                  {status.message}
                </p>
              </div>
            )}

            {isComplete() ? (
              <button type="submit" disabled={submitting} className="neo-btn w-full py-5 text-xl bg-[#0047b3] text-white">
                {submitting ? <Loader2 className="animate-spin" /> : <span>ENVIAR REPORTE</span>}
              </button>
            ) : (
              <div className="neo-card bg-gray-100 p-4 text-center border-dashed border-gray-300">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Completa todos los campos para habilitar envío</p>
              </div>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}
