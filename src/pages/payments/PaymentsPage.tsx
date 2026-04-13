import React, { useState } from 'react';
import {
  DollarSign, ArrowUpRight, ArrowDownLeft, ArrowLeftRight,
  CreditCard, TrendingUp, Clock, CheckCircle, XCircle,
  Send, Plus, Minus, Eye, EyeOff, Building2
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

type TxType = 'deposit' | 'withdraw' | 'transfer' | 'funding';
type TxStatus = 'completed' | 'pending' | 'failed';

interface Transaction {
  id: string;
  type: TxType;
  amount: number;
  sender: string;
  receiver: string;
  status: TxStatus;
  date: string;
  note?: string;
  deal?: string;
}

const initialTransactions: Transaction[] = [
  { id: 'tx1', type: 'funding', amount: 250000, sender: 'Sarah Chen', receiver: 'TechFlow AI', status: 'completed', date: '2025-04-10', note: 'Series A - Tranche 1', deal: 'TechFlow AI Series A' },
  { id: 'tx2', type: 'deposit', amount: 500000, sender: 'Bank Transfer', receiver: 'Your Wallet', status: 'completed', date: '2025-04-08', note: 'Capital deposit' },
  { id: 'tx3', type: 'transfer', amount: 75000, sender: 'Your Wallet', receiver: 'James Wright', status: 'pending', date: '2025-04-07', note: 'Portfolio rebalancing' },
  { id: 'tx4', type: 'funding', amount: 100000, sender: 'Your Wallet', receiver: 'GreenEnergy Corp', status: 'completed', date: '2025-04-05', deal: 'GreenEnergy Seed Round' },
  { id: 'tx5', type: 'withdraw', amount: 30000, sender: 'Your Wallet', receiver: 'Bank Account', status: 'completed', date: '2025-04-03', note: 'Personal withdrawal' },
  { id: 'tx6', type: 'funding', amount: 50000, sender: 'Your Wallet', receiver: 'DataVault Inc', status: 'failed', date: '2025-04-01', deal: 'DataVault Pre-Seed' },
];

const DEAL_OPTIONS = [
  { id: 'deal1', name: 'TechFlow AI Series A', entrepreneur: 'Alex Kumar', target: 1000000, raised: 650000 },
  { id: 'deal2', name: 'GreenEnergy Seed Round', entrepreneur: 'Priya Patel', target: 500000, raised: 320000 },
  { id: 'deal3', name: 'MedTech Solutions Pre-Seed', entrepreneur: 'Sam Johnson', target: 250000, raised: 80000 },
];

const TxIcon: React.FC<{ type: TxType }> = ({ type }) => {
  if (type === 'deposit') return <ArrowDownLeft size={18} className="text-success-700" />;
  if (type === 'withdraw') return <ArrowUpRight size={18} className="text-error-600" />;
  if (type === 'transfer') return <ArrowLeftRight size={18} className="text-primary-600" />;
  return <Building2 size={18} className="text-secondary-700" />;
};

const TxBgColor: Record<TxType, string> = {
  deposit: 'bg-success-50',
  withdraw: 'bg-error-50',
  transfer: 'bg-primary-50',
  funding: 'bg-secondary-50',
};

export const PaymentsPage: React.FC = () => {
  const { user } = useAuth();
  const [balance, setBalance] = useState(1245000);
  const [showBalance, setShowBalance] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [activeTab, setActiveTab] = useState<'overview' | 'deposit' | 'withdraw' | 'transfer' | 'fund'>('overview');
  const [filterStatus, setFilterStatus] = useState<'all' | TxStatus>('all');
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [note, setNote] = useState('');
  const [selectedDeal, setSelectedDeal] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!user) return null;

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

  const filteredTx = transactions.filter(tx => filterStatus === 'all' || tx.status === filterStatus);

  const totalDeposited = transactions.filter(t => t.type === 'deposit' && t.status === 'completed').reduce((s, t) => s + t.amount, 0);
  const totalFunded = transactions.filter(t => t.type === 'funding' && t.status === 'completed').reduce((s, t) => s + t.amount, 0);
  const pendingAmount = transactions.filter(t => t.status === 'pending').reduce((s, t) => s + t.amount, 0);

  const processTransaction = async () => {
    const amt = parseFloat(amount);
    if (!amount || isNaN(amt) || amt <= 0) { toast.error('Enter a valid amount'); return; }
    if (amt > balance && activeTab !== 'deposit') { toast.error('Insufficient balance'); return; }
    if (activeTab === 'fund' && !selectedDeal) { toast.error('Select a deal to fund'); return; }
    if ((activeTab === 'transfer' || activeTab === 'withdraw') && !recipient && activeTab !== 'withdraw') {
      toast.error('Enter recipient name');
      return;
    }

    setIsProcessing(true);
    await new Promise(r => setTimeout(r, 1500));

    const dealName = DEAL_OPTIONS.find(d => d.id === selectedDeal)?.name;
    const newTx: Transaction = {
      id: `tx${Date.now()}`,
      type: activeTab === 'fund' ? 'funding' : activeTab as TxType,
      amount: amt,
      sender: activeTab === 'deposit' ? 'Bank Transfer' : user.name,
      receiver: activeTab === 'deposit' ? 'Your Wallet' : activeTab === 'withdraw' ? 'Bank Account' : activeTab === 'fund' ? (dealName || 'Deal') : recipient,
      status: 'completed',
      date: new Date().toISOString().split('T')[0],
      note: note || undefined,
      deal: activeTab === 'fund' ? dealName : undefined,
    };

    if (activeTab === 'deposit') setBalance(b => b + amt);
    else setBalance(b => b - amt);

    setTransactions(prev => [newTx, ...prev]);
    setIsProcessing(false);
    setAmount('');
    setRecipient('');
    setNote('');
    setSelectedDeal('');
    setActiveTab('overview');
    toast.success(`${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} of ${formatCurrency(amt)} successful!`);
  };

  const tabConfig = [
    { id: 'overview', label: 'Overview', icon: <TrendingUp size={15} /> },
    { id: 'deposit', label: 'Deposit', icon: <Plus size={15} /> },
    { id: 'withdraw', label: 'Withdraw', icon: <Minus size={15} /> },
    { id: 'transfer', label: 'Transfer', icon: <Send size={15} /> },
    { id: 'fund', label: 'Fund a Deal', icon: <Building2 size={15} /> },
  ] as const;

  const renderForm = (type: 'deposit' | 'withdraw' | 'transfer' | 'fund') => (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold text-gray-900 capitalize">
          {type === 'fund' ? 'Fund a Deal' : type}
        </h2>
      </CardHeader>
      <CardBody className="space-y-4 max-w-md">
        {type === 'fund' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Deal *</label>
            <select
              value={selectedDeal}
              onChange={e => setSelectedDeal(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">-- Choose a deal to fund --</option>
              {DEAL_OPTIONS.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            {selectedDeal && (() => {
              const deal = DEAL_OPTIONS.find(d => d.id === selectedDeal)!;
              const pct = Math.round((deal.raised / deal.target) * 100);
              return (
                <div className="mt-3 p-3 bg-secondary-50 rounded-lg border border-secondary-100">
                  <p className="text-xs font-medium text-secondary-700">{deal.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">by {deal.entrepreneur}</p>
                  <div className="mt-2">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>{formatCurrency(deal.raised)} raised</span>
                      <span>{pct}% of {formatCurrency(deal.target)}</span>
                    </div>
                    <div className="h-1.5 bg-gray-200 rounded-full">
                      <div className="h-1.5 bg-secondary-500 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {type === 'transfer' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Recipient *</label>
            <input
              value={recipient}
              onChange={e => setRecipient(e.target.value)}
              placeholder="Name or wallet ID"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Amount (USD) *</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">$</span>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="0.00"
              min="0"
              className="w-full border border-gray-300 rounded-lg pl-7 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          {type !== 'deposit' && (
            <p className="text-xs text-gray-400 mt-1">Available: {showBalance ? formatCurrency(balance) : '••••••'}</p>
          )}
          {/* Quick amounts */}
          <div className="flex gap-2 mt-2 flex-wrap">
            {[1000, 10000, 50000, 100000].map(a => (
              <button key={a} onClick={() => setAmount(String(a))} className="text-xs px-2.5 py-1 border border-gray-200 rounded-full text-gray-600 hover:border-primary-400 hover:text-primary-600 transition-colors">
                {formatCurrency(a)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Note (optional)</label>
          <input
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Add a note..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-500 border border-gray-200">
          🔒 This is a simulated transaction. No real money is transferred.
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setActiveTab('overview')}>Cancel</Button>
          <Button onClick={processTransaction} disabled={isProcessing} leftIcon={<CheckCircle size={15} />}>
            {isProcessing ? 'Processing...' : `Confirm ${type === 'fund' ? 'Investment' : type.charAt(0).toUpperCase() + type.slice(1)}`}
          </Button>
        </div>
      </CardBody>
    </Card>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Payments & Wallet</h1>
        <p className="text-gray-600">Manage your funds, transactions, and deal investments</p>
      </div>

      {/* Wallet card */}
      <div className="bg-gradient-to-r from-primary-700 to-primary-900 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="relative">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-primary-200 text-sm font-medium">Total Balance</p>
              <div className="flex items-center gap-3 mt-2">
                <h2 className="text-3xl font-bold tracking-tight">
                  {showBalance ? formatCurrency(balance) : '••••••••'}
                </h2>
                <button onClick={() => setShowBalance(v => !v)} className="text-primary-300 hover:text-white transition-colors">
                  {showBalance ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div className="p-3 bg-white/10 rounded-xl">
              <CreditCard size={28} className="text-white" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-400" />
            <p className="text-primary-200 text-sm">Account Active · {user.name}</p>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {[
              { label: 'Total Deposited', value: formatCurrency(totalDeposited), icon: <ArrowDownLeft size={14} /> },
              { label: 'Total Funded', value: formatCurrency(totalFunded), icon: <Building2 size={14} /> },
              { label: 'Pending', value: formatCurrency(pendingAmount), icon: <Clock size={14} /> },
            ].map(stat => (
              <div key={stat.label} className="bg-white/10 rounded-xl p-3">
                <div className="flex items-center gap-1 text-primary-200 text-xs mb-1">{stat.icon}<span>{stat.label}</span></div>
                <p className="font-semibold text-sm">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { tab: 'deposit' as const, label: 'Deposit', icon: <Plus size={20} />, color: 'text-success-700 bg-success-50 hover:bg-success-100' },
          { tab: 'withdraw' as const, label: 'Withdraw', icon: <Minus size={20} />, color: 'text-error-600 bg-error-50 hover:bg-error-100' },
          { tab: 'transfer' as const, label: 'Transfer', icon: <Send size={20} />, color: 'text-primary-600 bg-primary-50 hover:bg-primary-100' },
          { tab: 'fund' as const, label: 'Fund a Deal', icon: <Building2 size={20} />, color: 'text-secondary-700 bg-secondary-50 hover:bg-secondary-100' },
        ].map(action => (
          <button key={action.tab} onClick={() => setActiveTab(action.tab)} className={`flex flex-col items-center gap-2 p-4 rounded-xl font-medium text-sm transition-colors ${action.color}`}>
            {action.icon}
            <span>{action.label}</span>
          </button>
        ))}
      </div>

      {/* Tab forms */}
      {activeTab !== 'overview' && renderForm(activeTab)}

      {/* Overview tab */}
      {activeTab === 'overview' && (
        <Card>
          <CardHeader className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <h2 className="text-lg font-semibold text-gray-900">Transaction History</h2>
            <div className="flex gap-2 flex-wrap">
              {(['all', 'completed', 'pending', 'failed'] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`text-xs px-3 py-1.5 rounded-full font-medium capitalize transition-colors ${filterStatus === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardBody>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">Type</th>
                    <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                    <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Sender</th>
                    <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Receiver</th>
                    <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                    <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTx.map(tx => (
                    <tr key={tx.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-2">
                          <div className={`p-1.5 rounded-lg ${TxBgColor[tx.type]}`}>
                            <TxIcon type={tx.type} />
                          </div>
                          <div>
                            <p className="capitalize font-medium text-gray-900">{tx.type}</p>
                            {tx.deal && <p className="text-xs text-gray-400 truncate max-w-[120px]">{tx.deal}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        <span className={`font-semibold ${tx.type === 'deposit' ? 'text-success-700' : tx.type === 'withdraw' || tx.type === 'transfer' ? 'text-error-600' : 'text-gray-900'}`}>
                          {tx.type === 'deposit' ? '+' : '-'}{formatCurrency(tx.amount)}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-gray-600 hidden md:table-cell">{tx.sender}</td>
                      <td className="py-3 px-2 text-gray-600 hidden md:table-cell">{tx.receiver}</td>
                      <td className="py-3 px-2">
                        <Badge
                          variant={tx.status === 'completed' ? 'success' : tx.status === 'pending' ? 'warning' : 'error'}
                          size="sm"
                        >
                          {tx.status === 'completed' ? <CheckCircle size={11} className="mr-1" /> : tx.status === 'pending' ? <Clock size={11} className="mr-1" /> : <XCircle size={11} className="mr-1" />}
                          {tx.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-gray-500 hidden sm:table-cell">{tx.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredTx.length === 0 && (
                <div className="text-center py-10 text-gray-400">
                  <DollarSign size={32} className="mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">No transactions found.</p>
                </div>
              )}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
};
