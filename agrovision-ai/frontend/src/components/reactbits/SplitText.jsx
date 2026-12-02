import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const SplitText = ({ text = '', className = '' }) => {
  const shouldReduceMotion = useReducedMotion();
  const words = String(text).trim().split(/\s+/).filter(Boolean);

  if (shouldReduceMotion) {
    return <h1 className={className}>{text}</h1>;
  }

  return (
    <h1 className={className}>
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: index * 0.07, ease: 'easeOut' }}
          className="inline-block mr-[0.28em]"
        >
          {word}
        </motion.span>
      ))}
    </h1>
  );
};

export default SplitText;
