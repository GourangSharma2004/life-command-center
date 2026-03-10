import React from 'react';
import DomainPanel from '../../components/docs/DomainPanel';
import FilePanel from '../../components/docs/FilePanel';
import EditorPanel from '../../components/docs/EditorPanel';

const DocsDashboard: React.FC = () => {
  return (
    <div
      className="flex"
      style={{
        height: 'calc(100vh - 52px)',
        backgroundColor: 'rgb(11, 15, 22)',
      }}
    >
      {/* Left: Domains — narrow rail */}
      <div
        className="flex-shrink-0 border-r"
        style={{ width: '200px', borderColor: 'rgba(55, 65, 81, 0.35)' }}
      >
        <DomainPanel />
      </div>

      {/* Middle: Files */}
      <div
        className="flex-shrink-0 border-r"
        style={{ width: '240px', borderColor: 'rgba(55, 65, 81, 0.35)' }}
      >
        <FilePanel />
      </div>

      {/* Right: Editor — takes remaining space */}
      <div className="flex-1 min-w-0">
        <EditorPanel />
      </div>
    </div>
  );
};

export default DocsDashboard;
