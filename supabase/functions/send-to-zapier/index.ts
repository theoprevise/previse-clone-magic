import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};


// US-only phone check (mirrors src/lib/us-phone.ts). Leads with foreign or
// invalid numbers are refused so only dialable US contacts reach the CRM.
const NON_US_AREA_CODES = new Set([
  "204","226","236","249","250","257","263","289","306","343","354","365","367","368","382","387",
  "403","416","418","428","431","437","438","450","460","468","474","506","514","519","548","579",
  "581","584","587","600","604","613","622","639","647","672","683","705","709","742","753","778",
  "780","782","807","819","825","867","873","879","902","905","942",
  "242","246","264","268","284","345","441","473","649","658","664","721","758","767","784",
  "809","829","849","868","869","876",
]);
function normalizeUSPhone(input: string): string | null {
  const raw = (input ?? "").trim();
  if (/^\+(?!1)/.test(raw) || /^00(?!1)/.test(raw)) return null;
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 13 && digits.startsWith("001")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  if (digits.length !== 10) return null;
  const area = digits.slice(0, 3);
  const exchange = digits.slice(3, 6);
  if (!/^[2-9]/.test(area) || !/^[2-9]/.test(exchange)) return null;
  if (area[1] === "1" && area[2] === "1") return null;
  if (exchange[1] === "1" && exchange[2] === "1") return null;
  if (NON_US_AREA_CODES.has(area)) return null;
  if (/^(\d)\1{9}$/.test(digits)) return null;
  return `+1${digits}`;
}

interface LeadData {
  id?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  campaign_type: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  event_name?: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  notes?: string;
  deal_details?: Record<string, unknown>;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const webhookUrl = Deno.env.get("ZAPIER_WEBHOOK_URL");
    
    if (!webhookUrl) {
      console.error("ZAPIER_WEBHOOK_URL is not configured");
      return new Response(
        JSON.stringify({
          success: false,
          error: "ZAPIER_WEBHOOK_URL is not configured",
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const incoming: LeadData = await req.json();
    console.log("Received lead data:", incoming);

    // Basic server-side validation
    const first_name = (incoming.first_name ?? "").toString().trim();
    const last_name = (incoming.last_name ?? "").toString().trim();
    const email = (incoming.email ?? "").toString().trim();
    const phone = normalizeUSPhone((incoming.phone ?? "").toString()) ?? "";
    const campaign_type = (incoming.campaign_type ?? "").toString().trim();

    if (!first_name || !last_name || !email || !phone || !campaign_type) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!phone) {
      return new Response(
        JSON.stringify({ success: false, error: "A valid US phone number is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Insert lead server-side (avoids client RLS/RETURNING issues) if no id provided
    let leadId = incoming.id;
    if (!leadId) {
      const { data: inserted, error: insertErr } = await supabase
        .from("leads")
        .insert({
          first_name,
          last_name,
          email,
          phone,
          campaign_type,
          utm_source: incoming.utm_source ?? null,
          utm_medium: incoming.utm_medium ?? null,
          utm_campaign: incoming.utm_campaign ?? null,
          event_name: incoming.event_name ?? null,
          address: incoming.address ?? null,
          state: typeof incoming.state === "string" ? incoming.state.slice(0, 50) : null,
          notes: typeof incoming.notes === "string" ? incoming.notes.slice(0, 1000) : null,
          source: incoming.source ?? "landing_page",
          zapier_synced: false,
          sms_opt_in: incoming.sms_opt_in === true,
          sms_consent_at: incoming.sms_opt_in === true ? new Date().toISOString() : null,
          sms_consent_text: incoming.sms_opt_in === true
            ? (typeof incoming.sms_consent_text === "string" ? incoming.sms_consent_text.slice(0, 2000) : "NOT CAPTURED: form sent no disclosure text")
            : null,
          sms_consent_page: incoming.sms_opt_in === true && typeof incoming.sms_consent_page === "string"
            ? incoming.sms_consent_page.slice(0, 500) : null,
        })
        .select("id")
        .single();

      if (insertErr) {
        console.error("Error inserting lead server-side:", insertErr);
        return new Response(
          JSON.stringify({ success: false, error: "Failed to save lead" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      leadId = inserted.id;
      console.log("Lead inserted server-side:", leadId);
    } else {
      // Verify the lead exists and email matches (prevents tampering)
      const { data: existingLead, error: lookupError } = await supabase
        .from("leads")
        .select("id, zapier_synced, email")
        .eq("id", leadId)
        .single();

      if (lookupError || !existingLead) {
        console.error("Lead not found:", leadId);
        return new Response(
          JSON.stringify({ success: false, error: "Lead not found" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (existingLead.email !== email) {
        console.error("Email mismatch for lead:", leadId);
        return new Response(
          JSON.stringify({ success: false, error: "Verification failed" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (existingLead.zapier_synced) {
        console.log("Lead already synced:", leadId);
        return new Response(
          JSON.stringify({ success: true, message: "Already synced", lead_id: leadId }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Prepare payload for Zapier with specific source tracking
    const leadSource = incoming.source || "website_unknown";
    const zapierPayload = {
      ...incoming,
      id: leadId,
      first_name,
      last_name,
      email,
      phone,
      campaign_type,
      timestamp: new Date().toISOString(),
      source: leadSource,
      source_detail: `previsemortgage.com | ${leadSource} | ${campaign_type}`,
    };

    console.log("Sending to Zapier:", zapierPayload);

    // Send to Zapier webhook
    const zapierResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(zapierPayload),
    });

    const zapierResponseText = await zapierResponse.text();
    console.log("Zapier response status:", zapierResponse.status);
    console.log("Zapier response:", zapierResponseText);

    // Mark as synced
    const { error: updateError } = await supabase
      .from("leads")
      .update({ zapier_synced: true })
      .eq("id", leadId);

    if (updateError) {
      console.error("Error updating lead sync status:", updateError);
    } else {
      console.log("Lead marked as synced:", leadId);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Lead sent to Zapier successfully",
        lead_id: leadId,
        zapier_status: zapierResponse.status,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error sending to Zapier:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
