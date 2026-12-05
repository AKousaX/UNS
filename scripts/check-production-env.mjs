import { pathToFileURL } from 'node:url';

export const required = ['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_AUTH_DOMAIN', 'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_APP_ID'];
export function missingProductionVariables(env) {
  return required.filter(key => typeof env[key] !== 'string' || !env[key].trim());
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const missing = missingProductionVariables(process.env);
  if (missing.length) {
    console.error(`Missing production configuration: ${missing.join(', ')}`);
    process.exitCode = 1;
  } else console.log('All required production variables are present.');
}
