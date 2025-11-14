
import React from 'react';

const SparklesIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    {...props}
  >
    <path
      fillRule="evenodd"
      d="M9.315 7.584C12.195 3.883 16.695 1.5 21.75 1.5a.75.75 0 01.75.75c0 5.056-2.383 9.555-6.084 12.436A6.75 6.75 0 019.75 22.5a.75.75 0 01-.75-.75v-7.19c0-.851.42-1.632 1.125-2.125a6.11 6.11 0 01-2.25 0C7.17 12.408 6.75 13.19 6.75 14.04v7.19a.75.75 0 01-.75.75a6.75 6.75 0 01-6.75-6.75c0-5.056 2.383-9.555 6.084-12.436A6.11 6.11 0 019.315 7.584z"
      clipRule="evenodd"
    />
  </svg>
);

export default SparklesIcon;
