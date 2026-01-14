
export interface Quest {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
  createdAt: number;
}

export enum GameView {
  LOG = 'LOG',
  CODE = 'CODE',
  ABOUT = 'ABOUT'
}
