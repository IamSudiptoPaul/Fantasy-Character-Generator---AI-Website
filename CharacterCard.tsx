
import React from 'react';
import { Character } from '../types';

interface CharacterCardProps {
  character: Character;
  isImageLoading?: boolean;
  isLoreLoading?: boolean;
  onGeneratePortrait?: () => void;
  onGenerateLore?: () => void;
  onSave?: (char: Character) => void;
  isSaved?: boolean;
  compact?: boolean;
}

const StatBadge: React.FC<{ icon: string; value: number; label: string; color: string }> = ({ icon, value, label, color }) => (
  <div className="flex flex-col items-center bg-black/10 border border-black/5 rounded px-2 py-1 min-w-[50px]">
    <span className={`text-[10px] font-bold uppercase tracking-tighter ${color}`}>{label}</span>
    <span className="text-lg font-bold text-[#2d241e] leading-tight">{value}</span>
  </div>
);

export const CharacterCard: React.FC<CharacterCardProps> = ({ 
  character, 
  isImageLoading = false, 
  isLoreLoading = false, 
  onGeneratePortrait, 
  onGenerateLore,
  onSave,
  isSaved = false,
  compact = false
}) => {
  const cardClasses = compact 
    ? "w-full max-w-[300px] parchment rounded overflow-hidden relative border-4 border-double border-[#3e2e23] p-1 flex flex-col shadow-lg transition-transform hover:scale-105"
    : "max-w-xl w-full mx-auto parchment rounded-sm overflow-hidden relative border-8 border-double border-[#3e2e23] p-1 flex flex-col shadow-2xl animate-in zoom-in duration-500";

  return (
    <div className={cardClasses}>
      {/* Ornate corner pieces - hidden on compact */}
      {!compact && (
        <>
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[#854d0e] m-2 pointer-events-none"></div>
          <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#854d0e] m-2 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[#854d0e] m-2 pointer-events-none"></div>
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[#854d0e] m-2 pointer-events-none"></div>
        </>
      )}

      {/* Header/Title */}
      <div className="bg-[#3e2e23] text-[#f4e4bc] p-3 flex justify-between items-center">
        <h2 className={`hero-name ${compact ? 'text-lg' : 'text-2xl'} leading-none`}>
          {character.name}
        </h2>
        <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-1 bg-[#854d0e]/40 rounded border border-[#854d0e]/30">
          {character.class}
        </span>
      </div>

      {/* Portrait Section */}
      <div className="relative aspect-[4/3] w-full border-b border-[#3e2e23] bg-black/5 flex items-center justify-center overflow-hidden group">
        {isImageLoading ? (
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 border-2 border-[#854d0e] border-t-transparent rounded-full animate-spin mb-2"></div>
            <p className="text-[#3e2e23] font-serif italic text-[10px] animate-pulse">Summoning...</p>
          </div>
        ) : character.imageUrl ? (
          <>
            <img 
              src={character.imageUrl} 
              alt={character.name} 
              className="w-full h-full object-cover sepia-[0.1] contrast-[1.1]"
            />
            {!compact && onGeneratePortrait && (
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <button 
                  onClick={onGeneratePortrait}
                  className="bg-[#2d241e] text-[#f4e4bc] px-3 py-1 text-[10px] font-serif border border-[#854d0e] shadow-lg"
                >
                  Change Likeness
                </button>
              </div>
            )}
          </>
        ) : (
          <button 
            onClick={onGeneratePortrait}
            className="text-[#3e2e23]/50 text-[10px] font-serif italic uppercase tracking-widest hover:text-[#854d0e] transition-colors"
          >
            + Manifest Portrait +
          </button>
        )}
      </div>

      {/* Combat Stats Bar */}
      <div className="bg-[#e4d4b2] border-b border-[#3e2e23]/20 py-2 px-4 flex justify-around gap-2">
        <StatBadge label="STR" value={character.attributes.strength} icon="⚔️" color="text-red-800" />
        <StatBadge label="HP" value={character.attributes.health} icon="❤️" color="text-emerald-800" />
        <StatBadge label="MP" value={character.attributes.mana} icon="✨" color="text-blue-800" />
      </div>

      {/* Lore/Abilities Section */}
      <div className={`p-4 flex-1 ${compact ? 'hidden md:block' : ''}`}>
        <div className="relative">
           <div className={`transition-opacity duration-500 ${isLoreLoading ? 'opacity-30' : 'opacity-100'}`}>
              <p className={`text-[#3e2e23] font-serif italic leading-snug ${compact ? 'text-[10px]' : 'text-sm'}`}>
                {character.lore}
              </p>
            </div>
            {!compact && onGenerateLore && (
              <button 
                onClick={onGenerateLore}
                disabled={isLoreLoading}
                className="mt-2 text-[#854d0e] hover:text-[#5a330a] text-[9px] uppercase tracking-widest font-bold disabled:opacity-30"
              >
                {isLoreLoading ? 'Scribing...' : '[ Scribe New Lore ]'}
              </button>
            )}
        </div>
        
        {/* Core Stats Details (only on large) */}
        {!compact && (
          <div className="mt-4 pt-4 border-t border-[#3e2e23]/10 grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-[8px] uppercase tracking-tighter opacity-60">Agility</div>
              <div className="font-bold text-[#2d241e]">{character.attributes.agility}</div>
            </div>
            <div>
              <div className="text-[8px] uppercase tracking-tighter opacity-60">Intelligence</div>
              <div className="font-bold text-[#2d241e]">{character.attributes.intelligence}</div>
            </div>
            <div>
              <div className="text-[8px] uppercase tracking-tighter opacity-60">Charisma</div>
              <div className="font-bold text-[#2d241e]">{character.attributes.charisma}</div>
            </div>
          </div>
        )}
      </div>

      {/* Action Footer */}
      {!compact && onSave && (
        <div className="p-4 bg-[#3e2e23]/5 border-t border-[#3e2e23]/10 flex justify-center">
          <button 
            onClick={() => onSave(character)}
            disabled={isSaved}
            className={`w-full py-2 flex items-center justify-center gap-2 border transition-all ${
              isSaved 
                ? 'bg-emerald-900/10 border-emerald-800/20 text-emerald-800' 
                : 'bg-[#854d0e] border-[#5a330a] text-[#f4e4bc] hover:bg-[#a86a1a] shadow-md hover:shadow-lg active:scale-95'
            }`}
          >
            <svg className="w-4 h-4" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
            <span className="text-xs uppercase font-bold tracking-widest">
              {isSaved ? 'Stored in Deck' : 'Store to Deck'}
            </span>
          </button>
        </div>
      )}
      
      {compact && (
         <div className="p-2 bg-[#3e2e23]/5 border-t border-[#3e2e23]/10 flex items-center justify-center">
            <span className="text-[8px] uppercase tracking-widest text-[#3e2e23]/60">Archived Hero</span>
         </div>
      )}
    </div>
  );
};
