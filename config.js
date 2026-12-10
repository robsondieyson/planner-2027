// Configuração da nuvem (Supabase).
// Sincronização ativa com chave anon classic.
// A "anon key" é pública por natureza: a segurança vem das regras (RLS) do banco.
// NUNCA coloque aqui a "service_role key".
window.PLANNER_CONFIG = {
  supabaseUrl: "https://vqwgibebmoedpwbzqyrb.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZxd2dpYmVibW9lZHB3YnpxeXJiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NjkxNDAsImV4cCI6MjExMjI0NTE0MH0.ksrTpzQ5ceQ7eV5ius43RYVk4EMNx1d2gofOdgTClH4"
  ,vapidPublicKey: "BMNeKbQex7d2vRMvkyLo5ZRqimOr9ZVQv9slcCU4s9wrMAG5qG70pGZn5rildWd0Rqh64B1IWJLnWVR1Eo2Xel8"
};
