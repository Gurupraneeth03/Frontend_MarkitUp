
import React, { useState, useRef, useEffect } from 'react';
import { UserProfile } from '../types';
import { generateProductDescription, performPriceAnalysis, enhanceProductImage } from '../services/geminiService';

interface Props {
  user: UserProfile | null;
  language: string;
  onLogout: () => void;
  onOpenSettings: () => void;
}

const Dashboard: React.FC<Props> = ({ user, language, onLogout, onOpenSettings }) => {
  const [images, setImages] = useState<string[]>([]);
  const [speechText, setSpeechText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [enhancingIndex, setEnhancingIndex] = useState<number | null>(null);
  const [result, setResult] = useState<{ desc?: string, price?: { text: string, links: any[] } } | null>(null);
  
  // Use any for speech recognition as types might not be standard in all environments
  const recognitionRef = useRef<any>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    // FIX: Cast to File[] to ensure the compiler knows 'file' is a Blob for reader.readAsDataURL
    const files = Array.from(e.target.files || []) as File[];
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result as string].slice(-5));
      };
      reader.readAsDataURL(file);
    });
  };

  const onMagicEnhance = async (index: number) => {
    setEnhancingIndex(index);
    try {
      const enhanced = await enhanceProductImage(images[index]);
      if (enhanced) {
        const newImages = [...images];
        newImages[index] = enhanced;
        setImages(newImages);
      }
    } catch (e) {
      console.error("Enhancement failed", e);
    } finally {
      setEnhancingIndex(null);
    }
  };

  const startVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = language === 'Hindi' ? 'hi-IN' : 'en-US';

    recognition.onstart = () => setIsRecording(true);
    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setSpeechText(prev => (prev + ' ' + text).trim());
    };
    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);

    recognition.start();
    recognitionRef.current = recognition;
  };

  const onGenerate = async () => {
    if (images.length === 0 && !speechText) {
      alert("Please upload images or describe your product first.");
      return;
    }
    setLoading(true);
    try {
      const desc = await generateProductDescription(speechText, images, language);
      setResult(prev => ({ ...prev, desc }));
    } catch (e) {
      console.error(e);
      alert("Something went wrong generating the description.");
    } finally {
      setLoading(false);
    }
  };

  const onPriceAnalysis = async () => {
    if (!speechText) {
      alert("Please provide a product name in the description box for price analysis.");
      return;
    }
    setLoading(true);
    try {
      const analysis = await performPriceAnalysis(speechText, "Retail");
      setResult(prev => ({ ...prev, price: analysis }));
    } catch (e) {
      console.error(e);
      alert("Price analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  return (
    <div className="glass-card p-6 rounded-3xl w-full max-h-[95vh] overflow-y-auto custom-scrollbar">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span className="text-[#00e5ff]">👋</span> Hello, {user?.name?.split(' ')[0] || 'Seller'}
          </h2>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{user?.shopName}</p>
        </div>
        <button onClick={onOpenSettings} className="p-3 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors border border-white/10">
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        </button>
      </div>

      <div className="space-y-6">
        {/* Upload Section */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-sm font-semibold text-gray-300">Product Images</label>
            <span className="text-[10px] text-gray-500">{images.length}/5 uploaded</span>
          </div>
          <div className="flex flex-wrap gap-2 mb-2">
            {images.map((img, i) => (
              <div key={i} className="group relative w-20 h-20 rounded-xl overflow-hidden border border-white/20 hover:border-[#00e5ff] transition-all">
                <img src={img} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
                  <button 
                    onClick={() => onMagicEnhance(i)}
                    disabled={enhancingIndex === i}
                    className="p-1 bg-[#00e5ff] rounded-md text-[8px] font-bold text-black hover:scale-110 active:scale-95 transition-all"
                  >
                    {enhancingIndex === i ? '...' : '✨ Enhance'}
                  </button>
                  <button 
                    onClick={() => setImages(images.filter((_, idx) => idx !== i))}
                    className="p-1 bg-red-500 rounded-md text-[8px] font-bold text-white hover:scale-110 active:scale-95 transition-all"
                  >
                    Remove
                  </button>
                </div>
                {enhancingIndex === i && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
            ))}
            {images.length < 5 && (
              <label className="w-20 h-20 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#00e5ff] hover:bg-white/5 transition-all">
                <input type="file" hidden multiple onChange={handleImageUpload} accept="image/*" />
                <span className="text-2xl text-gray-400 font-light">+</span>
                <span className="text-[8px] text-gray-500 mt-1 uppercase">Add Photo</span>
              </label>
            )}
          </div>
        </div>

        {/* Voice/Text Section */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-gray-300">Product Concept & Notes</label>
          <div className="relative group">
            <textarea 
              value={speechText}
              onChange={(e) => setSpeechText(e.target.value)}
              placeholder="e.g. Handmade ceramic coffee mug, blue glaze, microwave safe..."
              className="w-full p-4 bg-white/5 rounded-2xl border border-white/10 group-focus-within:border-[#7c4dff] outline-none h-36 text-sm resize-none pr-12 transition-all placeholder:text-gray-600"
            />
            <button 
              onClick={startVoice}
              title="Voice Input"
              className={`absolute bottom-4 right-4 w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-xl ${isRecording ? 'bg-red-500 animate-pulse shadow-red-500/20' : 'bg-[#7c4dff] hover:bg-[#6b3fd9] hover:scale-105 active:scale-95 shadow-[#7c4dff]/20'}`}
            >
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg>
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button 
            disabled={loading}
            onClick={onGenerate}
            className="group flex flex-col items-center justify-center py-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 hover:border-[#00e5ff] transition-all disabled:opacity-50"
          >
            <span className="text-xl mb-1 group-hover:scale-125 transition-transform">✨</span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 group-hover:text-[#00e5ff]">Write Content</span>
          </button>
          <button 
            disabled={loading}
            onClick={onPriceAnalysis}
            className="group flex flex-col items-center justify-center py-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 hover:border-[#7c4dff] transition-all disabled:opacity-50"
          >
            <span className="text-xl mb-1 group-hover:scale-125 transition-transform">📊</span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 group-hover:text-[#7c4dff]">Check Prices</span>
          </button>
        </div>

        {/* Loading Overlay State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-10 bg-white/5 rounded-3xl animate-pulse">
            <div className="w-10 h-10 border-4 border-[#00e5ff] border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-xs font-bold text-[#00e5ff] uppercase tracking-widest">Gemini is Thinking...</p>
          </div>
        )}

        {/* Detailed Results Section */}
        {result && (
          <div className="space-y-6 pt-4 border-t border-white/10">
            {result.desc && (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold text-[#00e5ff] uppercase tracking-[0.2em]">Generated Listing</h3>
                  <button 
                    onClick={() => copyToClipboard(result.desc!)}
                    className="text-[10px] font-bold text-gray-400 hover:text-white px-2 py-1 bg-white/5 rounded-md"
                  >
                    Copy Text
                  </button>
                </div>
                <div className="p-5 bg-white/5 rounded-3xl border border-white/10 shadow-inner">
                  <div className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed prose prose-invert max-w-none">
                    {result.desc}
                  </div>
                </div>
              </div>
            )}
            
            {result.price && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-[#7c4dff] uppercase tracking-[0.2em]">Live Market Stats</h3>
                <div className="p-5 bg-white/5 rounded-3xl border border-white/10">
                  <div className="text-sm text-gray-300 mb-6 whitespace-pre-wrap leading-relaxed">{result.price.text}</div>
                  
                  {result.price.links.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[10px] text-gray-500 font-black uppercase flex items-center gap-2">
                         <span className="w-1 h-1 bg-gray-500 rounded-full"></span> Top Competitors Found
                      </p>
                      <div className="grid gap-2">
                        {result.price.links.map((link, idx) => (
                          <a 
                            key={idx} 
                            href={link.uri} 
                            target="_blank" 
                            className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 hover:border-[#7c4dff] hover:bg-[#7c4dff]/5 transition-all group"
                          >
                            <span className="text-[11px] text-gray-300 font-medium truncate pr-4 group-hover:text-white">{link.title}</span>
                            <span className="text-[#7c4dff] text-xs">↗</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="pt-4">
          <button 
            onClick={() => alert("Product listing ready to sync with your store!")}
            className="w-full py-5 bg-gradient-to-r from-[#7c4dff] to-[#00e5ff] rounded-2xl font-bold text-lg shadow-2xl shadow-[#7c4dff]/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            Finish & Publish
          </button>
          <p className="text-[10px] text-center text-gray-600 mt-4 uppercase font-bold tracking-widest">Powered by AI Vision & Search</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
