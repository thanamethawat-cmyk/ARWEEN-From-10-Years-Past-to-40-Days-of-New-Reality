
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { Mic, MicOff, Loader2, Volume2, ShieldAlert } from 'lucide-react';
import { translations } from '../translations';

const NeuralAssistant: React.FC<{ lang: 'en' | 'th' }> = ({ lang }) => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sessionRef = useRef<any>(null);

  const t = translations[lang].common;

  // Fixed: Manual decode implementation following Gemini SDK guidelines
  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  // Fixed: Manual encode implementation to prevent stack overflow issues from spread operators
  const encode = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  // Fixed: Manual PCM decoding logic for streaming audio
  const decodeAudioData = async (
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number = 24000,
    numChannels: number = 1
  ): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const startSession = async () => {
    setIsConnecting(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Fixed: Setting input sample rate to 16000 to match the PCM mimeType requirement
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          },
          systemInstruction: `You are ARWEEN, a strategic disaster resilience AI. 
          Respond briefly, professionally, and with authority. 
          Language: ${lang === 'th' ? 'Thai' : 'English'}.`
        },
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            setIsActive(true);
            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const processor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              
              // Fixed: Using robust manual encoding and ensuring session availability
              const base64 = encode(new Uint8Array(int16.buffer));
              sessionPromise.then(s => s.sendRealtimeInput({
                media: { data: base64, mimeType: 'audio/pcm;rate=16000' }
              }));
            };
            
            source.connect(processor);
            processor.connect(audioContextRef.current!.destination);
          },
          onmessage: async (msg) => {
            const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData) {
              setIsSpeaking(true);
              // Fixed: Using standardized decoding parameters
              const buffer = await decodeAudioData(decode(audioData), outCtx, 24000, 1);
              const source = outCtx.createBufferSource();
              source.buffer = buffer;
              source.connect(outCtx.destination);
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              source.onended = () => setIsSpeaking(false);
            }
          },
          onclose: () => setIsActive(false),
          onerror: () => setIsActive(false)
        }
      });
      
      sessionRef.current = await sessionPromise;
    } catch (e) {
      console.error(e);
      setIsConnecting(false);
    }
  };

  const stopSession = () => {
    if (sessionRef.current) sessionRef.current.close();
    setIsActive(false);
  };

  return (
    <div className="fixed bottom-12 right-12 z-[200]">
      <button 
        onClick={isActive ? stopSession : startSession}
        className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl relative ${
          isActive 
          ? 'bg-[#ff0055] shadow-[#ff0055]/40 scale-110' 
          : 'bg-[#00f2ff] shadow-[#00f2ff]/40 hover:scale-105'
        }`}
      >
        {isActive && (
          <div className={`absolute inset-0 rounded-full border-4 border-white/20 animate-ping ${isSpeaking ? 'opacity-100' : 'opacity-0'}`}></div>
        )}
        {isConnecting ? (
          <Loader2 className="animate-spin text-white" size={32} />
        ) : isActive ? (
          <MicOff className="text-white" size={32} />
        ) : (
          <Mic className="text-black" size={32} />
        )}
      </button>
      
      {isActive && (
        <div className="absolute bottom-24 right-0 w-64 hologram-panel p-6 rounded-sm animate-fadeIn">
          <div className="flex items-center space-x-3 mb-2">
            <Volume2 size={16} className={isSpeaking ? 'text-[#00f2ff] animate-pulse' : 'text-white/20'} />
            <span className="text-[10px] font-mono text-white font-black tracking-widest">{t.assistant_status}</span>
          </div>
          <p className="text-[9px] text-white/40 font-mono italic">"{t.assistant_desc}"</p>
        </div>
      )}
    </div>
  );
};

export default NeuralAssistant;
