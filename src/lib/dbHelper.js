/**
 * @file dbHelper.js
 * @description Standard helper for querying, updating, and saving data.
 * Checks if local backend is active; if down (e.g. live on Vercel), fallback queries Supabase.
 */
import { supabase } from './supabase';
import {
  API_BASE_URL as API_BASE,
  getAssetUrl,
  getYouTubeEmbedUrl,
  shouldUseLocalBackend,
  fetchWithTimeout,
} from './api';

export { getAssetUrl, getYouTubeEmbedUrl };

const memoryCache = new Map();
const inflightRequests = new Map();


const FALLBACK_DATA = {
  services: [
    {
      id: 1,
      title: "Industrial Engineering",
      slug: "industrial-engineering",
      short_description: "Complete industrial engineering solutions from design to implementation, covering electrical and mechanical systems.",
      detailed_description: "Our Industrial Engineering team provides comprehensive services for the design, implementation, and optimization of complex industrial plants. We specialize in system integration, site piping, cabling, and structural layouts tailored for high efficiency and compliance.",
      features: "Site Electrification,Cable Tray & Glandings,Piping & Structural works,Plant Commissioning Support",
      sort_order: 10,
      status: "Publish"
    },
    {
      id: 2,
      title: "Industrial Automation",
      slug: "industrial-automation",
      short_description: "PLC, SCADA, DCS, and HMI-based automation systems for manufacturing and process industries.",
      detailed_description: "We provide turnkey automation systems designed using market-leading PLC, SCADA, and HMI platforms. From process loop control to discrete manufacturing sequences, our systems improve precision, throughput, and safety.",
      features: "Siemens & Allen-Bradley PLCs,SCADA/HMI screen development,DCS Systems Integration,Machine Safety Audits",
      sort_order: 20,
      status: "Publish"
    },
    {
      id: 3,
      title: "IoT Solutions",
      slug: "iiot-solutions",
      short_description: "Smart connected systems that enable real-time monitoring, predictive maintenance, and data-driven decisions.",
      detailed_description: "Leverage the power of Industry 4.0. Our IoT solutions connect shop floor sensors and legacy machines to edge gateways and cloud analytics platforms, providing real-time dashboards and predictive alerts.",
      features: "Edge Gateway setup,OPC-UA/MQTT protocol mapping,Cloud Dashboard development,Predictive Analytics",
      sort_order: 30,
      status: "Publish"
    },
    {
      id: 4,
      title: "Electrical Panels",
      slug: "electrical-panels",
      short_description: "LT/HT electrical panels, MCC, PCC, power distribution boards, and custom switchgear fabrication.",
      detailed_description: "Georson Tech designs and manufactures high-quality LT panels, Motor Control Centres (MCC), and Power Control Centres (PCC). Our panels are fully load-tested, rated up to IP54, and optimized for industrial safety.",
      features: "MCC and PCC Panels,Power Distribution Boards,Custom Busbar Fabrication,Load Testing & Certifications",
      sort_order: 40,
      status: "Publish"
    },
    {
      id: 5,
      title: "Manufacturing Solutions",
      slug: "manufacturing-solutions",
      short_description: "End-to-end manufacturing execution systems and production line automation for Industry 4.0.",
      detailed_description: "We offer bespoke manufacturing solutions including custom jigs, fixtures, ESD workstations, and modular material transfer trolleys, facilitating lean production environments.",
      features: "ESD Safe Workbenches,Isolation Breaker Trolleys,Jigs and Assembly Fixtures,Material Handling Stools",
      sort_order: 50,
      status: "Publish"
    },
    {
      id: 6,
      title: "Engineering Consultancy",
      slug: "engineering-consultancy",
      short_description: "Expert technical consultancy for plant layout, system design, energy audits, and compliance.",
      detailed_description: "Our certified engineering consultants assist you with plant planning, energy efficiency audits, harmonic filtering designs, and safety compliance according to international standards.",
      features: "Energy Audits & Reporting,Harmonic Analysis & Mitigation,Process Safety Consulting,Plant Layout & CAD Drafting",
      sort_order: 60,
      status: "Publish"
    }
  ],
  products: [
    {
      id: 1,
      name: "High Performance PCC & MCC Panels",
      slug: "pcc-mcc-panels",
      description: "Heavy-duty electrical power distribution and motor control enclosures built to industrial safety standards.",
      image_path: "/products/pcc-mcc-panels.jpg",
      status: "Publish"
    },
    {
      id: 2,
      name: "Industrial IIoT Telemetry Gateway",
      slug: "iiot-telemetry-gateway",
      description: "Multi-protocol Modbus RS485 and Ethernet edge gateway for telemetry reporting and dashboard alerts.",
      image_path: "/products/iiot-telemetry-gateway.jpg",
      status: "Publish"
    },
    {
      id: 3,
      name: "Custom SPM Assembly Workstations",
      slug: "spm-workstations",
      description: "Ergonomic operator benches equipped with pneumatic actuators, light curtains, and automated counters.",
      image_path: "/products/spm-workstations.jpg",
      status: "Publish"
    }
  ],
  industries: [
    {
      id: 1,
      name: "Automotive & Manufacturing",
      slug: "automotive",
      description: "Robotic assembly lines, welding jigs, component testing rigs, and conveyor integration.",
      image_path: "/industries/robotics.jpg",
      status: "Publish"
    },
    {
      id: 2,
      name: "Cement & Heavy Industries",
      slug: "cement",
      description: "Dust-proof IP65 panels, kiln telemetry, limestone crusher controls, and high-power drives.",
      image_path: "/industries/infrastructure.jpg",
      status: "Publish"
    },
    {
      id: 3,
      name: "Marine & Offshore Engineering",
      slug: "marine",
      description: "Marine-grade SS316 panels, vibration-damped mounts, vessel telemetry, and Lloyds safety compliance.",
      image_path: "/industries/consultancy.jpg",
      status: "Publish"
    },
    {
      id: 4,
      name: "Process & Chemical Plants",
      slug: "process-chemical",
      description: "Explosion-proof instrumentation, PID loop tuning, chemical batching, and SCADA monitoring.",
      image_path: "/industries/scada-software.jpg",
      status: "Publish"
    }
  ],
  clients: [
    { id: 1, name: "Siemens", category: "Brand", status: "Publish", sort_order: 10, logo_path: "/brands/siemens.jpg" },
    { id: 2, name: "Schneider Electric", category: "Brand", status: "Publish", sort_order: 20, logo_path: "/brands/schneider-electric.jpg" },
    { id: 3, name: "ABB", category: "Brand", status: "Publish", sort_order: 30, logo_path: "/brands/abb.png" },
    { id: 4, name: "Mitsubishi Electric", category: "Brand", status: "Publish", sort_order: 40, logo_path: "/brands/mitsubishi-electric.svg" },
    { id: 5, name: "Omron Automation", category: "Brand", status: "Publish", sort_order: 50, logo_path: "/brands/omron.png" }
  ],
  product_categories: [
    { id: 1, name: "Panels", slug: "panels" },
    { id: 2, name: "IIoT Gateways", slug: "iiot-gateways" },
    { id: 3, name: "Special Purpose Machines", slug: "special-purpose-machines" },
    { id: 4, name: "Automation Components", slug: "automation-components" }
  ],
  blog_categories: [
    { id: 1, name: "Automation", slug: "automation" },
    { id: 2, name: "Electrical", slug: "electrical" },
    { id: 3, name: "IIoT & Industry 4.0", slug: "iiot-industry-4-0" },
    { id: 4, name: "Engineering Insights", slug: "engineering-insights" }
  ],
  blogs: [
    {
      id: 1,
      title: "Upgrading Legacy Industrial Plants into Industry 4.0 Frameworks",
      slug: "industry-4-0-upgrade",
      category_id: 1,
      category_name: "Automation",
      author_name: "Georson Tech Engineering Team",
      featured_image: "/blogs/industry-4-0-upgrade.jpg",
      excerpt: "Discover step-by-step strategies for equipping conventional factory machinery with IoT edge gateways and cloud telemetry dashboards.",
      content: "<p>Industrial facilities running legacy relays, PLCs, and standalone instrumentation can achieve digital transformation without complete hardware replacement. By overlaying Industry 4.0 edge gateways, OPC-UA protocols, and cloud telemetry, plant managers gain real-time visibility into machine downtime, overall equipment effectiveness (OEE), and energy consumption metrics.</p><h3>Key Transformation Milestones</h3><ul><li><strong>Protocol Mapping:</strong> Convert legacy Modbus RTU/ASCII signals into lightweight MQTT JSON payloads.</li><li><strong>Edge Compute:</strong> Deploy edge controllers for local data buffering during network latency spikes.</li><li><strong>Cloud Telemetry:</strong> Render live SCADA analytics and predictive vibration alerts on web and mobile dashboards.</li></ul>",
      created_at: new Date().toISOString(),
      status: "Publish"
    },
    {
      id: 2,
      title: "Key Safety Factors in Custom PCC & MCC Panel Engineering",
      slug: "panel-engineering-safety",
      category_id: 2,
      category_name: "Electrical",
      author_name: "Georson Tech Engineering Team",
      featured_image: "/blogs/panel-engineering-safety.jpg",
      excerpt: "Understanding CPRI testing, thermal insulation, busbar sizing, and CEIG approval requirements for electrical panels.",
      content: "<p>Engineering power distribution and motor control centers requires rigorous safety compliance, IP rating certification, and thermal dissipation modeling. Electrical panels must withstand short-circuit stress, prevent arcing faults, and maintain busbar integrity under peak load conditions.</p><h3>Critical Design Specifications</h3><ul><li><strong>Ingress Protection:</strong> Double-gasketed IP54 and IP65 enclosures for dusty or humid factory environments.</li><li><strong>Busbar Sizing:</strong> Electrolytic grade E91E copper busbars with heat-shrinkable insulation sleeves.</li><li><strong>CPRI Certification:</strong> Short-circuit withstand testing up to 50kA for 1 second.</li></ul>",
      created_at: new Date().toISOString(),
      status: "Publish"
    }
  ]
};

/**
 * Synchronously return the best immediately available collection data
 * (in-memory session cache -> localStorage CMS cache -> embedded fallback defaults)
 * so pages render instantaneously with zero blank loading flashes.
 */
export function getCachedCollection(supabaseTable) {
  if (memoryCache.has(supabaseTable)) {
    return memoryCache.get(supabaseTable);
  }
  try {
    const cached = localStorage.getItem(`cms_cache_${supabaseTable}`);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        memoryCache.set(supabaseTable, parsed);
        return parsed;
      }
    }
  } catch (_) {}
  return FALLBACK_DATA[supabaseTable] || [];
}

/**
 * Perform a deduplicated, fast fetch:
 * - Only queries local Express backend when shouldUseLocalBackend() is true (with 1.5s timeout).
 * - On Vercel/production, queries Supabase directly (zero stall on http://localhost:5000).
 * - Falls back to localStorage CMS cache -> embedded FALLBACK_DATA.
 */
export async function fetchCollection(endpoint, supabaseTable, selectQuery = '*') {
  const inflightKey = `${supabaseTable}:${endpoint}:${selectQuery}`;
  if (inflightRequests.has(inflightKey)) {
    return inflightRequests.get(inflightKey);
  }

  const task = (async () => {
    let localCache = [];
    try {
      const cached = localStorage.getItem(`cms_cache_${supabaseTable}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) localCache = parsed;
      }
    } catch (_) {}

    const mergeAndCache = (data) => {
      const map = new Map();
      data.forEach(item => map.set(String(item.id), item));
      localCache.forEach(item => map.set(String(item.id), item));
      const merged = Array.from(map.values());
      memoryCache.set(supabaseTable, merged);
      try { localStorage.setItem(`cms_cache_${supabaseTable}`, JSON.stringify(merged)); } catch (_) {}
      return merged;
    };

    // 1. Try local Express backend only when reachable (skips localhost in production)
    if (shouldUseLocalBackend()) {
      try {
        const res = await fetchWithTimeout(`${API_BASE}${endpoint}`, {}, 1500);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            return mergeAndCache(data);
          }
        }
      } catch (_) {
        // Local backend offline or timed out — fall through to Supabase
      }
    }

    // 2. Supabase cloud DB
    try {
      const { data, error } = await supabase
        .from(supabaseTable)
        .select(selectQuery);

      if (!error && Array.isArray(data) && data.length > 0) {
        return mergeAndCache(data);
      }
    } catch (_) {
      // Supabase unreachable — fall through to cache/defaults
    }

    // 3. Local persistent CMS cache fallback
    if (localCache.length > 0) {
      memoryCache.set(supabaseTable, localCache);
      return localCache;
    }

    // 4. Embedded static fallback collection
    const fallback = FALLBACK_DATA[supabaseTable] || [];
    memoryCache.set(supabaseTable, fallback);
    return fallback;
  })();

  inflightRequests.set(inflightKey, task);
  try {
    return await task;
  } finally {
    inflightRequests.delete(inflightKey);
  }
}


/**
 * Handle enquiry submission
 */
export async function submitEnquiry(enquiryForm) {
  let backendSuccess = false;

  // 1. Try local Express backend only when reachable (avoids stalling on localhost in production)
  if (shouldUseLocalBackend()) {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/enquiry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(enquiryForm)
      }, 3000);
      if (res.ok) {
        backendSuccess = true;
      }
    } catch (err) {
      console.log('Local backend is offline or failed during enquiry submission.');
    }
  }

  if (backendSuccess) {
    // Optionally log to Supabase in the background, but don't block success if it fails
    try {
      await supabase
        .from('enquiries')
        .insert([{
          name: enquiryForm.name,
          company: enquiryForm.company,
          email: enquiryForm.email,
          phone: enquiryForm.phone,
          subject: enquiryForm.subject,
          service_interested: enquiryForm.serviceInterested,
          message: enquiryForm.message,
          status: 'Pending'
        }]);
    } catch (e) {
      console.log('Background Supabase sync failed:', e);
    }
    return { success: true };
  }

  // 2. If backend is offline/failed, fallback to Supabase as primary
  const { error } = await supabase
    .from('enquiries')
    .insert([{
      name: enquiryForm.name,
      company: enquiryForm.company,
      email: enquiryForm.email,
      phone: enquiryForm.phone,
      subject: enquiryForm.subject,
      service_interested: enquiryForm.serviceInterested,
      message: enquiryForm.message,
      status: 'Pending'
    }]);

  if (error) throw error;

  return { success: true };
}

/**
 * Handle career application submission
 * Strategy:
 *  1. Upload resume to Supabase Storage → get a public URL (works on any environment)
 *  2. Notify local Express backend (for email notification and local disk copy)
 *  3. Save the record with the Supabase public URL to the Supabase DB
 */
export async function submitCareerApplication(careerForm, resumeFile) {
  let resumePath = '';
  let storageError = null;

  // 1. Try uploading resume file to Supabase Storage ('resumes' public bucket)
  if (resumeFile) {
    try {
      const cleanFileName = resumeFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const fileName = `${Date.now()}_${cleanFileName}`;

      console.log('[Career] Uploading resume to Supabase Storage:', fileName);

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('resumes')
        .upload(fileName, resumeFile, {
          cacheControl: '3600',
          upsert: true,
          contentType: resumeFile.type || 'application/octet-stream'
        });

      if (!uploadError && uploadData) {
        const { data: publicData } = supabase.storage.from('resumes').getPublicUrl(fileName);
        if (publicData?.publicUrl) {
          resumePath = publicData.publicUrl;
          console.log('[Career] Resume uploaded successfully:', resumePath);
        }
      } else if (uploadError) {
        storageError = uploadError;
        console.warn('[Career] Supabase storage upload error:', uploadError.message, uploadError);
      }
    } catch (e) {
      storageError = e;
      console.warn('[Career] Supabase storage upload exception:', e);
    }
  }

  // 2. Send to Express backend API backup if Supabase storage upload failed
  if (resumeFile && !resumePath) {
    try {
      const fd = new FormData();
      fd.append('resume', resumeFile);
      const res = await fetch(`${API_BASE}/careers/upload`, {
        method: 'POST',
        body: fd
      });
      if (res.ok) {
        const data = await res.json();
        if (data.resumePath) {
          resumePath = data.resumePath;
          console.log('[Career] Resume saved via Express backend:', resumePath);
        }
      }
    } catch (err) {
      console.warn('[Career] Express backend also unavailable:', err.message);
    }
  }

  // 3. Fallback: just store the filename so the record is still saved
  if (!resumePath && resumeFile) {
    resumePath = resumeFile.name;
    console.warn('[Career] Using filename as fallback resume_path:', resumePath);
  }

  // 4. Insert application record into Supabase career_applications table
  console.log('[Career] Inserting career_applications record, resume_path:', resumePath);
  const { error } = await supabase
    .from('career_applications')
    .insert([{
      name: careerForm.name,
      email: careerForm.email,
      phone: careerForm.phone,
      qualification: careerForm.qualification,
      experience: careerForm.experience,
      resume_path: resumePath,
      cover_letter: careerForm.coverLetter,
      status: 'Pending'
    }]);

  if (error) {
    console.error('[Career] Supabase career_applications insert error:', JSON.stringify(error));
    throw new Error(`Submission failed: ${error.message || error.code || JSON.stringify(error)}`);
  }

  return { success: true };
}
