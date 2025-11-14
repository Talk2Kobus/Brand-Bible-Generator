
import React, { useState } from 'react';
import SparklesIcon from './icons/SparklesIcon';

interface BrandInputFormProps {
  onGenerate: (mission: string) => void;
  isLoading: boolean;
}

const BrandInputForm: React.FC<BrandInputFormProps> = ({ onGenerate, isLoading }) => {
  const [mission, setMission] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mission.trim() && !isLoading) {
      onGenerate(mission.trim());
    }
  };

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-lg backdrop-blur-sm">
      <form onSubmit={handleSubmit}>
        <label htmlFor="mission" className="block text-sm font-medium text-gray-300 mb-2">
          Describe your Company's Mission & Vision
        </label>
        <textarea
          id="mission"
          rows={4}
          className="w-full bg-gray-900 border border-gray-600 rounded-md p-3 text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
          placeholder="e.g., 'An eco-friendly coffee brand that connects local farmers with urban consumers through a subscription service...'"
          value={mission}
          onChange={(e) => setMission(e.target.value)}
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !mission.trim()}
          className="mt-4 w-full flex items-center justify-center bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-bold py-3 px-4 rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:scale-100"
        >
          <SparklesIcon className="w-5 h-5 mr-2"/>
          {isLoading ? 'Generating...' : 'Create My Brand Bible'}
        </button>
      </form>
    </div>
  );
};

export default BrandInputForm;
