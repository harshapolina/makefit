-- Create enum for clothing types
CREATE TYPE clothing_type AS ENUM (
  'shirt',
  'pants',
  'dress',
  'shoes',
  'jacket',
  'accessory',
  'other'
);

-- Create enum for seasons
CREATE TYPE season AS ENUM ('spring', 'summer', 'fall', 'winter', 'all');

-- Create enum for occasions
CREATE TYPE occasion AS ENUM ('casual', 'formal', 'party', 'sports', 'work');

-- Create clothes table
CREATE TABLE public.clothes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  clothing_type clothing_type NOT NULL,
  color TEXT NOT NULL,
  season season NOT NULL,
  occasion occasion NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create outfits table for AI-generated suggestions
CREATE TABLE public.outfits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  outfit_image_url TEXT NOT NULL,
  clothes_ids UUID[] NOT NULL,
  occasion occasion NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.clothes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outfits ENABLE ROW LEVEL SECURITY;

-- RLS Policies for clothes
CREATE POLICY "Users can view their own clothes"
  ON public.clothes FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own clothes"
  ON public.clothes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own clothes"
  ON public.clothes FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own clothes"
  ON public.clothes FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for outfits
CREATE POLICY "Users can view their own outfits"
  ON public.outfits FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own outfits"
  ON public.outfits FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own outfits"
  ON public.outfits FOR DELETE
  USING (auth.uid() = user_id);

-- Create storage bucket for clothing images
INSERT INTO storage.buckets (id, name, public)
VALUES ('clothing-images', 'clothing-images', true);

-- Storage policies for clothing images
CREATE POLICY "Users can upload their own clothing images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'clothing-images' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Anyone can view clothing images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'clothing-images');

CREATE POLICY "Users can update their own clothing images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'clothing-images' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own clothing images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'clothing-images' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Create indexes for better performance
CREATE INDEX idx_clothes_user_id ON public.clothes(user_id);
CREATE INDEX idx_clothes_type ON public.clothes(clothing_type);
CREATE INDEX idx_clothes_season ON public.clothes(season);
CREATE INDEX idx_clothes_occasion ON public.clothes(occasion);
CREATE INDEX idx_outfits_user_id ON public.outfits(user_id);