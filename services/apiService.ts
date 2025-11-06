
import { GOOGLE_SCRIPT_URL } from '../constants';

// Helper to map a single object's keys from PascalCase to camelCase
const mapObjectKeysToCamelCase = (obj: any): any => {
    if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) {
        return obj;
    }
    return Object.keys(obj).reduce((acc, key) => {
        // Special case for 'ID' to become 'id', otherwise convert first letter to lower case.
        const camelKey = key === 'ID' ? 'id' : key.charAt(0).toLowerCase() + key.slice(1);
        acc[camelKey] = obj[key];
        return acc;
    }, {} as any);
};

export async function callGoogleScript(action: string, params: Record<string, any> = {}) {
  const urlParams = new URLSearchParams({ action });
  for (const key in params) {
    if (params[key] !== undefined) {
        urlParams.append(key, params[key]);
    }
  }

  try {
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      body: urlParams,
      // mode: 'cors' is not needed and can cause issues with simple deployments
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Google Script execution error text:", errorText);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (result && result.success === false) {
        console.error('Google Script Error:', result.error);
        throw new Error(result.error);
    }
    
    // Map response keys to camelCase for consistency in the app
    if (Array.isArray(result)) {
        return result.map(mapObjectKeysToCamelCase);
    }
    if (result && typeof result === 'object') {
        return mapObjectKeysToCamelCase(result);
    }
    
    return result;

  } catch (error) {
    console.error(`Error calling Google Script action "${action}":`, error);
    // Re-throw the error so the calling component's catch block can handle it
    throw error;
  }
}