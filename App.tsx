
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Character, GenerationState, Deck } from './types';
import { generateCharacterData, generateCharacterImage, generateCharacterLore } from './services/geminiService';
import { CharacterCard } from './components/CharacterCard';

const App: React.FC = () => {
  const [character, setCharacter] = useState<Character | null>(null);
  const [state, setState] = useState<GenerationState>(GenerationState.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [userPrompt, setUserPrompt] = useState<string>('');
  
  // Multiple Decks State
  const [decks, setDecks] = useState<Deck[]>([]);
  const [activeDeckId, setActiveDeckId] = useState<string>('');
  const [newDeckName, setNewDeckName] = useState<string>('');
  const [isCreatingDeck, setIsCreatingDeck] = useState<boolean>(false);

  // Persistence for Decks
  useEffect(() => {
    const savedDecks = localStorage.getItem('hero_collections');
    if (savedDecks) {
      try {
        const parsed = JSON.parse(savedDecks);
        setDecks(parsed);
        if (parsed.length > 0) {
          setActiveDeckId(parsed[0].id);
        }
      } catch (e) {
        console.error("Failed to load collections");
      }
    } else {
      // Create a default deck if none exist
      const defaultDeck: Deck = { id: 'default', name: 'Main Archive', characters: [] };
      setDecks([defaultDeck]);
      setActiveDeckId(defaultDeck.id);
    }
  }, []);

  const saveDecksToStorage = (updatedDecks: Deck[]) => {
    setDecks(updatedDecks);
    localStorage.setItem('hero_collections', JSON.stringify(updatedDecks));
  };

  const createDeck = () => {
    if (!newDeckName.trim()) return;
    const newDeck: Deck = {
      id: Math.random().toString(36).substr(2, 9),
      name: newDeckName.trim(),
      characters: []
    };
    const updated = [...decks, newDeck];
    saveDecksToStorage(updated);
    setActiveDeckId(newDeck.id);
    setNewDeckName('');
    setIsCreatingDeck(false);
  };

  const deleteDeck = (id: string) => {
    const updated = decks.filter(d => d.id !== id);
    saveDecksToStorage(updated);
    if (activeDeckId === id && updated.length > 0) {
      setActiveDeckId(updated[0].id);
    } else if (updated.length === 0) {
      const defaultDeck: Deck = { id: 'default', name: 'Main Archive', characters: [] };
      saveDecksToStorage([defaultDeck]);
      setActiveDeckId(defaultDeck.id);
    }
  };

  const activeDeck = useMemo(() => decks.find(d => d.id === activeDeckId), [decks, activeDeckId]);

  const saveToActiveDeck = (char: Character) => {
    if (!activeDeckId) return;
    const updated = decks.map(d => {
      if (d.id === activeDeckId) {
        if (d.characters.some(c => c.id === char.id)) return d;
        return { ...d, characters: [char, ...d.characters] };
      }
      return d;
    });
    saveDecksToStorage(updated);
  };

  const removeFromDeck = (charId: string) => {
    const updated = decks.map(d => {
      if (d.id === activeDeckId) {
        return { ...d, characters: d.characters.filter(c => c.id !== charId) };
      }
      return d;
    });
    saveDecksToStorage(updated);
  };

  const forgeHero = useCallback(async (customPrompt?: string) => {
    try {
      setState(GenerationState.LOADING_TEXT);
      setError(null);
      
      const charData = await generateCharacterData(customPrompt);
      setCharacter(charData);
      setState(GenerationState.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'The cosmic alignment failed. Re-ignite the forge.');
      setState(GenerationState.ERROR);
    }
  }, []);

  const forgePortrait = useCallback(async () => {
    if (!character) return;
    
    try {
      setState(GenerationState.LOADING_IMAGE);
      setError(null);
      
      const imageUrl = await generateCharacterImage(character);
      
      setCharacter(prev => prev ? { ...prev, imageUrl } : null);
      setState(GenerationState.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setError('The portrait failed to materialize.');
      setState(GenerationState.SUCCESS);
    }
  }, [character]);

  const forgeLore = useCallback(async () => {
    if (!character) return;

    try {
      setState(GenerationState.LOADING_LORE);
      setError(null);

      const newLore = await generateCharacterLore(character);
      
      setCharacter(prev => prev ? { ...prev, lore: newLore } : null);
      setState(GenerationState.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setError('The scribing ritual was interrupted.');
      setState(GenerationState.SUCCESS);
    }
  }, [character]);

  const handleManualForge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userPrompt.trim()) {
      forgeHero();
    } else {
      forgeHero(userPrompt);
    }
  };

  const isLoading = state === GenerationState.LOADING_TEXT || 
                    state === GenerationState.LOADING_IMAGE || 
                    state === GenerationState.LOADING_LORE;

  return (
    <div className="min-h-screen flex flex-col items-center p-6 md:p-12 selection:bg-[#854d0e] selection:text-[#f4e4bc]">
      {/* Table Accents */}
      <div className="fixed top-0 left-0 w-full h-2 bg-gradient-to-r from-transparent via-[#854d0e]/50 to-transparent z-50"></div>
      
      {/* Header */}
      <header className="text-center mb-12 z-10 relative">
        <h1 className="text-4xl md:text-6xl font-bold mb-4 tracking-wider text-[#d4c4a8] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
          Fantasy Character Generator
        </h1>
        <div className="flex items-center justify-center gap-4 text-[#854d0e] opacity-60">
          <div className="h-[1px] w-12 bg-current"></div>
          <p className="text-xs uppercase tracking-[0.4em] font-serif italic">
            Ancient Alchemist's Workbench
          </p>
          <div className="h-[1px] w-12 bg-current"></div>
        </div>
      </header>

      {/* Main Action Area */}
      <main className="w-full max-w-6xl flex flex-col items-center z-10 space-y-16 pb-24">
        {/* The "Workbench" Input */}
        <div className="w-full bg-[#1a1512] border-y-2 border-x border-[#3e2e23] p-1 shadow-2xl">
          <div className="border border-[#4a3a2d] p-6 md:p-10 flex flex-col items-center relative overflow-hidden">
            {/* Runes background */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] select-none text-4xl overflow-hidden font-serif italic flex flex-wrap gap-10">
              {Array(20).fill('ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ ᚷ ᚹ ᚺ ᚻ ᚼ ᛁ ᛃ ᛄ ᛅ ᛆ ᛇ ᛈ ᛉ ᛊ ᛋ ᛌ ᛍ ᛎ ᛏ ᛐ ᛑ ᛒ ᛓ ᛔ ᛕ ᛖ ᛗ ᛘ ᛙ ᛚ ᛛ ᛜ ᛝ ᛞ ᛟ ᛠ ᛡ ᛢ ᛣ ᛤ ᛥ ᛦ ᛧ ᛨ ᛩ ᛪ').join(' ')}
            </div>

            <form onSubmit={handleManualForge} className="w-full max-w-3xl flex flex-col gap-6 relative z-10">
              <div className="relative">
                <textarea
                  value={userPrompt}
                  onChange={(e) => setUserPrompt(e.target.value)}
                  placeholder="Inscribe the hero's essence..."
                  className="w-full h-24 bg-black/40 border border-[#3e2e23] focus:border-[#854d0e] rounded-sm px-6 py-4 text-[#d4c4a8] placeholder-[#3e2e23] outline-none transition-all resize-none font-serif text-lg italic"
                />
                <div className="absolute bottom-2 right-2 flex gap-1">
                  <div className="w-1 h-1 bg-[#854d0e]/30 rounded-full"></div>
                  <div className="w-1 h-1 bg-[#854d0e]/30 rounded-full"></div>
                </div>
              </div>
              
              <div className="flex flex-wrap justify-center gap-4">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="group px-12 py-3 bg-[#854d0e] hover:bg-[#a86a1a] text-[#1a1512] font-bold uppercase tracking-[0.2em] text-sm transition-all shadow-xl disabled:opacity-30 flex items-center gap-3 active:scale-95"
                >
                  {isLoading && state === GenerationState.LOADING_TEXT ? (
                    <div className="w-4 h-4 border-2 border-[#1a1512] border-t-transparent rounded-full animate-spin"></div>
                  ) : null}
                  <span>Ignite Forge</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => { setUserPrompt(''); forgeHero(); }}
                  disabled={isLoading}
                  className="px-6 py-3 bg-transparent border border-[#3e2e23] hover:border-[#854d0e] text-[#854d0e] font-serif italic text-sm transition-all hover:bg-white/5 disabled:opacity-30"
                >
                  Cast Random Lot
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Character Result */}
        {character ? (
          <div className="w-full flex flex-col items-center">
            <CharacterCard 
              character={character} 
              isImageLoading={state === GenerationState.LOADING_IMAGE}
              isLoreLoading={state === GenerationState.LOADING_LORE}
              onGeneratePortrait={forgePortrait}
              onGenerateLore={forgeLore}
              onSave={saveToActiveDeck}
              isSaved={activeDeck?.characters.some(d => d.id === character.id)}
            />
            <div className="mt-4 text-[#854d0e] text-[10px] uppercase tracking-widest font-serif italic opacity-60">
              Saving to: {activeDeck?.name}
            </div>
            {error && (
              <p className="mt-8 text-red-800 font-serif italic text-center text-sm bg-red-950/20 p-2 border border-red-900/30">
                {error}
              </p>
            )}
          </div>
        ) : (
          !isLoading && (
            <div className="flex flex-col items-center py-20 text-[#3e2e23] animate-pulse">
               <svg className="w-20 h-20 mb-6 opacity-20" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71L12 2z" />
               </svg>
               <p className="font-serif italic text-xl tracking-widest uppercase opacity-40">Empty Tome</p>
            </div>
          )
        )}

        {/* Deck Manager Section */}
        <section className="w-full pt-20 border-t border-[#3e2e23]/20">
          <div className="flex flex-col md:flex-row md:items-end gap-6 mb-10">
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-[#d4c4a8] tracking-widest uppercase font-serif mb-6">The Archives</h3>
              
              {/* Deck Selector Tabs */}
              <div className="flex flex-wrap gap-2">
                {decks.map(d => (
                  <button
                    key={d.id}
                    onClick={() => setActiveDeckId(d.id)}
                    className={`px-4 py-2 border transition-all text-xs font-serif italic flex items-center gap-2 ${
                      activeDeckId === d.id 
                        ? 'bg-[#854d0e] border-[#5a330a] text-[#f4e4bc] shadow-lg scale-105' 
                        : 'bg-black/20 border-[#3e2e23] text-[#854d0e] hover:border-[#854d0e]/40'
                    }`}
                  >
                    {d.name}
                    {d.id !== 'default' && activeDeckId === d.id && (
                      <span 
                        onClick={(e) => { e.stopPropagation(); deleteDeck(d.id); }}
                        className="ml-1 hover:text-white cursor-pointer opacity-60 hover:opacity-100"
                      >
                        ×
                      </span>
                    )}
                  </button>
                ))}
                
                {!isCreatingDeck ? (
                  <button
                    onClick={() => setIsCreatingDeck(true)}
                    className="px-4 py-2 bg-black/40 border border-[#3e2e23] border-dashed text-[#854d0e] hover:border-[#854d0e] text-xs font-serif italic transition-all flex items-center gap-2"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    New Collection
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      autoFocus
                      type="text"
                      value={newDeckName}
                      onChange={(e) => setNewDeckName(e.target.value)}
                      placeholder="Collection Name..."
                      onKeyDown={(e) => e.key === 'Enter' && createDeck()}
                      className="bg-black/60 border border-[#854d0e] px-3 py-2 text-xs text-[#d4c4a8] outline-none font-serif italic w-40"
                    />
                    <button onClick={createDeck} className="text-emerald-600 hover:text-emerald-500 font-bold text-xs uppercase">Add</button>
                    <button onClick={() => { setIsCreatingDeck(false); setNewDeckName(''); }} className="text-red-800 hover:text-red-700 font-bold text-xs uppercase">Cancel</button>
                  </div>
                )}
              </div>
            </div>
            
            <div className="text-right">
              <span className="text-[#854d0e] font-serif italic text-sm">{activeDeck?.characters.length || 0} Hero Records Found</span>
            </div>
          </div>
          
          {activeDeck && activeDeck.characters.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {activeDeck.characters.map(char => (
                <div key={char.id} className="relative group">
                  <CharacterCard character={char} compact />
                  <button 
                    onClick={() => removeFromDeck(char.id)}
                    className="absolute top-2 right-2 p-1.5 bg-red-900/80 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700 z-20"
                    title="Burn Record"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                  <button 
                    onClick={() => setCharacter(char)}
                    className="absolute inset-0 z-10 w-full h-full cursor-pointer bg-transparent"
                    title="Recall Hero"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="py-20 border-2 border-dashed border-[#3e2e23] rounded-lg flex flex-col items-center justify-center opacity-30 text-[#854d0e]">
              <svg className="w-12 h-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
              </svg>
              <p className="font-serif italic tracking-widest uppercase text-xs">No records inscribed in {activeDeck?.name}</p>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-16 text-[#3e2e23] text-[9px] tracking-[0.6em] uppercase font-serif">
        Synthesized via Gemini Aetheric Engines • © 2024
      </footer>
    </div>
  );
};

export default App;
