
import React, { useState, useEffect, useCallback } from 'react';
import { Quest, GameView } from './types';
import QuestLog from './components/QuestLog';
import TerminalOutput from './components/TerminalOutput';
import CodeViewer from './components/CodeViewer';
import { GoogleGenAI } from "@google/genai";

const App: React.FC = () => {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [currentView, setCurrentView] = useState<GameView>(GameView.LOG);
  const [terminalMessage, setTerminalMessage] = useState<string>("SYSTEM INITIALIZED. READY FOR QUESTS...");
  const [isProcessing, setIsProcessing] = useState(false);

  // Initialize with some default quests
  useEffect(() => {
    const saved = localStorage.getItem('quests');
    if (saved) {
      setQuests(JSON.parse(saved));
    } else {
      setQuests([
        { id: '1', title: 'Slay the Bug Dragon', description: 'Fix the hydration error in the dashboard.', isCompleted: false, createdAt: Date.now() },
        { id: '2', title: 'Gather Herbs', description: 'Buy coffee beans and milk.', isCompleted: true, createdAt: Date.now() - 100000 }
      ]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('quests', JSON.stringify(quests));
  }, [quests]);

  const addQuest = async (title: string) => {
    setIsProcessing(true);
    setTerminalMessage(`ENSCRIBING QUEST: "${title.toUpperCase()}"...`);
    
    // Simulate thinking/writing
    setTimeout(() => {
      const newQuest: Quest = {
        id: Math.random().toString(36).substr(2, 9),
        title,
        description: "A noble task for a brave developer.",
        isCompleted: false,
        createdAt: Date.now()
      };
      setQuests(prev => [newQuest, ...prev]);
      setTerminalMessage(`QUEST LOG UPDATED: NEW OBJECTIVE ACQUIRED!`);
      setIsProcessing(false);
    }, 800);
  };

  const toggleQuest = (id: string) => {
    const quest = quests.find(q => q.id === id);
    const newStatus = !quest?.isCompleted;
    
    setQuests(prev => prev.map(q => q.id === id ? { ...q, isCompleted: newStatus } : q));
    
    if (newStatus) {
      setTerminalMessage("SUCCESS! QUEST COMPLETED. GAINED 100 EXP.");
    } else {
      setTerminalMessage("QUEST REOPENED. THE JOURNEY CONTINUES...");
    }
  };

  const deleteQuest = (id: string) => {
    setQuests(prev => prev.filter(q => q.id !== id));
    setTerminalMessage("QUEST ABANDONED. IT IS REMOVED FROM HISTORY.");
  };

  const generateEpicQuest = async (input: string) => {
    if (!input.trim()) return;
    setIsProcessing(true);
    setTerminalMessage("COMMUNING WITH THE ELDERS (AI)...");

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Transform this boring task into a 3-5 word epic RPG quest title: "${input}"`,
        config: { temperature: 0.9 }
      });
      
      const epicTitle = response.text?.trim() || input;
      addQuest(epicTitle);
    } catch (err) {
      console.error(err);
      addQuest(input); // Fallback
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-4xl mx-auto flex flex-col gap-6">
      {/* Header */}
      <header className="flex flex-col items-center gap-2 border-b-2 border-[#333] pb-6">
        <h1 className="text-5xl md:text-7xl font-bold tracking-widest text-[#FFD700] retro-glow uppercase italic">
          Quest Log
        </h1>
        <div className="flex gap-4 text-xl">
          <button 
            onClick={() => setCurrentView(GameView.LOG)}
            className={`px-4 py-1 border border-[#333] transition-colors ${currentView === GameView.LOG ? 'bg-[#00ff41] text-black' : 'hover:border-[#00ff41]'}`}
          >
            [1] ACTIVE LOG
          </button>
          <button 
            onClick={() => setCurrentView(GameView.CODE)}
            className={`px-4 py-1 border border-[#333] transition-colors ${currentView === GameView.CODE ? 'bg-[#00ff41] text-black' : 'hover:border-[#00ff41]'}`}
          >
            [2] C++ SOURCE
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow">
        {currentView === GameView.LOG && (
          <QuestLog 
            quests={quests} 
            onToggle={toggleQuest} 
            onDelete={deleteQuest} 
            onAdd={generateEpicQuest}
            isProcessing={isProcessing}
          />
        )}
        {currentView === GameView.CODE && <CodeViewer />}
      </main>

      {/* Terminal Footer */}
      <footer className="mt-auto">
        <TerminalOutput message={terminalMessage} />
        <div className="mt-4 text-center text-[#555] text-sm uppercase tracking-widest">
          v1.0.4-QUESTMASTER // SYSTEM: REACT_TERMINAL_OS
        </div>
      </footer>
    </div>
  );
};

export default App;
