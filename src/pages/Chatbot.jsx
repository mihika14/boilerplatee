import React, { useState, useRef, useEffect } from 'react';
import { Mic, Send, StopCircle, Loader } from 'lucide-react';

const Chatbot = () => {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I am your AI assistant. You can type or record audio.", sender: 'ai' }
  ]);
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const bottomRef = useRef(null);
  
  // Ref to hold the SpeechRecognition instance
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Initialize Web Speech API
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false; // Stop after one sentence
      recognitionRef.current.interimResults = true; // Show results while talking
      recognitionRef.current.lang = 'en-US';

      // ON RESULT: Update input box with real text
      recognitionRef.current.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0])
          .map(result => result.transcript)
          .join('');
        
        setInput(transcript);
      };

      // ON END: Stop recording UI
      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };

      // ON ERROR
      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsRecording(false);
      };
    } else {
      console.warn("Web Speech API not supported in this browser.");
    }

    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]); // Removed dependencies that cause re-initialization loops

  const addMessage = (text, sender) => {
    setMessages(prev => [...prev, { id: Date.now(), text, sender }]);
  };

  const handleSend = () => {
    if (!input.trim()) return;
    
    // 1. Add User Message
    addMessage(input, 'user');
    const userText = input; // capture text before clearing
    setInput('');
    setIsProcessing(true);

    // 2. Simulate AI Response (Mock Data)
    setTimeout(() => {
      let response = "I understood that.";
      if (userText.toLowerCase().includes("hello")) response = "Hi there! How can I help?";
      else if (userText.toLowerCase().includes("time")) response = `The current time is ${new Date().toLocaleTimeString()}`;
      
      addMessage(response, 'ai');
      setIsProcessing(false);
    }, 1000);
  };

  const toggleRecord = () => {
    if (!recognitionRef.current) {
      alert("Your browser does not support Speech to Text.");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
      setInput(''); // Clear previous input
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '2rem auto', height: '80vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Chat Area */}
      <div className="card" style={{ flex: 1, marginBottom: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {messages.map(msg => (
          <div key={msg.id} style={{ 
            alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '80%',
            padding: '12px 16px',
            borderRadius: '12px',
            background: msg.sender === 'user' ? 'var(--accent)' : 'var(--bg-primary)',
            color: msg.sender === 'user' ? '#fff' : 'var(--text-primary)',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            {msg.text}
          </div>
        ))}
        {isProcessing && (
          <div style={{ alignSelf: 'flex-start', padding: '10px', opacity: 0.6, fontSize: '0.8rem', display: 'flex', gap: '5px', alignItems: 'center' }}>
            <Loader className="spin" size={16} /> AI is thinking...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="card" style={{ padding: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button 
          onClick={toggleRecord} 
          className={`btn ${isRecording ? 'pulse' : ''}`}
          style={{ 
            background: isRecording ? '#ef4444' : 'var(--bg-primary)', 
            color: isRecording ? 'white' : 'var(--text-primary)', 
            borderRadius: '50%', 
            width: '50px',
            height: '50px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
            flexShrink: 0
          }}
        >
          {isRecording ? <StopCircle size={24} /> : <Mic size={24} />}
        </button>

        <input 
          className="input-field" 
          style={{ margin: 0, borderRadius: '25px', height: '50px' }}
          placeholder={isRecording ? "Listening... (Speak now)" : "Type a message..."}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
        />

        <button 
          onClick={handleSend}
          className="btn btn-primary"
          style={{ 
            borderRadius: '50%', 
            width: '50px',
            height: '50px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
            flexShrink: 0
          }}
        >
          <Send size={22} />
        </button>
      </div>
      
      {/* Styles */}
      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .pulse { animation: pulse 1.5s infinite; }
        @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); } 70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); } 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); } }
      `}</style>
    </div>
  );
};

export default Chatbot;