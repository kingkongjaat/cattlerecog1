
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="p-4 bg-gray-800 bg-opacity-50 border-b border-gray-700">
      <div className="container mx-auto flex items-center justify-center">
         <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mr-3 text-cyan-400" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
          <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
        </svg>
        <h1 className="text-2xl font-bold tracking-wider">AR Breed Identifier</h1>
      </div>
    </header>
  );
};

export default Header;
