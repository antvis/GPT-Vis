import type { ComponentType } from 'react';
import * as agentRetryCost from '../../content/gallery/cases/agent-retry-cost';
import agentRetryCostPreview from '../../content/gallery/cases/agent-retry-cost/preview.webp';
import * as autumnCityClimate from '../../content/gallery/cases/autumn-city-climate';
import autumnCityClimatePreview from '../../content/gallery/cases/autumn-city-climate/preview.webp';
import * as bfclToolCallingGap from '../../content/gallery/cases/bfcl-tool-calling-gap';
import bfclToolCallingGapPreview from '../../content/gallery/cases/bfcl-tool-calling-gap/preview.webp';
import * as busWait from '../../content/gallery/cases/bus-wait';
import busWaitPreview from '../../content/gallery/cases/bus-wait/preview.webp';
import * as campusBudget from '../../content/gallery/cases/campus-budget';
import campusBudgetPreview from '../../content/gallery/cases/campus-budget/preview.webp';
import * as campusJobSkillDemand from '../../content/gallery/cases/campus-job-skill-demand';
import campusJobSkillDemandPreview from '../../content/gallery/cases/campus-job-skill-demand/preview.webp';
import * as chinaCrudeOilDashboard from '../../content/gallery/cases/china-crude-oil-dashboard';
import chinaCrudeOilDashboardPreview from '../../content/gallery/cases/china-crude-oil-dashboard/preview.webp';
import * as coffeeGrowthContribution from '../../content/gallery/cases/coffee-growth-contribution';
import coffeeGrowthContributionPreview from '../../content/gallery/cases/coffee-growth-contribution/preview.webp';
import * as cveKevExploitationGap from '../../content/gallery/cases/cve-kev-exploitation-gap';
import cveKevExploitationGapPreview from '../../content/gallery/cases/cve-kev-exploitation-gap/preview.webp';
import * as demoCommunityReport from '../../content/gallery/cases/demo-community-report';
import demoCommunityReportPreview from '../../content/gallery/cases/demo-community-report/preview.webp';
import * as demoRetailDashboard from '../../content/gallery/cases/demo-retail-dashboard';
import demoRetailDashboardPreview from '../../content/gallery/cases/demo-retail-dashboard/preview.webp';
import * as detectionThresholdAudit from '../../content/gallery/cases/detection-threshold-audit';
import detectionThresholdAuditPreview from '../../content/gallery/cases/detection-threshold-audit/preview.webp';
import * as energyTransitionPaths from '../../content/gallery/cases/energy-transition-paths';
import energyTransitionPathsPreview from '../../content/gallery/cases/energy-transition-paths/preview.webp';
import * as fcmLighting from '../../content/gallery/cases/fcm-lighting-segmentation';
import fcmLightingPreview from '../../content/gallery/cases/fcm-lighting-segmentation/preview.webp';
import * as insideCodex from '../../content/gallery/cases/inside-codex';
import insideCodexPreview from '../../content/gallery/cases/inside-codex/preview.webp';
import * as jerseyCityBikePeaks from '../../content/gallery/cases/jersey-city-bike-peaks';
import jerseyCityBikePeaksPreview from '../../content/gallery/cases/jersey-city-bike-peaks/preview.webp';
import * as kaoyanRegistrationTurningPoint from '../../content/gallery/cases/kaoyan-registration-turning-point';
import kaoyanRegistrationTurningPointPreview from '../../content/gallery/cases/kaoyan-registration-turning-point/preview.webp';
import * as libraryUsage from '../../content/gallery/cases/library-usage';
import libraryUsagePreview from '../../content/gallery/cases/library-usage/preview.webp';
import * as llmServingEnginesPulse from '../../content/gallery/cases/llm-serving-engines-pulse';
import llmServingEnginesPulsePreview from '../../content/gallery/cases/llm-serving-engines-pulse/preview.webp';
import * as capacityShift from '../../content/gallery/cases/performance-capacity-shift';
import capacityShiftPreview from '../../content/gallery/cases/performance-capacity-shift/preview.webp';
import * as reviewClock from '../../content/gallery/cases/pr-review-clock';
import reviewClockPreview from '../../content/gallery/cases/pr-review-clock/preview.webp';
import * as pythonAiSdkPulse from '../../content/gallery/cases/python-ai-sdk-pulse';
import pythonAiSdkPulsePreview from '../../content/gallery/cases/python-ai-sdk-pulse/preview.webp';
import * as pythonWhoMaintains from '../../content/gallery/cases/python-who-maintains';
import pythonWhoMaintainsPreview from '../../content/gallery/cases/python-who-maintains/preview.webp';
import * as seeconf2026100 from '../../content/gallery/cases/seeconf-2026-100';
import seeconf2026100Preview from '../../content/gallery/cases/seeconf-2026-100/preview.webp';
import * as seeconf2026101 from '../../content/gallery/cases/seeconf-2026-101';
import seeconf2026101Preview from '../../content/gallery/cases/seeconf-2026-101/preview.webp';
import * as seeconf2026102 from '../../content/gallery/cases/seeconf-2026-102';
import seeconf2026102Preview from '../../content/gallery/cases/seeconf-2026-102/preview.webp';
import * as seeconf2026103 from '../../content/gallery/cases/seeconf-2026-103';
import seeconf2026103Preview from '../../content/gallery/cases/seeconf-2026-103/preview.webp';
import * as seeconf2026104 from '../../content/gallery/cases/seeconf-2026-104';
import seeconf2026104Preview from '../../content/gallery/cases/seeconf-2026-104/preview.webp';
import * as seeconf202628 from '../../content/gallery/cases/seeconf-2026-28';
import seeconf202628Preview from '../../content/gallery/cases/seeconf-2026-28/preview.webp';
import * as seeconf202629 from '../../content/gallery/cases/seeconf-2026-29';
import seeconf202629Preview from '../../content/gallery/cases/seeconf-2026-29/preview.webp';
import * as seeconf202630 from '../../content/gallery/cases/seeconf-2026-30';
import seeconf202630Preview from '../../content/gallery/cases/seeconf-2026-30/preview.webp';
import * as seeconf202631 from '../../content/gallery/cases/seeconf-2026-31';
import seeconf202631Preview from '../../content/gallery/cases/seeconf-2026-31/preview.webp';
import * as seeconf202632 from '../../content/gallery/cases/seeconf-2026-32';
import seeconf202632Preview from '../../content/gallery/cases/seeconf-2026-32/preview.webp';
import * as seeconf202633 from '../../content/gallery/cases/seeconf-2026-33';
import seeconf202633Preview from '../../content/gallery/cases/seeconf-2026-33/preview.webp';
import * as seeconf202634 from '../../content/gallery/cases/seeconf-2026-34';
import seeconf202634Preview from '../../content/gallery/cases/seeconf-2026-34/preview.webp';
import * as seeconf202635 from '../../content/gallery/cases/seeconf-2026-35';
import seeconf202635Preview from '../../content/gallery/cases/seeconf-2026-35/preview.webp';
import * as seeconf202636 from '../../content/gallery/cases/seeconf-2026-36';
import seeconf202636Preview from '../../content/gallery/cases/seeconf-2026-36/preview.webp';
import * as seeconf202637 from '../../content/gallery/cases/seeconf-2026-37';
import seeconf202637Preview from '../../content/gallery/cases/seeconf-2026-37/preview.webp';
import * as seeconf202638 from '../../content/gallery/cases/seeconf-2026-38';
import seeconf202638Preview from '../../content/gallery/cases/seeconf-2026-38/preview.webp';
import * as seeconf202639 from '../../content/gallery/cases/seeconf-2026-39';
import seeconf202639Preview from '../../content/gallery/cases/seeconf-2026-39/preview.webp';
import * as seeconf202640 from '../../content/gallery/cases/seeconf-2026-40';
import seeconf202640Preview from '../../content/gallery/cases/seeconf-2026-40/preview.webp';
import * as seeconf202641 from '../../content/gallery/cases/seeconf-2026-41';
import seeconf202641Preview from '../../content/gallery/cases/seeconf-2026-41/preview.webp';
import * as seeconf202642 from '../../content/gallery/cases/seeconf-2026-42';
import seeconf202642Preview from '../../content/gallery/cases/seeconf-2026-42/preview.webp';
import * as seeconf202643 from '../../content/gallery/cases/seeconf-2026-43';
import seeconf202643Preview from '../../content/gallery/cases/seeconf-2026-43/preview.webp';
import * as seeconf202644 from '../../content/gallery/cases/seeconf-2026-44';
import seeconf202644Preview from '../../content/gallery/cases/seeconf-2026-44/preview.webp';
import * as seeconf202645 from '../../content/gallery/cases/seeconf-2026-45';
import seeconf202645Preview from '../../content/gallery/cases/seeconf-2026-45/preview.webp';
import * as seeconf202646 from '../../content/gallery/cases/seeconf-2026-46';
import seeconf202646Preview from '../../content/gallery/cases/seeconf-2026-46/preview.webp';
import * as seeconf202647 from '../../content/gallery/cases/seeconf-2026-47';
import seeconf202647Preview from '../../content/gallery/cases/seeconf-2026-47/preview.webp';
import * as seeconf202648 from '../../content/gallery/cases/seeconf-2026-48';
import seeconf202648Preview from '../../content/gallery/cases/seeconf-2026-48/preview.webp';
import * as seeconf202649 from '../../content/gallery/cases/seeconf-2026-49';
import seeconf202649Preview from '../../content/gallery/cases/seeconf-2026-49/preview.webp';
import * as seeconf202650 from '../../content/gallery/cases/seeconf-2026-50';
import seeconf202650Preview from '../../content/gallery/cases/seeconf-2026-50/preview.webp';
import * as seeconf202651 from '../../content/gallery/cases/seeconf-2026-51';
import seeconf202651Preview from '../../content/gallery/cases/seeconf-2026-51/preview.webp';
import * as seeconf202652 from '../../content/gallery/cases/seeconf-2026-52';
import seeconf202652Preview from '../../content/gallery/cases/seeconf-2026-52/preview.webp';
import * as seeconf202653 from '../../content/gallery/cases/seeconf-2026-53';
import seeconf202653Preview from '../../content/gallery/cases/seeconf-2026-53/preview.webp';
import * as seeconf202654 from '../../content/gallery/cases/seeconf-2026-54';
import seeconf202654Preview from '../../content/gallery/cases/seeconf-2026-54/preview.webp';
import * as seeconf202655 from '../../content/gallery/cases/seeconf-2026-55';
import seeconf202655Preview from '../../content/gallery/cases/seeconf-2026-55/preview.webp';
import * as seeconf202656 from '../../content/gallery/cases/seeconf-2026-56';
import seeconf202656Preview from '../../content/gallery/cases/seeconf-2026-56/preview.webp';
import * as seeconf202657 from '../../content/gallery/cases/seeconf-2026-57';
import seeconf202657Preview from '../../content/gallery/cases/seeconf-2026-57/preview.webp';
import * as seeconf202658 from '../../content/gallery/cases/seeconf-2026-58';
import seeconf202658Preview from '../../content/gallery/cases/seeconf-2026-58/preview.webp';
import * as seeconf202659 from '../../content/gallery/cases/seeconf-2026-59';
import seeconf202659Preview from '../../content/gallery/cases/seeconf-2026-59/preview.webp';
import * as seeconf202660 from '../../content/gallery/cases/seeconf-2026-60';
import seeconf202660Preview from '../../content/gallery/cases/seeconf-2026-60/preview.webp';
import * as seeconf202661 from '../../content/gallery/cases/seeconf-2026-61';
import seeconf202661Preview from '../../content/gallery/cases/seeconf-2026-61/preview.webp';
import * as seeconf202662 from '../../content/gallery/cases/seeconf-2026-62';
import seeconf202662Preview from '../../content/gallery/cases/seeconf-2026-62/preview.webp';
import * as seeconf202663 from '../../content/gallery/cases/seeconf-2026-63';
import seeconf202663Preview from '../../content/gallery/cases/seeconf-2026-63/preview.webp';
import * as seeconf202664 from '../../content/gallery/cases/seeconf-2026-64';
import seeconf202664Preview from '../../content/gallery/cases/seeconf-2026-64/preview.webp';
import * as seeconf202665 from '../../content/gallery/cases/seeconf-2026-65';
import seeconf202665Preview from '../../content/gallery/cases/seeconf-2026-65/preview.webp';
import * as seeconf202666 from '../../content/gallery/cases/seeconf-2026-66';
import seeconf202666Preview from '../../content/gallery/cases/seeconf-2026-66/preview.webp';
import * as seeconf202667 from '../../content/gallery/cases/seeconf-2026-67';
import seeconf202667Preview from '../../content/gallery/cases/seeconf-2026-67/preview.webp';
import * as seeconf202668 from '../../content/gallery/cases/seeconf-2026-68';
import seeconf202668Preview from '../../content/gallery/cases/seeconf-2026-68/preview.webp';
import * as seeconf202669 from '../../content/gallery/cases/seeconf-2026-69';
import seeconf202669Preview from '../../content/gallery/cases/seeconf-2026-69/preview.webp';
import * as seeconf202670 from '../../content/gallery/cases/seeconf-2026-70';
import seeconf202670Preview from '../../content/gallery/cases/seeconf-2026-70/preview.webp';
import * as seeconf202671 from '../../content/gallery/cases/seeconf-2026-71';
import seeconf202671Preview from '../../content/gallery/cases/seeconf-2026-71/preview.webp';
import * as seeconf202672 from '../../content/gallery/cases/seeconf-2026-72';
import seeconf202672Preview from '../../content/gallery/cases/seeconf-2026-72/preview.webp';
import * as seeconf202673 from '../../content/gallery/cases/seeconf-2026-73';
import seeconf202673Preview from '../../content/gallery/cases/seeconf-2026-73/preview.webp';
import * as seeconf202674 from '../../content/gallery/cases/seeconf-2026-74';
import seeconf202674Preview from '../../content/gallery/cases/seeconf-2026-74/preview.webp';
import * as seeconf202675 from '../../content/gallery/cases/seeconf-2026-75';
import seeconf202675Preview from '../../content/gallery/cases/seeconf-2026-75/preview.webp';
import * as seeconf202676 from '../../content/gallery/cases/seeconf-2026-76';
import seeconf202676Preview from '../../content/gallery/cases/seeconf-2026-76/preview.webp';
import * as seeconf202677 from '../../content/gallery/cases/seeconf-2026-77';
import seeconf202677Preview from '../../content/gallery/cases/seeconf-2026-77/preview.webp';
import * as seeconf202678 from '../../content/gallery/cases/seeconf-2026-78';
import seeconf202678Preview from '../../content/gallery/cases/seeconf-2026-78/preview.webp';
import * as seeconf202679 from '../../content/gallery/cases/seeconf-2026-79';
import seeconf202679Preview from '../../content/gallery/cases/seeconf-2026-79/preview.webp';
import * as seeconf202680 from '../../content/gallery/cases/seeconf-2026-80';
import seeconf202680Preview from '../../content/gallery/cases/seeconf-2026-80/preview.webp';
import * as seeconf202681 from '../../content/gallery/cases/seeconf-2026-81';
import seeconf202681Preview from '../../content/gallery/cases/seeconf-2026-81/preview.webp';
import * as seeconf202682 from '../../content/gallery/cases/seeconf-2026-82';
import seeconf202682Preview from '../../content/gallery/cases/seeconf-2026-82/preview.webp';
import * as seeconf202683 from '../../content/gallery/cases/seeconf-2026-83';
import seeconf202683Preview from '../../content/gallery/cases/seeconf-2026-83/preview.webp';
import * as seeconf202684 from '../../content/gallery/cases/seeconf-2026-84';
import seeconf202684Preview from '../../content/gallery/cases/seeconf-2026-84/preview.webp';
import * as seeconf202685 from '../../content/gallery/cases/seeconf-2026-85';
import seeconf202685Preview from '../../content/gallery/cases/seeconf-2026-85/preview.webp';
import * as seeconf202686 from '../../content/gallery/cases/seeconf-2026-86';
import seeconf202686Preview from '../../content/gallery/cases/seeconf-2026-86/preview.webp';
import * as seeconf202687 from '../../content/gallery/cases/seeconf-2026-87';
import seeconf202687Preview from '../../content/gallery/cases/seeconf-2026-87/preview.webp';
import * as seeconf202688 from '../../content/gallery/cases/seeconf-2026-88';
import seeconf202688Preview from '../../content/gallery/cases/seeconf-2026-88/preview.webp';
import * as seeconf202689 from '../../content/gallery/cases/seeconf-2026-89';
import seeconf202689Preview from '../../content/gallery/cases/seeconf-2026-89/preview.webp';
import * as seeconf202690 from '../../content/gallery/cases/seeconf-2026-90';
import seeconf202690Preview from '../../content/gallery/cases/seeconf-2026-90/preview.webp';
import * as seeconf202691 from '../../content/gallery/cases/seeconf-2026-91';
import seeconf202691Preview from '../../content/gallery/cases/seeconf-2026-91/preview.webp';
import * as seeconf202692 from '../../content/gallery/cases/seeconf-2026-92';
import seeconf202692Preview from '../../content/gallery/cases/seeconf-2026-92/preview.webp';
import * as seeconf202693 from '../../content/gallery/cases/seeconf-2026-93';
import seeconf202693Preview from '../../content/gallery/cases/seeconf-2026-93/preview.webp';
import * as seeconf202694 from '../../content/gallery/cases/seeconf-2026-94';
import seeconf202694Preview from '../../content/gallery/cases/seeconf-2026-94/preview.webp';
import * as seeconf202695 from '../../content/gallery/cases/seeconf-2026-95';
import seeconf202695Preview from '../../content/gallery/cases/seeconf-2026-95/preview.webp';
import * as seeconf202696 from '../../content/gallery/cases/seeconf-2026-96';
import seeconf202696Preview from '../../content/gallery/cases/seeconf-2026-96/preview.webp';
import * as seeconf202697 from '../../content/gallery/cases/seeconf-2026-97';
import seeconf202697Preview from '../../content/gallery/cases/seeconf-2026-97/preview.webp';
import * as seeconf202698 from '../../content/gallery/cases/seeconf-2026-98';
import seeconf202698Preview from '../../content/gallery/cases/seeconf-2026-98/preview.webp';
import * as seeconf202699 from '../../content/gallery/cases/seeconf-2026-99';
import seeconf202699Preview from '../../content/gallery/cases/seeconf-2026-99/preview.webp';
import * as steamIndiePricing from '../../content/gallery/cases/steam-indie-pricing';
import steamIndiePricingPreview from '../../content/gallery/cases/steam-indie-pricing/preview.webp';
import * as winterDaylight from '../../content/gallery/cases/winter-daylight';
import winterDaylightPreview from '../../content/gallery/cases/winter-daylight/preview.webp';
import seeConfCollection from '../../content/gallery/collections/seeconf-2026.json';
import type {
  GalleryCollection,
  GalleryEntry,
  GalleryMetadata,
  GalleryProps,
  GalleryThumbnail,
} from '../../content/gallery/types';
import type { Locale } from '../lib/i18n';

type GalleryWorkModule = {
  metadata: GalleryMetadata;
  default: ComponentType<GalleryProps>;
};

const cases = {
  'cve-kev-exploitation-gap': [cveKevExploitationGap, cveKevExploitationGapPreview],
  'china-crude-oil-dashboard': [chinaCrudeOilDashboard, chinaCrudeOilDashboardPreview],
  'inside-codex': [insideCodex, insideCodexPreview],
  'python-ai-sdk-pulse': [pythonAiSdkPulse, pythonAiSdkPulsePreview],
  'bfcl-tool-calling-gap': [bfclToolCallingGap, bfclToolCallingGapPreview],
  'pr-review-clock': [reviewClock, reviewClockPreview],
  'winter-daylight': [winterDaylight, winterDaylightPreview],
  'fcm-lighting-segmentation': [fcmLighting, fcmLightingPreview],
  'detection-threshold-audit': [detectionThresholdAudit, detectionThresholdAuditPreview],
  'library-usage': [libraryUsage, libraryUsagePreview],
  'llm-serving-engines-pulse': [llmServingEnginesPulse, llmServingEnginesPulsePreview],
  'agent-retry-cost': [agentRetryCost, agentRetryCostPreview],
  'steam-indie-pricing': [steamIndiePricing, steamIndiePricingPreview],
  'demo-community-report': [demoCommunityReport, demoCommunityReportPreview],
  'autumn-city-climate': [autumnCityClimate, autumnCityClimatePreview],
  'demo-retail-dashboard': [demoRetailDashboard, demoRetailDashboardPreview],
  'energy-transition-paths': [energyTransitionPaths, energyTransitionPathsPreview],
  'jersey-city-bike-peaks': [jerseyCityBikePeaks, jerseyCityBikePeaksPreview],
  'seeconf-2026-28': [seeconf202628, seeconf202628Preview],
  'seeconf-2026-29': [seeconf202629, seeconf202629Preview],
  'seeconf-2026-30': [seeconf202630, seeconf202630Preview],
  'seeconf-2026-31': [seeconf202631, seeconf202631Preview],
  'seeconf-2026-32': [seeconf202632, seeconf202632Preview],
  'seeconf-2026-33': [seeconf202633, seeconf202633Preview],
  'seeconf-2026-34': [seeconf202634, seeconf202634Preview],
  'seeconf-2026-35': [seeconf202635, seeconf202635Preview],
  'seeconf-2026-36': [seeconf202636, seeconf202636Preview],
  'seeconf-2026-37': [seeconf202637, seeconf202637Preview],
  'seeconf-2026-38': [seeconf202638, seeconf202638Preview],
  'seeconf-2026-39': [seeconf202639, seeconf202639Preview],
  'seeconf-2026-40': [seeconf202640, seeconf202640Preview],
  'seeconf-2026-41': [seeconf202641, seeconf202641Preview],
  'seeconf-2026-42': [seeconf202642, seeconf202642Preview],
  'seeconf-2026-43': [seeconf202643, seeconf202643Preview],
  'seeconf-2026-44': [seeconf202644, seeconf202644Preview],
  'seeconf-2026-45': [seeconf202645, seeconf202645Preview],
  'seeconf-2026-46': [seeconf202646, seeconf202646Preview],
  'seeconf-2026-47': [seeconf202647, seeconf202647Preview],
  'seeconf-2026-48': [seeconf202648, seeconf202648Preview],
  'seeconf-2026-49': [seeconf202649, seeconf202649Preview],
  'seeconf-2026-50': [seeconf202650, seeconf202650Preview],
  'seeconf-2026-51': [seeconf202651, seeconf202651Preview],
  'seeconf-2026-52': [seeconf202652, seeconf202652Preview],
  'seeconf-2026-53': [seeconf202653, seeconf202653Preview],
  'seeconf-2026-54': [seeconf202654, seeconf202654Preview],
  'seeconf-2026-55': [seeconf202655, seeconf202655Preview],
  'seeconf-2026-56': [seeconf202656, seeconf202656Preview],
  'seeconf-2026-57': [seeconf202657, seeconf202657Preview],
  'seeconf-2026-58': [seeconf202658, seeconf202658Preview],
  'seeconf-2026-59': [seeconf202659, seeconf202659Preview],
  'seeconf-2026-60': [seeconf202660, seeconf202660Preview],
  'seeconf-2026-61': [seeconf202661, seeconf202661Preview],
  'seeconf-2026-62': [seeconf202662, seeconf202662Preview],
  'seeconf-2026-63': [seeconf202663, seeconf202663Preview],
  'seeconf-2026-64': [seeconf202664, seeconf202664Preview],
  'seeconf-2026-65': [seeconf202665, seeconf202665Preview],
  'seeconf-2026-66': [seeconf202666, seeconf202666Preview],
  'seeconf-2026-67': [seeconf202667, seeconf202667Preview],
  'seeconf-2026-68': [seeconf202668, seeconf202668Preview],
  'seeconf-2026-69': [seeconf202669, seeconf202669Preview],
  'seeconf-2026-70': [seeconf202670, seeconf202670Preview],
  'seeconf-2026-71': [seeconf202671, seeconf202671Preview],
  'seeconf-2026-72': [seeconf202672, seeconf202672Preview],
  'seeconf-2026-73': [seeconf202673, seeconf202673Preview],
  'seeconf-2026-74': [seeconf202674, seeconf202674Preview],
  'seeconf-2026-75': [seeconf202675, seeconf202675Preview],
  'seeconf-2026-76': [seeconf202676, seeconf202676Preview],
  'seeconf-2026-77': [seeconf202677, seeconf202677Preview],
  'seeconf-2026-78': [seeconf202678, seeconf202678Preview],
  'seeconf-2026-79': [seeconf202679, seeconf202679Preview],
  'seeconf-2026-80': [seeconf202680, seeconf202680Preview],
  'seeconf-2026-81': [seeconf202681, seeconf202681Preview],
  'seeconf-2026-82': [seeconf202682, seeconf202682Preview],
  'seeconf-2026-83': [seeconf202683, seeconf202683Preview],
  'seeconf-2026-84': [seeconf202684, seeconf202684Preview],
  'seeconf-2026-85': [seeconf202685, seeconf202685Preview],
  'seeconf-2026-86': [seeconf202686, seeconf202686Preview],
  'seeconf-2026-87': [seeconf202687, seeconf202687Preview],
  'seeconf-2026-88': [seeconf202688, seeconf202688Preview],
  'seeconf-2026-89': [seeconf202689, seeconf202689Preview],
  'seeconf-2026-90': [seeconf202690, seeconf202690Preview],
  'seeconf-2026-91': [seeconf202691, seeconf202691Preview],
  'seeconf-2026-92': [seeconf202692, seeconf202692Preview],
  'seeconf-2026-93': [seeconf202693, seeconf202693Preview],
  'seeconf-2026-94': [seeconf202694, seeconf202694Preview],
  'seeconf-2026-95': [seeconf202695, seeconf202695Preview],
  'seeconf-2026-96': [seeconf202696, seeconf202696Preview],
  'seeconf-2026-97': [seeconf202697, seeconf202697Preview],
  'seeconf-2026-98': [seeconf202698, seeconf202698Preview],
  'seeconf-2026-99': [seeconf202699, seeconf202699Preview],
  'seeconf-2026-100': [seeconf2026100, seeconf2026100Preview],
  'seeconf-2026-101': [seeconf2026101, seeconf2026101Preview],
  'seeconf-2026-102': [seeconf2026102, seeconf2026102Preview],
  'seeconf-2026-103': [seeconf2026103, seeconf2026103Preview],
  'seeconf-2026-104': [seeconf2026104, seeconf2026104Preview],
  'campus-budget': [campusBudget, campusBudgetPreview],
  'campus-job-skill-demand': [campusJobSkillDemand, campusJobSkillDemandPreview],
  'coffee-growth-contribution': [coffeeGrowthContribution, coffeeGrowthContributionPreview],
  'performance-capacity-shift': [capacityShift, capacityShiftPreview],
  'bus-wait': [busWait, busWaitPreview],
  'kaoyan-registration-turning-point': [
    kaoyanRegistrationTurningPoint,
    kaoyanRegistrationTurningPointPreview,
  ],
  'python-who-maintains': [pythonWhoMaintains, pythonWhoMaintainsPreview],
} satisfies Record<string, [GalleryWorkModule, GalleryThumbnail]>;

const entries = Object.entries(cases);
export const galleryEntries: GalleryEntry[] = entries.map(
  ([slug, [work, { src, width, height }]]) => ({
    ...work.metadata,
    slug,
    href: `/gallery/${slug}`,
    thumbnail: { src, width, height },
  }),
);
export const galleryWorks: Partial<Record<string, ComponentType<GalleryProps>>> =
  Object.fromEntries(entries.map(([slug, [work]]) => [slug, work.default]));
export const galleryCollections: GalleryCollection[] = [
  { ...seeConfCollection, slug: 'seeconf-2026' },
];

export const workLocale = (entry: GalleryEntry): Locale => entry.locale ?? 'zh';
export const collectionHref = (collection: GalleryCollection) =>
  `/gallery/collections/${collection.slug}`;
export const caseSourceHref = (slug: string) =>
  `https://github.com/antvis/GPT-Vis/tree/ai/site/content/gallery/cases/${slug}`;
