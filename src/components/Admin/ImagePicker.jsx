import React, { useState } from 'react';
import { IMAGE_KEYS, imageUrl } from '../../data/productImages';

const FOLDERS = ['All', ...new Set(IMAGE_KEYS.map((key) => key.split('/')[0]))];

// Grid of the photos that are already part of the website.
const ImagePicker = ({ value, onChange, defaultFolder = 'All' }) => {
  const [folder, setFolder] = useState(FOLDERS.includes(defaultFolder) ? defaultFolder : 'All');
  const keys = folder === 'All' ? IMAGE_KEYS : IMAGE_KEYS.filter((key) => key.startsWith(`${folder}/`));

  return (
    <div>
      <div className='flex flex-wrap gap-2 mb-2'>
        {FOLDERS.map((name) => (
          <button
            key={name}
            type='button'
            onClick={() => setFolder(name)}
            className={`text-xs px-2 py-1 rounded-full border ${folder === name ? 'border-primary text-primary' : 'border-gray-300 text-gray-600'}`}
          >
            {name}
          </button>
        ))}
      </div>
      <div className='grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-48 overflow-y-auto p-1'>
        {keys.map((key) => (
          <button
            key={key}
            type='button'
            title={key}
            onClick={() => onChange(key)}
            className={`rounded-md overflow-hidden border-2 ${value === key ? 'border-primary' : 'border-transparent hover:border-gray-300'}`}
          >
            <img src={imageUrl(key)} alt={key} className='w-full h-14 object-cover' />
          </button>
        ))}
      </div>
      <p className='text-xs text-gray-500 mt-1'>
        Need a photo that isn&apos;t here? Send it to your developer to add to the website.
      </p>
    </div>
  );
};

export default ImagePicker;
