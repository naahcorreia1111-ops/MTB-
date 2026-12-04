import React, { useEffect, useState } from 'react';
import { getAvatarById } from '../lib/avatars';

interface UserAvatarProps {
  nome: string;
  avatarId?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  xs: 'h-6 w-6 text-[10px] rounded-md',
  sm: 'h-8 w-8 text-xs rounded-lg',
  md: 'h-12 w-12 text-base rounded-xl',
  lg: 'h-16 w-16 text-lg rounded-2xl',
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  nome,
  avatarId,
  size = 'md',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const avatar = getAvatarById(avatarId);
  const initials = (nome || 'U').trim().slice(0, 2).toUpperCase();

  useEffect(() => {
    setImgError(false);
  }, [avatarId]);

  if (avatar && !imgError) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden border border-[var(--accent-primary)]/50 bg-[#0B0A10] ${SIZE_CLASSES[size]} ${className}`}
      >
        <img
          src={avatar.imagePath}
          alt={`Avatar ${avatar.nome} de ${nome}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/15 font-display font-bold text-[var(--accent-primary)] ${SIZE_CLASSES[size]} ${className}`}
    >
      {initials}
    </div>
  );
};
