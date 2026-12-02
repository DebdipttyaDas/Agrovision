import React from 'react';

const SpotlightCard = ({ children, className }) => {
  return (
    <div
      className={`
        relative group rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl
        transition-all duration-300 group-hover:border-white/20 group-hover:bg-white/10
        ${className || ''}
      `}
    >
      {children}
    </div>
  );
};

export default SpotlightCard;
