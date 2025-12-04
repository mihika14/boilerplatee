import React, { useState, useRef, useEffect } from 'react';
import { Mic, Send, StopCircle, Loader, Image as ImageIcon, X } from 'lucide-react';

const Chatbot = () => {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I am your AI assistant. You can type, record audio, or upload images.", sender: 'ai' }
  ]);
  const [input, setInput] = useState('');
  const [selectedImage, setSelectedImage] = useState(null); // State for the image file
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);
  const fileInputRef = useRef(null); // Ref for the hidden file input

  useEffect(() => {
    // --- Web Speech API Initialization (Same as before) ---
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0])
          .map(result => result.transcript)
          .join('');
        setInput(transcript);
      };

      recognitionRef.current.onend = () => setIsRecording(false);
      recognitionRef.current.onerror = (event) => {
        console.error('Speech error', event.error);
        setIsRecording(false);
      };
    }
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const addMessage = (text, image, sender) => {
    setMessages(prev => [...prev, { id: Date.now(), text, image, sender }]);
  };

  // --- Image Handling Logic ---
  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      // Convert image to Base64 string for immediate preview/display
      reader.onloadend = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = () => {
    if (!input.trim() && !selectedImage) return;
    
    // 1. Add User Message (Text + Image)
    addMessage(input, selectedImage, 'user');
    
    // Capture data for "backend" simulation
    const userText = input; 
    const hasImage = !!selectedImage;

    // Reset Input States
    setInput('');
    setSelectedImage(null);
    setIsProcessing(true);

    // 2. Simulate AI Response
    setTimeout(() => {
      let response = "I understood that.";
      
      if (hasImage) response = "I see the image you uploaded! It looks interesting.";
      else if (userText.toLowerCase().includes("hello")) response = "Hi there! How can I help?";
      else if (userText.toLowerCase().includes("time")) response = `The current time is ${new Date().toLocaleTimeString()}`;
      
      addMessage(response, null, 'ai');
      setIsProcessing(false);
    }, 1000);
  };

  const toggleRecord = () => {
    if (!recognitionRef.current) return alert("Browser not supported");
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
      setInput('');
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
            {/* Render Image if it exists */}
            {msg.image && (
              <img 
                src={msg.image} 
                alt="User upload" 
                style={{ 
                  maxWidth: '100%', 
                  maxHeight: '200px', // Limit height
                  borderRadius: '8px', 
                  display: 'block', 
                  marginBottom: msg.text ? '10px' : '0' 
                }} 
              />
            )}
            {/* Render Text if it exists */}
            {msg.text && <div>{msg.text}</div>}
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
      <div className="card" style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        
        {/* Preview Area: Shows ONLY if an image is selected but not sent yet */}
        {selectedImage && (
          <div style={{ position: 'relative', width: 'fit-content', marginLeft: '60px' }}>
            <img 
              src={selectedImage} 
              alt="Preview" 
              style={{ height: '60px', borderRadius: '8px', border: '1px solid var(--border)' }} 
            />
            <button 
              onClick={() => setSelectedImage(null)}
              style={{
                position: 'absolute', top: -5, right: -5,
                background: 'red', color: 'white', border: 'none',
                borderRadius: '50%', width: '20px', height: '20px',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
            >
              <X size={12} />
            </button>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%' }}>
          
          {/* Audio Record Button */}
          <button 
            onClick={toggleRecord} 
            className={`btn ${isRecording ? 'pulse' : ''}`}
            style={{ 
              background: isRecording ? '#ef4444' : 'var(--bg-primary)', 
              color: isRecording ? 'white' : 'var(--text-primary)', 
              borderRadius: '50%', width: '50px', height: '50px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, flexShrink: 0
            }}
          >
            {isRecording ? <StopCircle size={24} /> : <Mic size={24} />}
          </button>

          {/* Hidden File Input */}
          <input 
            type="file" 
            accept="image/*"
            ref={fileInputRef}
            onChange={handleImageSelect}
            style={{ display: 'none' }}
          />

          {/* Image Upload Button */}
          <button 
            onClick={() => fileInputRef.current.click()}
            className="btn"
            style={{ 
              background: 'var(--bg-primary)', color: 'var(--text-primary)',
              borderRadius: '50%', width: '50px', height: '50px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, flexShrink: 0
            }}
          >
            <ImageIcon size={24} />
          </button>

          {/* Text Input */}
          <input 
            className="input-field" 
            style={{ margin: 0, borderRadius: '25px', height: '50px' }}
            placeholder={isRecording ? "Listening..." : "Type a message..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          />

          {/* Send Button */}
          <button 
            onClick={handleSend}
            className="btn btn-primary"
            style={{ 
              borderRadius: '50%', width: '50px', height: '50px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, flexShrink: 0
            }}
          >
            <Send size={22} />
          </button>
        </div>
      </div>
      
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