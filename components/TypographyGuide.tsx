
import React from 'react';
import type { Typography } from '../types';

interface TypographyGuideProps {
  typography: Typography;
}

export const GoogleFontsLink: React.FC<{headerFont: string, bodyFont: string}> = ({headerFont, bodyFont}) => {
  if (headerFont === bodyFont) {
    return <link href={`https://fonts.googleapis.com/css2?family=${headerFont.replace(/ /g, '+')}:wght@400;700&display=swap`} rel="stylesheet" />;
  }
  return <link href={`https://fonts.googleapis.com/css2?family=${headerFont.replace(/ /g, '+')}:wght@700&family=${bodyFont.replace(/ /g, '+')}:wght@400&display=swap`} rel="stylesheet" />;
};

const TypographyGuide: React.FC<TypographyGuideProps> = ({ typography }) => {
  const { headerFont, bodyFont } = typography;

  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-gray-300">Typography</h3>
      <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-lg space-y-6">
        <div>
          <p className="text-sm text-gray-400 mb-1">Header Font</p>
          <p className="text-lg font-bold text-white">{headerFont}</p>
          <h1
            className="text-4xl mt-2 truncate"
            style={{ fontFamily: `'${headerFont}', sans-serif`, fontWeight: 700 }}
          >
            Almost before we knew it, we had left the ground.
          </h1>
        </div>
        <div className="border-t border-gray-700 my-4"></div>
        <div>
          <p className="text-sm text-gray-400 mb-1">Body Font</p>
          <p className="text-lg font-bold text-white">{bodyFont}</p>
          <p
            className="mt-2 text-gray-300"
            style={{ fontFamily: `'${bodyFont}', sans-serif` }}
          >
            A shining crescent far beneath the flying vessel. It was a joke, of course, that the G.O.M. was the best pilot in the fleet, but it had its basis in truth.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TypographyGuide;
