import React from 'react';

export const Empty: React.FC<any> = ({ description = 'No Data' }) => (
  <div className="flex flex-col items-center justify-center py-12 text-gray-400">
    <div className="text-4xl mb-2">∅</div>
    <div>{description}</div>
  </div>
);
