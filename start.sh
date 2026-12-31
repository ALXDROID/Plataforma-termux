#!/bin/bash
echo "1. Iniciando MariaDB..."
mysqld_safe &
sleep 5

echo "2. Iniciando Backend..."
cd ~/plataforma-main/backend
node server.js &
sleep 2

echo "3. Iniciando Frontend..."
cd ~/plataforma-main/frontend
npm run dev -- --host 0.0.0.0
