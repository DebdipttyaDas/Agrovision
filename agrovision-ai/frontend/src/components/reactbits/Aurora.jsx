import React from 'react';

const Aurora = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10 bg-[#07140e]">
      <div className="absolute -top-40 -left-32 h-[34rem] w-[34rem] rounded-full bg-emerald-500/20 blur-[120px] animate-pulse" />
      <div className="absolute top-1/3 -right-32 h-[28rem] w-[28rem] rounded-full bg-amber-500/15 blur-[120px]" />
      <div className="absolute -bottom-40 left-1/3 h-[30rem] w-[30rem] rounded-full bg-teal-500/15 blur-[130px]" />
    </div>
  );
};

export default Aurora;
