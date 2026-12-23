'use client';

import dynamic from 'next/dynamic';

// Keep the catalog's client references small without disabling detail-page SSR.
export const CampusJobs = dynamic(() => import('./cases/campus-job-skill-demand/Dashboard'));
export const CrudeOilDashboard = dynamic(
  () => import('./cases/china-crude-oil-dashboard/Dashboard'),
);
export const Retail = dynamic(() => import('./cases/demo-retail-dashboard/Dashboard'));
export const EnergyTransition = dynamic(() => import('./cases/energy-transition-paths/Dashboard'));
export const LibraryUsage = dynamic(() => import('./cases/library-usage/Dashboard'));
export const ServingEngines = dynamic(() => import('./cases/llm-serving-engines-pulse/Dashboard'));
export const ReviewClock = dynamic(() => import('./cases/pr-review-clock/Report'));
export const PythonAiSdkPulse = dynamic(() => import('./cases/python-ai-sdk-pulse/Dashboard'));
export const SteamPricing = dynamic(() => import('./cases/steam-indie-pricing/Report'));
export const WinterDaylight = dynamic(() => import('./cases/winter-daylight/Almanac'));
export const CoffeeGrowth = dynamic(() => import('./cases/coffee-growth-contribution/Dashboard'));
export const PythonMaintainers = dynamic(() => import('./cases/python-who-maintains/Dashboard'));
