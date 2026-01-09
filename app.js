import React, { useState, useEffect, useMemo } from 'https://esm.sh/react@18.2.0';
import ReactDOM from 'https://esm.sh/react-dom@18.2.0/client';
import { 
  ChevronLeft, ChevronRight, Shuffle, RotateCcw, 
  Search, Star, Brain, BookOpen, CheckCircle, XCircle, Filter 
} from 'https://esm.sh/lucide-react@0.292.0';
import { words } from './data.js';

// --- Flashcard Component ---
const Flashcard = ({ data, isFlipped, onFlip, isBookmarked, onToggleBookmark }) => {
  return (
    <div 
      className="w-full max-w-2xl h-[450px] cursor-pointer perspective-1000 mx-auto group"
      onClick={onFlip}
    >
      <div className={`relative w-full h-full transform-style-3d flip-card-inner ${isFlipped ? 'rotate-y-180' : ''}`}>
        
        {/* Front of Card */}
        <div className="absolute w-full h-full backface-hidden bg-white rounded-xl shadow-xl border border-gray-200 flex flex-col items-center justify-center p-8 select-none">
          <div className="absolute top-4 left-4 text-gray-400 text-sm font-mono">WordMasters - List #1</div>
          
          <button 
            onClick={(e) => { e.stopPropagation(); onToggleBookmark(data.id); }}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors z-20"
            title={isBookmarked ? "Remove Bookmark" : "Bookmark Word"}
          >
            <Star 
              size={24} 
              className={`transition-all ${isBookmarked ? 'fill-yellow-400 text-yellow-400 scale-110' : 'text-gray-300 hover:text-yellow-400'}`} 
            />
          </button>

          <h2 className="text-5xl font-serif font-bold text-gray-800 text-center tracking-wide">
            {data.word}
          </h2>
          <p className="mt-4 text-gray-400 font-medium text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            Tap to flip
          </p>
        </div>

        {/* Back of Card */}
        <div className="absolute w-full h-full backface-hidden rotate-y-180 rounded-xl shadow-xl border border-gray-200 overflow-hidden text-left font-serif text-gray-800 text-lg leading-8 lined-paper">
          
          {/* Bookmark on back too */}
          <button 
            onClick={(e) => { e.stopPropagation(); onToggleBookmark(data.id); }}
            className="absolute top-2 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors z-20"
          >
             <Star 
              size={20} 
              className={`transition-all ${isBookmarked ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 hover:text-yellow-400'}`} 
            />
          </button>

          <div className="lined-paper-red-line opacity-50 z-0"></div>

          <div className="relative z-10 p-8 pl-12 h-full overflow-y-auto custom-scrollbar">
            
            <div className="mb-2">
              <span className="font-bold">Pronunciation:</span> 
              <span className="ml-2">{data.pronunciation} ({data.partOfSpeech})</span>
            </div>

            <div className="mb-2">
              <span className="font-bold">Definitions:</span>
              <ul className="list-none ml-1 inline">
                {data.definitions.map((def, idx) => (
                  <li key={idx} className="inline ml-1">
                    {def}
                  </li>
                ))}
              </ul>
            </div>

            {data.otherForms && data.otherForms !== "none" && (
              <div className="mb-2">
                <span className="font-bold">Other forms:</span>
                <span className="ml-2">{data.otherForms}</span>
              </div>
            )}

            <div className="mt-2">
               <span className="font-bold">Example Sentence:</span>
               <span className="ml-2 italic">
                 {data.exampleSentence}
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
  
  // Generate options for the current card
  const currentCard = deck[currentIndex];
  
  const options = useMemo(() => {
    if (!currentCard) return [];
    
    // Get 3 random distractors that aren't the current card
    const distractors = words
      .filter(w => w.id !== currentCard.id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    
    // Combine with correct answer and shuffle
    const allOptions = [
      { id: currentCard.id, text: currentCard.definitions[0], isCorrect: true },
      ...distractors.map(d => ({ id: d.id, text: d.definitions[0], isCorrect: false }))
    ];
    
    return allOptions.sort(() => 0.5 - Math.random());
  }, [currentCard]);

  const handleOptionClick = (option) => {
    if (selectedOption !== null) return; // Prevent double clicking
    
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

  if (deck.length === 0) {
    return (
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg p-8 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">No words to quiz!</h2>
        <p className="text-gray-600 mb-6">Change your search or filters to include more words.</p>
        <button onClick={onExit} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          Go Back
        </button>
      </div>
    );
  }

  if (quizFinished) {
    return (
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg p-12 text-center animate-fade-in">
        <Brain size={64} className="mx-auto text-blue-600 mb-6" />
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Quiz Complete!</h2>
        <p className="text-gray-500 mb-8">You've mastered this set.</p>
        
        <div className="text-6xl font-bold text-blue-900 mb-8">
          {Math.round((score / deck.length) * 100)}%
        </div>
        <p className="text-lg text-gray-700 mb-8">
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
            className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <RotateCcw size={20} /> Restart Quiz
          </button>
          <button 
            onClick={onExit} 
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md"
          >
            <BookOpen size={20} /> Back to Flashcards
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl">
      {/* Quiz Header */}
      <div className="flex justify-between items-center mb-6 text-gray-600 font-medium">
        <span>Question {currentIndex + 1} of {deck.length}</span>
        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">Score: {score}</span>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
        <div className="p-8 border-b border-gray-100 bg-gray-50 text-center">
          <span className="text-sm text-gray-400 uppercase tracking-wider font-bold mb-2 block">Define this word</span>
          <h2 className="text-4xl font-serif font-bold text-gray-800">{currentCard.word}</h2>
        </div>
        
        <div className="p-6 grid gap-3">
          {options.map((opt, i) => {
            let btnClass = "text-left p-4 rounded-lg border-2 transition-all duration-200 text-lg ";
            
            if (selectedOption) {
              if (opt.isCorrect) {
                btnClass += "border-green-500 bg-green-50 text-green-800";
              } else if (selectedOption.id === opt.id) {
                btnClass += "border-red-500 bg-red-50 text-red-800";
              } else {
                btnClass += "border-gray-100 text-gray-400 opacity-50";
              }
            } else {
              btnClass += "border-gray-200 hover:border-blue-400 hover:bg-blue-50 text-gray-700";
            }

            return (
              <button
                key={i}
                onClick={() => handleOptionClick(opt)}
                disabled={selectedOption !== null}
                className={btnClass}
              >
                <div className="flex items-start gap-3">
                  <span className="font-mono text-sm mt-1 bg-gray-200 w-6 h-6 flex items-center justify-center rounded-full text-gray-600 flex-shrink-0">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span>{opt.text}</span>
                  {selectedOption && opt.isCorrect && <CheckCircle className="ml-auto text-green-600 flex-shrink-0" size={24} />}
                  {selectedOption && !opt.isCorrect && selectedOption.id === opt.id && <XCircle className="ml-auto text-red-600 flex-shrink-0" size={24} />}
                </div>
              </button>
            )
          })}
        </div>

        {/* Footer/Next Button */}
        {selectedOption && (
          <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end animate-in fade-in slide-in-from-bottom-2">
            <button 
              onClick={handleNext}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-md font-medium"
            >
              {currentIndex === deck.length - 1 ? 'Finish Quiz' : 'Next Question'} <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
      
      <div className="mt-6 text-center">
         <button onClick={onExit} className="text-gray-400 hover:text-gray-600 underline text-sm">Exit Quiz</button>
      </div>
    </div>
  );
};

// --- Main App Component ---
const App = () => {
  const [appMode, setAppMode] = useState('study'); // 'study' or 'quiz'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [bookmarks, setBookmarks] = useState(() => {
    // Try to load from local storage
    const saved = localStorage.getItem('wm-bookmarks');
    return saved ? JSON.parse(saved) : [];
  });
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  
  // Persist bookmarks
  useEffect(() => {
    localStorage.setItem('wm-bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Derived filtered deck
  const filteredDeck = useMemo(() => {
    let result = words.filter(item => {
      const matchesSearch = item.word.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBookmark = showBookmarkedOnly ? bookmarks.includes(item.id) : true;
      return matchesSearch && matchesBookmark;
    });
    
    if (isShuffled) {
      // Use a consistent shuffle seed or re-sort? 
      // For simplicity in this lightweight app, we'll just sort by ID then randomize 
      // ONLY when isShuffled toggles. 
      // Actually, to keep it stable during search, we'll randomize a copy once when shuffle is clicked.
      // Here we will just perform the random sort if the flag is true.
      // Note: In a real app, we'd memoize the order separately.
      // For now, let's keep it simple: If shuffled, we randomly sort this result. 
      // BUT, doing this in useMemo might cause re-shuffles on every search keystroke.
      // So we will handle shuffle differently: The shuffle button will physically reorder the 'words' array passed here?
      // Better: Memoize the shuffled order separately.
      return result; 
    }
    
    return result;
  }, [searchTerm, bookmarks, showBookmarkedOnly, isShuffled]);
  
  // Handling Shuffle Logic better
  const [displayDeck, setDisplayDeck] = useState(words);
  
  useEffect(() => {
    let d = words.filter(item => {
      const matchesSearch = item.word.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBookmark = showBookmarkedOnly ? bookmarks.includes(item.id) : true;
      return matchesSearch && matchesBookmark;
    });

    if (isShuffled) {
      // Fisher-Yates shuffle
      for (let i = d.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [d[i], d[j]] = [d[j], d[i]];
      }
    }
    
    setDisplayDeck(d);
    setCurrentIndex(0); // Reset to start when filter/deck changes
    setIsFlipped(false);
  }, [searchTerm, showBookmarkedOnly, isShuffled, bookmarks.length]); // Re-run when filters change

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
    <div className="min-h-screen flex flex-col items-center p-4 bg-gray-100 text-gray-800 font-sans">
      
      {/* Header */}
      <header className="w-full max-w-4xl flex flex-col md:flex-row items-center justify-between mb-8 pt-4 gap-4">
        <div className="text-center md:text-left">
          <h1 className="text-2xl font-bold text-blue-900">WordMasters Flashcards</h1>
          <p className="text-sm text-gray-500">Gold Division • Winter 2026</p>
        </div>
        
        <div className="flex gap-2">
           <button 
             onClick={() => setAppMode('study')}
             className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${appMode === 'study' ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
           >
             <BookOpen size={18} /> Study
           </button>
           <button 
             onClick={() => setAppMode('quiz')}
             className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${appMode === 'quiz' ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
           >
             <Brain size={18} /> Quiz
           </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-4xl flex flex-col items-center">
        
        {/* Search & Filter Bar */}
        <div className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search words..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <button 
              onClick={() => setShowBookmarkedOnly(!showBookmarkedOnly)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all text-sm font-medium ${
                showBookmarkedOnly 
                  ? 'bg-yellow-50 border-yellow-300 text-yellow-700' 
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Filter size={16} /> 
              {showBookmarkedOnly ? 'Bookmarked' : 'All Cards'}
            </button>

            {appMode === 'study' && (
              <button 
                onClick={() => setIsShuffled(!isShuffled)}
                className={`p-2 rounded-lg border transition-all ${
                  isShuffled
                    ? 'bg-blue-50 border-blue-300 text-blue-700' 
                    : 'bg-white border-gray-200 text-gray-400 hover:text-blue-600'
                }`}
                title="Shuffle Deck"
              >
                <Shuffle size={20} />
              </button>
            )}
          </div>
        </div>

        {/* View Switcher */}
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

                {/* Study Controls */}
                <div className="flex items-center justify-between w-full max-w-lg mt-8 bg-white p-2 rounded-full shadow-sm border border-gray-200">
                  <button 
                    onClick={handlePrev}
                    className="p-3 rounded-full hover:bg-gray-100 transition-colors text-gray-600 hover:text-blue-600 active:scale-95"
                  >
                    <ChevronLeft size={28} />
                  </button>

                  <div className="flex flex-col items-center">
                    <span className="font-mono text-lg font-bold text-gray-700">
                      {currentIndex + 1} / {displayDeck.length}
                    </span>
                  </div>

                  <button 
                    onClick={handleNext}
                    className="p-3 rounded-full hover:bg-gray-100 transition-colors text-gray-600 hover:text-blue-600 active:scale-95"
                  >
                    <ChevronRight size={28} />
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-20 text-gray-500">
                <Search size={48} className="mx-auto mb-4 opacity-20" />
                <p className="text-xl font-medium">No words found.</p>
                <p className="text-sm mt-2">Try adjusting your search or filters.</p>
                <button 
                  onClick={() => {setSearchTerm(''); setShowBookmarkedOnly(false);}}
                  className="mt-6 text-blue-600 hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </>
        ) : (
          <QuizMode deck={displayDeck} onExit={() => setAppMode('study')} />
        )}

      </main>

      <footer className="mt-16 text-sm text-gray-400 text-center max-w-md pb-8">
        <p>Definitions provided by Merriam-Webster.</p>
      </footer>
    </div>
  );
};

// --- Mount App ---
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
