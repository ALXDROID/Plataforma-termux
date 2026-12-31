#!/bin/bash
echo "Apagando frontend..."
pkill -f vite
echo "Apagando backend..."
pkill -f node
echo "Apagando MariaDB..."
mysqladmin -u root shutdown 2>/dev/null
pkill mysqld
sleep 1
echo "Listo, todo apagado ✅"
ps aux | grep -E "node|vite|mysql" | grep -v grep || echo "Nada corriendo"
