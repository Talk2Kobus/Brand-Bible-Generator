
export interface Color {
  name: string;
  hex: string;
  usage: string;
}

export interface Typography {
  headerFont: string;
  bodyFont: string;
}

export interface BrandConcepts {
  colorPalette: Color[];
  typography: Typography;
  logoPrompt: string;
  marksPrompts: string[];
  businessCardPrompt: string;
  letterheadPrompt: string;
}

export interface BrandBible
  extends Omit<
    BrandConcepts,
    'logoPrompt' | 'marksPrompts' | 'businessCardPrompt' | 'letterheadPrompt'
  > {
  primaryLogo: string;
  secondaryMarks: string[];
  businessCardMockup: string;
  letterheadMockup: string;
}
