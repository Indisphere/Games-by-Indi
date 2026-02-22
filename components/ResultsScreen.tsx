import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Score, Country } from '../types';

interface ResultsScreenProps {
  score: Score;
  countriesSeen: Country[];
  onRestart: () => void;
}

interface MapLink {
  uri: string;
  title: string;
}

const ResultsScreen: React.FC<ResultsScreenProps> = ({ score, countriesSeen, onRestart }) => {
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [aiContent, setAiContent] = useState<string>('');
  const [mapLinks, setMapLinks] = useState<MapLink[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Deduplicate countries
  const uniqueCountries = Array.from(new Set(countriesSeen.map(c => c.code)))
    .map(code => countriesSeen.find(c => c.code === code)!);

  const total = score.correct + score.wrong;
  const accuracy = total > 0 ? ((score.correct / total) * 100).toFixed(0) : 0;

  const handleCountryClick = async (country: Country) => {
    if (isLoading) return;
    
    setSelectedCountry(country);
    setIsLoading(true);
    setAiContent('');
    setMapLinks([]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Tell me a fun, one-sentence interesting fact about ${country.name} and suggest one specific famous landmark to visit there using Google Maps.`,
        config: {
          tools: [{ googleMaps: {} }],
        },
      });

      const text = response.text || "No information found.";
      setAiContent(text);

      // Extract Maps Grounding Links
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const links: MapLink[] = [];

      chunks.forEach((chunk: any) => {
        if (chunk.web?.uri) {
           links.push({ uri: chunk.web.uri, title: chunk.web.title || 'Web Link' });
        }
        if (chunk.maps?.uri) {
            links.push({ uri: chunk.maps.uri, title: chunk.maps.title || 'View on Google Maps' });
        }
      });

      setMapLinks(links);

    } catch (error) {
      console.error("AI Error:", error);
      setAiContent("Oops! Indi couldn't reach the map server right now.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="text-center bg-brand-blue p-6 rounded-2xl shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
      <h1 className="text-3xl sm:text-4xl font-bold text-brand-gold mb-2">Time's Up!</h1>
      
      {/* Score Section */}
      <div className="bg-brand-dark-blue rounded-lg p-4 mb-6 text-left max-w-sm mx-auto space-y-2">
        <div className="flex justify-between items-center text-sm sm:text-base">
          <span className="text-gray-300">Score:</span>
          <span className="font-bold text-white">{score.correct} / {total}</span>
        </div>
        <div className="flex justify-between items-center text-sm sm:text-base">
          <span className="text-gray-300">Accuracy:</span>
          <span className="font-bold text-brand-light-gold">{accuracy}%</span>
        </div>
      </div>

      {/* Explorer Mode Section */}
      <div className="mb-6">
        <h2 className="text-xl text-white font-semibold mb-3">🌏 Travel with Indi</h2>
        <p className="text-sm text-gray-300 mb-4">Tap a country you saw to find a cool place to visit!</p>
        
        <div className="flex flex-wrap justify-center gap-2 mb-4">
          {uniqueCountries.map(country => (
            <button
              key={country.code}
              onClick={() => handleCountryClick(country)}
              className={`px-3 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCountry?.code === country.code 
                  ? 'bg-brand-gold text-brand-dark-blue' 
                  : 'bg-brand-dark-blue text-white hover:bg-blue-900'
              }`}
            >
              {country.name}
            </button>
          ))}
        </div>

        {/* AI Output Area */}
        {(isLoading || selectedCountry) && (
          <div className="bg-brand-dark-blue p-4 rounded-lg text-left animate-fade-in border border-blue-800">
             {isLoading ? (
               <div className="flex items-center justify-center py-4 space-x-2">
                 <div className="w-4 h-4 bg-brand-gold rounded-full animate-bounce"></div>
                 <div className="w-4 h-4 bg-brand-gold rounded-full animate-bounce delay-100"></div>
                 <div className="w-4 h-4 bg-brand-gold rounded-full animate-bounce delay-200"></div>
                 <span className="ml-2 text-gray-300 text-sm">Indi is checking the map...</span>
               </div>
             ) : (
               <>
                 <h3 className="text-brand-gold font-bold text-lg mb-2">{selectedCountry?.name}</h3>
                 <p className="text-white text-sm leading-relaxed mb-3">{aiContent}</p>
                 
                 {mapLinks.length > 0 && (
                   <div className="space-y-2">
                     <p className="text-xs text-gray-400 uppercase font-semibold">Sources & Maps:</p>
                     {mapLinks.map((link, idx) => (
                       <a 
                         key={idx} 
                         href={link.uri} 
                         target="_blank" 
                         rel="noopener noreferrer"
                         className="flex items-center text-blue-300 hover:text-brand-gold text-sm underline truncate"
                       >
                         <svg className="w-4 h-4 mr-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                         </svg>
                         {link.title}
                       </a>
                     ))}
                   </div>
                 )}
               </>
             )}
          </div>
        )}
      </div>

      <button
        onClick={onRestart}
        className="w-full max-w-xs bg-brand-gold text-brand-dark-blue font-bold py-3 px-6 rounded-lg text-lg hover:bg-brand-light-gold transition-transform transform hover:scale-105"
      >
        Play Again
      </button>
    </div>
  );
};

export default ResultsScreen;