'use client';

import { Activity, Wifi, Power, AlertCircle, Zap, Loader2 } from 'lucide-react';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface DataPoint {
  time: string;
  score: number;
}

interface ESPData {
  score: number;
  status: 'FAR' | 'MEDIUM' | 'NEAR';
  bulb: 'OFF' | 'PULSE' | 'ON';
}

export default function Dashboard() {
  const [data, setData] = useState<DataPoint[]>(Array(30).fill({ time: '', score: 0 }));
  const [currentStatus, setCurrentStatus] = useState<ESPData | null>(null);
  const [ipAddress, setIpAddress] = useState<string>('192.168.1.100'); // Default IP
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (isInitial = false) => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1500);
      
      const response = await fetch(`http://${ipAddress}/api/data`, {
        signal: controller.signal,
        cache: 'no-store'
      });
      clearTimeout(timeoutId);

      if (!response.ok) throw new Error('Device response error');
      const json: ESPData = await response.json();

      setIsConnected(true);
      setError(null);
      setCurrentStatus(json);

      setData(currentData => {
        const newData = [...currentData.slice(1), {
          time: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          score: json.score
        }];
        return newData;
      });
      return true;
    } catch (err) {
      if (isInitial) {
        setError('Failed to connect to ESP32. Verify IP address and network availability.');
      } else if (isConnected) {
        setError('Connection lost.');
      }
      setIsConnected(false);
      return false;
    }
  }, [ipAddress, isConnected]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isConnected) {
      interval = setInterval(() => {
        fetchData();
      }, 200);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isConnected, fetchData]);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isConnecting) return;
    
    setIsConnecting(true);
    setError(null);
    await fetchData(true);
    setIsConnecting(false);
  };

  const statusColors = {
    'FAR': 'text-green-400 drop-shadow-[0_0_15px_rgba(74,222,128,0.5)]',
    'MEDIUM': 'text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]',
    'NEAR': 'text-red-400 drop-shadow-[0_0_15px_rgba(248,113,113,0.5)]'
  };

  const bulbColors = {
    'OFF': 'text-gray-500',
    'PULSE': 'text-blue-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.8)] animate-pulse',
    'ON': 'text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.8)]'
  };

  const theme = useMemo(() => {
    switch (currentStatus?.status) {
      case 'NEAR': return { border: 'border-red-500/50', glow: 'shadow-[0_0_40px_rgba(248,113,113,0.3)]', chart: '#f87171' };
      case 'MEDIUM': return { border: 'border-yellow-500/50', glow: 'shadow-[0_0_40px_rgba(250,204,21,0.3)]', chart: '#facc15' };
      default: return { border: 'border-white/10', glow: 'shadow-2xl', chart: '#38bdf8' };
    }
  }, [currentStatus?.status]);

  return (
    <div className="min-h-screen bg-[#0d1117] text-gray-100 font-sans relative overflow-hidden flex flex-col items-center">
      <div className="fixed inset-0 z-0 bg-[radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.05)_0%,rgba(13,17,23,1)_70%)] animate-[pulseBg_10s_ease-in-out_infinite_alternate]" />

      <div className="z-10 w-full max-w-6xl p-6 flex flex-col gap-8">
        <header className="w-full text-center py-8 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-sky-500 to-transparent opacity-50"></div>
          <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-sky-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent mb-2">
            TempMent
          </h1>
          <p className="text-gray-400 text-lg flex items-center justify-center gap-2">
            <Zap size={18} className="text-yellow-400" />
            Real-time Wi-Fi Sensing & Automation
          </p>

          <form onSubmit={handleConnect} className="mt-6 flex flex-col md:flex-row justify-center items-center gap-4 max-w-md mx-auto">
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Wifi className={`h-5 w-5 ${isConnected ? 'text-green-400' : 'text-gray-500'}`} />
              </div>
              <input
                type="text"
                value={ipAddress}
                onChange={(e) => setIpAddress(e.target.value)}
                placeholder="ESP32 IP Address"
                className="block w-full pl-10 pr-3 py-2 border border-white/10 rounded-xl leading-5 bg-black/30 text-gray-300 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 sm:text-sm transition-all shadow-inner"
              />
            </div>
            <button
              type="submit"
              disabled={isConnecting}
              className="w-full md:w-auto px-6 py-2 border border-transparent text-sm font-medium rounded-xl text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:ring-offset-[#0d1117] transition-colors shadow-lg shadow-sky-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[130px]"
            >
              {isConnecting ? <Loader2 size={16} className="animate-spin" /> : null}
              {isConnecting ? 'Connecting' : isConnected ? 'Connected' : 'Connect'}
            </button>
          </form>
          {error && <p className="text-red-400 mt-4 text-sm flex items-center justify-center gap-1"><AlertCircle size={14} /> {error}</p>}
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className={`bg-white/5 ${theme.border} rounded-3xl p-6 backdrop-blur-xl ${theme.glow} hover:-translate-y-1 transition-all duration-500 col-span-1 md:col-span-1 flex flex-col justify-between`}>
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Activity className="text-sky-400" />
                <h3 className="text-lg font-semibold text-gray-300 uppercase tracking-wider">Motion Energy</h3>
              </div>
              <div className="text-6xl font-black text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.2)] my-4">
                {currentStatus ? currentStatus.score.toFixed(1) : '0.0'}
              </div>
              <p className="text-gray-400 text-sm">Relative Perturbation Score</p>
            </div>
            <div className="mt-4 pt-4 border-t border-white/10 text-xs text-gray-500 flex justify-between">
              <span>CSI Firmware</span>
              <span>Smooth + Baseline</span>
            </div>
          </div>

          <div className={`bg-white/5 ${theme.border} rounded-3xl p-6 backdrop-blur-xl ${theme.glow} hover:-translate-y-1 transition-all duration-500 flex flex-col justify-between`}>
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Wifi className="text-sky-400" />
                <h3 className="text-lg font-semibold text-gray-300 uppercase tracking-wider">Proximity Zone</h3>
              </div>
              <div className={`text-6xl font-black my-4 transition-colors duration-300 ${statusColors[currentStatus?.status || 'FAR']}`}>
                {currentStatus?.status || 'UNKNOWN'}
              </div>
              <p className="text-gray-400 text-sm">Detected Spatial Range</p>
            </div>
            <div className="mt-4 pt-4 border-t border-white/10 text-xs text-gray-500 flex justify-between">
              <span>Thresholds:</span>
              <span>&gt;8 MED | &gt;20 NEAR</span>
            </div>
          </div>

          <div className={`bg-white/5 ${theme.border} rounded-3xl p-6 backdrop-blur-xl ${theme.glow} hover:-translate-y-1 transition-all duration-500 flex flex-col justify-between`}>
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Power className="text-sky-400" />
                <h3 className="text-lg font-semibold text-gray-300 uppercase tracking-wider">Relay Status</h3>
              </div>
              <div className={`text-6xl font-black my-4 transition-all duration-300 ${bulbColors[currentStatus?.bulb || 'OFF']}`}>
                {currentStatus?.bulb || 'OFF'}
              </div>
              <p className="text-gray-400 text-sm">Smart Endpoint State</p>
            </div>
            <div className="mt-4 pt-4 border-t border-white/10 text-xs text-gray-500 flex justify-between">
              <span>GPIO 14</span>
              <span>Digital Output</span>
            </div>
          </div>

          <div className={`bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl col-span-1 md:col-span-3 hover:-translate-y-1 transition-transform duration-300`}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Activity className="text-sky-400" />
                <h3 className="text-lg font-semibold text-gray-300 uppercase tracking-wider">Live Telemetry</h3>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono text-gray-500">
                <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-yellow-400"></div> MEDIUM {'>'} 8</span>
                <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-400"></div> NEAR {'>'} 20</span>
              </div>
            </div>
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 10, right: 30, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={theme.chart} stopOpacity={0.8} />
                      <stop offset="95%" stopColor={theme.chart} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis
                    dataKey="time"
                    stroke="rgba(255,255,255,0.2)"
                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
                    minTickGap={30}
                  />
                  <YAxis
                    stroke="rgba(255,255,255,0.2)"
                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
                    domain={[0, Math.max(25, ...data.map(d => d.score))]}
                    yAxisId="left"
                  />
                  <ReferenceLine y={8} yAxisId="left" stroke="#facc15" strokeDasharray="3 3" opacity={0.5} label={{ position: 'insideTopLeft', value: 'MEDIUM TRG', fill: '#facc15', fontSize: 10 }} />
                  <ReferenceLine y={20} yAxisId="left" stroke="#f87171" strokeDasharray="3 3" opacity={0.5} label={{ position: 'insideTopLeft', value: 'NEAR TRG', fill: '#f87171', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'rgba(13, 17, 23, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)' }}
                    itemStyle={{ color: '#c9d1d9' }}
                    labelStyle={{ color: '#8b949e', marginBottom: '4px' }}
                  />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="score"
                    stroke={theme.chart}
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorScore)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
