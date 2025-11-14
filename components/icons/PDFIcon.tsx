import React from 'react';

const PDFIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    {...props}
  >
    <path
      fillRule="evenodd"
      d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0016.5 9h-1.875a.375.375 0 01-.375-.375V6.75A3.75 3.75 0 009 3H5.625zM12.75 12.75a.75.75 0 000-1.5h-3a.75.75 0 000 1.5h3zM11.25 15a.75.75 0 01.75-.75h3a.75.75 0 010 1.5h-3a.75.75 0 01-.75-.75zM10.5 9.75a.75.75 0 000-1.5h-3a.75.75 0 000 1.5h3z"
      clipRule="evenodd"
    />
    <path d="M16.5 3.375a.75.75 0 00-1.5 0v3h3a.75.75 0 000-1.5h-1.5v-1.5z" />
  </svg>
);

export default PDFIcon;
