import React, { useState, useRef, useEffect } from 'react';
import {
  FileText, Upload, Download, Trash2, Share2, Eye,
  PenLine, CheckCircle, Clock, FilePen, Plus,
  Search, Filter, X, File
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

type DocStatus = 'Draft' | 'In Review' | 'Signed';

interface Doc {
  id: string;
  name: string;
  type: string;
  size: string;
  lastModified: string;
  shared: boolean;
  status: DocStatus;
  ownerId: string;
  ownerName: string;
  signed?: boolean;
}

const initialDocs: Doc[] = [
  { id: 'd1', name: 'Series A Term Sheet.pdf', type: 'PDF', size: '1.2 MB', lastModified: '2025-04-10', shared: true, status: 'In Review', ownerId: 'i1', ownerName: 'Sarah Chen' },
  { id: 'd2', name: 'NDA Agreement.pdf', type: 'PDF', size: '0.8 MB', lastModified: '2025-04-08', shared: true, status: 'Signed', ownerId: 'i2', ownerName: 'James Wright', signed: true },
  { id: 'd3', name: 'Pitch Deck 2025.pdf', type: 'PDF', size: '4.5 MB', lastModified: '2025-04-06', shared: false, status: 'Draft', ownerId: 'e1', ownerName: 'Alex Kumar' },
  { id: 'd4', name: 'Financial Projections Q2.xlsx', type: 'Spreadsheet', size: '2.1 MB', lastModified: '2025-04-05', shared: true, status: 'Draft', ownerId: 'e1', ownerName: 'Alex Kumar' },
  { id: 'd5', name: 'Shareholder Agreement.pdf', type: 'PDF', size: '3.3 MB', lastModified: '2025-03-30', shared: true, status: 'Signed', ownerId: 'i1', ownerName: 'Sarah Chen', signed: true },
  { id: 'd6', name: 'Business Plan 2025.docx', type: 'Document', size: '1.8 MB', lastModified: '2025-03-25', shared: false, status: 'In Review', ownerId: 'e1', ownerName: 'Alex Kumar' },
];

const STATUS_COLORS: Record<DocStatus, string> = {
  Draft: 'gray',
  'In Review': 'warning',
  Signed: 'success',
};

const StatusIcon: React.FC<{ status: DocStatus }> = ({ status }) => {
  if (status === 'Draft') return <FilePen size={14} className="text-gray-500" />;
  if (status === 'In Review') return <Clock size={14} className="text-accent-600" />;
  return <CheckCircle size={14} className="text-success-700" />;
};

export const DocumentChamberPage: React.FC = () => {
  const { user } = useAuth();
  const [docs, setDocs] = useState<Doc[]>(initialDocs);
  const [selectedDoc, setSelectedDoc] = useState<Doc | null>(null);
  const [activeFilter, setActiveFilter] = useState<'All' | DocStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showSignModal, setShowSignModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [uploadName, setUploadName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [hasSigned, setHasSigned] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [signatureData, setSignatureData] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!user) return null;

  // Signature canvas drawing
  const startDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    setHasSigned(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1D4ED8';
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
    setHasSigned(true);
  };

  const endDraw = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) setSignatureData(canvas.toDataURL());
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setHasSigned(false);
    setSignatureData('');
  };

  const applySignature = () => {
    if (!hasSigned || !selectedDoc) {
      toast.error('Please draw your signature first');
      return;
    }
    setDocs(prev => prev.map(d => d.id === selectedDoc.id ? { ...d, status: 'Signed', signed: true, lastModified: new Date().toISOString().split('T')[0] } : d));
    setShowSignModal(false);
    setSelectedDoc(null);
    clearSignature();
    toast.success('Document signed successfully!');
  };

  const handleUpload = () => {
    if (!uploadName.trim()) { toast.error('Please enter a document name'); return; }
    const newDoc: Doc = {
      id: `d${Date.now()}`,
      name: uploadName.endsWith('.pdf') ? uploadName : `${uploadName}.pdf`,
      type: 'PDF',
      size: `${(Math.random() * 4 + 0.5).toFixed(1)} MB`,
      lastModified: new Date().toISOString().split('T')[0],
      shared: false,
      status: 'Draft',
      ownerId: user.id,
      ownerName: user.name,
    };
    setDocs(prev => [newDoc, ...prev]);
    setShowUploadModal(false);
    setUploadName('');
    toast.success('Document uploaded!');
  };

  const handleDelete = (id: string) => {
    setDocs(prev => prev.filter(d => d.id !== id));
    toast.success('Document deleted');
  };

  const handleStatusChange = (id: string, status: DocStatus) => {
    setDocs(prev => prev.map(d => d.id === id ? { ...d, status } : d));
    toast.success(`Status updated to ${status}`);
  };

  const handleShare = (doc: Doc) => {
    setDocs(prev => prev.map(d => d.id === doc.id ? { ...d, shared: !d.shared } : d));
    toast.success(doc.shared ? 'Document unshared' : 'Document shared!');
  };

  const filtered = docs
    .filter(d => activeFilter === 'All' || d.status === activeFilter)
    .filter(d => !searchQuery || d.name.toLowerCase().includes(searchQuery.toLowerCase()) || d.ownerName.toLowerCase().includes(searchQuery.toLowerCase()));

  const counts: Record<string, number> = {
    All: docs.length,
    Draft: docs.filter(d => d.status === 'Draft').length,
    'In Review': docs.filter(d => d.status === 'In Review').length,
    Signed: docs.filter(d => d.status === 'Signed').length,
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Document Chamber</h1>
          <p className="text-gray-600">Upload, review, and e-sign your deal documents</p>
        </div>
        <Button leftIcon={<Upload size={16} />} onClick={() => setShowUploadModal(true)}>
          Upload Document
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(['All', 'Draft', 'In Review', 'Signed'] as const).map(s => (
          <div
            key={s}
            onClick={() => setActiveFilter(s)}
            className={`p-4 rounded-xl border cursor-pointer transition-colors ${activeFilter === s ? 'bg-primary-50 border-primary-200' : 'bg-white border-gray-200 hover:bg-gray-50'}`}
          >
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{s}</p>
            <p className={`text-2xl font-bold mt-1 ${activeFilter === s ? 'text-primary-700' : 'text-gray-900'}`}>{counts[s]}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar: storage + quick access */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader><h2 className="text-base font-semibold text-gray-900">Storage</h2></CardHeader>
          <CardBody className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-500">Used</span>
                <span className="font-medium text-gray-900">13.7 GB</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full">
                <div className="h-2 bg-primary-600 rounded-full" style={{ width: '68%' }} />
              </div>
              <p className="text-xs text-gray-400 mt-1">6.3 GB of 20 GB available</p>
            </div>
            <div className="pt-3 border-t border-gray-100 space-y-1">
              {['Recent Files', 'Shared with Me', 'Pending Signature', 'Signed'].map(item => (
                <button key={item} className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                  {item}
                </button>
              ))}
            </div>
          </CardBody>
        </Card>

        {/* Document list */}
        <div className="lg:col-span-3 space-y-4">
          {/* Search + filter */}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search documents..."
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <Button variant="outline" leftIcon={<Filter size={14} />}>Filter</Button>
          </div>

          <Card>
            <CardHeader>
              <h2 className="text-base font-semibold text-gray-900">
                {activeFilter === 'All' ? 'All Documents' : `${activeFilter} Documents`}
                <span className="ml-2 text-sm font-normal text-gray-400">({filtered.length})</span>
              </h2>
            </CardHeader>
            <CardBody>
              {filtered.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <File size={36} className="mx-auto mb-3 text-gray-300" />
                  <p className="text-sm">No documents found.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filtered.map(doc => (
                    <div
                      key={doc.id}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-all group"
                    >
                      {/* Icon */}
                      <div className="p-2.5 bg-primary-50 rounded-lg shrink-0">
                        <FileText size={22} className="text-primary-600" />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium text-gray-900 truncate">{doc.name}</span>
                          <Badge variant={STATUS_COLORS[doc.status] as any} size="sm">
                            <StatusIcon status={doc.status} />
                            <span className="ml-1">{doc.status}</span>
                          </Badge>
                          {doc.shared && <Badge variant="secondary" size="sm">Shared</Badge>}
                        </div>
                        <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-400 flex-wrap">
                          <span>{doc.type}</span>
                          <span>{doc.size}</span>
                          <span>Modified {doc.lastModified}</span>
                          <span>by {doc.ownerName}</span>
                        </div>
                      </div>

                      {/* Status select */}
                      <select
                        value={doc.status}
                        onChange={e => handleStatusChange(doc.id, e.target.value as DocStatus)}
                        className="text-xs border border-gray-200 rounded-md px-2 py-1 text-gray-600 focus:outline-none focus:ring-1 focus:ring-primary-400 hidden sm:block"
                        onClick={e => e.stopPropagation()}
                      >
                        <option>Draft</option>
                        <option>In Review</option>
                        <option>Signed</option>
                      </select>

                      {/* Actions */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => { setSelectedDoc(doc); setShowPreviewModal(true); }}
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg"
                          title="Preview"
                        >
                          <Eye size={16} />
                        </button>
                        {doc.status !== 'Signed' && (
                          <button
                            onClick={() => { setSelectedDoc(doc); setShowSignModal(true); }}
                            className="p-1.5 text-gray-400 hover:text-secondary-600 hover:bg-secondary-50 rounded-lg"
                            title="Sign"
                          >
                            <PenLine size={16} />
                          </button>
                        )}
                        <button
                          onClick={() => handleShare(doc)}
                          className={`p-1.5 rounded-lg ${doc.shared ? 'text-primary-600 bg-primary-50' : 'text-gray-400 hover:text-primary-600 hover:bg-primary-50'}`}
                          title={doc.shared ? 'Unshare' : 'Share'}
                        >
                          <Share2 size={16} />
                        </button>
                        <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg" title="Download">
                          <Download size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(doc.id)}
                          className="p-1.5 text-gray-400 hover:text-error-600 hover:bg-error-50 rounded-lg"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-5 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Upload Document</h2>
              <button onClick={() => setShowUploadModal(false)} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
            </div>
            <div className="p-5 space-y-4">
              <div
                onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={e => { e.preventDefault(); setIsDragging(false); const file = e.dataTransfer.files[0]; if (file) setUploadName(file.name); }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${isDragging ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'}`}
              >
                <Upload size={32} className="mx-auto mb-3 text-gray-400" />
                <p className="text-sm font-medium text-gray-700">Drop files here or click to browse</p>
                <p className="text-xs text-gray-400 mt-1">PDF, DOCX, XLSX up to 50MB</p>
                <input ref={fileInputRef} type="file" className="hidden" accept=".pdf,.docx,.xlsx" onChange={e => { const f = e.target.files?.[0]; if (f) setUploadName(f.name); }} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Document Name</label>
                <input
                  value={uploadName}
                  onChange={e => setUploadName(e.target.value)}
                  placeholder="e.g. Investment Agreement 2025"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
            <div className="flex gap-3 p-5 border-t border-gray-200">
              <Button variant="outline" className="flex-1" onClick={() => setShowUploadModal(false)}>Cancel</Button>
              <Button className="flex-1" onClick={handleUpload}>Upload</Button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreviewModal && selectedDoc && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl">
            <div className="flex justify-between items-center p-5 border-b border-gray-200">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{selectedDoc.name}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{selectedDoc.type} · {selectedDoc.size} · {selectedDoc.lastModified}</p>
              </div>
              <button onClick={() => { setShowPreviewModal(false); setSelectedDoc(null); }} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
            </div>
            <div className="p-5">
              <div className="bg-gray-50 rounded-xl border border-gray-200 p-8 min-h-[320px] flex flex-col items-center justify-center text-center">
                <FileText size={56} className="text-primary-300 mb-4" />
                <p className="font-semibold text-gray-700">{selectedDoc.name}</p>
                <p className="text-sm text-gray-400 mt-2">Document preview · {selectedDoc.size}</p>
                <div className="mt-4 flex items-center gap-2">
                  <Badge variant={STATUS_COLORS[selectedDoc.status] as any}>
                    <StatusIcon status={selectedDoc.status} />
                    <span className="ml-1">{selectedDoc.status}</span>
                  </Badge>
                  {selectedDoc.signed && <Badge variant="success">✔ Signed</Badge>}
                </div>
                <div className="mt-6 p-4 bg-white rounded-lg border border-gray-200 text-left w-full max-w-sm">
                  <p className="text-xs text-gray-400 mb-1">Document excerpt (mock)</p>
                  <p className="text-sm text-gray-700 leading-relaxed">This agreement is entered into between the Investor and the Company pursuant to the terms set forth herein. The parties agree to the valuation, equity terms, and conditions outlined in Schedule A...</p>
                </div>
              </div>
            </div>
            <div className="flex gap-3 p-5 border-t border-gray-200">
              <Button variant="outline" className="flex-1" leftIcon={<Download size={14} />}>Download</Button>
              {selectedDoc.status !== 'Signed' && (
                <Button className="flex-1" leftIcon={<PenLine size={14} />} onClick={() => { setShowPreviewModal(false); setShowSignModal(true); }}>
                  Sign Document
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* E-Signature Modal */}
      {showSignModal && selectedDoc && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-5 border-b border-gray-200">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">E-Sign Document</h2>
                <p className="text-xs text-gray-400 mt-0.5">{selectedDoc.name}</p>
              </div>
              <button onClick={() => { setShowSignModal(false); setSelectedDoc(null); clearSignature(); }} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-gray-600">Draw your signature in the box below. This constitutes your legally binding electronic signature.</p>
              <div className="relative">
                <canvas
                  ref={canvasRef}
                  width={420}
                  height={120}
                  onMouseDown={startDraw}
                  onMouseMove={draw}
                  onMouseUp={endDraw}
                  onMouseLeave={endDraw}
                  className="w-full border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 cursor-crosshair"
                  style={{ touchAction: 'none' }}
                />
                {!hasSigned && (
                  <p className="absolute inset-0 flex items-center justify-center text-gray-300 text-sm pointer-events-none select-none">
                    Draw signature here
                  </p>
                )}
              </div>
              <div className="flex justify-between items-center text-xs text-gray-400">
                <span>Signing as: <strong className="text-gray-700">{user.name}</strong></span>
                <button onClick={clearSignature} className="text-primary-600 hover:text-primary-700 font-medium">Clear</button>
              </div>
              <div className="bg-primary-50 border border-primary-100 rounded-lg p-3 text-xs text-primary-700">
                ℹ️ By clicking "Apply Signature", you agree this signature is legally binding and represents your intent to sign this document.
              </div>
            </div>
            <div className="flex gap-3 p-5 border-t border-gray-200">
              <Button variant="outline" className="flex-1" onClick={() => { setShowSignModal(false); setSelectedDoc(null); clearSignature(); }}>Cancel</Button>
              <Button className="flex-1" leftIcon={<CheckCircle size={14} />} onClick={applySignature}>
                Apply Signature
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
