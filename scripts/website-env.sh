# The live website's own settings. Vercel reads this before it builds (see vercel.json).
# Both values are public: every visitor's browser gets them, and the database's access rules protect
# the data. Never add a secret key here. Previews use the values set in Vercel instead.
if [ "$VERCEL_ENV" = production ]; then
  export EXPO_PUBLIC_SUPABASE_URL=https://qtsalomtzzguiqfcfcgp.supabase.co
  export EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_1tn7f7UREfzfAoi9Io5vbA__fwj4e0h
fi
