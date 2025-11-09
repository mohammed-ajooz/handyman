import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://rjvufatxzfwgbygfohjn.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJqdnVmYXR4emZ3Z2J5Z2ZvaGpuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE5MzIwODYsImV4cCI6MjA3NzUwODA4Nn0.Ql79c8aJnV6P0JMjSs8TkXYVShC34x-rs93NzAnOUF4"; // استخدم anon key فقط في الواجهة

export const supabase = createClient(supabaseUrl, supabaseKey);
