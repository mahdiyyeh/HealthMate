-- Add UPDATE policy for meal_logs table
CREATE POLICY "Users can update their own meal logs" 
ON public.meal_logs 
FOR UPDATE 
USING (auth.uid() = user_id);