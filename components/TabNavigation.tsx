import React from 'react';
import { Tab } from '../types';

interface Props {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export const TabNavigation: React.FC<Props> = ({ activeTab, onTabChange }) => {
  return (
    <div className="flex w-full bg-gray-800 border-b border-gray-700 shadow-md z-10">
      <div className="flex w-full md:justify-center md:gap-4 overflow-x-auto no-scrollbar">
        {Object.values(Tab).map((tab) => (
            <button
            key={tab}
            onClick={() => onTabChange(tab)}
            className={`flex-1 md:flex-none md:w-32 py-4 text-base font-bold tracking-wide transition-colors duration-200 outline-none whitespace-nowrap px-4
                ${activeTab === tab 
                ? 'text-blue-400 border-b-4 border-blue-400 bg-gray-700/50' 
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/30 border-b-4 border-transparent'
                }`}
            >
            {tab}
            </button>
        ))}
      </div>
    </div>
  );
};