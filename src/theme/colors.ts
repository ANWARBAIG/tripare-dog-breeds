export type Palette = {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  warning: string;
  onWarning: string;
  danger: string;
  onDanger: string;
};

export const lightColors: Palette = {
  background: '#F6F5F2',
  surface: '#FFFFFF',
  surfaceMuted: '#ECEAE4',
  border: '#DDD9D0',
  text: '#1C1B19',
  textMuted: '#6B6760',
  primary: '#2F6F5E',
  onPrimary: '#FFFFFF',
  warning: '#FFF1CC',
  onWarning: '#6B4E00',
  danger: '#FBE1DE',
  onDanger: '#8A1F14',
};

export const darkColors: Palette = {
  background: '#121211',
  surface: '#1D1C1A',
  surfaceMuted: '#2A2926',
  border: '#3A3834',
  text: '#F2F0EB',
  textMuted: '#A29E96',
  primary: '#6FC2A9',
  onPrimary: '#0E2A22',
  warning: '#3D3112',
  onWarning: '#F5D88A',
  danger: '#43201C',
  onDanger: '#F4B4AB',
};
