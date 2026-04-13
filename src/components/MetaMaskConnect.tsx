import React, { useState, useEffect } from 'react';
import { Wallet, CheckCircle2, AlertCircle } from 'lucide-react';
import Button from './ui/Button';

interface MetaMaskConnectProps {
  onConnect: (address: string) => void;
  savedAddress?: string;
}

const MetaMaskConnect: React.FC<MetaMaskConnectProps> = ({ onConnect, savedAddress }) => {
  const [address, setAddress] = useState<string>(savedAddress || '');
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (savedAddress) {
      setAddress(savedAddress);
    }
  }, [savedAddress]);

  const formatAddress = (addr: string) => {
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  const connectWallet = async () => {
    setError('');
    setIsConnecting(true);

    if (typeof window.ethereum === 'undefined') {
      setError('Please install MetaMask');
      setIsConnecting(false);
      return;
    }

    try {
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      }) as string[];
      
      if (accounts.length > 0) {
        const userAddress = accounts[0];
        setAddress(userAddress);
        onConnect(userAddress);
      }
    } catch (err: any) {
      if (err.code === 4001) {
        setError('Connection rejected');
      } else {
        setError('Failed to connect');
      }
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className={`
        p-4 rounded-xl border transition-all duration-300
        ${address 
          ? 'bg-green-500/5 border-green-500/20' 
          : 'bg-[#161b22] border-[#30363d]'}
      `}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#21262d] flex items-center justify-center border border-[#30363d]">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg" 
                alt="MetaMask" 
                className="w-6 h-6"
              />
            </div>
            <div>
              <p className="text-[0.9rem] font-bold text-white leading-tight">
                MetaMask Wallet
              </p>
              <p className="text-[0.75rem] text-gray-400 mt-0.5">
                {address ? formatAddress(address) : 'Link your wallet for Web3 payments'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {!address && (
              <span className="text-[10px] bg-[#21262d] text-gray-400 px-2 py-1 rounded-md border border-[#30363d] font-bold uppercase tracking-wider">
                Not connected
              </span>
            )}
            
            {address ? (
              <CheckCircle2 className="text-green-500" size={20} />
            ) : (
              <button 
                type="button" 
                onClick={connectWallet}
                disabled={isConnecting}
                className="text-[0.75rem] font-bold text-blue-400 hover:text-blue-300 transition-colors uppercase tracking-widest border border-blue-400/30 px-3 py-1.5 rounded-md hover:bg-blue-400/10"
              >
                {isConnecting ? '...' : 'Connect'}
              </button>
            )}
          </div>
        </div>

        {/* Status/Error Messages */}
        {typeof window.ethereum === 'undefined' ? (
          <div className="flex items-center gap-2 p-2.5 rounded-md bg-yellow-500/5 border border-yellow-500/20 text-yellow-500/80 text-[0.7rem] font-bold">
            <AlertCircle size={14} />
            <span>MetaMask is not installed. <a href="https://metamask.io/download/" target="_blank" rel="noreferrer" className="underline hover:text-yellow-400">Install it here →</a></span>
          </div>
        ) : error && (
          <div className="flex items-center gap-2 p-2.5 rounded-md bg-red-500/5 border border-red-500/20 text-red-400 text-[0.7rem] font-bold">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default MetaMaskConnect;
