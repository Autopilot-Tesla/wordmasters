import React, { useState, useEffect, useMemo, useRef } from 'https://esm.sh/react@18.2.0';
import ReactDOM from 'https://esm.sh/react-dom@18.2.0/client';
import { 
  ChevronLeft, ChevronRight, Shuffle, RotateCcw, 
  Search, Star, Brain, BookOpen, CheckCircle, XCircle, 
  MessageSquare, Send, Sparkles, X, Settings, Key
} from 'https://esm.sh/lucide-react@0.292.0';
import { GoogleGenAI } from "@google/genai";
import { wordSets } from './data.js';

// --- Gemini AI Component ---
const AIChatBot = ({ currentSet, isOpen, onClose }) => {
  const [messages, setMessages] = useState([
    { role: 'model', text: 'Hi! I can help you study these words. Ask me for a quiz, a story using the words, or similar relationships!' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gemini-3-flash-preview');
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, showSettings]);

  const saveApiKey = () => {
    localStorage.setItem('gemini_api_key', apiKey);
    setShowSettings(false);
    setMessages(prev => [...prev, { role: 'model', text: 'API Key saved! You can now chat with me.' }]);
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    
    if (!apiKey) {
      setShowSettings(true);
      return;
    }

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: apiKey });
      
      const wordContext = currentSet.words.map(w => `${w.word}: ${w.definitions[0]}`).join('\n');
      const systemInstruction = `You are a helpful tutor for the WordMasters Challenge Grade 8. 
      The student is studying the following words:
      ${wordContext}
      
      Rules:
      1. Keep answers concise, encouraging, and easy to read.
      2. If asked to quiz, give one word at a time and wait for the answer.
      3. If asked for a story, use at least 5 words from the list and bold them.
      4. If asked about analogies, explain the relationship clearly (e.g., Worker : Assisted :: Criminal : Abetted).
      `;

      const response = await ai.models.generateContent({
        model: selectedModel,
        contents: [
          ...messages.filter(m => !m.error).map(m => ({ 
            role: m.role === 'user' ? 'user' : 'model', 
            parts: [{ text: m.text }] 
          })),
          { role: 'user', parts: [{ text: userMsg }] }
        ],
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7
        }
      });

      setMessages(prev => [...prev, { role: 'model', text: response.text }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "Connection error. Please check your API Key in settings.", error: true }]);
      setShowSettings(true);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full md:w-96 glass-panel z-50 flex flex-col shadow-2xl transform transition-transform duration-300 ease-in-out border-l border-white/50">
      {/* Header */}
      <div className="p-4 border-b border-white/20 flex justify-between items-center bg-white/20 backdrop-blur-md">
        <div className="flex items-center gap-2 text-blue-900">
          <Sparkles size={20} className="text-blue-500 fill-blue-500" />
          <h2 className="font-bold text-lg tracking-tight">AI Tutor</h2>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowSettings(!showSettings)} className="p-2 hover:bg-white/30 rounded-full transition-colors text-gray-700">
            <Settings size={20} />
          </button>
          <button onClick={onClose} className="p-2 hover:bg-white/30 rounded-full transition-colors text-gray-700">
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="p-6 bg-white/40 border-b border-white/20 backdrop-blur-sm animate-in slide-in-from-top-4">
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <Key size={16} /> API Configuration
          </h3>
          <p className="text-xs text-gray-600 mb-3">
             To use the AI, you need a Google Gemini API key. It is stored locally in your browser.
          </p>
          <input 
            type="password" 
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Paste API Key here..."
            className="w-full p-2 rounded-lg border border-gray-300 bg-white/80 mb-3 focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
          />
          <div className="flex justify-between items-center">
             <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-xs text-blue-600 underline">Get Key</a>
             <button onClick={saveApiKey} className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium shadow-sm hover:bg-blue-700">Save</button>
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-300/30">
             <label className="text-xs font-bold text-gray-700 block mb-2">Model Selection</label>
             <select 
               value={selectedModel} 
               onChange={(e) => setSelectedModel(e.target.value)}
               className="w-full bg-white/80 border border-gray-300 rounded px-2 py-1.5 text-sm outline-none"
             >
               <option value="gemini-3-flash-preview">Gemini Flash (Fast)</option>
               <option value="gemini-3-pro-preview">Gemini Pro (Smart)</option>
             </select>
          </div>
        </div>
      )}

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3.5 text-sm leading-relaxed shadow-sm backdrop-blur-sm ${
              m.role === 'user' 
                ? 'ai-bubble-user' 
                : 'ai-bubble-model ai-content'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/40 border border-white/50 p-3 rounded-2xl rounded-bl-none flex gap-1">
              <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100"></span>
              <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white/30 border-t border-white/20 backdrop-blur-md">
        <div className="flex gap-2 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder={apiKey ? "Ask for a quiz..." : "Set API Key first..."}
            disabled={!apiKey && !showSettings}
            className="w-full bg-white/80 border border-white/60 rounded-full pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-gray-800 placeholder-gray-500 shadow-sm"
          />
          <button 
            onClick={handleSend}
            disabled={(!input.trim() && !showSettings) || isLoading}
            className="absolute right-2 top-1.5 p-1.5 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Flashcard Component ---
const Flashcard = ({ data, isFlipped, onFlip, isBookmarked, onToggleBookmark }) => {
  return (
    <div 
      className="w-full max-w-2xl h-[450px] cursor-pointer perspective-1000 mx-auto group"
      onClick={onFlip}
    >
      <div className={`relative w-full h-full transform-style-3d flip-card-inner ${isFlipped ? 'rotate-y-180' : ''}`}>
        
        {/* Front of Card */}
        <div className="absolute w-full h-full backface-hidden glass-card rounded-3xl flex flex-col items-center justify-center p-8 select-none">
          <div className="absolute top-8 left-8 text-gray-400 text-xs font-bold tracking-[0.2em] uppercase">WordMasters</div>
          
          <button 
            onClick={(e) => { e.stopPropagation(); onToggleBookmark(data.id); }}
            className="absolute top-6 right-6 p-3 rounded-full hover:bg-black/5 transition-all z-20 group-hover:scale-110"
            title={isBookmarked ? "Remove Bookmark" : "Bookmark Word"}
          >
            <Star 
              size={24} 
              className={`transition-all drop-shadow-sm ${isBookmarked ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 hover:text-yellow-400'}`} 
            />
          </button>

          <h2 className="text-6xl font-serif font-bold text-gray-800 text-center tracking-tight leading-tight drop-shadow-sm">
            {data.word}
          </h2>
          
          <div className="absolute bottom-10 px-6 py-2 rounded-full bg-white/50 border border-white/60 text-gray-500 text-sm font-medium backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-2 group-hover:translate-y-0 shadow-sm">
            Tap to reveal
          </div>
        </div>

        {/* Back of Card */}
        <div className="absolute w-full h-full backface-hidden rotate-y-180 rounded-3xl overflow-hidden text-left font-serif text-gray-800 text-lg leading-8 lined-paper border border-white/60 shadow-xl bg-white">
          
          {/* Bookmark on back too */}
          <button 
            onClick={(e) => { e.stopPropagation(); onToggleBookmark(data.id); }}
            className="absolute top-4 right-6 p-2 rounded-full hover:bg-black/5 transition-colors z-20"
          >
             <Star 
              size={20} 
              className={`transition-all ${isBookmarked ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 hover:text-yellow-400'}`} 
            />
          </button>

          <div className="absolute left-8 top-0 bottom-0 border-l-2 border-red-300/50 z-0"></div>

          <div className="relative z-10 p-8 pl-12 h-full overflow-y-auto custom-scrollbar">
            
            <div className="mb-6">
              <span className="font-bold text-blue-900/80 text-sm uppercase tracking-wide">Pronunciation</span> 
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-sans text-xl text-gray-900">{data.pronunciation}</span>
                <span className="text-base text-gray-500 italic font-serif">({data.partOfSpeech})</span>
              </div>
            </div>

            <div className="mb-6">
              <span className="font-bold text-blue-900/80 text-sm uppercase tracking-wide">Definitions</span>
              <ul className="list-none mt-2 space-y-2">
                {data.definitions.map((def, idx) => (
                  <li key={idx} className="text-gray-800 leading-relaxed pl-2 border-l-2 border-blue-100">
                    {def}
                  </li>
                ))}
              </ul>
            </div>

            {data.otherForms && data.otherForms !== "none" && (
              <div className="mb-6">
                <span className="font-bold text-blue-900/80 text-sm uppercase tracking-wide">Other Forms</span>
                <p className="mt-1 text-gray-700 text-base">{data.otherForms}</p>
              </div>
            )}

            <div className="mt-4 p-5 bg-yellow-50/60 rounded-xl border border-yellow-100">
               <span className="font-bold text-yellow-700/80 text-xs uppercase tracking-wider block mb-2">Example Usage</span>
               <p className="italic text-gray-800 leading-relaxed">
                 "{data.exampleSentence}"
               </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

// --- Quiz Component ---
const QuizMode = ({ deck, onExit }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [quizFinished, setQuizFinished] = useState(false);
  
  const currentCard = deck[currentIndex];
  
  const options = useMemo(() => {
    if (!currentCard) return [];
    
    // Flatten all sets to get good distractors
    const allWords = Object.values(wordSets).flatMap(s => s.words);
    
    const distractors = allWords
      .filter(w => w.id !== currentCard.id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    
    const allOptions = [
      { id: currentCard.id, text: currentCard.definitions[0], isCorrect: true },
      ...distractors.map(d => ({ id: d.id, text: d.definitions[0], isCorrect: false }))
    ];
    
    return allOptions.sort(() => 0.5 - Math.random());
  }, [currentCard]);

  const handleOptionClick = (option) => {
    if (selectedOption !== null) return;
    
    setSelectedOption(option);
    const correct = option.isCorrect;
    setIsCorrect(correct);
    
    if (correct) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < deck.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsCorrect(null);
    } else {
      setQuizFinished(true);
    }
  };

  if (deck.length === 0) return null;

  if (quizFinished) {
    return (
      <div className="w-full max-w-2xl glass-panel rounded-3xl p-12 text-center animate-fade-in mx-auto mt-10">
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-600 shadow-inner">
           <Brain size={40} />
        </div>
        <h2 className="text-4xl font-bold text-gray-800 mb-2">Quiz Complete!</h2>
        <p className="text-gray-500 mb-10 font-medium text-lg">You've mastered this set.</p>
        
        <div className="text-8xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500 mb-8 drop-shadow-sm">
          {Math.round((score / deck.length) * 100)}%
        </div>
        <p className="text-lg text-gray-600 mb-10 bg-white/40 inline-block px-8 py-3 rounded-full border border-white/50">
          You got <span className="font-bold text-blue-600">{score}</span> out of <span className="font-bold text-blue-600">{deck.length}</span> correct.
        </p>
        
        <div className="flex justify-center gap-4">
          <button 
            onClick={() => {
              setCurrentIndex(0);
              setScore(0);
              setSelectedOption(null);
              setIsCorrect(null);
              setQuizFinished(false);
            }} 
            className="flex items-center gap-2 px-6 py-3 bg-white/50 text-gray-700 rounded-xl hover:bg-white transition-all shadow-sm border border-white/50 font-medium"
          >
            <RotateCcw size={20} /> Restart
          </button>
          <button 
            onClick={onExit} 
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-500/30 font-medium"
          >
            <BookOpen size={20} /> Return to Study
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto mt-4">
      <div className="flex justify-between items-center mb-6 text-gray-600 font-medium bg-white/30 px-6 py-3 rounded-full backdrop-blur-md border border-white/40 shadow-sm">
        <span>Question {currentIndex + 1} of {deck.length}</span>
        <span className="bg-white/50 text-blue-700 px-3 py-1 rounded-full text-sm font-bold border border-blue-100">Score: {score}</span>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-12 border-b border-white/40 bg-white/10 text-center relative">
          <span className="text-xs text-blue-800 uppercase tracking-[0.2em] font-bold mb-4 block opacity-70">Definition Match</span>
          <h2 className="text-5xl font-serif font-bold text-gray-900 drop-shadow-sm">{currentCard.word}</h2>
        </div>
        
        <div className="p-8 grid gap-4 bg-white/20">
          {options.map((opt, i) => {
            let btnClass = "text-left p-6 rounded-2xl border transition-all duration-300 text-lg shadow-sm group ";
            
            if (selectedOption) {
              if (opt.isCorrect) {
                btnClass += "border-green-400 bg-green-50/90 text-green-900 shadow-md transform scale-[1.01]";
              } else if (selectedOption.id === opt.id) {
                btnClass += "border-red-400 bg-red-50/90 text-red-900";
              } else {
                btnClass += "border-transparent bg-white/20 text-gray-400 opacity-50 blur-[1px]";
              }
            } else {
              btnClass += "border-white/40 bg-white/60 hover:bg-white hover:border-blue-200 text-gray-700 hover:shadow-lg hover:-translate-y-1";
            }

            return (
              <button
                key={i}
                onClick={() => handleOptionClick(opt)}
                disabled={selectedOption !== null}
                className={btnClass}
              >
                <div className="flex items-center gap-5">
                  <span className={`font-mono text-sm w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0 font-bold transition-colors ${selectedOption ? 'bg-transparent' : 'bg-black/5 text-gray-500 group-hover:bg-blue-100 group-hover:text-blue-600'}`}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="leading-snug font-serif">{opt.text}</span>
                  {selectedOption && opt.isCorrect && <CheckCircle className="ml-auto text-green-600 flex-shrink-0" size={24} />}
                  {selectedOption && !opt.isCorrect && selectedOption.id === opt.id && <XCircle className="ml-auto text-red-600 flex-shrink-0" size={24} />}
                </div>
              </button>
            )
          })}
        </div>

        {selectedOption && (
          <div className="p-6 bg-white/60 border-t border-white/40 flex justify-end animate-in fade-in slide-in-from-bottom-2">
            <button 
              onClick={handleNext}
              className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-xl hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-500/30 font-medium transform hover:-translate-y-0.5"
            >
              {currentIndex === deck.length - 1 ? 'Finish Quiz' : 'Next Question'} <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
      
      <div className="mt-8 text-center">
         <button onClick={onExit} className="text-gray-500 hover:text-gray-800 font-medium text-sm transition-colors border-b border-transparent hover:border-gray-400 pb-0.5">Exit Quiz Mode</button>
      </div>
    </div>
  );
};

// --- Main App Component ---
const App = () => {
  const [activeSetKey, setActiveSetKey] = useState('set1');
  const [appMode, setAppMode] = useState('study');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const saved = localStorage.getItem('wm-bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  const currentSetData = wordSets[activeSetKey];
  const words = currentSetData ? currentSetData.words : [];

  useEffect(() => {
    localStorage.setItem('wm-bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Deck Management Logic
  const [displayDeck, setDisplayDeck] = useState(words);
  
  useEffect(() => {
    if (!words) return;
    
    let d = words.filter(item => {
      const matchesSearch = item.word.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBookmark = showBookmarkedOnly ? bookmarks.includes(item.id) : true;
      return matchesSearch && matchesBookmark;
    });

    if (isShuffled) {
      // Fisher-Yates shuffle
      const shuffled = [...d];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      d = shuffled;
    }
    
    setDisplayDeck(d);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [searchTerm, showBookmarkedOnly, isShuffled, bookmarks.length, activeSetKey, words]);

  const toggleBookmark = (id) => {
    setBookmarks(prev => 
      prev.includes(id) 
        ? prev.filter(bId => bId !== id) 
        : [...prev, id]
    );
  };

  const handleNext = () => {
    if (displayDeck.length === 0) return;
    setCurrentIndex(prev => (prev + 1) % displayDeck.length);
    setIsFlipped(false);
  };

  const handlePrev = () => {
    if (displayDeck.length === 0) return;
    setCurrentIndex(prev => (prev - 1 + displayDeck.length) % displayDeck.length);
    setIsFlipped(false);
  };

  if (!currentSetData) return <div className="p-10 text-center">Loading Data...</div>;

  return (
    <div className={`min-h-screen flex transition-all duration-500 ease-in-out ${isChatOpen ? 'pr-0 md:pr-96' : ''}`}>
      <div className="flex-1 flex flex-col items-center p-4 md:p-8 overflow-y-auto">
        
        {/* Top Navigation Bar */}
        <header className="w-full max-w-5xl glass-panel rounded-2xl p-3 mb-8 flex flex-col md:flex-row items-center justify-between gap-4 sticky top-4 z-40 transition-all hover:shadow-lg">
          <div className="flex items-center gap-4 pl-2">
            <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-2.5 rounded-xl text-white shadow-lg shadow-blue-500/30">
              <BookOpen size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">WordMasters</h1>
              <div className="flex items-center gap-2 text-xs text-gray-500 font-medium uppercase tracking-wide">
                <span>Grade 8</span>
                <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                <span>Gold Division</span>
              </div>
            </div>
          </div>

          <div className="flex items-center bg-gray-200/50 rounded-xl p-1 border border-white/40 shadow-inner">
             {Object.keys(wordSets).map(key => (
               <button
                 key={key}
                 onClick={() => setActiveSetKey(key)}
                 className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                   activeSetKey === key 
                     ? 'bg-white text-blue-700 shadow-sm transform scale-105' 
                     : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
                 }`}
               >
                 {wordSets[key].title.split(':')[0]}
               </button>
             ))}
          </div>
          
          <div className="flex gap-2 pr-2">
             <button 
               onClick={() => setAppMode('study')}
               className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all font-medium text-sm ${appMode === 'study' ? 'bg-gray-900 text-white shadow-lg' : 'hover:bg-white/50 text-gray-600'}`}
             >
               Study
             </button>
             <button 
               onClick={() => setAppMode('quiz')}
               className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all font-medium text-sm ${appMode === 'quiz' ? 'bg-gray-900 text-white shadow-lg' : 'hover:bg-white/50 text-gray-600'}`}
             >
               Quiz
             </button>
             <button
               onClick={() => setIsChatOpen(!isChatOpen)}
               className={`p-2.5 rounded-xl transition-all border ${isChatOpen ? 'bg-white border-blue-200 text-blue-600 shadow-sm' : 'border-transparent hover:bg-white/50 text-gray-600'}`}
               title="AI Tutor"
             >
               <MessageSquare size={20} />
             </button>
          </div>
        </header>

        {/* Filters Area */}
        {appMode === 'study' && (
          <div className="w-full max-w-2xl mb-8 flex gap-3 animate-in fade-in slide-in-from-top-2">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Find a word..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all shadow-sm text-gray-800 placeholder-gray-500 focus:bg-white/80"
              />
            </div>
            
            <button 
              onClick={() => setShowBookmarkedOnly(!showBookmarkedOnly)}
              className={`px-4 py-2 rounded-xl border transition-all flex items-center gap-2 ${
                showBookmarkedOnly 
                  ? 'bg-yellow-100/80 border-yellow-300 text-yellow-800 shadow-inner' 
                  : 'bg-white/50 border-white/60 text-gray-600 hover:bg-white/80 shadow-sm'
              }`}
            >
              <Star size={18} className={showBookmarkedOnly ? "fill-yellow-800" : ""} />
            </button>
            
            <button 
              onClick={() => setIsShuffled(!isShuffled)}
              className={`px-4 py-2 rounded-xl border transition-all flex items-center gap-2 ${
                isShuffled
                  ? 'bg-blue-100/80 border-blue-300 text-blue-800 shadow-inner' 
                  : 'bg-white/50 border-white/60 text-gray-600 hover:bg-white/80 shadow-sm'
              }`}
            >
              <Shuffle size={18} />
            </button>
          </div>
        )}

        {/* Main View */}
        <div className="w-full max-w-5xl flex-1 flex flex-col justify-center mb-8">
          {appMode === 'study' ? (
            <>
              {displayDeck.length > 0 ? (
                <>
                  <Flashcard 
                    data={displayDeck[currentIndex]} 
                    isFlipped={isFlipped} 
                    onFlip={() => setIsFlipped(!isFlipped)} 
                    isBookmarked={bookmarks.includes(displayDeck[currentIndex].id)}
                    onToggleBookmark={toggleBookmark}
                  />

                  {/* Navigation Controls */}
                  <div className="flex items-center justify-center gap-6 mt-12">
                    <button 
                      onClick={handlePrev}
                      className="p-5 rounded-full glass-panel bg-white/40 hover:bg-white text-gray-600 hover:text-blue-600 transition-all hover:scale-110 active:scale-95 shadow-lg group border border-white/60"
                    >
                      <ChevronLeft size={32} className="group-hover:-translate-x-1 transition-transform" />
                    </button>

                    <div className="flex flex-col items-center glass-panel px-8 py-3 rounded-2xl bg-white/40 border border-white/60 shadow-lg min-w-[160px]">
                      <span className="font-sans text-3xl font-bold text-gray-800 tracking-tight">
                        {currentIndex + 1}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-gray-500 font-bold mt-1">
                        of {displayDeck.length}
                      </span>
                    </div>

                    <button 
                      onClick={handleNext}
                      className="p-5 rounded-full glass-panel bg-white/40 hover:bg-white text-gray-600 hover:text-blue-600 transition-all hover:scale-110 active:scale-95 shadow-lg group border border-white/60"
                    >
                      <ChevronRight size={32} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="glass-panel p-16 rounded-3xl text-center text-gray-500 mx-auto max-w-md animate-fade-in">
                  <Search size={64} className="mx-auto mb-6 opacity-30 text-blue-900" />
                  <p className="text-2xl font-bold text-gray-700 mb-2">No words found</p>
                  <p className="text-base opacity-70 mb-8">Adjust your filters to see more cards</p>
                  <button 
                    className="px-6 py-2 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition-colors shadow-lg"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </>
          ) : (
            <QuizMode deck={displayDeck} onExit={() => setAppMode('study')} />
          )}
        </div>
      </div>

      {/* AI Chatbot Sidebar */}
      <AIChatBot 
        currentSet={currentSetData} 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
      />
    </div>
  );
};

// --- Mount App ---
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
