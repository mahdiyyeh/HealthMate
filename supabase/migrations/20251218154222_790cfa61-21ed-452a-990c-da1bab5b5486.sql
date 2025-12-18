-- Drop existing restrictive policies and recreate as permissive
DROP POLICY IF EXISTS "Users can insert their own timetable entries" ON public.timetable_entries;
DROP POLICY IF EXISTS "Users can view their own timetable entries" ON public.timetable_entries;
DROP POLICY IF EXISTS "Users can update their own timetable entries" ON public.timetable_entries;
DROP POLICY IF EXISTS "Users can delete their own timetable entries" ON public.timetable_entries;

-- Recreate as permissive policies (default)
CREATE POLICY "Users can view their own timetable entries" 
ON public.timetable_entries 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own timetable entries" 
ON public.timetable_entries 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own timetable entries" 
ON public.timetable_entries 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own timetable entries" 
ON public.timetable_entries 
FOR DELETE 
USING (auth.uid() = user_id);