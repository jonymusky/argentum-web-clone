-- Seed data para desarrollo
-- Este archivo se ejecuta después de las migraciones con `supabase db reset`

-- Nota: En desarrollo, los usuarios se crean mediante el sistema de auth
-- Este seed está vacío intencionalmente ya que los personajes
-- requieren un user_id válido de auth.users

-- Para crear un usuario de prueba, usar la UI de Supabase Studio
-- o el formulario de registro en el cliente.

-- Ejemplo de cómo sería un insert de personaje (requiere user_id real):
-- INSERT INTO characters (user_id, name, level, class) VALUES
--   ('uuid-del-usuario', 'TestWarrior', 1, 'warrior'),
--   ('uuid-del-usuario', 'TestMage', 1, 'mage');
