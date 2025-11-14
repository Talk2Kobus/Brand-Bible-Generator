
import React, { useState } from 'react';
import type { Color } from '../types';
import ClipboardIcon from './icons/ClipboardIcon';

interface ColorPaletteProps {
  colors: Color[];
}

const ColorCard: React.FC<{ color: Color }> = ({ color }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(color.hex);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col">
        <div
            className="h-24 md:h-28 rounded-t-lg"
            style={{ backgroundColor: color.hex }}
        ></div>
        <div className="bg-gray-700 p-4 rounded-b-lg flex-grow">
            <p className="font-semibold text-white">{color.name}</p>
            <p className="text-sm text-gray-400 mb-2">{color.usage}</p>
            <div className="flex items-center justify-between text-sm">
                <span className="font-mono text-indigo-300">{color.hex}</span>
                <button 
                    onClick={copyToClipboard} 
                    className="text-gray-400 hover:text-white transition"
                    title="Copy hex code"
                >
                    {copied ? 'Copied!' : <ClipboardIcon className="w-4 h-4" />}
                </button>
            </div>
        </div>
    </div>
  );
};


const ColorPalette: React.FC<ColorPaletteProps> = ({ colors }) => {
  return (
    <div>
        <h3 className="text-xl font-semibold mb-4 text-gray-300">Color Palette</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {colors.slice(0, 5).map((color, index) => (
                <ColorCard key={index} color={color} />
            ))}
        </div>
    </div>
  );
};

export default ColorPalette;
