import React, { useState } from 'react';

const ImageContainer = ({ src, alt, className = 'aspect-video', imageClassName = '', fallbackText = 'EMPA' }) => {
  const [broken, setBroken] = useState(!src);

  return (
    <div className={`w-full bg-slate-100 overflow-hidden ${className}`}>
      {broken ? (
        <div className="w-full h-full bg-gradient-to-br from-[#061528] via-enmo-navy to-enmo-blue flex items-center justify-center p-4 text-center text-amber-300 font-bold text-sm tracking-wider uppercase">
          {fallbackText}
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={`w-full h-full object-cover object-center transition-transform duration-300 ease-in-out group-hover:scale-105 ${imageClassName}`}
          onError={() => setBroken(true)}
        />
      )}
    </div>
  );
};

export default ImageContainer;