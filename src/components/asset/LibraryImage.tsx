import { FC, CSSProperties } from 'react';
import { findVar, IAppOverview } from '@decky/ui';

export interface LibraryImageProps {
  app?: IAppOverview;
  rgSources?: any;
  appid?: number;
  eAssetType: eAssetType;
  className?: string;
  imageClassName?: string;
  allowCustomization?: boolean;
  neverShowTitle?: boolean;
  name?: string;
  suppressTransitions?: boolean;
  bShortDisplay?: boolean;
  backgroundType?: 'transparent';
  onIncrementalError?: (evt: Event, t: any, r: any) => void;
  onLoad?: (evt: Event) => void;
  onError?: (evt: Event) => void;
  style?: CSSProperties;
}

// Resolved on first render instead of at plugin load, the module scan is expensive during Steam startup
let SteamLibraryImage: FC<LibraryImageProps> | undefined | null = null;

const LibraryImage: FC<LibraryImageProps> = (props) => {
  if (SteamLibraryImage === null) {
    SteamLibraryImage = findVar((v) => typeof v === 'function' && v.toString().includes('Either rgSources or app must be specified')) as FC<LibraryImageProps> | undefined;
  }
  return SteamLibraryImage ? <SteamLibraryImage {...props} /> : null;
};

export default LibraryImage;
