import React, { useState, useEffect, useMemo, useRef } from 'https://esm.sh/react@18.2.0';
import ReactDOM from 'https://esm.sh/react-dom@18.2.0/client';
import { 
  ChevronLeft, ChevronRight, Shuffle, RotateCcw, 
  Search, Star, Brain, BookOpen, CheckCircle, XCircle, Filter,
  MessageSquare, Send, Sparkles, X, Settings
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
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      // NOTE: For this to work in a browser without a build step, 
      // you must manually set process.env.API_KEY or use a proxy.
      // The code follows standard structure.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const wordContext = currentSet.words.map(w => `${w.word}: ${w.definitions[0]}`).join('\n');
      const systemInstruction = `You are a helpful tutor for the WordMasters Challenge Grade 8. 
      The student is studying the following words:
      ${wordContext}
      
      Rules:
      1. Keep answers concise and encouraging.
      2. If asked to quiz, give one word at a time and wait for the answer.
      3. If asked for a story, use at least 5 words from the list and bold them.
      4. If asked about analogies, explain the relationship clearly (e.g., Worker : Assisted :: Criminal : Abetted).
      `;

      const response = await ai.models.generateContent({
        model: selectedModel,
        contents: [
          ...messages.map(m => ({ 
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
      setMessages(prev => [...prev, { role: 'model', text: "I'm having trouble connecting to the brain right now. Please check your API key configuration." }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full md:w-96 glass-panel z-50 flex flex-col shadow-2xl transform transition-transform duration-300 ease-in-out border-l border-white/30">
      {/* Header */}
      <div className="p-4 border-b border-white/20 flex justify-between items-center bg-white/10 backdrop-blur-md">
        <div className="flex items-center gap-2 text-blue-900">
          <Sparkles size={20} className="text-yellow-500 fill-yellow-500" />
          <h2 className="font-bold text-lg">AI Tutor</h2>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors text-gray-700">
          <X size={20} />
        </button>
      </div>

      {/* Model Selector */}
      <div className="px-4 py-2 bg-white/5 border-b border-white/10 text-xs flex items-center justify-between text-gray-700">
        <span>Model:</span>
        <select 
          value={selectedModel} 
          onChange={(e) => setSelectedModel(e.target.value)}
          className="bg-white/40 border border-white/30 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="gemini-3-flash-preview">Gemini Flash (Fast)</option>
          <option value="gemini-3-pro-preview">Gemini Pro (Smart)</option>
        </select>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
              m.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-white/80 text-gray-800 rounded-bl-none ai-content border border-white/50'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/50 p-3 rounded-2xl rounded-bl-none flex gap-1">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></span>
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white/20 border-t border-white/20">
        <div className="flex gap-2 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask for a quiz..."
            className="w-full bg-white/70 border border-white/40 rounded-full pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-gray-800 placeholder-gray-500 shadow-inner"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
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
        <div className="absolute w-full h-full backface-hidden glass-card rounded-2xl shadow-xl flex flex-col items-center justify-center p-8 select-none border border-white/60">
          <div className="absolute top-6 left-6 text-gray-500 text-xs font-bold tracking-widest uppercase opacity-70">WordMasters</div>
          
          <button 
            onClick={(e) => { e.stopPropagation(); onToggleBookmark(data.id); }}
            className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/50 transition-colors z-20"
            title={isBookmarked ? "Remove Bookmark" : "Bookmark Word"}
          >
            <Star 
              size={24} 
              className={`transition-all drop-shadow-sm ${isBookmarked ? 'fill-yellow-400 text-yellow-400 scale-110' : 'text-gray-400 hover:text-yellow-400'}`} 
            />
          </button>

          <h2 className="text-6xl font-serif font-bold text-gray-800 text-center tracking-wide drop-shadow-sm">
            {data.word}
          </h2>
          <div className="mt-8 px-4 py-1 rounded-full bg-black/5 text-gray-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-2 group-hover:translate-y-0">
            Tap to reveal
          </div>
        </div>

        {/* Back of Card */}
        <div className="absolute w-full h-full backface-hidden rotate-y-180 rounded-2xl shadow-xl overflow-hidden text-left font-serif text-gray-800 text-lg leading-8 lined-paper border border-white/60">
          
          {/* Bookmark on back too */}
          <button 
            onClick={(e) => { e.stopPropagation(); onToggleBookmark(data.id); }}
            className="absolute top-4 right-6 p-2 rounded-full hover:bg-white/50 transition-colors z-20"
          >
             <Star 
              size={20} 
              className={`transition-all ${isBookmarked ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400 hover:text-yellow-400'}`} 
            />
          </button>

          <div className="lined-paper-red-line opacity-50 z-0"></div>

          <div className="relative z-10 p-8 pl-12 h-full overflow-y-auto custom-scrollbar">
            
            <div className="mb-4">
              <span className="font-bold text-blue-900">Pronunciation:</span> 
              <span className="ml-2 font-sans text-gray-700 bg-blue-50 px-2 py-0.5 rounded text-base">{data.pronunciation} <span className="italic opacity-75">({data.partOfSpeech})</span></span>
            </div>

            <div className="mb-4">
              <span className="font-bold text-blue-900">Definitions:</span>
              <ul className="list-none ml-1 mt-1 space-y-1">
                {data.definitions.map((def, idx) => (
                  <li key={idx} className="text-gray-800 leading-snug">
                    {def}
                  </li>
                ))}
              </ul>
            </div>

            {data.otherForms && data.otherForms !== "none" && (
              <div className="mb-4">
                <span className="font-bold text-blue-900">Other forms:</span>
                <span className="ml-2 text-gray-700">{data.otherForms}</span>
              </div>
            )}

            <div className="mt-6 p-4 bg-yellow-50/50 rounded-lg border-l-4 border-yellow-400">
               <span className="font-bold text-yellow-800 text-sm uppercase tracking-wide block mb-1">Example:</span>
               <span className="italic text-gray-800">
                 "{data.exampleSentence}"
               </span>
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
      <div className="w-full max-w-2xl glass-panel rounded-2xl p-12 text-center animate-fade-in mx-auto">
        <Brain size={64} className="mx-auto text-blue-600 mb-6 drop-shadow-md" />
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Quiz Complete!</h2>
        <p className="text-gray-600 mb-8 font-medium">Session Summary</p>
        
        <div className="text-7xl font-bold text-blue-900 mb-8 drop-shadow-sm">
          {Math.round((score / deck.length) * 100)}%
        </div>
        <p className="text-lg text-gray-700 mb-8 bg-white/50 inline-block px-6 py-2 rounded-full">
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
            className="flex items-center gap-2 px-6 py-3 bg-white/60 text-gray-700 rounded-xl hover:bg-white transition-all shadow-sm border border-white/50"
          >
            <RotateCcw size={20} /> Restart
          </button>
          <button 
            onClick={onExit} 
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-500/30"
          >
            <BookOpen size={20} /> Return to Study
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6 text-gray-700 font-medium bg-white/40 px-4 py-2 rounded-full backdrop-blur-sm">
        <span>Question {currentIndex + 1} of {deck.length}</span>
        <span className="bg-blue-100/80 text-blue-800 px-3 py-1 rounded-full text-sm font-bold">Score: {score}</span>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="p-10 border-b border-white/30 bg-white/20 text-center relative">
          <span className="text-xs text-blue-900 uppercase tracking-widest font-bold mb-3 block opacity-60">Define</span>
          <h2 className="text-5xl font-serif font-bold text-gray-900 drop-shadow-sm">{currentCard.word}</h2>
        </div>
        
        <div className="p-6 grid gap-3 bg-white/40">
          {options.map((opt, i) => {
            let btnClass = "text-left p-5 rounded-xl border transition-all duration-200 text-lg shadow-sm ";
            
            if (selectedOption) {
              if (opt.isCorrect) {
                btnClass += "border-green-500 bg-green-100/80 text-green-900";
              } else if (selectedOption.id === opt.id) {
                btnClass += "border-red-500 bg-red-100/80 text-red-900";
              } else {
                btnClass += "border-white/20 bg-white/30 text-gray-400 opacity-50";
              }
            } else {
              btnClass += "border-white/40 bg-white/60 hover:bg-white hover:scale-[1.01] text-gray-800 hover:shadow-md";
            }

            return (
              <button
                key={i}
                onClick={() => handleOptionClick(opt)}
                disabled={selectedOption !== null}
                className={btnClass}
              >
                <div className="flex items-center gap-4">
                  <span className="font-mono text-sm bg-black/5 w-8 h-8 flex items-center justify-center rounded-lg text-gray-600 flex-shrink-0 font-bold">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="leading-snug">{opt.text}</span>
                  {selectedOption && opt.isCorrect && <CheckCircle className="ml-auto text-green-600 flex-shrink-0" size={24} />}
                  {selectedOption && !opt.isCorrect && selectedOption.id === opt.id && <XCircle className="ml-auto text-red-600 flex-shrink-0" size={24} />}
                </div>
              </button>
            )
          })}
        </div>

        {selectedOption && (
          <div className="p-4 bg-white/60 border-t border-white/30 flex justify-end animate-in fade-in slide-in-from-bottom-2">
            <button 
              onClick={handleNext}
              className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-xl hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-500/30 font-medium transform hover:-translate-y-0.5"
            >
              {currentIndex === deck.length - 1 ? 'Finish Quiz' : 'Next'} <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
      
      <div className="mt-6 text-center">
         <button onClick={onExit} className="text-gray-500 hover:text-gray-800 font-medium text-sm transition-colors">Exit Quiz</button>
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
    const saved = localStorage.getItem('wm-bookmarks');
    return saved ? JSON.parse(saved) : [];
  });
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  const currentSetData = wordSets[activeSetKey];
  const words = currentSetData.words;

  useEffect(() => {
    localStorage.setItem('wm-bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Deck Management Logic
  const [displayDeck, setDisplayDeck] = useState(words);
  
  useEffect(() => {
    let d = words.filter(item => {
      const matchesSearch = item.word.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBookmark = showBookmarkedOnly ? bookmarks.includes(item.id) : true;
      return matchesSearch && matchesBookmark;
    });

    if (isShuffled) {
      for (let i = d.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [d[i], d[j]] = [d[j], d[i]];
      }
    }
    
    setDisplayDeck(d);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [searchTerm, showBookmarkedOnly, isShuffled, bookmarks.length, activeSetKey]);

  const toggleBookmark = (id) => {
    setBookmarks(prev => 
      prev.includes(id) 
        ? prev.filter(bId => bId !== id) 
        : [...prev, id]
    );
  };

  const handleNext = () => {
    setCurrentIndex(prev => (prev + 1) % displayDeck.length);
    setIsFlipped(false);
  };

  const handlePrev = () => {
    setCurrentIndex(prev => (prev - 1 + displayDeck.length) % displayDeck.length);
    setIsFlipped(false);
  };

  return (
    <div className={`min-h-screen flex transition-all duration-300 ${isChatOpen ? 'pr-0 md:pr-96' : ''}`}>
      <div className="flex-1 flex flex-col items-center p-4 md:p-8">
        
        {/* Top Navigation Bar */}
        <header className="w-full max-w-5xl glass-panel rounded-2xl p-4 mb-8 flex flex-col md:flex-row items-center justify-between gap-4 sticky top-4 z-40">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 p-2 rounded-lg text-white shadow-lg shadow-blue-500/30">
              <BookOpen size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">WordMasters</h1>
              <div className="flex items-center gap-2 text-xs text-gray-600 font-medium">
                <span>Grade 8</span>
                <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                <span>Gold Division</span>
              </div>
            </div>
          </div>

          <div className="flex items-center bg-gray-100/50 rounded-lg p-1 border border-white/40">
             {Object.keys(wordSets).map(key => (
               <button
                 key={key}
                 onClick={() => setActiveSetKey(key)}
                 className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                   activeSetKey === key 
                     ? 'bg-white text-blue-700 shadow-sm' 
                     : 'text-gray-500 hover:text-gray-700'
                 }`}
               >
                 {wordSets[key].title}
               </button>
             ))}
          </div>
          
          <div className="flex gap-2">
             <button 
               onClick={() => setAppMode('study')}
               className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all font-medium ${appMode === 'study' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'hover:bg-white/50 text-gray-600'}`}
             >
               Study
             </button>
             <button 
               onClick={() => setAppMode('quiz')}
               className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all font-medium ${appMode === 'quiz' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'hover:bg-white/50 text-gray-600'}`}
             >
               Quiz
             </button>
             <button
               onClick={() => setIsChatOpen(!isChatOpen)}
               className={`p-2 rounded-xl transition-all border ${isChatOpen ? 'bg-white border-blue-200 text-blue-600' : 'border-transparent hover:bg-white/50 text-gray-600'}`}
               title="AI Tutor"
             >
               <MessageSquare size={20} />
             </button>
          </div>
        </header>

        {/* Filters Area */}
        {appMode === 'study' && (
          <div className="w-full max-w-2xl mb-6 flex gap-3 animate-in fade-in slide-in-from-top-2">
            <div className="relative flex-1 group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Find a word..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white/60 backdrop-blur-sm border border-white/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all shadow-sm text-gray-800 placeholder-gray-500"
              />
            </div>
            
            <button 
              onClick={() => setShowBookmarkedOnly(!showBookmarkedOnly)}
              className={`px-4 py-2 rounded-xl border transition-all flex items-center gap-2 ${
                showBookmarkedOnly 
                  ? 'bg-yellow-100/80 border-yellow-300 text-yellow-800 shadow-inner' 
                  : 'bg-white/60 border-white/40 text-gray-600 hover:bg-white/80 shadow-sm'
              }`}
            >
              <Star size={18} className={showBookmarkedOnly ? "fill-yellow-800" : ""} />
            </button>
            
            <button 
              onClick={() => setIsShuffled(!isShuffled)}
              className={`px-4 py-2 rounded-xl border transition-all flex items-center gap-2 ${
                isShuffled
                  ? 'bg-blue-100/80 border-blue-300 text-blue-800 shadow-inner' 
                  : 'bg-white/60 border-white/40 text-gray-600 hover:bg-white/80 shadow-sm'
              }`}
            >
              <Shuffle size={18} />
            </button>
          </div>
        )}

        {/* Main View */}
        <div className="w-full max-w-5xl flex-1 flex flex-col justify-center">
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
                  <div className="flex items-center justify-center gap-8 mt-10">
                    <button 
                      onClick={handlePrev}
                      className="p-4 rounded-full glass-panel hover:bg-white text-gray-600 hover:text-blue-600 transition-all hover:scale-110 active:scale-95 shadow-lg group"
                    >
                      <ChevronLeft size={32} className="group-hover:-translate-x-1 transition-transform" />
                    </button>

                    <div className="flex flex-col items-center glass-panel px-6 py-2 rounded-2xl">
                      <span className="font-mono text-2xl font-bold text-blue-900">
                        {currentIndex + 1}
                      </span>
                      <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">
                        of {displayDeck.length}
                      </span>
                    </div>

                    <button 
                      onClick={handleNext}
                      className="p-4 rounded-full glass-panel hover:bg-white text-gray-600 hover:text-blue-600 transition-all hover:scale-110 active:scale-95 shadow-lg group"
                    >
                      <ChevronRight size={32} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="glass-panel p-12 rounded-2xl text-center text-gray-500 mx-auto">
                  <Search size={64} className="mx-auto mb-4 opacity-30" />
                  <p className="text-xl font-medium text-gray-700">No words found</p>
                  <p className="text-sm mt-2 opacity-70">Adjust your filters to see more cards</p>
                  <button 
                    onClick={() => {setSearchTerm(''); setShowBookmarkedOnly(false);}}
                    className="mt-6 text-blue-600 font-bold hover:underline"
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
