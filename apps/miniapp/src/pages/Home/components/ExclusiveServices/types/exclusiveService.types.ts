
export type ExclusiveServiceId =
  | "sender"
  | "member-uploader"
  | "group-manager"
  | "music-player";

export interface ExclusiveService {
  id: ExclusiveServiceId;
  title: string;
  description: string;
  icon?: string;
  route?: string;
  isActive: boolean;
}

export interface ExclusiveServicesProps {
  services?: ExclusiveService[];
  loading?: boolean;
  error?: string | null;
  onServiceClick?: (service: ExclusiveService) => void;
}
