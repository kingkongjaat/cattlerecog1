export enum AppState {
  HOME,
  AR_VIEW,
  PREVIEW,
  RESULT,
}

export interface BoundingBox {
  x_min: number;
  y_min: number;
  x_max: number;
  y_max: number;
}

export interface BreedInfo {
  isAnimal: boolean;
  breed: string;
  description: string;
  characteristics: string[];
  boundingBox?: BoundingBox;
}