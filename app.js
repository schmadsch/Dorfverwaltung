// Dorfverwaltung
// Zentrale Supabase-Verbindung

const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

// Verbindungstest und Abruf der Stammdaten

async function testConnection() {

    const { data: locations, error: locationError } =
        await db
            .from("locations")
            .select("id, name")
            .order("id");

    if (locationError) {
        throw locationError;
    }

    const { data: categories, error: categoryError } =
        await db
            .from("categories")
            .select("id, name, color")
            .order("id");

    if (categoryError) {
        throw categoryError;
    }

    return {
        locations,
        categories
    };
}

// Gemeinsame Anmeldung per Benutzername oder E-Mail.
async function signInDorf(fields) {
  const username=String(fields.username||fields.email||"").trim();
  if(username.includes("@")) return db.auth.signInWithPassword({email:username,password:fields.password});
  try {
    const response=await fetch(SUPABASE_URL+"/functions/v1/user-admin",{method:"POST",headers:{"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY},signal:AbortSignal.timeout(30000),body:JSON.stringify({action:"login",username,password:fields.password})});
    const result=await response.json();
    if(!response.ok||!result.session) throw new Error(result.error||"Anmeldung fehlgeschlagen.");
    return await db.auth.setSession({access_token:result.session.access_token,refresh_token:result.session.refresh_token});
  } catch(error) {return {data:null,error};}
}
