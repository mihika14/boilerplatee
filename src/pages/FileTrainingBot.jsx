import React, { useState, useRef, useEffect } from 'react';
import { Send, UploadCloud, FileText, X, Loader, CheckCircle, FileCode } from 'lucide-react';
import { extractTextFromFile } from '../utils/fileParser'; // <--- IMPORT THE HELPER

const FileTrainingBot = () => {
  const [messages, setMessages] = useState([
    { id: 1, text: "Upload a document (PDF or Text). I will read it and prepare it for fine-tuning.", sender: 'ai' }
  ]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const fileInputRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    // 1. Show user that upload started
    setMessages(prev => [...prev, { 
      id: Date.now(), 
      text: `Reading file: ${selectedFile.name}...`, 
      sender: 'user',
      isFile: true 
    }]);

    setIsUploading(true);

    try {
      // 2. REAL EXTRACTION LOGIC
      const extractedText = await extractTextFromFile(selectedFile);
      
      // Calculate fake token count for realism
      const tokenCount = extractedText.split(/\s+/).length;

      // 3. Show Success Message with a Preview of the text
      setMessages(prev => [...prev, { 
        id: Date.now(), 
        text: `Extraction Complete! Found ${tokenCount} words.`, 
        sender: 'ai' 
      }]);

      // 4. Display the extracted text in a code block style so user can verify
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        text: extractedText.substring(0, 500) + (extractedText.length > 500 ? '... [truncated]' : ''), 
        sender: 'system', // Special sender type for data preview
        isData: true 
      }]);

      // Here is where you would normally send `extractedText` to your backend API
      // await sendToLLM(extractedText);

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { 
        id: Date.now(), 
        text: `Error: ${error}`, 
        sender: 'ai',
        isError: true
      }]);
    } finally {
      setIsUploading(false);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '2rem auto', height: '80vh', display: 'flex', flexDirection: 'column' }}>
      
      <div className="card" style={{ padding: '1rem', marginBottom: '1rem', textAlign: 'center', background: 'var(--bg-secondary)' }}>
        <h3 style={{ margin: 0 }}>Knowledge Base Ingestion</h3>
        <p style={{ margin: '5px 0 0', opacity: 0.7, fontSize: '0.9rem' }}>Extracts text client-side from PDF/TXT</p>
      </div>

      {/* Chat Area */}
      <div className="card" style={{ flex: 1, marginBottom: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {messages.map(msg => (
          <div key={msg.id} style={{ 
            alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: msg.isData ? '95%' : '80%', // Allow data preview to be wider
            padding: '12px 16px',
            borderRadius: '12px',
            background: msg.sender === 'user' ? 'var(--accent)' : (msg.isData ? '#1e1e1e' : 'var(--bg-primary)'),
            color: msg.sender === 'user' ? '#fff' : (msg.isData ? '#00ff41' : 'var(--text-primary)'), // Matrix green for data
            fontFamily: msg.isData ? 'monospace' : 'inherit',
            fontSize: msg.isData ? '0.85rem' : 'inherit',
            whiteSpace: msg.isData ? 'pre-wrap' : 'normal',
            borderTopLeftRadius: msg.sender === 'ai' ? '2px' : '12px',
            borderTopRightRadius: msg.sender === 'user' ? '2px' : '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            {msg.isFile && <FileText size={18} />}
            {msg.isError && <X size={18} color="red" />}
            {msg.text}
          </div>
        ))}
        
        {isUploading && (
          <div style={{ alignSelf: 'flex-start', padding: '10px', opacity: 0.7, display: 'flex', gap: '10px', alignItems: 'center' }}>
            <Loader className="spin" size={18} color="var(--accent)" /> 
            <span>Parsing document structure...</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="card" style={{ padding: '15px' }}>
        
        {selectedFile && (
          <div style={{ display: 'flex', justifyContent: 'space-between', background: 'var(--bg-primary)', padding: '8px 12px', borderRadius: '8px', marginBottom: '10px', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
              <FileCode size={16} color="var(--accent)" />
              <span style={{ fontWeight: 500 }}>{selectedFile.name}</span>
            </div>
            <button onClick={() => setSelectedFile(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={16} /></button>
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px' }}>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} accept=".pdf,.txt,.json,.csv,.md" />

          <button className="btn" onClick={() => fileInputRef.current.click()} disabled={isUploading || selectedFile} style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)', display: 'flex', gap: '8px', border: '1px solid var(--border)' }}>
            <UploadCloud size={20} /> Attach
          </button>

          <button className="btn btn-primary" onClick={handleUpload} disabled={!selectedFile || isUploading} style={{ flex: 1, display: 'flex', justifyContent: 'center', gap: '8px' }}>
            {isUploading ? 'Extracting...' : 'Extract Data'} <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FileTrainingBot;