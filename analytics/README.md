# OyaGo Analytics setup

This is a privacy-conscious, first-party analytics integration. It is **not live until Supabase is configured and the Edge Function is deployed**.

## 1. Create/configure Supabase
- Create or select a Supabase project.
- Run `schema.sql` in the SQL Editor.
- Deploy `supabase/functions/oyago-track` with `SUPABASE_SERVICE_ROLE_KEY` available to the function (never expose this key in browser code).
- Set the function endpoint and Supabase publishable/anon key in `analytics-config.js` (copy the template).
- Create the analytics admin user in Supabase Auth. Admin access is granted through a private `oyago_analytics_admins` table; add the admin user's UUID there.

## 2. Set configuration
Copy `analytics-config.template.js` to `analytics-config.js` and set the project URL/function endpoint and publishable key. The config file should not contain secrets beyond the publishable key.

## 3. Analytics features
Tracks page views, button/link clicks, referrer, browser/device metadata, session IDs, heartbeat/active duration, and optional GPS location only after the visitor opts in. Dashboard analytics queries are admin-only.

## 4. Privacy and deployment
Publish a privacy notice explaining analytics and optional location. Configure retention/deletion policies, and do not use analytics data to identify or profile people. GPS is optional and stored only after explicit browser permission. The IP address is not stored by this implementation. Location/city-level IP lookup is not included.
