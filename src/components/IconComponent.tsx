'use client';

import * as PhosphorIcons from '@phosphor-icons/react';

interface IconComponentProps {
  name: string;
  size?: number;
  color?: string;
  weight?: 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone';
  className?: string;
}

export default function IconComponent({
  name,
  size = 24,
  color = 'currentColor',
  weight = 'regular',
  className = ''
}: IconComponentProps) {
  // الحصول على الأيقونة من مكتبة Phosphor Icons
  const IconName = name as keyof typeof PhosphorIcons;
  const Icon = PhosphorIcons[IconName] as React.ComponentType<any>;

  if (!Icon) {
    // إذا لم توجد الأيقونة، عرض أيقونة افتراضية
    const DefaultIcon = PhosphorIcons.Circle;
    return <DefaultIcon size={size} color={color} weight={weight} className={className} />;
  }

  return <Icon size={size} color={color} weight={weight} className={className} />;
}
