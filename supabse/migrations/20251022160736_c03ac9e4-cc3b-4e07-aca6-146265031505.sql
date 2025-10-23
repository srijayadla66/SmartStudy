-- Add new columns to exams table for enhanced scheduling
ALTER TABLE public.exams 
ADD COLUMN urgency_level text DEFAULT 'normal',
ADD COLUMN knowledge_level numeric DEFAULT 50,
ADD COLUMN learning_type text DEFAULT 'learning',
ADD COLUMN recommended_hours numeric;

-- Add check constraints
ALTER TABLE public.exams 
ADD CONSTRAINT urgency_level_check CHECK (urgency_level IN ('low', 'normal', 'high', 'critical')),
ADD CONSTRAINT learning_type_check CHECK (learning_type IN ('learning', 'revising')),
ADD CONSTRAINT knowledge_level_check CHECK (knowledge_level >= 0 AND knowledge_level <= 100);