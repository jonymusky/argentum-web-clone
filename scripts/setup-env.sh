#!/bin/bash
# Script para configurar las variables de entorno después de `supabase start`

echo "Obteniendo credenciales de Supabase local..."

# Obtener las keys de supabase
STATUS=$(supabase status 2>/dev/null)

if [ $? -ne 0 ]; then
    echo "Error: Supabase no está corriendo. Ejecuta 'supabase start' primero."
    exit 1
fi

# Extraer valores
API_URL=$(echo "$STATUS" | grep "API URL" | awk '{print $NF}')
ANON_KEY=$(echo "$STATUS" | grep "anon key" | awk '{print $NF}')
SERVICE_KEY=$(echo "$STATUS" | grep "service_role key" | awk '{print $NF}')

if [ -z "$API_URL" ] || [ -z "$ANON_KEY" ] || [ -z "$SERVICE_KEY" ]; then
    echo "Error: No se pudieron obtener las credenciales. Verifica que Supabase esté corriendo."
    exit 1
fi

# Crear archivo .env para el servidor
cat > server/.env << EOF
# Generado automáticamente por setup-env.sh
# NO commitear este archivo

SUPABASE_URL=$API_URL
SUPABASE_ANON_KEY=$ANON_KEY
SUPABASE_SERVICE_KEY=$SERVICE_KEY

PORT=3000
NODE_ENV=development
EOF

echo "✓ Archivo server/.env creado"
echo ""
echo "Credenciales configuradas:"
echo "  API URL: $API_URL"
echo "  Anon Key: ${ANON_KEY:0:20}..."
echo "  Service Key: ${SERVICE_KEY:0:20}..."
echo ""
echo "Servicios disponibles:"
echo "  - Supabase Studio: http://127.0.0.1:54323"
echo "  - Inbucket (emails): http://127.0.0.1:54324"
echo ""
echo "Ahora puedes ejecutar: pnpm dev"
