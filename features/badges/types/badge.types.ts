export interface Badge {
  id: string;
  protectedAreaId: string;
  name: string;
  description: string;
  message: string;
  imageUrl: string;
  createdAt: string;
}

/**
 * Insignia que el estudiante ya ganó, con los datos del otorgamiento que
 * usa su certificado (ver EarnedBadgeResponseDoc en la API).
 */
export interface EarnedBadge extends Badge {
  /** Id del otorgamiento; se muestra como folio del certificado. */
  certificateId: string;
  earnedAt: string;
  protectedAreaName: string;
}

export interface FindBadgesParams {
  protectedAreaId: string;
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
}

/**
 * Resultado de revisar el avance de un área: `justUnlocked` solo trae las
 * insignias otorgadas en esta llamada (para disparar el confeti una sola
 * vez), `earnedBadges` siempre trae todas las que el estudiante ya tiene
 * para esa área.
 */
export interface BadgeAwardResult {
  completed: boolean;
  justUnlocked: EarnedBadge[];
  earnedBadges: EarnedBadge[];
}
