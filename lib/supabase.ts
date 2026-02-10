import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://hiayczczghtrggesjjvz.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhpYXljemN6Z2h0cmdnZXNqanZ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA3MTA4OTMsImV4cCI6MjA4NjI4Njg5M30.h1jlXKCLcD9rNPqQXxdiqnVB2zVeALqCr2mzR_ybBRk';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);