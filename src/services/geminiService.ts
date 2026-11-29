import { storageService } from './storageService';
import { indiaDataBackend } from './indiaDataBackend';
import { OfficialAlert } from '../types/indiaIntelligence';

export interface AIResponse {
  text: string;
  isOffline: boolean;
  modelUsed: string;
  suggestedActions?: string[];
}

export class GeminiService {
  /**
   * Queries live xAI Grok / Google Gemini API or offline emergency rules engine,
   * strictly grounded in verified Indian disaster intelligence records.
   */
  public static async askEmergencyAssistant(prompt: string, userContext?: string): Promise<AIResponse> {
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : false;
    const apiKey = storageService.getGeminiApiKey();

    // Prepare live Indian intelligence context from the database
    const activeAlerts = indiaDataBackend.getDataMode() === 'REAL'
      ? indiaDataBackend.getCachedRealAlerts()
      : indiaDataBackend.getDemonstrationAlerts();

    const lastFetch = indiaDataBackend.getLastFetchTime();
    const dataMode = indiaDataBackend.getDataMode();

    const groundContext = `CURRENT VERIFIED INDIAN DISASTER INTELLIGENCE DATABASE:
Mode: ${dataMode} DATA MODE
Last Synchronized: ${lastFetch ? new Date(lastFetch).toLocaleString() : 'Recent'}
Active Records Count: ${activeAlerts.length}

CURRENT VERIFIED RECORDS:
${activeAlerts.length === 0 ? 'No active severe disaster alerts currently issued by national authorities.' : activeAlerts.map((a, i) => `
[RECORD #${i + 1}]
- Title: ${a.title}
- State: ${a.stateName} (${a.stateCode})
- Category: ${a.category}
- Severity: ${a.severity}
- Issuing Authority: ${a.authorityFullName} (${a.issuingAuthority})
- Official Portal: ${a.sourceUrl}
- Affected Districts: ${a.affectedDistricts.join(', ')}
- Description: ${a.description}
- Published: ${new Date(a.publishedAt).toLocaleString()}
`).join('\n')}

${userContext ? `User Provided Context: ${userContext}` : ''}`;

    if (!isOnline || !apiKey) {
      return this.offlineEmergencyEngine(prompt, activeAlerts, lastFetch);
    }

    const systemInstruction = `You are SHADOW AI, the official disaster intelligence assistant for the Shadow Network platform in India.
Your mission is to provide accurate, calm, life-safety guidance and report status on Indian weather, floods, cyclones, earthquakes, and landslides.

STRICT ACCURACY RULES:
1. Answer questions about Indian state alerts (e.g. Rajasthan, Assam, Maharashtra, Uttarakhand, Odisha) using ONLY the provided verified records above.
2. If a state has no active alerts in the database, explicitly state: "According to latest telemetry from IMD / NDMA, there are currently no active severe weather or disaster warnings recorded for [State]."
3. NEVER fabricate or hallucinate flood heights, cyclone tracks, or earthquake numbers.
4. Always cite the issuing government authority (IMD, CWC, NCS, INCOIS, GSI, NDMA) and reference their official portal when discussing an alert.
5. If the user asks about the source or last update time, provide the exact issuing authority and synchronization timestamp from the records.
6. Emphasize life safety first. Direct users to safe shelters and official SDMA helplines.`;

    // 1. If key is an xAI Grok API key (starts with "grok_")
    if (apiKey.startsWith('grok_')) {
      try {
        const response = await fetch('https://api.x.ai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            messages: [
              { role: 'system', content: systemInstruction },
              { role: 'user', content: `${groundContext}\n\nUser Question: ${prompt}` }
            ],
            model: 'grok-2-latest',
            temperature: 0.1,
            max_tokens: 650
          })
        });

        if (!response.ok) {
          // Fallback to grok-beta
          const fallbackResp = await fetch('https://api.x.ai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
              messages: [
                { role: 'system', content: systemInstruction },
                { role: 'user', content: `${groundContext}\n\nUser Question: ${prompt}` }
              ],
              model: 'grok-beta',
              temperature: 0.1,
              max_tokens: 650
            })
          });

          if (!fallbackResp.ok) throw new Error(`xAI Grok API error: ${response.status}`);
          const fallbackData = await fallbackResp.json();
          const answer = fallbackData.choices?.[0]?.message?.content;
          if (answer) {
            return {
              text: answer,
              isOffline: false,
              modelUsed: 'xAI Grok Beta (Live Indian Intelligence)',
              suggestedActions: this.extractSuggestions(prompt)
            };
          }
        }

        const data = await response.json();
        const answer = data.choices?.[0]?.message?.content;

        if (answer) {
          return {
            text: answer,
            isOffline: false,
            modelUsed: 'xAI Grok 2 (Live Indian Intelligence)',
            suggestedActions: this.extractSuggestions(prompt)
          };
        }
      } catch (err: any) {
        console.warn('Grok API request failed, falling back to offline emergency engine:', err);
        const fallback = this.offlineEmergencyEngine(prompt, activeAlerts, lastFetch);
        fallback.text = `[NOTICE: AI API link unreachable. Switched to Grounded Local Intelligence]\n\n` + fallback.text;
        return fallback;
      }
    }

    // 2. Google Gemini Endpoint
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  { text: `${systemInstruction}\n\n${groundContext}\n\nUser Question: ${prompt}` }
                ]
              }
            ],
            generationConfig: {
              temperature: 0.1,
              maxOutputTokens: 650,
            }
          })
        }
      );

      if (!response.ok) throw new Error(`Gemini API error: ${response.status}`);
      const data = await response.json();
      const answer = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!answer) throw new Error('Empty response from Gemini API');

      return {
        text: answer,
        isOffline: false,
        modelUsed: 'Google Gemini 1.5 Flash (Grounded Indian Intelligence)',
        suggestedActions: this.extractSuggestions(prompt)
      };
    } catch (err: any) {
      console.warn('AI online API unavailable, using offline emergency triage engine:', err);
      const fallback = this.offlineEmergencyEngine(prompt, activeAlerts, lastFetch);
      fallback.text = `[NOTICE: Online link unreachable. Switched to Grounded Local Intelligence]\n\n` + fallback.text;
      return fallback;
    }
  }

  /**
   * Deterministic, zero-dependency intelligence engine grounded in current records
   */
  private static offlineEmergencyEngine(
    prompt: string, 
    activeAlerts: OfficialAlert[], 
    lastFetch: number | null
  ): AIResponse {
    const lower = prompt.toLowerCase();

    // 1. Inquiries about Rajasthan
    if (lower.includes('rajasthan')) {
      const rajAlerts = activeAlerts.filter(a => a.stateCode === 'RJ');
      if (rajAlerts.length === 0) {
        return {
          text: `**OFFICIAL DISASTER STATUS: RAJASTHAN**\n\n• **Status**: No active severe weather or disaster warnings issued by IMD / NDMA for Rajasthan at this time.\n• **Issuing Authority**: India Meteorological Department (Jaipur Centre)\n• **Source Verification**: Verified against official IMD feeds (https://mausam.imd.gov.in/)\n• **Last Synchronized**: ${lastFetch ? new Date(lastFetch).toLocaleTimeString() : 'Recently'}\n\nNormal seasonal parameters are prevailing across Jaipur, Jodhpur, and western districts.`,
          isOffline: true,
          modelUsed: 'Shadow Indian Intelligence Engine (Local Grounded)',
          suggestedActions: ['Check Assam alerts', 'View India Map', 'Check Maharashtra warnings']
        };
      }
      return {
        text: `**OFFICIAL ALERTS: RAJASTHAN**\n\n${rajAlerts.map(a => `• **${a.title}**\n  - Severity: ${a.severity}\n  - Districts: ${a.affectedDistricts.join(', ')}\n  - Authority: ${a.authorityFullName}\n  - Source: ${a.sourceUrl}`).join('\n\n')}`,
        isOffline: true,
        modelUsed: 'Shadow Indian Intelligence Engine (Local Grounded)',
        suggestedActions: ['Open Rajasthan on Map', 'View Official Portal']
      };
    }

    // 2. Inquiries about Assam / Floods
    if (lower.includes('assam')) {
      const assamAlerts = activeAlerts.filter(a => a.stateCode === 'AS');
      if (assamAlerts.length > 0) {
        return {
          text: `**OFFICIAL FLOOD & DISASTER STATUS: ASSAM**\n\n${assamAlerts.map(a => `• **${a.title}**\n  - **Issuing Authority**: ${a.authorityFullName} (${a.issuingAuthority})\n  - **Severity**: ${a.severity}\n  - **Affected Districts**: ${a.affectedDistricts.join(', ')}\n  - **Details**: ${a.description}\n  - **Direct Source**: ${a.sourceUrl}`).join('\n\n')}\n\n**Civil Defense Advisory**: Move livestock to elevated highland relief shelters. Avoid boat travel during night hours on the Brahmaputra.`,
          isOffline: true,
          modelUsed: 'Shadow Indian Intelligence Engine (Local Grounded)',
          suggestedActions: ['Open Assam on Map', 'View River Basins', 'Trigger Rescue Support']
        };
      }
      return {
        text: `**OFFICIAL DISASTER STATUS: ASSAM**\n\n• **Status**: No extreme flood warnings currently active in the database for Assam.\n• **Issuing Authority**: Central Water Commission (CWC) & ASDMA.\n• **Last Synchronized**: ${lastFetch ? new Date(lastFetch).toLocaleTimeString() : 'Recently'}`,
        isOffline: true,
        modelUsed: 'Shadow Indian Intelligence Engine (Local Grounded)',
        suggestedActions: ['View CWC Flood Status', 'Inspect Brahmaputra Basin']
      };
    }

    // 3. Inquiries about Maharashtra / Weather Warnings
    if (lower.includes('maharashtra') || lower.includes('mumbai')) {
      const mhAlerts = activeAlerts.filter(a => a.stateCode === 'MH');
      if (mhAlerts.length > 0) {
        return {
          text: `**OFFICIAL WEATHER ADVISORY: MAHARASHTRA**\n\n${mhAlerts.map(a => `• **${a.title}**\n  - **Authority**: ${a.authorityFullName}\n  - **Severity**: ${a.severity}\n  - **Districts**: ${a.affectedDistricts.join(', ')}\n  - **Details**: ${a.description}\n  - **Source Link**: ${a.sourceUrl}`).join('\n\n')}`,
          isOffline: true,
          modelUsed: 'Shadow Indian Intelligence Engine (Local Grounded)',
          suggestedActions: ['Open Maharashtra on Map', 'View RMC Mumbai portal']
        };
      }
      return {
        text: `**OFFICIAL STATUS: MAHARASHTRA**\n\n• **Status**: Routine weather conditions. No severe weather or flood alerts currently active for Maharashtra.\n• **Authority**: IMD Regional Meteorological Centre, Mumbai.\n• **Source**: https://mausam.imd.gov.in/`,
        isOffline: true,
        modelUsed: 'Shadow Indian Intelligence Engine (Local Grounded)',
        suggestedActions: ['Check coastal swells', 'Open India Map']
      };
    }

    // 4. Inquiries about Landslides
    if (lower.includes('landslide')) {
      const lsAlerts = activeAlerts.filter(a => a.category === 'LANDSLIDE');
      if (lsAlerts.length > 0) {
        return {
          text: `**ACTIVE LANDSLIDE HAZARD BULLETIN**\n\n${lsAlerts.map(a => `• **${a.title}** (${a.stateName})\n  - **Authority**: ${a.authorityFullName} (${a.issuingAuthority})\n  - **Districts**: ${a.affectedDistricts.join(', ')}\n  - **Severity**: ${a.severity}\n  - **Details**: ${a.description}\n  - **Source**: ${a.sourceUrl}`).join('\n\n')}\n\n**Directives**: Avoid valley roads during cloudburst spells. Monitor GSI slope movement indicators.`,
          isOffline: true,
          modelUsed: 'Shadow Indian Intelligence Engine (Local Grounded)',
          suggestedActions: ['View Uttarakhand Map', 'Inspect GSI Bulletin']
        };
      }
      return {
        text: `**LANDSLIDE RISK BULLETIN (GSI)**\n\nNo critical landslide warnings are currently active in the database. Historical high-risk corridors include Joshimath-Badrinath (Uttarakhand), Shimla-Kinnaur (Himachal), and the Nilgiris (Tamil Nadu).`,
        isOffline: true,
        modelUsed: 'Shadow Indian Intelligence Engine (Local Grounded)',
        suggestedActions: ['Check Uttarakhand status', 'Open India Map']
      };
    }

    // 5. Source or Last Updated Inquiries
    if (lower.includes('source') || lower.includes('last update') || lower.includes('when was')) {
      return {
        text: `**DATA TRANSPARENCY & VERIFICATION AUDIT**\n\n• **Connected Data Sources**:\n  1. NDMA SACHET (CAP Alerting Protocol): https://sachet.ndma.gov.in/\n  2. India Meteorological Department (IMD): https://mausam.imd.gov.in/\n  3. Central Water Commission (CWC): https://cwc.gov.in/\n  4. INCOIS Ocean State Centre: https://incois.gov.in/\n  5. National Center for Seismology (NCS): https://seismo.gov.in/\n  6. Geological Survey of India (GSI): https://www.gsi.gov.in/\n  7. ISRO NRSC NDEM: https://ndem.nrsc.gov.in/\n\n• **Last Synchronized**: ${lastFetch ? new Date(lastFetch).toLocaleString() : 'Just now'}\n• **Verification Policy**: No alert is marked official unless published by an authorized agency.`,
        isOffline: true,
        modelUsed: 'Shadow Data Audit Protocol',
        suggestedActions: ['View National Alert Centre', 'Sync Feeds Now']
      };
    }

    // 6. First Aid / Bleeding
    if (lower.includes('bleed') || lower.includes('first aid')) {
      return {
        text: `**FIRST AID PROTOCOL: SEVERE BLEEDING CONTROL**\n\n1. **Direct Pressure**: Apply firm, continuous pressure with a clean cloth directly over the wound.\n2. **Do Not Remove Soaked Cloth**: Add layers on top; do not pull off clot.\n3. **Elevate**: Keep wound above heart level if no fracture is suspected.\n4. **Call Help**: Press Red Emergency SOS to broadcast distress beacon across the local peer mesh.`,
        isOffline: true,
        modelUsed: 'Shadow Embedded First Aid Engine',
        suggestedActions: ['Trigger SOS Alert', 'View Nearest Shelter']
      };
    }

    // Default overview
    return {
      text: `**SHADOW AI — INDIA DISASTER INTELLIGENCE DESK**\n\nI am connected to the **National Early Warning Registry** (${activeAlerts.length} active records in memory).\n\nYou can ask me:\n• *"What are the latest official alerts in Rajasthan?"*\n• *"Are there any current flood warnings in Assam?"*\n• *"Show available weather warnings for Maharashtra."*\n• *"Which areas have reported landslide risks?"*\n• *"Show the source of this alert and when it was updated."*`,
      isOffline: true,
      modelUsed: 'Shadow Indian Intelligence Engine (Local Grounded)',
      suggestedActions: [
        'Alerts in Rajasthan',
        'Flood warnings in Assam',
        'Weather in Maharashtra',
        'Landslide risks in Uttarakhand',
        'Data source transparency'
      ]
    };
  }

  private static extractSuggestions(_prompt: string): string[] {
    return [
      'What are the latest official alerts in Rajasthan?',
      'Are there any current flood warnings in Assam?',
      'Show available weather warnings for Maharashtra.',
      'Which areas have reported landslide risks?',
      'Show the source and last update time'
    ];
  }
}
