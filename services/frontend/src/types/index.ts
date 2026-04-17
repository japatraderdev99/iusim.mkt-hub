export type AITaskType =
  | 'copy' | 'strategy' | 'classify' | 'suggest' | 'image'
  | 'image_hq' | 'analyze' | 'tag_image' | 'video' | 'reference' | 'auto';

export type SlideType = 'hook' | 'setup' | 'data' | 'contrast' | 'validation' | 'cta';
export type SlideLayout = 'text-only' | 'text-photo-split' | 'number-dominant' | 'cta-clean';
export type BgStyle = 'dark' | 'orange' | 'dark-red' | 'dark-green';
export type AngleId = '' | 'RAIVA' | 'DINHEIRO' | 'ORGULHO' | 'URGÊNCIA' | 'ALÍVIO';

export interface SlideOutput {
  number: number;
  type: SlideType;
  headline: string;
  headlineHighlight?: string;
  subtext?: string;
  logic: string;
  visualDirection: string;
  needsMedia: boolean;
  mediaType?: 'photo' | 'video' | null;
  mediaDescription?: string | null;
  imagePrompt?: string | null;
  bgStyle: BgStyle;
  layout: SlideLayout;
}

export interface CarouselOutput {
  title: string;
  angle: string;
  angleEmoji: string;
  angleRationale: string;
  targetProfile: string;
  channel: string;
  viralLogic: string;
  designNotes: string;
  bestTime: string;
  caption: string;
  slides: SlideOutput[];
}

export type NarrativeSlideType =
  | 'hook' | 'context' | 'data' | 'tension' | 'pivot'
  | 'proof' | 'evidence' | 'insight' | 'cta';

export type NarrativeLayout = 'full-image' | 'split' | 'text-heavy' | 'quote' | 'cta' | 'clean-card';

export interface NarrativeSlide {
  number: number;
  type: NarrativeSlideType;
  layout: NarrativeLayout;
  headline: string;
  bodyText?: string | null;
  sourceLabel?: string | null;
  imagePrompt?: string | null;
  imageSide?: 'full' | 'left' | 'right';
}

export interface NarrativeCarouselOutput {
  title: string;
  theme: string;
  narrative_arc: string;
  target_connection: string;
  shareability_hook: string;
  caption: string;
  bestTime: string;
  slides: NarrativeSlide[];
}

export interface BatchVariation {
  id: string;
  headline: string;
  subtext: string;
  cta: string;
  style: string;
  imagePrompt?: string;
  suggested_tags?: string[];
  mediaUrl?: string | null;
  status: 'pending' | 'generating' | 'done' | 'error';
}

export interface BatchOutput {
  variations: BatchVariation[];
  briefing_analysis: string;
}

export interface Campaign {
  id: string;
  workspace_id: string;
  name: string;
  objective?: string;
  status: 'draft' | 'review' | 'approved' | 'active' | 'paused' | 'published';
  channels?: string[];
  start_date?: string;
  end_date?: string;
  budget?: number;
  created_at: string;
  updated_at: string;
}
