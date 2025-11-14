
import React from 'react';

const LoadingSpinner: React.FC<{ message?: string }> = ({ message }) => {
  return (
    <div className="mt-8 text-center flex flex-col items-center justify-center p-4">
      <div className="w-12 h-12 border-4 border-t-transparent border-indigo-400 border-solid rounded-full animate-spin"></div>
      {message && <p className="mt-4 text-lg text-gray-400">{message}</p>}
    </div>
  );
};

export default LoadingSpinner;
