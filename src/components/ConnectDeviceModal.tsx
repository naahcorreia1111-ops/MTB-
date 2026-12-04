import React, { useEffect, useState } from 'react';
import {
  Cast,
  Check,
  Monitor,
  Plus,
  RefreshCw,
  Speaker,
  Tv,
  Volume2,
  X,
} from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import type { Musica } from '../types';

export type DeviceKind = 'local' | 'tv' | 'speaker';

export interface PlaybackDevice {
  id: string;
  nome: string;
  protocolo: string;
  tipo: DeviceKind;
}

export const DEFAULT_DEVICES: PlaybackDevice[] = [
  {
    id: 'local-browser',
    nome: 'Este navegador',
    protocolo: 'Áudio local do dispositivo',
    tipo: 'local',
  },
  {
    id: 'tv-sala-4k',
    nome: 'Smart TV Sala 4K',
    protocolo: 'Google Cast · Wi-Fi',
    tipo: 'tv',
  },
  {
    id: 'tv-quarto-oled',
    nome: 'TV Quarto OLED',
    protocolo: 'AirPlay / DLNA',
    tipo: 'tv',
  },
  {
    id: 'soundbar-studio',
    nome: 'Soundbar Studio',
    protocolo: 'Wi-Fi Áudio HD',
    tipo: 'speaker',
  },
  {
    id: 'caixa-bt',
    nome: 'Caixa Portátil Festa',
    protocolo: 'Bluetooth 5.3',
    tipo: 'speaker',
  },
];

interface ConnectDeviceModalProps {
  open: boolean;
  devices: PlaybackDevice[];
  connectedDeviceId: string;
  remoteVolume: number;
  activeSong: Musica | null;
  onClose: () => void;
  onSelectDevice: (device: PlaybackDevice) => void;
  onVolumeChange: (vol: number) => void;
  onAddCustomDevice: (nome: string, codigoTv: string) => void;
}

const DeviceIcon: React.FC<{ tipo: DeviceKind; active: boolean }> = ({ tipo, active }) => {
  const cls = active ? 'text-[#0B0A10]' : 'text-[#C7C3D8]';
  if (tipo === 'tv') return <Tv size={18} className={cls} aria-hidden="true" />;
  if (tipo === 'speaker') return <Speaker size={18} className={cls} aria-hidden="true" />;
  return <Monitor size={18} className={cls} aria-hidden="true" />;
};

export const ConnectDeviceModal: React.FC<ConnectDeviceModalProps> = ({
  open,
  devices,
  connectedDeviceId,
  remoteVolume,
  activeSong,
  onClose,
  onSelectDevice,
  onVolumeChange,
  onAddCustomDevice,
}) => {
  const { t } = useLanguage();
  const [scanning, setScanning] = useState(false);
  const [showPairTv, setShowPairTv] = useState(false);
  const [tvName, setTvName] = useState('');
  const [tvCode, setTvCode] = useState('');
  const [pairError, setPairError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setPairError(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const activeDevice =
    devices.find((d) => d.id === connectedDeviceId) || devices[0];
  const isRemote = activeDevice.tipo !== 'local';

  const handleScan = () => {
    setScanning(true);
    window.setTimeout(() => setScanning(false), 650);
  };

  const handlePairSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = tvName.trim();
    const cleanCode = tvCode.trim();
    if (!cleanName) {
      setPairError('Informe o nome da TV ou dispositivo.');
      return;
    }
    if (cleanCode && cleanCode.length < 4) {
      setPairError('O código de pareamento da TV deve ter pelo menos 4 caracteres.');
      return;
    }
    onAddCustomDevice(cleanName, cleanCode);
    setTvName('');
    setTvCode('');
    setPairError(null);
    setShowPairTv(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="connect-device-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#13111C] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-primary)]/20 text-[var(--accent-primary)]">
              <Cast size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 id="connect-device-title" className="font-display text-base font-bold text-white">
                {t('connectModalTitle')}
              </h2>
              <p className="text-xs text-[#A6A2B8]">
                {t('connectModalSubtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('cancel')}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#A6A2B8] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="toca-scroll flex-1 space-y-4 overflow-y-auto p-5">
          {/* Active Output Banner */}
          <div className="rounded-xl border border-white/10 bg-[#0F0D17] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#A6A2B8]">
                  {t('playingNowOn')}
                </p>
                <p className="mt-0.5 truncate font-display text-sm font-bold text-[var(--accent-secondary)]">
                  {activeDevice.nome}
                </p>
                {activeSong && (
                  <p className="mt-0.5 truncate text-xs text-[#D6D2E6]">
                    {activeSong.Titulo} — {activeSong.Artista}
                  </p>
                )}
              </div>

              {isRemote && (
                <button
                  type="button"
                  onClick={() => onSelectDevice(devices[0])}
                  className="min-h-[36px] shrink-0 rounded-lg border border-white/15 bg-[#13111C] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#FF2A85] hover:text-[#FFB8D4]"
                >
                  {t('disconnect')}
                </button>
              )}
            </div>

            {isRemote && (
              <div className="mt-4 space-y-1.5 border-t border-white/10 pt-3">
                <div className="flex items-center justify-between text-xs text-[#C7C3D8]">
                  <label htmlFor="remote-device-volume" className="flex items-center gap-1.5 font-medium">
                    <Volume2 size={14} aria-hidden="true" />
                    {t('deviceVolume')}
                  </label>
                  <span className="font-mono tabular-nums text-[var(--accent-secondary)]">
                    {remoteVolume}%
                  </span>
                </div>
                <input
                  id="remote-device-volume"
                  type="range"
                  min={0}
                  max={100}
                  value={remoteVolume}
                  onChange={(e) => onVolumeChange(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/15 accent-[var(--accent-secondary)]"
                />
              </div>
            )}
          </div>

          {/* Device List Header */}
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#D6D2E6]">
              {t('availableDevices')}
            </h3>
            <button
              type="button"
              onClick={handleScan}
              disabled={scanning}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-[var(--accent-secondary)] transition-colors hover:bg-white/5 disabled:opacity-60"
            >
              <RefreshCw
                size={13}
                className={scanning ? 'animate-spin' : ''}
                aria-hidden="true"
              />
              {scanning ? t('scanning') : t('refresh')}
            </button>
          </div>

          {/* Available Devices */}
          <div className="space-y-2" role="radiogroup" aria-label="Selecionar dispositivo de saída">
            {devices.map((device) => {
              const isSelected = device.id === activeDevice.id;
              return (
                <button
                  key={device.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectDevice(device)}
                  className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                    isSelected
                      ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)]/12 text-white'
                      : 'border-white/10 bg-[#0B0A10] text-[#D6D2E6] hover:border-white/25 hover:text-white'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        isSelected
                          ? 'bg-[var(--accent-secondary)]'
                          : 'border border-white/10 bg-[#13111C]'
                      }`}
                    >
                      <DeviceIcon tipo={device.tipo} active={isSelected} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{device.nome}</p>
                      <p className="truncate text-[11px] text-[#A6A2B8]">
                        {device.protocolo}
                      </p>
                    </div>
                  </div>

                  {isSelected && (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-secondary)] text-[#0B0A10]">
                      <Check size={15} strokeWidth={3} aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Pair Custom TV by Code */}
          {showPairTv ? (
            <form
              onSubmit={handlePairSubmit}
              className="space-y-3 rounded-xl border border-white/12 bg-[#0F0D17] p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">
                  {t('pairTvByCode')}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowPairTv(false);
                    setPairError(null);
                  }}
                  className="text-xs text-[#A6A2B8] hover:text-white"
                >
                  {t('cancel')}
                </button>
              </div>

              {pairError && (
                <p role="alert" className="text-xs font-medium text-[#FFB8D4]">
                  {pairError}
                </p>
              )}

              <div className="space-y-1">
                <label htmlFor="pair-tv-name" className="block text-[11px] font-medium text-[#C7C3D8]">
                  {t('tvNameLabel')}
                </label>
                <input
                  id="pair-tv-name"
                  type="text"
                  value={tvName}
                  onChange={(e) => setTvName(e.target.value)}
                  placeholder="Ex: TV Samsung Sala"
                  maxLength={45}
                  className="min-h-[38px] w-full rounded-lg border border-white/15 bg-[#0B0A10] px-3 py-1.5 text-xs text-white placeholder-[#6D6880] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pair-tv-code" className="block text-[11px] font-medium text-[#C7C3D8]">
                  {t('tvCodeLabel')}
                </label>
                <input
                  id="pair-tv-code"
                  type="text"
                  value={tvCode}
                  onChange={(e) => setTvCode(e.target.value)}
                  placeholder="Ex: 842-910"
                  maxLength={12}
                  className="min-h-[38px] w-full rounded-lg border border-white/15 bg-[#0B0A10] px-3 py-1.5 font-mono text-xs text-white placeholder-[#6D6880] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="min-h-[38px] w-full rounded-lg bg-[var(--accent-primary)] px-4 py-2 font-display text-xs font-bold text-white transition-opacity hover:opacity-90"
              >
                {t('pairAndConnectTv')}
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setShowPairTv(true)}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-[#0B0A10] px-4 py-2 text-xs font-semibold text-[#D6D2E6] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)]"
            >
              <Plus size={15} aria-hidden="true" />
              {t('linkAnotherTv')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
