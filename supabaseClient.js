// Supabase Client Configuration
// Remplacez ces valeurs par vos propres clés Supabase

const SUPABASE_URL = 'https://mfpomkgvugqszzwcgltq.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1mcG9ta2d2dWdxc3p6d2NnbHRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg0NzMwOTMsImV4cCI6MjA4NDA0OTA5M30.6wNeD-BIOtgBU_pxYa_KrSIWBmPncCnzAEJDD3SIAVY';

// Import Supabase depuis le CDN
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// Initialisation du client Supabase
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
