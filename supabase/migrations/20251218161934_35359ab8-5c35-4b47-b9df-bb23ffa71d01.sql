-- Add UPDATE policy for water_logs table
CREATE POLICY "Users can update their own water logs" 
ON public.water_logs 
FOR UPDATE 
USING (auth.uid() = user_id);